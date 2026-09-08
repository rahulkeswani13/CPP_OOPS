---
id: raii
title: "RAII: ownership, cleanup, and failure"
order: 4
revision: curriculum-v3
layout: interleaved
quiz_policy: objective-coverage
caps: extended
objectives:
  - Separate owning a resource from borrowing access to it.
  - Build noncopyable, exactly-once owners with standard tools.
  - Trace cleanup through scope exit, return, and caught exceptions.
  - Reason about moves, exception guarantees, and ownership limits.
  - Defend ownership and exception-safety choices in an interview.
---

## L1

### section: Resources beyond memory

**Your task at this level:** see every resource as something with an acquire step and a matching release step, and name the owner responsible for cleanup. If `new`/`delete` or references feel rusty, revisit the memory and references lessons first; this level builds on them.

A resource is anything the program must give back: heap memory, an open file, a locked mutex, a socket, a database handle. Memory is only one example, and often the easiest, because containers already manage it. Operating-system handles are scarcer: a leaked file descriptor can exhaust a process long before memory runs out.

```cpp
#include <cstdio>
int main() {
    std::FILE* log = std::fopen("app.log", "w");
    // ... write to log ...
    std::fclose(log);
}
```

Here the programmer pairs `fopen` with `fclose` by hand. RAII will turn that pairing into an object's lifetime instead of a remembered chore.

