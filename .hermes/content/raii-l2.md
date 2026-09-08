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

**Sources:** [cppreference — destructors](https://en.cppreference.com/w/cpp/language/destructor.html) · [Core Guidelines — automatic resource management](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rr-raii)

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

**Sources:** [Core Guidelines — special member functions](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-five) · [cppreference — Rule of Three/Five/Zero](https://en.cppreference.com/w/cpp/language/rule_of_three.html)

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

**Sources:** [Core Guidelines — Rule of Zero](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-zero) · [cppreference — vector](https://en.cppreference.com/w/cpp/container/vector.html)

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

**Sources:** [cppreference — RAII](https://en.cppreference.com/w/cpp/language/raii.html) · [Core Guidelines — automatic resource management](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rr-raii)

### quiz:scenario: A cache must observe shared documents without keeping them alive. Which choices fit? Select all that apply.
@id: l2-choose-ownership-model
- [x] Hand out std::weak_ptr and lock() before each use
- [x] Expire cache entries whose lock() returns empty
- [ ] Store std::shared_ptr in the cache to observe safely
- [ ] Store raw new pointers with manual delete in the cache
> explanation: Observers must not extend life. weak_ptr plus expiry keeps the cache honest.
