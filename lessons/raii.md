---
id: raii
title: "RAII: ownership, cleanup, and failure"
order: 9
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

**Your task at this level:** see every resource as something with an acquire step and a matching release step, and name the owner responsible for cleanup. If references feel rusty, revisit the reading primer first; this level builds on it.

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

