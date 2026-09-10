# Staging for exceptions — verbatim donor rows from lessons/04-raii.md (do not edit donors)

### section: Partially constructed objects

If a constructor throws, the object was never fully built, so its own destructor never runs. Only the bases and members that finished construction are destroyed during unwinding. Any raw resource grabbed before the throw — an open descriptor, a `new` allocation — is left behind unless something already owns it.

```cpp
struct Session {
    int fd;
    Session(const char* p) : fd{::open(p, 0)} {
        authenticate();  // throws: ~Session never runs, fd leaks
    }
    ~Session() { ::close(fd); }
};
```

The destructor cannot rescue a birth that failed. Each acquisition needs its own owner from the moment it succeeds, which is why member guards beat raw handles in constructors.

**Sources:** [C++ draft — exceptions in constructors](https://eel.is/c++draft/except.ctor) · [cppreference — constructors](https://en.cppreference.com/w/cpp/language/constructor.html)


### quiz:predict: The constructor below throws after opening a raw descriptor. What happens to fd?
@id: l3-partially-constructed-objects
```cpp
Session::Session(const char* p) : fd{::open(p, 0)} {
    authenticate();  // throws here
}
```
- [ ] ~Session runs and closes fd during unwinding
- [x] ~Session never runs, so fd leaks unless wrapped in a member owner
- [ ] fd is closed automatically because open succeeded
> explanation: Only fully constructed objects are destroyed. Bases and finished members unwind; the rest needs member owners.


### section: Leaks during construction

Multi-step construction with raw handles leaks on the first throw: each earlier acquisition has no owner yet, and the object's destructor will never run to release them. The repair is structural — hold every intermediate resource in its own member owner (a file guard, a `unique_ptr`, a lock guard) so each finished step cleans itself up.

```cpp
struct Bundle {
    FileGuard cfg;              // owns step 1 even if step 2 throws
    std::unique_ptr<Cache> db;  // owns step 2 even if step 3 throws
    Bundle(const char* p) : cfg{p}, db{load(p)} { verify(); }
};
```

Think of it as checkpoints on a climb: every completed pitch is anchored before the next begins, so a fall never drops the whole rope. Raw `new` or `open` results stored in plain members are unanchored.

**Sources:** [C++ draft — exceptions in constructors](https://eel.is/c++draft/except.ctor) · [cppreference — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr.html)


### quiz:ordering: Order what happens when the third acquisition in a constructor body throws.
@id: l3-leaks-during-construction
1. Earlier acquisitions complete and their member owners take hold
2. The third acquisition throws before storing its result
3. Finished members and bases are destroyed in reverse order
4. The exception propagates; the half-built object's destructor is skipped
> explanation: Finished members unwind themselves, but raw unowned steps leak, so each step needs an owner.


### section: Destructors, noexcept, and termination

Since C++11 every destructor is implicitly `noexcept(true)` unless a member or base destructor can throw. If a destructor emits an exception while another exception is already unwinding, there are two live exceptions and the runtime calls `std::terminate`. Even outside unwinding, a throwing destructor turns ordinary cleanup into a crash risk, so the Core Guidelines say to keep destructors non-throwing (C.37).

```cpp
struct Tracer {
    ~Tracer() noexcept { flush_best_effort(); }  // never throws
};
```

Swallow nothing silently by accident, but never signal from a destructor either: log the failure, set a flag, or stash it where an explicit `close` can report it later. Destruction is for release, not for news.

**Sources:** [cppreference — destructors](https://en.cppreference.com/w/cpp/language/destructor.html) · [cppreference — terminate](https://en.cppreference.com/w/cpp/error/terminate.html)


### quiz:predict: This destructor throws while an exception is already unwinding. What happens?
@id: l3-destructors-noexcept-termination
```cpp
struct Loud {
    ~Loud() noexcept(false) { throw 1; }
};
void f() { Loud l; throw 2; }
int main() { try { f(); } catch (...) {} }
```
- [ ] The catch in main receives 1 and the program continues
- [ ] The catch in main receives 2 and the program continues
- [x] std::terminate runs because two exceptions are active at once
> explanation: A destructor throwing during unwinding means two live exceptions, so the runtime terminates. Keep destructors noexcept.


### section: Cleanup versus rollback

Cleanup and rollback answer different questions. Cleanup asks "who releases the resource?" — the destructor frees handles and memory on every exit. Rollback asks "what does the program observe after failure?" — a transactional update must leave state either fully applied or untouched. A destructor that merely frees cannot unpublish a half-applied change; that takes preparation: build the new state aside, validate it, then commit with operations that cannot fail.

```cpp
void publish(Record& live) {
    Record next = live;   // prepare aside
    rebuild(next);        // may throw: live untouched
    commit(live, next);   // nonthrowing swap into place
}
```

Cleanup is the floor every RAII type provides; rollback is the policy its operations add on top. Confusing the two yields objects that leak nothing yet still leave corrupted state behind.

**Sources:** [cppreference — stack unwinding](https://en.cppreference.com/w/cpp/language/throw.html#Stack_unwinding) · [Core Guidelines — error handling](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#e-error-handling)


### quiz:ordering: Order the steps of a transactional update that never shows half-applied state.
@id: l3-cleanup-versus-rollback
1. Build the replacement state in a separate object off to the side
2. Validate the replacement, letting failures throw before anything changes
3. Commit with a nonthrowing swap into the live object
4. Let the retired old state clean itself up through its owner
> explanation: Prepare aside, validate, commit without fail, then release the old — observers see all or nothing.


### section: Basic, strong, and nonthrowing guarantees

Exception safety comes in three grades. The basic guarantee: invariants hold and nothing leaks, but the object may differ. The strong guarantee: commit-or-rollback — on failure the state is exactly as before, as if the call never ran. The nonthrowing guarantee: the operation cannot fail at all — swaps, moves, destruction, and deallocation should live here, because rollback itself is built from them.

```cpp
void replace(Buffer& live, const Buffer& src) {
    Buffer next{src};      // may throw: live untouched (strong so far)
    live.swap(next);       // noexcept: the commit cannot fail
}  // old state freed here, cannot throw
```

Offer strong where callers must retry safely, basic everywhere else, and nonthrowing for every commit step. A strong guarantee built on a throwing swap is a promise the code cannot keep.

**Sources:** [cppreference — RAII](https://en.cppreference.com/w/cpp/language/raii.html) · [Core Guidelines — resource management](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#r-resource-management)


### quiz:scenario: Which statements describe the exception-safety grades correctly? Select all that apply.
@id: l3-basic-strong-nonthrowing-guarantees
- [x] Basic: no leaks and invariants hold, though observable state may change
- [x] Strong: failure leaves state exactly as before the call
- [x] Nonthrowing: the operation cannot fail, as swaps and destruction should be
- [ ] Basic means the operation always succeeds without observable change
> explanation: Basic keeps validity, strong adds rollback, nonthrowing promises no failure for commit steps.


### section: RAII boundaries: abnormal termination and external effects

RAII covers exits that unwind: returns, early returns, and exceptions caught somewhere up the stack. It does not cover abnormal termination — `std::terminate`, `abort`, power loss, or a kill signal — where destructors simply never run. Nor does it undo the outside world: a sent packet, a printed page, or a deleted file stays done no matter how neatly locals unwind.

```cpp
void launch() {
    FileGuard log{"app.log"};  // cleaned on unwind, not on abort
    send(packet);              // external: irreversible once sent
    std::abort();              // no unwinding: ~FileGuard never runs
}
```

Design with the boundary in mind: keep scopes short so less is in flight, flush critical data through checked closes before irreversible steps, and never promise cleanup across process death. RAII is the seatbelt, not the airbag factory.

**Sources:** [cppreference — terminate](https://en.cppreference.com/w/cpp/error/terminate.html) · [cppreference — stack unwinding](https://en.cppreference.com/w/cpp/language/throw.html#Stack_unwinding)


### quiz:codeorder: Put these lines in the order that forms a saver with a checked close plus a noexcept last-resort destructor.
@id: l3-raii-boundaries-external-effects
1. struct Saver {
2. std::FILE* f{nullptr};
3. bool close() { bool ok = std::fclose(f) == 0; f = nullptr; return ok; }
4. ~Saver() noexcept { if (f) std::fclose(f); }
5. };
> explanation: Report errors through an explicit close; the noexcept destructor only nets callers who forgot.

## L4


### section: Prepare-and-commit exception safety

Strong exception safety — failure leaves state exactly as before — comes from a discipline, not a keyword: prepare the new state aside where throws are harmless, validate it, then commit with operations that cannot fail. The commit is usually a `noexcept` swap of handles or pointers, after which the retired old state destroys itself through its owner. Callers can then retry without untangling half-applied edits.

```cpp
void update(Table& live, const Row& row) {
    Table next = live;   // prepare aside: may throw, live untouched
    next.apply(row);     // validate: may throw, live untouched
    live.swap(next);     // commit: noexcept, observers see all or nothing
}  // retired state freed through its owner
```

Every commit step must genuinely be non-throwing; a strong guarantee built on a throwing swap is a promise the code cannot keep.

**Sources:** [cppreference — RAII](https://en.cppreference.com/w/cpp/language/raii.html) · [Core Guidelines — E.4, design around invariants](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#e4-design-your-error-handling-strategy-around-invariants)


### quiz:codeorder: Put these lines in the order of a prepare-and-commit update with a strong guarantee.
@id: l4-prepare-and-commit-exception-safety
1. Table next = live;
2. next.apply(row);
3. live.swap(next);
4. // next dies here: the retired state frees itself
> explanation: Build and validate aside where throws are harmless, then commit with a nonthrowing swap.


### section: Integrated interview case: record list and lookup index

The interview setup: a store keeps records in a `vector<Record>` plus a `unordered_map<string, size_t>` index from key to position, and the two must always agree. Two edits, two failure points — `push_back` can throw while growing, and index insertion can throw while allocating — so editing live state directly can strand a record without an index entry or vice versa. The winning design layers the earlier units: prepare the record fully outside the lock (parse, validate, allocate the key string), then take the mutex only for a short commit that appends and indexes together, rolling back the append if the index insert throws.

Costs stay proportional to the work: one record construction, amortized constant-time append and hash insert, and a lock held for microseconds rather than across file or network I/O. Concurrency boundaries are explicit — readers either see the record through both structures or not at all, because no pointer to the half-committed state escapes before both edits land. And the RAII boundary from L3 still applies: this design survives exceptions, not `abort` or power loss mid-commit, and it cannot unsend a notification already emitted — so external effects go after the commit, never inside it. Asked to explain, the shape of the answer is prepare outside, commit briefly, roll back partial edits, and name what the design does not cover.

```cpp
void Store::add(Record rec) {          // rec fully built by the caller
    auto key = rec.key();              // prepare: may throw, lock not held
    std::lock_guard<std::mutex> g{m};  // commit window starts here
    data_.push_back(std::move(rec));   // may throw: index untouched
    try { index_.emplace(std::move(key), data_.size() - 1); }
    catch (...) { data_.pop_back(); throw; }  // roll back the half-commit
}
```

**Sources:** [cppreference — vector](https://en.cppreference.com/w/cpp/container/vector.html) · [Core Guidelines — CP.20, use RAII for locks](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#cp20-use-raii-never-plain-lockunlock)


### quiz:scenario: A store keeps a record list plus a lookup index that must agree. Which design decisions keep them consistent? Select all that apply.
@id: l4-record-list-lookup-index-case
- [x] Build and validate the new record outside the lock, then commit under a short lock
- [x] Commit with nonthrowing steps, or roll back the list edit if the index edit throws
- [x] Keep lock scope around the commit only so slow I/O never blocks readers
- [ ] Hold the lock during the whole file load and rely on the destructor to unsend notifications
> explanation: Prepare outside, commit briefly with rollback on partial failure, and never promise cleanup across process death or the outside world.

