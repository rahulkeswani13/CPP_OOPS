## L3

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

### section: Member initialization and cleanup order

Members initialize in declaration order, not the order written in the constructor's init list, and base subobjects initialize before any member. Destruction runs the mirror image: members in reverse order of completed construction, then bases. Compilers warn when the init list disagrees with declaration order, because the list order is cosmetic.

```cpp
struct Paired {
    FileGuard log;    // declared first: built first, destroyed last
    NetGuard link;    // declared second: destroyed first
    Paired() : link{...}, log{...} {}  // list order changes nothing
};
```

Order is a design tool: declare the longer-lived resource first so dependents die before it. If construction throws midway, the finished prefix is destroyed in reverse while the rest never existed.

**Sources:** [C++ draft — initialization of bases and members](https://eel.is/c++draft/class.base.init) · [cppreference — constructors](https://en.cppreference.com/w/cpp/language/constructor.html)

### quiz:matching: Match each lifetime rule with what it orders.
@id: l3-member-init-cleanup-order
- Member initialization => declaration order, not init-list order
- Base subobjects => before any member
- Member destruction => reverse of completed construction
- Members finished before a throw => destroyed during unwinding
> explanation: Declaration order builds, reverse order tears down, and bases bracket members on both ends.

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

### section: Fallible close operations

Some releases can fail: flushing a file can hit a full disk, closing a socket can report a broken connection. A destructor has no good channel for that news — it cannot return a value, and throwing risks termination. So serious owners offer both: an explicit `close` (or `flush`, `commit`) that returns an error, plus a destructor that makes a best-effort release for callers who never called it.

```cpp
struct Saver {
    std::FILE* f;
    bool close() {                       // fallible: reports errors
        bool ok = std::fclose(f) == 0;   // e.g. disk full on flush
        f = nullptr;
        return ok;
    }
    ~Saver() noexcept { if (f) std::fclose(f); }  // last resort
};
```

Call `close` and check it where data must survive; the destructor is the safety net, not the reporting path. A guard whose only cleanup is a silent destructor can lose data without a whisper.

**Sources:** [cppreference — fclose](https://en.cppreference.com/w/cpp/io/c/fclose.html) · [Core Guidelines — error handling](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-errors)

### quiz:bugspot: This saver reports nothing when the disk fills up. Which statement identifies the defect?
@id: l3-fallible-close-operations
```cpp
struct Saver {
    std::FILE* f;
    ~Saver() noexcept { std::fclose(f); }
};
void save(Saver& s) { write_all(s.f); }
```
- [ ] The destructor throws when fclose fails
- [x] Flush and close errors are invisible with no explicit close to check
- [ ] fclose runs twice when save returns normally
> explanation: Fallible releases need an explicit checked close; the destructor is only a best-effort net.

### section: Borrowers and dangling references

A borrower — a reference, a raw observing pointer, a view — must never outlive its owner. Returning a reference to a local, storing a pointer to a member after the object dies, or keeping a `string_view` past its string all create dangling handles that look valid and explode on use. For shared ownership the escape hatch is `weak_ptr`: `lock()` yields a temporary `shared_ptr` that keeps the object alive exactly while you use it.

```cpp
const Config& stale() {
    Config cfg;      // dies at the closing brace
    return cfg;      // dangling: the borrower outlives the owner
}
```

Draw the two lifetimes as nested boxes before returning or storing any borrow: the borrower's box must sit strictly inside the owner's. If it pokes out, transfer ownership instead — return by value or hand over a smart pointer.

**Sources:** [Core Guidelines — owning and non-owning pointers](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rr-ptr) · [cppreference — weak_ptr](https://en.cppreference.com/w/cpp/memory/weak_ptr.html)

### quiz:scenario: A helper works with a caller-owned buffer. Which designs keep every borrow inside the owner's lifetime? Select all that apply.
@id: l3-borrowers-dangling-references
- [x] Read through the reference and finish before the caller destroys the buffer
- [x] Return the buffer by value when the caller needs it after the call
- [ ] Store the raw pointer in a global for reuse after the call ends
- [ ] Return a reference to a local buffer created inside the helper
> explanation: Borrows must end before the owner dies; longer needs demand ownership transfer, not stored references.

### section: Temporary lifetimes and reference traps

A temporary lives until the end of the full expression that created it — usually the semicolon. Binding it to a `const` reference extends that life to the reference's, but member access, `string_view`s, and chained calls do not extend anything: each link dangles the moment the expression ends. The classic trap is a view into a temporary string that dies on the same line it was born.

```cpp
std::string_view v = std::string{"abc"} + "d";  // temporary dies here
use(v);  // dangling: the characters are already gone
```

Name the temporary (`std::string s = ...;`) before viewing it, and never return references or views to locals or parameters that die with the call. If a function must hand out access, hand out ownership or a value.

**Sources:** [C++ draft — temporaries](https://eel.is/c++draft/class.temporary) · [cppreference — lifetime](https://en.cppreference.com/w/cpp/language/lifetime.html)

### quiz:matching: Match each temporary-lifetime rule with its consequence.
@id: l3-temporary-lifetimes-reference-traps
- Unbound temporary => destroyed at the end of the full expression
- const reference binding => extends the temporary to the reference lifetime
- string_view of a temporary => dangles when the expression ends
- Reference returned to a local => dangles when the function returns
> explanation: Only direct const-reference binding extends life; views and returned references to the dying do not.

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

**Sources:** [cppreference — stack unwinding](https://en.cppreference.com/w/cpp/language/throw.html#Stack_unwinding) · [Core Guidelines — error handling](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-errors)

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

**Sources:** [cppreference — RAII](https://en.cppreference.com/w/cpp/language/raii.html) · [Core Guidelines — resource management](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-resource)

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
