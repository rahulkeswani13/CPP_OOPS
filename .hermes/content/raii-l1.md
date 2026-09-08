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

**Sources:** [cppreference — RAII](https://en.cppreference.com/w/cpp/language/raii.html) · [Core Guidelines — resource management](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-resource)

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

**Sources:** [cppreference — stack unwinding](https://en.cppreference.com/w/cpp/language/throw.html#Stack_unwinding) · [Core Guidelines — error handling](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-errors)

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

**Sources:** [cppreference — RAII](https://en.cppreference.com/w/cpp/language/raii.html) · [Core Guidelines — owning and non-owning pointers](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rr-ptr)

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

**Sources:** [cppreference — destructors](https://en.cppreference.com/w/cpp/language/destructor.html) · [Core Guidelines — automatic resource management](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rr-raii)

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

**Sources:** [cppreference — RAII](https://en.cppreference.com/w/cpp/language/raii.html) · [Core Guidelines — automatic resource management](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rr-raii)

### quiz:scenario: Which answers would impress an interviewer asking what RAII is? Select every strong answer.
@id: l1-explain-raii-interview
- [x] An owner acquires in construction and releases in destruction on all scope exits
- [x] It covers returns and caught exceptions, not just the last line
- [ ] It means putting every object on the stack
- [ ] It guarantees cleanup after process termination from outside
> explanation: Strong answers name the owner, the destructor, and the covered paths plus limits.
