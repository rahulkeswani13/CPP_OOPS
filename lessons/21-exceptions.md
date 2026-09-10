---
id: exceptions
title: "Error channels, exceptions, and unwinding"
order: 10
revision: curriculum-v1
layout: interleaved
quiz_policy: objective-coverage
caps: extended
objectives:
  - Report failures through return status, optional absence, or exceptions.
  - Throw, catch by const reference, rethrow, and trace unwinding by hand.
  - Diagnose swallowed errors, unowned leaks, partial mutation, and throwing destructors.
  - Choose the error channel and guarantee grade a caller can rely on.
  - Apply prepare-then-commit updates that keep two structures consistent.
---

## L1

### section: Some failures travel in the return value

A return-status contract is a fallible function reporting failure through its return value, checked at every call site and never swallowed. The contract has two halves: the function must signal every failure honestly, and every caller must test the result before touching the output. An unchecked status is a silent lie — the program proceeds as if work succeeded.

```cpp
bool load_fee(int weight, int& out) {
    if (weight < 0) { return false; }
    out = weight <= 5 ? 4 : 9;
    return true;
}
int fee{0};
if (!load_fee(6, fee)) { std::cout << "missing\n"; }
```

**Sources:** [cppreference — throw expression](https://en.cppreference.com/w/cpp/language/throw) · [Core Guidelines — error handling](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

### quiz:bugspot: The caller below ignores the status. What goes wrong?

```cpp
int fee{0};
load_fee(-3, fee);
std::cout << fee << '\n';
```

@id: l1-return-status-checked
- [ ] The program refuses to compile because the status is unchecked
- [x] Failure passes silently and fee stays 0 as if that were the price
- [ ] load_fee throws because -3 has no fee band
> explanation: An unchecked status hides failure; the caller must test the result first.

### section: Absence is a value, not a failure

`std::optional<T>` is a small wrapper that either holds a `T` or holds nothing, named `std::nullopt`. Use it for missing values — a lookup with no answer — instead of sentinel values like -1 and instead of exceptions for mere absence. Callers ask `has_value()` before unwrapping with `value()` or `*opt`.

```cpp
std::optional<int> fee_of(int weight) {
    if (weight < 0) { return std::nullopt; }
    return weight <= 5 ? 4 : 9;
}
```

**Sources:** [cppreference — optional](https://en.cppreference.com/w/cpp/utility/optional) · [cppreference — throw expression](https://en.cppreference.com/w/cpp/language/throw)

### quiz:predict: What does this program print?

```cpp
auto f = fee_of(-3);
if (!f.has_value()) { std::cout << "none\n"; }
else { std::cout << *f << '\n'; }
```

@id: l1-optional-absence
- [ ] 0, because the wrapper defaults to zero
- [x] none, because a negative weight yields no value
- [ ] It throws, because absence is an error
> explanation: Absence is carried as nullopt, and the caller branches on has_value.

### section: throw moves an error, try and catch receive it

Errors travel by thrown object and land in a matching handler. Code that may fail runs inside a `try` block; `throw` builds an error object and leaves the block at once; the matching `catch` clause runs, and the program continues after the whole `try` statement. A `catch (...)` clause matches anything but says nothing about what arrived.

```cpp
int price(int weight) {
    if (weight < 0) { throw std::runtime_error{"bad weight"}; }
    return weight <= 5 ? 4 : 9;
}
try { std::cout << price(6) << '\n'; }
catch (const std::runtime_error& e) { std::cout << "bad\n"; }
```

**Sources:** [cppreference — try and catch blocks](https://en.cppreference.com/w/cpp/language/try_catch) · [cppreference — throw expression](https://en.cppreference.com/w/cpp/language/throw)

### quiz:predict: What does this program print?

```cpp
try { std::cout << price(-2) << '\n'; }
catch (const std::runtime_error& e) { std::cout << "bad\n"; }
```

@id: l1-try-throw-catch
- [ ] -2, because the throw happens after the print
- [x] bad, because the throw skips to the matching handler
- [ ] Nothing, because an uncaught path ends output
> explanation: throw leaves the try block at once; the matching catch runs instead.

### section: Standard exceptions name common failures

The standard library ships exception types for usual failures: `std::runtime_error` for failures detectable only while running, `std::logic_error` as the family of preventable caller mistakes, `std::invalid_argument` for a bad argument value, and `std::out_of_range` for an index past the end. Throw the type that names the failure so handlers can react precisely. Rule E.14 asks for purpose-built types, never bare integers. Custom hierarchies and inheritance-ordered matching arrive in 14 as the labeled next step.

```cpp
int at(const std::vector<int>& v, int i) {
    if (i < 0 || i >= static_cast<int>(v.size())) { throw std::out_of_range{"past end"}; }
    return v[static_cast<std::size_t>(i)];
}
```

**Sources:** [cppreference — exception types](https://en.cppreference.com/w/cpp/error/exception) · [cppreference — runtime error](https://en.cppreference.com/w/cpp/error/runtime_error)

### quiz:matching: Match each standard type to the failure it names

@id: l1-standard-exception-kinds
- `std::runtime_error` => a failure known only while the program runs
- `std::invalid_argument` => a caller passed a bad argument value
- `std::out_of_range` => an index stepped past the last element
> explanation: The type names the failure so each handler can react precisely.

### section: Catch read-only, without copies

Handlers catch by const reference: `catch (const std::runtime_error& e)` borrows the error read-only with no copy. A const reference borrow reads with no copy while the compiler refuses writes through it. This is also the rule that keeps later hierarchy catches exact (E.15); catching by value copies and, once hierarchies arrive in 14, slices.

```cpp
try { throw std::runtime_error{"bad weight"}; }
catch (const std::runtime_error& e) { std::cout << e.what() << '\n'; }
```

**Sources:** [cppreference — try and catch blocks](https://en.cppreference.com/w/cpp/language/try_catch) · [cppreference — exception types](https://en.cppreference.com/w/cpp/error/exception)

### quiz:predict: What does this program print?

```cpp
try { throw std::invalid_argument{"no such band"}; }
catch (const std::invalid_argument& e) { std::cout << e.what() << '\n'; }
```

@id: l1-catch-by-const-reference
- [ ] bad weight, because all runtime errors share one message
- [x] no such band, because the handler borrows the exact message
- [ ] Nothing, because const handlers cannot read the message
> explanation: Catch by const reference reads the thrown message with no copy.

### section: Rethrow passes the same error onward

Rethrow means re-signalling the caught exception unchanged to a further handler with a bare `throw;`, not wrapping it in a new error. Catch low where cleanup is known, rethrow, and let a higher handler that owns the policy decide. Throwing a fresh error instead destroys the original cause.

```cpp
try {
    try { throw std::runtime_error{"bad weight"}; }
    catch (const std::runtime_error&) { std::cout << "logged\n"; throw; }
} catch (const std::runtime_error&) { std::cout << "handled\n"; }
```

**Sources:** [cppreference — throw expression](https://en.cppreference.com/w/cpp/language/throw) · [cppreference — try and catch blocks](https://en.cppreference.com/w/cpp/language/try_catch)

### quiz:predict: What does this program print?

```cpp
try {
    try { throw std::runtime_error{"x"}; }
    catch (const std::runtime_error&) { std::cout << "logged\n"; throw; }
} catch (const std::runtime_error&) { std::cout << "handled\n"; }
```

@id: l1-rethrow-passes-on
- [ ] logged, because the inner catch consumes the error
- [x] logged then handled, because throw; re-signals the same error
- [ ] handled then logged, because the outer catch runs first
> explanation: A bare throw; sends the unchanged error to the next outer handler.

### section: Unwinding destroys while the error travels

Unwinding means constructed members and locals are destroyed in reverse order while an exception travels; a failed constructor leaves no object, only cleaned-up members. Each finished member's destructor runs, newest first, as the error climbs toward its handler. Nothing user-written runs for the half-built object itself.

```cpp
struct Guard {
    std::string name;
    ~Guard() { std::cout << name << " down\n"; }
};
void work() {
    Guard a{"a"};
    Guard b{"b"};
    throw std::runtime_error{"stop"};
}
```

**Sources:** [cppreference — throw expression](https://en.cppreference.com/w/cpp/language/throw) · [cppreference — destructors](https://en.cppreference.com/w/cpp/language/destructor)

### quiz:ordering: Order what happens when work throws

@id: l1-unwinding-destroys-members
1. work builds a, then b, in declaration order
2. The throw leaves the try region at once
3. b is destroyed, then a, newest first
4. The matching handler runs after cleanup
> explanation: Finished locals unwind newest-first while the error travels upward.

## L2

### section: The first matching handler wins

Handler selection walks the `catch` clauses top to bottom and runs the first one whose type matches the thrown object exactly; a trailing `catch (...)` receives whatever earlier clauses declined. Put precise handlers first and the catch-all last, or the catch-all swallows errors the precise clauses were written for.

```cpp
try { throw std::invalid_argument{"no band"}; }
catch (const std::invalid_argument&) { std::cout << "arg\n"; }
catch (const std::runtime_error&) { std::cout << "run\n"; }
catch (...) { std::cout << "any\n"; }
```

**Sources:** [cppreference — try and catch blocks](https://en.cppreference.com/w/cpp/language/try_catch) · [cppreference — invalid argument](https://en.cppreference.com/w/cpp/error/invalid_argument)

### quiz:predict: What does this program print?

```cpp
try { throw std::invalid_argument{"no band"}; }
catch (const std::invalid_argument&) { std::cout << "arg\n"; }
catch (const std::runtime_error&) { std::cout << "run\n"; }
catch (...) { std::cout << "any\n"; }
```

@id: l2-exact-type-before-catch-all
- [x] arg, because the first exactly-matching clause wins
- [ ] run, because invalid_argument counts as a runtime error here
- [ ] any, because the catch-all overrides earlier clauses
> explanation: Clauses are tried top to bottom; the exact match runs first.

### section: Members unwind newest-first

When a constructor body throws, every member that finished construction is destroyed in reverse declaration order, then the error keeps traveling. Members are built top to bottom and torn down bottom to top, so the last finished member cleans first. Trace the declaration order, not the initializer-list text, to predict the teardown line.

```cpp
struct Member {
    std::string name;
    ~Member() { std::cout << name << '\n'; }
};
```

**Sources:** [cppreference — constructors](https://en.cppreference.com/w/cpp/language/constructor) · [cppreference — destructors](https://en.cppreference.com/w/cpp/language/destructor)

### quiz:ordering: Order the teardown when a two-member constructor body throws

@id: l2-member-unwind-order
1. The first declared member finishes, then the second
2. The constructor body throws before the object exists
3. The second member is destroyed first
4. The first member is destroyed, then the error travels on
> explanation: Finished members unwind in reverse declaration order; no object remains.

### section: No handler means the program terminates

An exception that finds no matching handler anywhere ends the program through `std::terminate`. Termination is classified by reading the rule, never executed for output: no output claim about a terminating run is portable, so the lesson asserts the rule rather than demonstrating it. The repair is structural — catch at a level that owns a policy, such as `main`, and report there.

```cpp
int main() {
    try { risky_work(); }
    catch (const std::exception&) { std::cout << "failed\n"; return 1; }
}
```

**Sources:** [cppreference — terminate](https://en.cppreference.com/w/cpp/error/terminate) · [cppreference — try and catch blocks](https://en.cppreference.com/w/cpp/language/try_catch)

### quiz:mcq: A throw finds no matching handler. What does the rule say?

@id: l2-uncaught-terminates
- [ ] The program skips the throw and continues normally
- [ ] The nearest destructor handles it instead
- [x] std::terminate runs; uncaught travel ends the program
> explanation: With no handler anywhere, the runtime terminates per the terminate rule.

### section: Trace presence before unwrapping

An optional trace has two roads: present means the value road runs, absent means the fallback road runs. Never unwrap before testing — reading `*opt` or `opt.value()` on an empty optional is a contract violation the trace must flag, not run past. Hand-trace `has_value()` first, then follow exactly one road.

```cpp
std::optional<int> fee_of(int weight);
```

**Sources:** [cppreference — optional](https://en.cppreference.com/w/cpp/utility/optional) · [cppreference — out of range](https://en.cppreference.com/w/cpp/error/out_of_range)

### quiz:predict: What does this program print?

```cpp
std::cout << fee_of(6).value_or(-1) << '\n';
std::cout << fee_of(-4).value_or(-1) << '\n';
```

@id: l2-optional-present-absent
- [ ] 9 then 0, because absence defaults to zero
- [x] 9 then -1, because value_or substitutes only on the absent road
- [ ] 9 then an exception, because absent optionals always throw
> explanation: value_or reads the value when present and the fallback when absent.

### section: Trace the status at every call site

A status trace follows the returned boolean into the branch: `true` continues with the output, `false` must reach a failure road before any use of the output. Any path that uses the output without testing the status is the defect, even if the value happens to look right today.

```cpp
int fee{0};
if (load_fee(6, fee)) { std::cout << fee << '\n'; }
```

**Sources:** [cppreference — throw expression](https://en.cppreference.com/w/cpp/language/throw) · [Core Guidelines — error handling](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

### quiz:predict: What does this program print?

```cpp
int fee{0};
if (load_fee(6, fee)) { std::cout << fee << '\n'; }
else { std::cout << "missing\n"; }
```

@id: l2-status-checked-trace
- [ ] missing, because 6 sits above the middle band
- [x] 9, because the checked true road prints the written output
- [ ] 0, because fee keeps its starting value
> explanation: The true road runs with the output load_fee wrote; 6 prices at 9.

## L3

### section: Swallowed errors lie to every caller above

A swallowed error is a caught exception or ignored status that never reaches the caller that owns the policy: an empty `catch`, a `catch (...)` that reports nothing, or a status tested and dropped. The program continues with untrustworthy state while every layer above believes the work succeeded. Diagnose by asking of each handler: who learns of this failure, and through which channel?

```cpp
try { transmit(batch); }
catch (...) { }  // swallowed: the caller never learns
```

**Sources:** [cppreference — try and catch blocks](https://en.cppreference.com/w/cpp/language/try_catch) · [Core Guidelines — error handling](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

### quiz:bugspot: Which handler swallows its error?

```cpp
try { transmit(batch); }
catch (const std::runtime_error& e) { throw; }
catch (...) { }
```

@id: l3-swallowed-status
- [ ] The runtime_error handler, because rethrow hides the cause
- [x] The catch-all, because it reports nothing and continues as if fine
- [ ] Neither, because catching always counts as handling
> explanation: The empty catch-all drops the failure; the named handler re-signals honestly.

### section: Partially constructed objects

If a constructor throws, the object was never fully built, so its own destructor never runs. Only the bases and members that finished construction are destroyed during unwinding. Any raw resource grabbed before the throw — an open descriptor, a `new` allocation — is left behind unless something already owns it.

```cpp
struct Session {
    int stamp;
    Session(bool fail, int& log);
};
```

The destructor cannot rescue a birth that failed. Each acquisition needs its own owner from the moment it succeeds, which is why member guards beat raw handles in constructors.

**Sources:** [cppreference — constructors](https://en.cppreference.com/w/cpp/language/constructor) · [cppreference — destructors](https://en.cppreference.com/w/cpp/language/destructor)

### quiz:predict: The constructor below throws after the first member finished. What runs?

```cpp
Session::Session(bool fail, int& log) {
    if (fail) { throw std::runtime_error{"auth"}; }
}
```

@id: l3-partially-constructed-objects
- [ ] ~Session runs and releases everything the body grabbed
- [x] ~Session never runs; only finished members unwind, the rest needs owners
- [ ] Nothing unwinds because the object never started
> explanation: Only fully constructed objects are destroyed; finished members unwind themselves.

### section: Leaks during construction

Multi-step construction with raw handles leaks on the first throw: each earlier acquisition has no owner yet, and the object's destructor will never run to release them. The repair is structural — hold every intermediate resource in its own member owner (a file guard, a standard container, a scope guard) so each finished step cleans itself up. Finished members unwind themselves in reverse order while the error travels.

```cpp
struct Bundle {
    std::vector<int> cfg;
    std::vector<int> db;
};
```

Think of it as checkpoints on a climb: every completed pitch is anchored before the next begins, so a fall never drops the whole rope. Raw results stored in plain members are unanchored.

**Sources:** [cppreference — constructors](https://en.cppreference.com/w/cpp/language/constructor) · [cppreference — vector](https://en.cppreference.com/w/cpp/container/vector)

### quiz:ordering: Order what happens when the third acquisition in a constructor body throws

@id: l3-leaks-during-construction
1. Earlier acquisitions complete and their member owners take hold
2. The third acquisition throws before storing its result
3. Finished members and bases are destroyed in reverse order
4. The exception propagates; the half-built object's destructor is skipped
> explanation: Finished members unwind themselves, but raw unowned steps leak, so each step needs an owner.

### section: Destructors, noexcept, and termination

Since C++11 every destructor is implicitly `noexcept(true)` unless a member or base destructor can throw. If a destructor emits an exception while another exception is already unwinding, two exceptions are live at once and the runtime calls `std::terminate`. Even outside unwinding, a throwing destructor turns ordinary cleanup into a crash risk, so rule C.37 keeps destructors non-throwing and rule E.16 extends that to deallocation and swap. This termination is classified by the rule and never executed for output.

```cpp
struct Tracer {
    ~Tracer() noexcept { flush_best_effort(); }  // never throws
};
```

Swallow nothing silently by accident, but never signal from a destructor either: log the failure, set a flag, or stash it where an explicit `close` can report it later. Destruction is for release, not for news.

**Sources:** [cppreference — destructors](https://en.cppreference.com/w/cpp/language/destructor) · [cppreference — terminate](https://en.cppreference.com/w/cpp/error/terminate)

### quiz:predict: A destructor throws while an exception is already unwinding. What happens?

```cpp
struct Loud {
    ~Loud() noexcept(false) { throw 1; }
};
void f() { Loud l; throw 2; }
```

@id: l3-destructors-noexcept-termination
- [ ] The outer catch receives 1 and the program continues
- [ ] The outer catch receives 2 and the program continues
- [x] std::terminate runs because two exceptions are active at once
> explanation: A destructor throwing during unwinding means two live exceptions, so the runtime terminates.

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

**Sources:** [cppreference — throw expression](https://en.cppreference.com/w/cpp/language/throw) · [Core Guidelines — error handling](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

### quiz:ordering: Order the steps of a transactional update that never shows half-applied state

@id: l3-cleanup-versus-rollback
1. Build the replacement state in a separate object off to the side
2. Validate the replacement, letting failures throw before anything changes
3. Commit with a nonthrowing swap into the live object
4. Let the retired old state clean itself up through its owner
> explanation: Prepare aside, validate, commit without fail, then release the old state.

### section: Basic, strong, and nonthrowing guarantees

Exception safety comes in three grades. The basic guarantee: invariants hold and nothing leaks, but the object may differ. The strong guarantee: commit-or-rollback — on failure the state is exactly as before, as if the call never ran. The nonthrowing guarantee: the operation cannot fail at all — swaps, destruction, and deallocation should live here, because rollback itself is built from them.

```cpp
void replace(Buffer& live, const Buffer& src) {
    Buffer next{src};      // may throw: live untouched (strong so far)
    live.swap(next);       // noexcept: the commit cannot fail
}  // old state freed here, cannot throw
```

Offer strong where callers must retry safely, basic everywhere else, and nonthrowing for every commit step. A strong guarantee built on a throwing swap is a promise the code cannot keep.

**Sources:** [cppreference — RAII](https://en.cppreference.com/w/cpp/language/raii) · [Core Guidelines — error handling](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

### quiz:scenario: Which statements describe the exception-safety grades correctly? Select all that apply

@id: l3-basic-strong-nonthrowing-guarantees
- [x] Basic: no leaks and invariants hold, though observable state may change
- [x] Strong: failure leaves state exactly as before the call
- [x] Nonthrowing: the operation cannot fail, as swaps and destruction should be
- [ ] Basic means the operation always succeeds without observable change
> explanation: Basic keeps validity, strong adds rollback, nonthrowing promises no failure for commit steps.

## L4

### section: Pick absence, status, or exception

Choose the channel by what the caller must do. Mere absence with no action owed takes `std::optional`. A routine failure the caller handles inline takes a return status. A failure the immediate caller cannot handle — a broken invariant, an exhausted resource — takes an exception that travels to the layer owning a policy. Throwing for mere absence punishes normal callers; returning a status nobody checks ships the L3 swallow.

```cpp
std::optional<int> fee_of(int weight);  // absence: caller branches
bool load_fee(int w, int& out);         // routine failure: caller tests
int must_price(int w);                  // broken input: throws upward
```

**Sources:** [cppreference — optional](https://en.cppreference.com/w/cpp/utility/optional) · [cppreference — try and catch blocks](https://en.cppreference.com/w/cpp/language/try_catch)

### quiz:scenario: A parcel lookup may simply have no record, or the archive may be corrupted. Which design fits? Select all that apply

@id: l4-choose-error-channel
- [x] Return std::optional for the missing record; absence is normal
- [x] Throw for the corrupted archive; the caller cannot proceed locally
- [ ] Throw for the missing record and catch it at every call site
- [ ] Return -1 for both and let callers guess which failure arrived
> explanation: Absence travels as optional, unhandleable failure as an exception, never as a shared sentinel.

### section: RAII boundaries: abnormal termination and external effects

RAII covers exits that unwind: returns, early returns, and exceptions caught somewhere up the stack. It does not cover abnormal termination — `std::terminate`, `abort`, power loss, or a kill signal — where destructors simply never run. Nor does it undo the outside world: a sent packet, a printed page, or a deleted file stays done no matter how neatly locals unwind. These boundaries are classified by the rule and never executed for output.

```cpp
void launch() {
    FileGuard log{"app.log"};  // cleaned on unwind, not on abort
    send(packet);              // external: irreversible once sent
}
```

Design with the boundary in mind: keep scopes short so less is in flight, flush critical data through checked closes before irreversible steps, and never promise cleanup across process death. RAII is the seatbelt, not the airbag factory.

**Sources:** [cppreference — terminate](https://en.cppreference.com/w/cpp/error/terminate) · [cppreference — throw expression](https://en.cppreference.com/w/cpp/language/throw)

### quiz:codeorder: Put these lines in the order that forms a saver with a checked close plus a noexcept last-resort destructor

@id: l3-raii-boundaries-external-effects
1. struct Saver {
2. std::FILE* f{nullptr};
3. bool close() { bool ok = std::fclose(f) == 0; f = nullptr; return ok; }
4. ~Saver() noexcept { if (f) std::fclose(f); }
5. };
> explanation: Report errors through an explicit close; the noexcept destructor only nets callers who forgot.

### section: Report through close, not destruction

A checked close is an explicit member such as `bool close()` that releases a resource and reports failure honestly, while the destructor stays `noexcept` as the last resort for callers who forgot. Destructors cannot report — they have no return channel and must not throw — so any failure that matters needs a named operation the caller invokes and tests. Short scopes keep the window between acquisition and checked close small.

```cpp
struct Saver {
    bool closed{false};
    bool close() { closed = true; return flush_ok(); }
    ~Saver() noexcept { if (!closed) { flush_best_effort(); } }
};
```

**Sources:** [cppreference — destructors](https://en.cppreference.com/w/cpp/language/destructor) · [cppreference — noexcept specifier](https://en.cppreference.com/w/cpp/language/noexcept_spec)

### quiz:predict: What does this program print?

```cpp
Saver s;
bool ok = s.close();
std::cout << (ok ? "reported\n" : "silent\n");
```

@id: l4-checked-close-reports
- [ ] silent, because closes never report through bool
- [x] reported, because the explicit close carries the outcome outward
- [ ] Nothing, because the destructor consumes the close first
> explanation: The named close reports honestly; the destructor only covers the forgotten path.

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

**Sources:** [cppreference — RAII](https://en.cppreference.com/w/cpp/language/raii) · [cppreference — vector](https://en.cppreference.com/w/cpp/container/vector)

### quiz:codeorder: Put these lines in the order of a prepare-and-commit update with a strong guarantee

@id: l4-prepare-and-commit-exception-safety
1. Table next = live;
2. next.apply(row);
3. live.swap(next);
4. // next dies here: the retired state frees itself
> explanation: Build and validate aside where throws are harmless, then commit with a nonthrowing swap.

### section: Integrated interview case: record list and lookup index

The interview setup: a store keeps records in a `vector<Record>` plus a `map<string, size_t>` index from key to position, and the two must always agree. Two edits, two failure points — `push_back` can throw while growing, and index insertion can throw while allocating — so editing live state directly can strand a record without an index entry or vice versa. The winning design layers the earlier units: prepare the record fully before the commit window (parse, validate, build the key string), then commit both edits together, rolling back the append if the index insert throws. The quoted sketch below names its window with a scope guard; locks themselves are a topic-20 home and appear here only as the commit window.

Costs stay proportional to the work: one record construction, amortized constant-time append and ordered-index insert, with no slow I/O inside the commit. Readers either see the record through both structures or not at all, because no pointer to the half-committed state escapes before both edits land. And the RAII boundary still applies: this design survives exceptions, not `abort` or power loss mid-commit, and it cannot unsend a notification already emitted — so external effects go after the commit, never inside it. Asked to explain, the shape of the answer is prepare outside, commit briefly, roll back partial edits, and name what the design does not cover.

```cpp
void Store::add(Record rec) {          // rec fully built by the caller
    auto key = rec.key();              // prepare: may throw, not committed
    data_.push_back(rec);              // may throw: index untouched
    try { index_.emplace(key, data_.size() - 1); }
    catch (...) { data_.pop_back(); throw; }  // roll back the half-commit
}
```

**Sources:** [cppreference — vector](https://en.cppreference.com/w/cpp/container/vector) · [cppreference — map](https://en.cppreference.com/w/cpp/container/map)

### quiz:scenario: A store keeps a record list plus a lookup index that must agree. Which design decisions keep them consistent? Select all that apply

@id: l4-record-list-lookup-index-case
- [x] Build and validate the new record outside the commit, then apply both edits together
- [x] Commit with nonthrowing steps, or roll back the list edit if the index edit throws
- [x] Keep the commit window short so slow I/O never blocks readers
- [ ] Rely on the destructor to unsend notifications if the commit fails halfway
> explanation: Prepare outside, commit briefly with rollback on partial failure, and never promise cleanup across process death or the outside world.
