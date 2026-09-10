# Staging for constructors — verbatim donor rows from lessons/04-raii.md (do not edit donors)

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