**Sources:** [cppreference — RAII](https://en.cppreference.com/w/cpp/language/raii.html) · [Core Guidelines — resource management](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#r-resource-management)

### quiz:matching: Match each acquired resource with the operation that releases it.
@id: l1-resources-beyond-memory
- Heap array from new[] => delete[]
- Open C file from fopen => fclose
- Locked non-recursive mutex => unlock
- Socket from socket or open => close
> explanation: Each resource has one matching release call. An owner automates that pairing.

### section: Manual cleanup failures

Hand-written cleanup fails in predictable ways: a forgotten call, an early return that skips the last lines, an exception that jumps past them, or a second call that releases twice. Every new exit path is a new chance to leak, and reviewers must re-check each one.

```cpp
void save(const char* path) {
    std::FILE* f = std::fopen(path, "w");
    if (!f) return;
    write_header(f);  // may return early or throw
    std::fclose(f);   // skipped on some paths
}
```

If `write_header` throws or the function grows another `return`, the file stays open. The fix is structural, not vigilance: one owner whose destructor always runs beats auditing every path forever.

**Sources:** [cppreference — stack unwinding](https://en.cppreference.com/w/cpp/language/throw.html#Stack_unwinding) · [Core Guidelines — error handling](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#e-error-handling)

### quiz:bugspot: This function leaks the descriptor on some paths. Which statement identifies the defect?
@id: l1-manual-cleanup-failures
```cpp
#include <fcntl.h>
#include <unistd.h>
int process(const char* path) {
    int fd = ::open(path, O_RDONLY);
    if (fd < 0) return -1;
    if (!check(fd)) return -2;
    if (!transform(fd)) return -3;
    ::close(fd);
    return 0;
}
```
- [ ] open fails on missing files, so the descriptor is never valid
- [x] Early returns at check and transform skip close on fd
- [ ] close runs twice on the success path
> explanation: Each early return exits without closing fd. An owning guard would close it once.

### section: Object lifetime and scope

A refresher on the mechanism RAII stands on: an automatic object is constructed at its definition and destroyed when its scope ends. Braces delimit scopes, so a block inside a function is its own scope, and function parameters and locals die when the function exits.

```cpp
void demo() {
    int step{1};      // constructed here
    {                 // inner scope begins
        int tmp{2};   // constructed here, destroyed at the brace below
    }                 // inner scope ends
}                     // step destroyed here
```

Destruction is tied to scope exit, not to reaching the last line. That single fact is what lets a destructor do reliable cleanup.

**Sources:** [C++ draft — declaration statements and scope exit](https://eel.is/c++draft/stmt.dcl) · [cppreference — destructors](https://en.cppreference.com/w/cpp/language/destructor.html)

### quiz:ordering: Order what happens when a function with a nested scope runs and returns normally.
@id: l1-lifetime-and-scope
1. Outer guard is constructed on function entry
2. Inner scope is entered and its guard is constructed
3. Inner guard is destroyed at the inner closing brace
4. Outer guard is destroyed at the function closing brace
> explanation: Inner scopes end first, so inner objects are destroyed before outer ones.

### section: Constructors and destructors

A quick refresher: the constructor runs when an object is created and should establish a usable state; the destructor runs when the object dies and should release what the object owns. Only fully constructed objects get destroyed, which is why acquisition belongs in the constructor.

```cpp
struct FileGuard {
    std::FILE* f;
    explicit FileGuard(const char* p) : f{std::fopen(p, "w")} {}
    ~FileGuard() { if (f) std::fclose(f); }
};
```

`FileGuard` is a minimal owner: constructing one opens the file, destroying one closes it. Users never call `fclose` themselves; leaving the scope does it.

**Sources:** [cppreference — constructors](https://en.cppreference.com/w/cpp/language/constructor.html) · [cppreference — destructors](https://en.cppreference.com/w/cpp/language/destructor.html)

### quiz:codeorder: Put these lines in the order that forms a correct minimal file guard.
@id: l1-constructors-destructors
1. struct FileGuard {
2. std::FILE* f;
3. explicit FileGuard(const char* p) : f{std::fopen(p, "w")} {}
4. ~FileGuard() { if (f) std::fclose(f); }
5. };
> explanation: Declare the handle, acquire it in the constructor, release it in the destructor.

### section: Owners versus borrowers

Exactly one party should own each resource: the owner decides when it is released. Everyone else borrows: a reference, a raw observing pointer, or a view grants temporary access and must neither release the resource nor outlive it.

Think of a library loan: one borrower is responsible for returning the book even if friends read it along the way. In C++, the owner is the object whose destructor performs the return; borrowers just read.

```cpp
void audit(FileGuard& log) {
    inspect(log.handle());  // borrow: read, do not close
}  // nothing to release here; the caller still owns log
```

Passing by reference shares access without sharing responsibility. If the helper closed the file, the owner would later release it twice.

**Sources:** [cppreference — RAII](https://en.cppreference.com/w/cpp/language/raii.html) · [Core Guidelines — owning and non-owning pointers](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#r3-a-raw-pointer-a-t-is-non-owning)

### quiz:scenario: A helper receives a reference to a caller-owned file wrapper. Which behaviors respect ownership? Select all that apply.
@id: l1-owners-versus-borrowers
- [x] Read through the reference without closing the file
- [ ] Close the file from the helper to relieve the caller
- [x] Let the owning wrapper close the file at its own destruction
- [ ] Store the reference past the owner's lifetime for later use
> explanation: Borrowers use access without cleanup. Only the owner releases, within its lifetime.

### section: Reverse destruction order

Locals in the same scope are destroyed in reverse order of completed construction: the last one built is the first one torn down. An inner scope ends before its surrounding scope, so inner objects die before outer ones. Predict the letters before compiling.

```cpp
#include <cstdio>
struct Trace {
    char name;
    ~Trace() { std::putchar(name); }
};
int main() {
    Trace outer{'A'};
    { Trace inner{'B'}; }
    Trace later{'C'};
}
```

Reverse order mirrors construction like stacked trays: whatever was placed last lifts off first. Real guards depend on this when one resource must outlive another.

**Sources:** [C++ draft — declaration statements and scope exit](https://eel.is/c++draft/stmt.dcl) · [C++ draft — destructors](https://eel.is/c++draft/class.dtor)

### quiz:predict: Each destructor prints its letter. What does this complete program print?
@id: l1-reverse-destruction-order
```cpp
Trace a{'A'};
{ Trace b{'B'}; }
Trace c{'C'};
// enclosing scope ends
```
- [ ] ABC
- [x] BCA
- [ ] CBA
> explanation: B's inner scope ends first; then C, then A are destroyed in reverse order.

### section: Early returns

A `return` in the middle of a function still exits the scope, so every fully constructed local is destroyed on the way out. Cleanup placed in a destructor therefore runs on early returns too; cleanup placed as statements at the function's end does not.

```cpp
int run() {
    FileGuard log{"app.log"};  // destructor closes the file
    if (empty()) return 0;     // log destroyed here as well
    write(log);
    return 1;
}
```

Do not equate RAII with running the last line. The guarantee is about scope exit, whichever statement triggers it.

**Sources:** [cppreference — destructors](https://en.cppreference.com/w/cpp/language/destructor.html) · [Core Guidelines — automatic resource management](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#r1-manage-resources-automatically-using-resource-handles-and-raii-resource-acquisition-is-initialization)

### quiz:predict: If empty() is true, when is the log file closed?
@id: l1-early-returns
```cpp
int run() {
    FileGuard log{"app.log"};
    if (empty()) return 0;
    write(log);
    return 1;
}
```
- [ ] Never; the early return skips the cleanup at the end
- [x] When log is destroyed during the early return's scope exit
- [ ] Only when the program exits
> explanation: Returning exits the scope, which destroys log and runs its destructor.

### section: Exception unwinding introduction

When an exception propagates to a matching handler, the fully constructed locals in each exited scope are destroyed along the way. This unwinding is why a guard cleans up even when code after it throws: destruction, not the next statement, does the work.

```cpp
void publish(const char* path) {
    FileGuard log{path};
    parse();  // may throw
    send();   // may throw
}  // log destroyed here on every path toward a handler
```

Contrast the raw-handle version: a throw between `fopen` and `fclose` leaks. With the guard, the file is closed whether the function returns, returns early, or unwinds to a catcher.

**Sources:** [C++ draft — exceptions in constructors](https://eel.is/c++draft/except.ctor) · [cppreference — stack unwinding](https://en.cppreference.com/w/cpp/language/throw.html#Stack_unwinding)

### quiz:ordering: Order what happens when send() throws and a caller catches the exception.
@id: l1-exception-unwinding
1. send() throws an exception
2. Local guards in publish are destroyed in reverse order
3. Control reaches the matching handler outside publish
4. The handler observes no leaked file handle
> explanation: Unwinding destroys finished locals before the handler runs, so guards clean up.

### section: Standard RAII tools

Prefer a standard owner over a hand-rolled one: `std::vector` and `std::string` manage memory, `std::ifstream` closes its file, `std::lock_guard` unlocks its mutex, and `std::unique_ptr` deletes its object. Each already encodes the acquire-release pairing and its edge cases.

```cpp
#include <fstream>
#include <string>
int count_lines(const char* path) {
    std::ifstream in{path};  // closes itself, even on early return
    std::string line;
    int n{0};
    while (std::getline(in, line)) ++n;
    return n;
}
```

Reach for these first. A custom guard earns its place only when no standard owner models the resource.

**Sources:** [cppreference — vector](https://en.cppreference.com/w/cpp/container/vector.html) · [cppreference — lock_guard](https://en.cppreference.com/w/cpp/thread/lock_guard.html)

### quiz:matching: Match each standard type with the cleanup its destructor performs.
@id: l1-standard-raii-tools
- std::vector<int> => frees its storage when destroyed
- std::ifstream => closes its file when destroyed
- std::lock_guard<std::mutex> => unlocks its mutex when destroyed
- std::unique_ptr<T> => deletes its object when destroyed
> explanation: Standard owners pair each resource with destructor cleanup. Prefer them first.

### section: Explain RAII in an interview

A strong thirty-second answer has four parts: name a resource, name its owner, state that the destructor releases it, and list the paths it covers — normal return, early return, and unwinding to a handler. Then volunteer one boundary: abnormal termination is a separate topic.

Weak answers say "objects clean themselves up" without naming who owns what, or claim RAII means everything lives on the stack. Ownership can live in a member or move between owners; the stack is only the simplest case.

```cpp
// Interview sketch: who owns what, and what runs at scope exit?
void sketch() {
    FileGuard log{"app.log"};  // owner: log; cleanup: ~FileGuard
    parse();                   // throws? log still closes
}
```

Practice saying it aloud: resource, owner, destructor, paths, limits.

**Sources:** [cppreference — RAII](https://en.cppreference.com/w/cpp/language/raii.html) · [Core Guidelines — automatic resource management](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#r1-manage-resources-automatically-using-resource-handles-and-raii-resource-acquisition-is-initialization)

### quiz:scenario: Which answers would impress an interviewer asking what RAII is? Select every strong answer.
@id: l1-explain-raii-interview
- [x] An owner acquires in construction and releases in destruction on all scope exits
- [x] It covers returns and caught exceptions, not just the last line
- [ ] It means putting every object on the stack
- [ ] It guarantees cleanup after process termination from outside
> explanation: Strong answers name the owner, the destructor, and the covered paths plus limits.

## L2

### section: Ownership invariants and empty states

**Your task at this level:** design a resource owner you could defend line by line: a stated invariant, failure-proof acquisition, exactly-once release, and no accidental copies. Each unit adds one clause of that contract.

Every owner needs an invariant: a condition kept true between operations, such as "this guard holds exactly one live handle, or a documented empty value." The empty state needs a sentinel — `nullptr`, `-1`, an invalid descriptor — that the destructor recognizes and skips.

```cpp
struct FdGuard {
    int fd{-1};  // -1 means "owns nothing"
    // ...
    ~FdGuard() { if (fd >= 0) ::close(fd); }
};
```

Without the empty state, error paths and future ownership transfer have nowhere safe to land. With it, every state of the object is either owning or clearly empty.

**Sources:** [cppreference — constructors](https://en.cppreference.com/w/cpp/language/constructor.html) · [cppreference — destructors](https://en.cppreference.com/w/cpp/language/destructor.html)

### quiz:matching: Match each ownership term with its meaning.
@id: l2-ownership-invariants
- Ownership invariant => condition kept true while the guard lives
- Empty state => sentinel value meaning nothing is owned
- Destructor sentinel check => release only when the handle is live
> explanation: Invariants name the owned-or-empty rule; the destructor enforces it via the sentinel.

### section: Acquire-or-fail construction

Acquire the resource in the constructor, and if acquisition fails, fail loudly — typically by throwing — so no half-built object ever looks usable. Never ship a two-phase design where callers must remember an `init()` call before first use; someone will forget it.

```cpp
explicit FdGuard(const char* path) : fd{::open(path, O_RDONLY)} {
    if (fd < 0) throw std::runtime_error{"open failed"};
}
```

Because a throwing constructor means the object never existed, there is no zombie to clean up. Store the handle immediately and do nothing else that can fail before ownership is established.

**Sources:** [cppreference — constructors](https://en.cppreference.com/w/cpp/language/constructor.html) · [C++ draft — exceptions in constructors](https://eel.is/c++draft/except.ctor)

### quiz:bugspot: Callers sometimes forget init(). Which statement names the design defect?
@id: l2-acquire-or-fail
```cpp
struct Logger {
    std::FILE* f{nullptr};
    void init(const char* p) { f = std::fopen(p, "w"); }
    void log(const char* m) { std::fputs(m, f); }
    ~Logger() { if (f) std::fclose(f); }
};
```
- [x] A default-built Logger looks alive but holds no file
- [ ] The destructor closes the file twice
- [ ] fopen can never fail on a valid path
> explanation: Two-phase init allows use before acquisition. Acquire in the constructor or fail.

### section: Exactly-once release

One successful acquisition must pair with exactly one release, on every path. The destructor is the single place that releases; offer no parallel manual `close()` that callers might combine with destruction into a double release. If you provide an early-release operation, it must return the guard to the empty state first.

```cpp
void rotate(const char* path) {
    FdGuard log{open_log(path)};  // acquired once ...
    archive(log);                 // ... used ...
}  // ... released once, on all exits
```

Count the releases the way you count the acquisitions: one and one. Audit any path — return, early return, exception — and confirm the destructor runs exactly once per constructed guard.

**Sources:** [cppreference — destructors](https://en.cppreference.com/w/cpp/language/destructor.html) · [Core Guidelines — automatic resource management](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#r1-manage-resources-automatically-using-resource-handles-and-raii-resource-acquisition-is-initialization)

### quiz:ordering: Order the lifetime of a well-formed guard from acquisition to release.
@id: l2-exactly-once-release
1. Constructor acquires the handle and records ownership
2. Function body uses the handle through the guard
3. Scope exit destroys the guard exactly once
4. Destructor releases the handle a single time
> explanation: One acquisition pairs with one destructor release; no path releases twice.

### section: Noncopyable owners

Copying an integer handle duplicates the identifier, not the resource — so two guards would each release the same file, mutex, or descriptor. An exclusive owner must therefore forbid copying by deleting both the copy constructor and copy assignment. (Ownership transfer via moves arrives in L4.)

```cpp
struct FdGuard {
    int fd{-1};
    FdGuard(const FdGuard&) = delete;
    FdGuard& operator=(const FdGuard&) = delete;
    ~FdGuard() { if (fd >= 0) ::close(fd); }
};
```

A deleted copy is a compile-time refusal, not a runtime check: misuses fail at the call site with a clear error instead of corrupting state at shutdown.

**Sources:** [Core Guidelines — special member functions](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c21-if-you-define-or-delete-any-copy-move-or-destructor-function-define-or-delete-them-all) · [cppreference — Rule of Three/Five/Zero](https://en.cppreference.com/w/cpp/language/rule_of_three.html)

### quiz:codeorder: Put these lines in the order of a correct noncopyable guard skeleton.
@id: l2-noncopyable-owners
1. struct FdGuard {
2. int fd{-1};
3. FdGuard(const FdGuard&) = delete;
4. FdGuard& operator=(const FdGuard&) = delete;
5. ~FdGuard() { if (fd >= 0) ::close(fd); }
6. };
> explanation: Store one handle, delete both copy operations, and release once on destruction.

### section: unique_ptr and make_unique

`std::unique_ptr` is the standard exclusive owner for heap objects: move-only, zero overhead, and self-documenting. Create it with `std::make_unique`, which binds allocation to ownership inside a single call instead of exposing a bare `new` that could leak between steps.

```cpp
auto doc = std::make_unique<Document>("index");
use(*doc);  // freed automatically, even if use throws
```

A moved-from `unique_ptr` is empty (`nullptr`): the move transfers ownership and clears the source, which is exactly the empty-state discipline from unit 1 applied by the standard library.

**Sources:** [cppreference — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr.html) · [cppreference — make_unique](https://en.cppreference.com/w/cpp/memory/unique_ptr/make_unique.html)

### quiz:predict: After these two lines, what is true of p and q?
@id: l2-unique-ptr-make-unique
```cpp
auto p = std::make_unique<int>(41);
auto q = std::move(p);
```
- [ ] Both own the value, so *p and *q equal 41
- [x] q owns the value and p is empty after the move
- [ ] Both are empty; the value is lost
> explanation: unique_ptr is move-only: the move transfers ownership and empties the source.

### section: Custom deleters for C handles

`unique_ptr` can own more than `new`ed memory: its second template parameter is a deleter called at destruction. Pair a C handle with the matching release — `fclose` for `fopen`, `close` for `open` — so the standard owner manages a foreign resource.

```cpp
struct FileCloser {
    void operator()(std::FILE* f) const noexcept {
        if (f) std::fclose(f);
    }
};
using FilePtr = std::unique_ptr<std::FILE, FileCloser>;
```

The deleter is part of the type, so mismatches surface at compile time. Keep the deleter nonthrowing: destructors must not let exceptions escape.

**Sources:** [cppreference — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr.html) · [cppreference — fclose](https://en.cppreference.com/w/cpp/io/c/fclose.html)

### quiz:bugspot: This compiles but destroys wrong. Which statement names the defect?
@id: l2-custom-deleters
```cpp
void dump(const char* path) {
    std::unique_ptr<std::FILE> f{std::fopen(path, "r")};
    if (!f) return;
    emit(*f);
}
```
- [x] Default delete calls delete on a FILE* instead of fclose
- [ ] unique_ptr cannot hold a C handle type at all
- [ ] The null check makes the deleter unnecessary
> explanation: Default deletion mismatches fopen. Supply a deleter that calls fclose.

### section: Containers and Rule of Zero

A refresher on the copy/move lesson's punchline: classes composed of owning members — `std::vector`, `std::string`, `unique_ptr` — need no custom destructor, copy, or move operations. That is the **Rule of Zero**: let the members' contracts compose into yours.

```cpp
struct LogBuffer {
    std::vector<char> bytes;  // owns its storage already
    void append(char c) { bytes.push_back(c); }
};  // no destructor, no copy control: the default is correct
```

Write a custom destructor only when the class directly owns a raw resource, and then also control copying (unit 4) and moving (L4). Raw `new[]` with a manual destructor but default copying is the classic Rule-of-Zero violation.

**Sources:** [Core Guidelines — Rule of Zero](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c20-if-you-can-avoid-defining-default-operations-do) · [cppreference — vector](https://en.cppreference.com/w/cpp/container/vector.html)

### quiz:scenario: Which designs follow the Rule of Zero for a log buffer class? Select all that apply.
@id: l2-containers-rule-of-zero
- [x] Hold a std::vector<char> member and declare no destructor
- [x] Hold a std::string member and use compiler-generated copy and move
- [ ] Hold a raw new[] buffer with a manual destructor but default copying
- [ ] Hold a raw file descriptor with default copy operations
> explanation: Composed owners inherit correct cleanup. Raw ownership needs custom copy control.

### section: lock_guard versus unique_lock

Both guard a mutex for a scope, but differ in control. `std::lock_guard` is the minimal strict guard: lock on construction, unlock on destruction, nothing else. `std::unique_lock` is the adjustable one: defer locking, try without blocking, unlock and relock manually, transfer ownership by move, and cooperate with condition variables.

```cpp
std::mutex m;
// Plain critical section: smallest tool that fits.
void bump(int& n) { std::lock_guard<std::mutex> hold{m}; ++n; }
// Deferred pair locking without deadlock:
std::unique_lock<std::mutex> a{m, std::defer_lock};
```

Default to `lock_guard` (or `scoped_lock` for several mutexes). Escalate to `unique_lock` only when you need one of its controls — most often waiting on a condition variable.

**Sources:** [cppreference — lock_guard](https://en.cppreference.com/w/cpp/thread/lock_guard.html) · [cppreference — unique_lock](https://en.cppreference.com/w/cpp/thread/unique_lock.html)

### quiz:matching: Match each locking tool with the job it fits best.
@id: l2-lock-guard-unique-lock
- std::lock_guard => strict scope lock with the smallest interface
- std::unique_lock with defer_lock => lock later, e.g. with std::lock on two mutexes
- std::unique_lock with try_to_lock => attempt without blocking and test ownership
- condition_variable::wait => needs a unique_lock it can unlock and relock
> explanation: lock_guard covers plain scopes; unique_lock adds control needed for waiting.

### section: shared_ptr, weak_ptr, and cycles

When ownership truly is shared, `std::shared_ptr` keeps a control block with a strong count; the object dies when the last owner goes away. But cycles of `shared_ptr` keep each other's counts above zero forever — the classic parent-and-child leak. Break the non-owning direction with `std::weak_ptr`, which observes without extending life.

```cpp
struct Node {
    std::shared_ptr<Node> next;  // owning link forward
    std::weak_ptr<Node> prev;    // non-owning link back: breaks the cycle
};
```

Use a `weak_ptr` through `lock()`, which returns a `shared_ptr` that is empty if the object already died. And prefer `unique_ptr` whenever single ownership suffices; shared ownership is a deliberate choice, not the default.

**Sources:** [cppreference — shared_ptr](https://en.cppreference.com/w/cpp/memory/shared_ptr.html) · [cppreference — weak_ptr](https://en.cppreference.com/w/cpp/memory/weak_ptr.html)

### quiz:predict: What is true of s after the last shared owner resets?
@id: l2-shared-weak-cycles
```cpp
auto a = std::make_shared<int>(10);
std::weak_ptr<int> w = a;
a.reset();
auto s = w.lock();
```
- [ ] s holds 10 because the weak pointer keeps it alive
- [x] s is empty because the last shared owner released the object
- [ ] w.lock() throws because the object is gone
> explanation: weak_ptr never extends life. After reset, lock() returns an empty shared_ptr.

### section: Choose an ownership model

Interviewers often end here: "which owner would you use?" Decide by answering who owns and for how long. Single owner with a scope: a guard or `unique_ptr`. Shared lifetime: `shared_ptr`, with `weak_ptr` for back-links and observers. Pure borrower: a reference or view that never outlives the owner. Plain critical section: `lock_guard`.

```cpp
// Sketch the answer before naming types:
// sole owner? -> unique_ptr  |  shared? -> shared_ptr
// observer?   -> weak_ptr    |  scope lock? -> lock_guard
```

Say the decision aloud with its reason: "the cache only observes, so it must not extend life — `weak_ptr` with expiry." Naming the rejected alternatives and why they fail is what earns the senior signal.

**Sources:** [cppreference — RAII](https://en.cppreference.com/w/cpp/language/raii.html) · [Core Guidelines — automatic resource management](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#r1-manage-resources-automatically-using-resource-handles-and-raii-resource-acquisition-is-initialization)

### quiz:scenario: A cache must observe shared documents without keeping them alive. Which choices fit? Select all that apply.
@id: l2-choose-ownership-model
- [x] Hand out std::weak_ptr and lock() before each use
- [x] Expire cache entries whose lock() returns empty
- [ ] Store std::shared_ptr in the cache to observe safely
- [ ] Store raw new pointers with manual delete in the cache
> explanation: Observers must not extend life. weak_ptr plus expiry keeps the cache honest.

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

**Sources:** [cppreference — fclose](https://en.cppreference.com/w/cpp/io/c/fclose.html) · [Core Guidelines — error handling](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#e-error-handling)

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

**Sources:** [Core Guidelines — owning and non-owning pointers](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#r3-a-raw-pointer-a-t-is-non-owning) · [cppreference — weak_ptr](https://en.cppreference.com/w/cpp/memory/weak_ptr.html)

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

### section: Move semantics and std::move

Copying duplicates a resource; moving transfers it. C++ picks between the two with value categories: an rvalue (a temporary, or anything cast to one) prefers the move overload, while a named object stays an lvalue and copies. `std::move` performs no moving itself — it is an unconditional cast to an rvalue reference that merely enables the move. The actual transfer happens inside the move constructor or move assignment that the cast selects.

```cpp
Buffer mine{"data"};
Buffer yours = std::move(mine);  // move: mine is cast to an rvalue
Buffer copy = mine;              // copy: mine is still a named object
```

Because the source keeps its name, later uses of it copy (or read a moved-from state) rather than move again. Moving from a `const` object silently falls back to copying, since the move cannot steal through const.

**Sources:** [cppreference — std::move](https://en.cppreference.com/w/cpp/utility/move.html) · [cppreference — move constructor](https://en.cppreference.com/w/cpp/language/move_constructor.html)

### quiz:predict: Moving into w2, then copying from w1. Which constructors run?
@id: l4-move-semantics-std-move
```cpp
Widget w1;
Widget w2 = std::move(w1);
Widget w3 = w1;
```
- [ ] w2 copies and w3 copies, since w1 is a named object
- [x] w2 moves and w3 copies, since std::move casts w1 to an rvalue for that call
- [ ] w2 moves and w3 moves, since w1 was already moved from
> explanation: std::move only casts to an rvalue so the move overload is chosen; the source keeps its name and later uses copy.

### section: Move construction

A move constructor steals the source's handle and leaves the source in a state its destructor can safely handle — typically empty. It runs when an object is born from an rvalue: returning locals, `push_back(std::move(x))`, or `make_unique` chains. Declare it `noexcept` whenever the theft itself cannot fail, so containers and wrappers can rely on it during reallocation.

```cpp
struct Buffer {
    char* data{nullptr};
    std::size_t size{0};
    Buffer(Buffer&& o) noexcept : data{o.data}, size{o.size} {
        o.data = nullptr;  // source stays destructible
        o.size = 0;
    }
    ~Buffer() { delete[] data; }
};
```

Steal in the init list, null the source in the body. A move constructor that allocates instead of stealing is a copy wearing a costume — and callers paying for a move deserve the cheap version.

**Sources:** [cppreference — move constructor](https://en.cppreference.com/w/cpp/language/move_constructor.html) · [Core Guidelines — C.64, leave a moved-from object valid](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c64-a-move-operation-should-move-and-leave-its-source-in-a-valid-state)

### quiz:codeorder: Put these lines in the order that forms a correct noexcept move constructor.
@id: l4-move-construction
1. Buffer(Buffer&& other) noexcept
2. : data{other.data}, size{other.size}
3. {
4. other.data = nullptr; other.size = 0;
5. }
> explanation: Steal the handle in the init list, then leave the source empty so both destructors are safe.

### section: Move assignment and replacement cleanup

Move assignment differs from move construction in one decisive way: the target already owns something. The correct sequence is release-then-steal — free the old resource, take the source's handle, and leave the source empty. Forgetting the release turns every reassignment into a leak; forgetting to null the source turns it into a double-free.

```cpp
Buffer& operator=(Buffer&& o) noexcept {
    if (this != &o) {          // self-move guard
        delete[] data;         // release the old resource first
        data = o.data;         // then steal
        size = o.size;
        o.data = nullptr;      // source stays destructible
        o.size = 0;
    }
    return *this;
}
```

Return `*this` by reference so chains like `a = std::move(b)` keep working, and keep the whole operation `noexcept` when the release and theft cannot throw.

**Sources:** [cppreference — move assignment](https://en.cppreference.com/w/cpp/language/move_assignment.html) · [Core Guidelines — C.60-C.62, copy and move assignment](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c60-make-copy-assignment-non-virtual-take-the-parameter-by-const-and-return-by-non-const)

### quiz:bugspot: This move assignment replaces a live buffer. Which statement identifies the defect?
@id: l4-move-assignment-replacement-cleanup
```cpp
Buffer& operator=(Buffer&& o) noexcept {
    data = o.data;
    size = o.size;
    o.data = nullptr;
    return *this;
}
```
- [ ] Self-assignment corrupts the buffer because there is no self-check
- [x] The old allocation is never released, so each assignment leaks it
- [ ] The source is left empty, so its destructor will double-free
> explanation: Move assignment must release the old resource before stealing the new one; nulling the source only protects the new handle.

### section: Moved-from contracts

After a move, the source is left in a valid-but-unspecified state: the one guarantee the standard library makes is that you may destroy it or assign a fresh value to it. Anything else — reading its size, assuming it is empty, calling operations with preconditions — relies on a value nobody promised. Your own types should mirror that contract: leave moved-from sources empty (or otherwise plainly safe), document it, and never let observers depend on more.

```cpp
Buffer src{"payload"};
Buffer dst = std::move(src);
src = Buffer{"fresh"};  // safe: assignment restores a known state
use(dst);               // safe: dst owns the payload now
```

Treat every moved-from object as a sealed box: you may throw the box away or put something new inside, but you may not peek at what is left.

**Sources:** [cppreference — move constructor](https://en.cppreference.com/w/cpp/language/move_constructor.html) · [Core Guidelines — C.64, leave a moved-from object valid](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c64-a-move-operation-should-move-and-leave-its-source-in-a-valid-state)

### quiz:matching: Match each use of a moved-from standard object with its safety.
@id: l4-moved-from-contracts
- Destroy a moved-from object => safe: destruction has no precondition
- Assign a fresh value to it => safe: assignment restores a known state
- Read its old size without resetting => unsafe: the value is unspecified
- Require it to be non-empty => unsafe until a new value is established
> explanation: Moved-from means valid but unspecified: destroy or reassign freely, but never rely on the old value.

### section: Self-move behavior

Self-move — `b = std::move(b)` — looks absurd until it arrives through an alias, a reference parameter, or a container algorithm where source and target happen to be the same object. An unguarded move assignment then frees the resource and steals back the freed pointer, leaving a dangling owner. The Core Guidelines ask move assignment to be safe for self-assignment (C.65): test `this != &other`, or structure the code so self-move is harmless.

```cpp
Buffer& operator=(Buffer&& o) noexcept {
    if (this == &o) return *this;  // self-move: nothing to do
    delete[] data;
    data = o.data; size = o.size;
    o.data = nullptr; o.size = 0;
    return *this;
}
```

At minimum a self-move must leave the object destructible and assignable — the same floor the moved-from contract sets. Never assume self-move cannot happen; prove it safe instead.

**Sources:** [cppreference — move assignment](https://en.cppreference.com/w/cpp/language/move_assignment.html) · [Core Guidelines — C.65, self-assignment safety](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c65-make-move-assignment-safe-for-self-assignment)

### quiz:scenario: A reviewer flags `b = std::move(b)`. Which statements about self-move are correct? Select all that apply.
@id: l4-self-move-behavior
- [x] Guard with a self-check or write the assignment so self-move stays safe
- [x] A self-move must at minimum leave the object destructible and assignable
- [ ] Self-move can be ignored because the compiler rewrites it into a copy
- [ ] Nulling the source first is safe since the target is assigned later
> explanation: Self-move is possible through aliases and containers, so guard it; never corrupt the object on the way out.

### section: Rule of Five versus Rule of Zero

If your members already own their resources (`string`, `vector`, `unique_ptr`, guards), declare none of the special operations and let the compiler generate them — that is the Rule of Zero (C.20). The moment you customize one of destructor, copy constructor, copy assignment, move constructor, or move assignment, the compiler-generated versions of the rest stop matching your ownership — so declare (or explicitly `=default` / `=delete`) all five. That is the Rule of Five (C.21).

```cpp
struct Report {  // Rule of Zero: members own everything
    std::string title;
    std::vector<Row> rows;
};  // no destructor, no copy/move declarations needed

struct Buffer {  // owns raw memory: Rule of Five
    Buffer(const Buffer&); Buffer(Buffer&&) noexcept;
    Buffer& operator=(const Buffer&); Buffer& operator=(Buffer&&) noexcept;
    ~Buffer();
};
```

Default what member-wise semantics get right, delete what must not exist (copies of a unique owner), and write by hand only what ownership truly demands.

**Sources:** [Core Guidelines — C.20, prefer Rule of Zero](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c20-if-you-can-avoid-defining-default-operations-do) · [Core Guidelines — C.21, define or delete all five](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c21-if-you-define-or-delete-any-copy-move-or-destructor-function-define-or-delete-them-all)

### quiz:ordering: Order the steps for deciding between Rule of Zero and Rule of Five.
@id: l4-rule-of-five-versus-rule-of-zero
1. Give every resource a member owner so the class may need no custom operations
2. If no destructor, copy, or move needs customizing, declare none of them
3. If a custom destructor is unavoidable, declare all five operations
4. Default the operations member-wise semantics get right; delete the forbidden ones
> explanation: Prefer zero custom operations; once one is custom, declare the full set and default or delete each deliberately.

### section: noexcept moves and container behavior

Growing a `vector` relocates existing elements into fresh storage — and relocation must not lose data if something throws midway. So the library consults `std::move_if_noexcept`: when the move constructor is `noexcept`, elements move; when it can throw, elements copy instead, keeping the old storage intact as a fallback. A throwing move therefore silently pays copy prices on every reallocation, and the Guidelines say to make move operations `noexcept` (C.66).

```cpp
struct Item {
    Item(Item&&) noexcept;  // vector will move these on regrowth
    Item(const Item&);
};
static_assert(std::is_nothrow_move_constructible_v<Item>);
```

Mark moves `noexcept` only when they truly cannot throw — stealing pointers and swapping handles qualifies; allocating does not. A lying `noexcept` trades a slow path for termination.

**Sources:** [cppreference — move_if_noexcept](https://en.cppreference.com/w/cpp/utility/move_if_noexcept.html) · [Core Guidelines — C.66, noexcept moves](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c66-make-move-operations-noexcept)

### quiz:predict: Reallocation must relocate elements of a type with a throwing move. What does vector do?
@id: l4-noexcept-moves-container-behavior
```cpp
struct Item {
    Item(const Item&);
    Item(Item&&) noexcept(false);
};
std::vector<Item> v(64);
v.push_back(Item{});
```
- [ ] It moves, because relocation always prefers the move constructor
- [x] It copies, because the throwing move cannot keep reallocation safe
- [ ] It refuses to compile, because the move is not noexcept
> explanation: Vector picks move_if_noexcept: a throwing move falls back to copying so a failed reallocation keeps the old storage intact.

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

### section: Lock scope, concurrency, and ownership limits

A mutex guard is RAII for threads: `lock_guard` takes the lock for exactly one scope and releases it on every exit, including exceptions. Reach for `unique_lock` only when one scope is not enough — deferred, timed, or transferred locking. Keep the locked region to the commit alone: slow I/O, callbacks, or virtual calls under a lock stall every other thread and invite deadlocks. And remember what ownership does not buy: a `shared_ptr` shared across threads shares lifetime, not mutual exclusion — mutating the pointee still needs a mutex.

```cpp
int read() const {
    std::lock_guard<std::mutex> g{m};  // held for the scope only
    return value;                      // released here, even on throw
}
```

Short scopes, no lock across irreversible or blocking work, and no smuggling references to guarded data past the unlock. The lock protects the data it brackets — nothing more.

**Sources:** [cppreference — lock_guard](https://en.cppreference.com/w/cpp/thread/lock_guard.html) · [Core Guidelines — CP.20, use RAII for locks](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#cp20-use-raii-never-plain-lockunlock)

### quiz:matching: Match each concurrency choice with its consequence.
@id: l4-lock-scope-concurrency-ownership
- lock_guard over a short scope => lock is held briefly and released automatically
- unique_lock => deferred, timed, or transferred locking when one scope is not enough
- Holding a mutex across file I/O => other threads stall and callbacks can deadlock
- shared_ptr shared across threads => shared ownership only: mutation still needs a mutex
> explanation: Keep lock scopes short, pick the guard that fits, and remember ownership sharing is not mutation safety.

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
