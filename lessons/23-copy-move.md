---
id: copy-move
title: "Copy, move, and resource-owning value types"
order: 12
revision: curriculum-v1
layout: interleaved
quiz_policy: objective-coverage
caps: extended
objectives:
  - Distinguish copy/move construction from copy/move assignment and name the operation each call runs.
  - Trace member-wise copying, ownership transfer, const sources, elision, and self-assignment.
  - Diagnose shallow owning copies, lost resources, accidental copies, moved-from misuse, and elision blocks.
  - Defend Rule-of-Zero designs with owner invariants, a self-move policy, and noexcept moves.
  - Implement a simulated-resource owner with move construction/assignment and compare against standard-member composition.
---

## L1

### section: Copy construction twins an object

Copy construction is building a new object that duplicates a source's state, leaving the source unchanged. Its signature is `Parcel(const Parcel&)`: a const reference borrow of the source, which borrows read-only with no copy. It runs at initialization, never on an already-built object: declarations like `Parcel b{a};` and `Parcel c = a;` (the `=` here still builds), pass-by-value arguments, and thrown objects caught by value.

```cpp
#include <iostream>
#include <string>
class Parcel {
public:
    int weight{0};
    std::string tag{"S"};
    Parcel() = default;
    explicit Parcel(int w) : weight{w}, tag{w > 5 ? "L" : "S"} {}
};
int main() {
    Parcel a{6};
    Parcel b{a};
    Parcel c = a;
    std::cout << b.weight << ' ' << b.tag << ' ' << c.weight << '\n';
}
```

This prints `6 L 6`: both new objects are independent twins. Later edits to `b.tag` never touch `a.tag`, because each member was duplicated, not shared. The defaulted copy each member copies with its own copy operation, which is exactly right for standard members.

**Sources:** [cppreference — copy constructor](https://en.cppreference.com/w/cpp/language/copy_constructor) · [cppreference — copy assignment](https://en.cppreference.com/w/cpp/language/copy_assignment)

### quiz:fillblank: A ____ builds a new object as an independent duplicate of a source, leaving the source unchanged.
@id: l1-copy-builds-twin
- [x] copy constructor
> explanation: `Parcel b{a};` and `Parcel c = a;` both copy-build. Assignment needs a live target.

### section: Copy assignment replaces live state

Copy assignment duplicates a source into an already-built object, replacing what the destination held. Its signature is `Parcel& operator=(const Parcel&)`; it returns `*this` by reference so assignments chain (`a = b = c` assigns right to left). The honest shape is three steps: survive self-assignment, copy each member, return `*this`. Declaration with `=` is construction; only `b = a;` on a live `b` is assignment.

```cpp
#include <iostream>
#include <string>
class Parcel {
public:
    int weight{0};
    std::string tag{"S"};
    Parcel() = default;
    explicit Parcel(int w) : weight{w}, tag{w > 5 ? "L" : "S"} {}
    Parcel& operator=(const Parcel& other) {
        if (this == &other) { return *this; }
        weight = other.weight;
        tag = other.tag;
        return *this;
    }
};
int main() {
    Parcel a{6};
    Parcel b{};
    b = a;
    std::cout << b.weight << ' ' << b.tag << '\n';
}
```

This prints `6 L`: `b` existed first, then took `a`'s state. The `this == &other` check compares the current object's own address against the source's; without it, a self-assignment could scramble state it is still reading.

**Sources:** [cppreference — copy assignment](https://en.cppreference.com/w/cpp/language/copy_assignment) · [cppreference — copy constructor](https://en.cppreference.com/w/cpp/language/copy_constructor)

### quiz:mcq: Which line below runs copy assignment?
@id: l1-assign-replaces-state
- [ ] `Parcel b{a};` on a fresh declaration
- [x] `b = a;` where `b` was built earlier
- [ ] `Parcel c = a;` on a fresh declaration
> explanation: Assignment replaces a live object's state. Fresh declarations build, even with `=`.

### section: Move construction transfers ownership

Move construction builds a new object by taking over an expiring source's resources instead of duplicating them. Its signature is `Ticket(Ticket&&)`, usually `noexcept`, and it leaves the source in that type's own documented postcondition. It runs when the source is expiring anyway: a temporary, a factory return before elision, or a named object wrapped in `std::move`. Our `Ticket` owner below documents its postcondition plainly: the source keeps the empty sentinel `-1` and destroys silently.

```cpp
#include <iostream>
#include <utility>
struct Ticket {
    int handle{-1};
    explicit Ticket(int h) : handle{h} {}
    Ticket(Ticket&& other) noexcept : handle{std::exchange(other.handle, -1)} {}
    Ticket(const Ticket&) = delete;
    Ticket& operator=(const Ticket&) = delete;
};
int main() {
    Ticket a{7};
    Ticket b{std::move(a)};
    std::cout << b.handle << ' ' << a.handle << '\n';
}
```

This prints `7 -1`: the handle changed hands and the source holds the empty sentinel. `std::exchange` takes the handle and stores `-1` in the source in one expression. That `-1` promise belongs to `Ticket` alone; standard types promise only validity, never a particular leftover (L1-U8).

**Sources:** [cppreference — move constructor](https://en.cppreference.com/w/cpp/language/move_constructor) · [cppreference — std::move](https://en.cppreference.com/w/cpp/utility/move)

### quiz:predict: What does the program above print?
@id: l1-move-builds-transfer
```cpp
Ticket a{7};
Ticket b{std::move(a)};
std::cout << b.handle << ' ' << a.handle << '\n';
```
- [ ] `7 7`, because both objects share the handle now
- [x] `7 -1`, because the handle moved and the source kept the empty sentinel
- [ ] `-1 7`, because the destination starts empty
> explanation: The destination takes the handle; the source keeps this type's documented empty value.

### section: Move assignment releases the old, then takes

Move assignment transfers into an already-built destination, so it carries a burden construction never faces: the destination may already own something that must be released first. The full shape is four steps: survive self-move, release the old state, take the source's state while emptying the source, return `*this`. For plain integers the release step is a no-op, but the order still matters; the practice owner with a real registry proves the release counts.

```cpp
#include <iostream>
#include <utility>
struct Ticket {
    int handle{-1};
    explicit Ticket(int h) : handle{h} {}
    Ticket(Ticket&& other) noexcept : handle{std::exchange(other.handle, -1)} {}
    Ticket& operator=(Ticket&& other) noexcept {
        if (this == &other) { return *this; }
        handle = std::exchange(other.handle, -1);
        return *this;
    }
    Ticket(const Ticket&) = delete;
    Ticket& operator=(const Ticket&) = delete;
};
int main() {
    Ticket a{7};
    Ticket b{3};
    b = std::move(a);
    std::cout << b.handle << ' ' << a.handle << '\n';
}
```

This prints `7 -1`: `b`'s old `3` is gone (replaced, nothing to release for an `int`) and `a` is emptied. With a registry-backed handle, the same shape releases the old handle exactly once and the transferred handle exactly once at scope exit.

**Sources:** [cppreference — move assignment](https://en.cppreference.com/w/cpp/language/move_assignment) · [cppreference — move constructor](https://en.cppreference.com/w/cpp/language/move_constructor)

### quiz:mcq: What is the correct move-assignment order?
@id: l1-move-assign-shape
- [ ] Take the source, release the old, then check for self-move
- [x] Check self-move, release the old, take the source while emptying it, return `*this`
- [ ] Release the old, destroy the source, then copy the source back
> explanation: Self-move first, then release-before-take, so no path loses a handle or orphans one.

### section: Value kinds pick the overload

Overload selection between a copy and a move is decided by the argument's value kind. An lvalue names a live object with identity, such as a named variable `a`: it may be borrowed but not pilfered. An rvalue is expiring: a temporary like `std::string{"Bo"}`, a literal, or the result of `std::move(a)`. Given `tag(const std::string&)` and `tag(std::string&&)`, lvalues pick the borrowing copy form and rvalues pick the taking move form. That is the required depth: kinds route calls, nothing more.

```cpp
#include <iostream>
#include <string>
void tag(const std::string& s) { std::cout << "borrow " << s << '\n'; }
void tag(std::string&& s) { std::cout << "take " << s << '\n'; }
int main() {
    std::string a{"Ada"};
    tag(a);
    tag(std::string{"Bo"});
}
```

This prints `borrow Ada` then `take Bo`: the named object is borrowed from, the temporary is taken from. After passing `a` onward with `std::move`, treat `a` as source-only: only operations its contract allows.

**Sources:** [cppreference — value categories](https://en.cppreference.com/w/cpp/language/value_category) · [cppreference — reference declaration](https://en.cppreference.com/w/cpp/language/reference)

### quiz:matching: Match each argument kind with the overload it selects.
@id: l1-kind-picks-overload
- lvalue (a named object) => borrows through the const-reference overload
- rvalue (a temporary) => taken through the rvalue-reference overload
- std::move result => cast to rvalue, so the mover is selected
- const source => binds the copy overload only; the mover cannot take from it
> explanation: Kinds route calls. Liveness keeps, expiring transfers, const copies.

### section: Rvalue references bind the expiring

An rvalue reference, spelled `T&&`, is a reference that binds expiring values so the moving overload has something to take from. A `const T&` parameter binds anything read-only; a `T&&` parameter binds only what the caller marked transferable: temporaries and `std::move` results. A plain named variable never binds `T&&` directly, which is why the transfer at a call site always spells `std::move`. Binding a temporary to a named `T&&` extends that temporary's life to the reference's life.

```cpp
#include <iostream>
#include <string>
int main() {
    std::string&& r = std::string{"Ada"};
    std::cout << r << '\n';
}
```

This prints `Ada`. The move constructor's `Ticket&& other` parameter works the same way: it only accepts sources the caller offered up, then `std::exchange` does the taking. Constness still bars the door: a `const Ticket&&` source cannot be emptied, so it copies at best (L3-D6).

**Sources:** [cppreference — reference declaration](https://en.cppreference.com/w/cpp/language/reference) · [cppreference — move constructor](https://en.cppreference.com/w/cpp/language/move_constructor)

### quiz:codeorder: Put these lines in the order that forms a minimal move-only ticket.
@id: l1-mover-shape
1. struct Ticket {
2. int handle{-1};
3. Ticket(Ticket&& o) noexcept : handle{std::exchange(o.handle, -1)} {}
4. };
> explanation: Declare the state, then the mover that takes it while emptying the source.

### section: std::move selects the mover; it moves nothing

`std::move` is an expression enabling transfer by casting its argument to an rvalue so overload selection picks the moving overload; it does not itself move any resource. This reuses module 11's transfer term exactly: the cast enables, the constructor or assignment performs. The counters below observe which overload ran; the moved-from object `a` is never read afterward, which is the discipline the contract demands.

```cpp
#include <iostream>
#include <string>
#include <utility>
int copies{0};
int moves{0};
struct Box {
    std::string s;
    explicit Box(std::string t) : s{std::move(t)} {}
    Box(const Box& o) : s{o.s} { ++copies; }
    Box(Box&& o) noexcept : s{std::move(o.s)} { ++moves; }
};
int main() {
    Box a{"Ada"};
    Box b{a};
    Box c{std::move(a)};
    std::cout << copies << ' ' << moves << '\n';
}
```

This prints `1 1`: the lvalue copied, the cast selected the mover. Forgetting `std::move` where transfer was meant silently copies (L3-D3); sprinkling it where elision applied blocks the better optimization (L3-D5). Spell it exactly at transfer sites, nowhere else.

**Sources:** [cppreference — std::move](https://en.cppreference.com/w/cpp/utility/move) · [cppreference — move constructor](https://en.cppreference.com/w/cpp/language/move_constructor)

### quiz:predict: What does the program above print?
@id: l1-move-selects-mover
```cpp
Box a{"Ada"};
Box b{a};
Box c{std::move(a)};
std::cout << copies << ' ' << moves << '\n';
```
- [ ] `0 2`, because every build from a local moves
- [x] `1 1`, because the lvalue copies and only the cast selects the mover
- [ ] `2 0`, because std::move copies twice for safety
> explanation: The cast enables transfer for one call. Unmarked lvalues keep copying.

### section: Moved-from means valid but unspecified

A moved-from standard object is valid but unspecified: destroy it, assign to it, or use only operations its documented contract allows; never assert it holds any particular value, and never read it except under that contract. In particular, a moved-from `std::string` is not promised to be empty. Our `Ticket` is stricter by its own documented contract (`-1`), which is why the lesson's handle traces assert `-1` while every standard-type case below asserts only destination values and counts.

```cpp
#include <iostream>
#include <string>
#include <utility>
int main() {
    std::string a{"Ada"};
    std::string b{std::move(a)};
    a = "Bo";
    std::cout << b << ' ' << a << '\n';
}
```

This prints `Ada Bo`. The destination holds the transferred text; the source was reassigned, which assignment always permits, and only then read. Reading `a` before the reassignment would assert an unspecified value: a test that passes today and fails on another standard library.

**Sources:** [cppreference — std::move](https://en.cppreference.com/w/cpp/utility/move) · [Core Guidelines — a move should leave its source valid](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c64-a-move-operation-should-move-and-leave-its-source-in-a-valid-state)

### quiz:mcq: After `std::string b{std::move(a)};`, which claim is safe?
@id: l1-moved-from-contract
- [ ] `a` is empty; moved-from strings always drain
- [x] `a` is valid: destroy it, assign to it, but assert nothing about its text
- [ ] `a` still holds its old text until the scope ends
> explanation: Valid but unspecified. Reassign or destroy; never read the leftover.

### section: Implicit, defaulted, and deleted special members

The six special members are the default constructor, destructor, copy pair, and move pair. Implicit means the compiler declares them when your declarations leave room: a class with no user-declared copy, move, or destructor gets member-wise copies and moves automatically. `= default` asks for the compiler's version explicitly; `= delete` forbids an operation, so misuse fails at compile time. Two suppression rules matter: declaring a destructor or any copy suppresses the implicit moves, and declaring any move deletes the implicit copies. `std::is_copy_constructible_v<T>` is a compile-time true/false question asking whether `T` can be copy-built.

```cpp
#include <iostream>
#include <type_traits>
struct Plain { int w{0}; };
struct NoCopy {
    NoCopy() = default;
    NoCopy(const NoCopy&) = delete;
    NoCopy& operator=(const NoCopy&) = delete;
    NoCopy(NoCopy&&) = default;
    NoCopy& operator=(NoCopy&&) = default;
};
int main() {
    std::cout << std::is_copy_constructible_v<Plain> << ' '
              << std::is_copy_constructible_v<NoCopy> << ' '
              << std::is_move_constructible_v<NoCopy> << '\n';
}
```

This prints `1 0 1`: `Plain` copies, `NoCopy` refuses twins but still transfers. Deleting copies while defaulting moves is the standard move-only owner shape; the practice `Ticket` uses it with a real registry behind the handle.

**Sources:** [cppreference — copy constructor](https://en.cppreference.com/w/cpp/language/copy_constructor) · [cppreference — move constructor](https://en.cppreference.com/w/cpp/language/move_constructor)

### quiz:mcq: Which declaration forbids twins while keeping transfer?
@id: l1-declared-shapes
- [ ] Declaring only a destructor, which keeps every copy and move
- [x] Deleting the copy pair while defaulting the move pair
- [ ] Declaring only a move constructor, which keeps the implicit copies
> explanation: Deleted copies refuse twins at compile time. A declared move deletes implicit copies anyway.

### section: Rule of Three, Five, Zero

The Rule of Three/Five/Zero says a custom owner defines (or deletes) its copy/move/destructor set deliberately, while classes with only standard members define none. Three is the legacy set (destructor plus copy pair); Five adds the move pair; Zero is the goal: compose `std::string`, `std::vector`, and other self-managing members so every operation is correct with zero handwritten code. Custom special members are a liability: they must all agree, and hand-rolled ones rot when members are added.

```cpp
#include <iostream>
#include <string>
#include <vector>
struct Record {
    int weight{0};
    std::string tag{"S"};
    std::vector<int> stops{};
};
int main() {
    Record a{6, "L", {1, 2}};
    Record b{a};
    Record c{std::move(a)};
    std::cout << b.tag << b.stops.size() << ' ' << c.weight << '\n';
}
```

This prints `L2 6`: copy duplicated, move transferred, no custom code anywhere. `a` is never read after the move, so the test asserts only destinations. When a type truly owns a raw resource, write all five deliberately (or delete what the role forbids); otherwise stay at Zero.

**Sources:** [cppreference — rule of three](https://en.cppreference.com/w/cpp/language/rule_of_three) · [Core Guidelines — avoid default operations when you can](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c20-if-you-can-avoid-defining-default-operations-do)

### quiz:mcq: Why does `Record` need no custom copy, move, or destructor?
@id: l1-zero-wins-default
- [ ] Small classes are exempt from resource rules
- [x] Every member already copies, moves, and destroys itself correctly
- [ ] The compiler skips special members for aggregates
> explanation: Zero works by composition. Each member's own operations combine into correct whole-object ones.

## L2

### section: Defaulted copies duplicate member by member

A defaulted copy runs each member's own copy, in declaration order: integers duplicate, strings deep-copy their text, vectors duplicate their elements. Tracing a copy therefore means tracing each member: after `Record b{a};`, mutating `b.tag` cannot disturb `a.tag`, because the string copy owns separate storage. This is why Rule-of-Zero classes are safe by construction, and why raw owning handles break the pattern (L3-D1).

```cpp
#include <iostream>
#include <string>
struct Record {
    int weight{0};
    std::string tag{"S"};
};
int main() {
    Record a{6, "L"};
    Record b{a};
    b.tag += "!";
    std::cout << a.tag << ' ' << b.tag << '\n';
}
```

This prints `L L!`: the copy owns its own text. Contrast with a raw pointer member, where the defaulted copy would duplicate the address and share one object. Member-wise is correct exactly when every member's own copy is.

**Sources:** [cppreference — copy constructor](https://en.cppreference.com/w/cpp/language/copy_constructor) · [cppreference — rule of three](https://en.cppreference.com/w/cpp/language/rule_of_three)

### quiz:predict: What does the program above print?
@id: l2-memberwise-trace
```cpp
Record a{6, "L"};
Record b{a};
b.tag += "!";
std::cout << a.tag << ' ' << b.tag << '\n';
```
- [ ] `L! L!`, because the copy shares the string storage
- [x] `L L!`, because each member copied independently
- [ ] `L L`, because copies freeze the source against later edits
> explanation: Member-wise copying duplicates the string. Later edits stay per-object.

### section: Transfer moves the handle and clears the source

Tracing a move means following the handle: exactly one live owner before, exactly one after, with the source holding the type's empty marker. The chain below moves twice; each step preserves one live handle and empties its source, so the final owner releases exactly once at scope exit. A factory returning by value exercises the same path: the returned object is built by move construction (or built in place by elision), and the value, not the trip count, is what tests assert.

```cpp
#include <iostream>
#include <utility>
struct Ticket {
    int handle{-1};
    explicit Ticket(int h) : handle{h} {}
    Ticket(Ticket&& other) noexcept : handle{std::exchange(other.handle, -1)} {}
    Ticket(const Ticket&) = delete;
    Ticket& operator=(const Ticket&) = delete;
};
Ticket make(int h) { return Ticket{h}; }
int main() {
    Ticket a{make(7).handle};
    Ticket b{std::move(a)};
    std::cout << b.handle << ' ' << a.handle << '\n';
}
```

This prints `7 -1` whether or not the return elides: the value is guaranteed, the trip is not. Count live handles across scopes in the practice registry; never count constructor calls on the return path.

**Sources:** [cppreference — move constructor](https://en.cppreference.com/w/cpp/language/move_constructor) · [cppreference — copy elision](https://en.cppreference.com/w/cpp/language/copy_elision)

### quiz:predict: What does the program above print?
@id: l2-transfer-trace
```cpp
Ticket a{make(7).handle};
Ticket b{std::move(a)};
std::cout << b.handle << ' ' << a.handle << '\n';
```
- [ ] `7 7`, because the factory copy and the move each duplicate
- [x] `7 -1`, because one value arrives and the move empties its source
- [ ] `-1 -1`, because factory returns arrive empty
> explanation: Values are guaranteed through returns and moves; only the source keeps the empty marker.

### section: Const sources copy; the mover needs mutable

A move needs a mutable source: `Ticket&&` cannot bind anything `const`, so overload selection falls back to the copy for const sources. Wrapping a const object in `std::move` compiles, selects the copy, and silently pays for duplication. This is a cost, not an error: the program is correct, just slower than the author intended. Audit transfer sites for constness before assuming a move ran.

```cpp
#include <iostream>
#include <string>
#include <utility>
int copies{0};
int moves{0};
struct Box {
    std::string s;
    explicit Box(std::string t) : s{std::move(t)} {}
    Box(const Box& o) : s{o.s} { ++copies; }
    Box(Box&& o) noexcept : s{std::move(o.s)} { ++moves; }
};
int main() {
    const Box a{"Ada"};
    Box b{std::move(a)};
    std::cout << copies << ' ' << moves << '\n';
}
```

This prints `1 0`: the mover refused the const source and the copy ran. The fix is not a cast (never strip constness to force a move); it is rethinking why the source is const when transfer was intended, or accepting the copy.

**Sources:** [cppreference — move constructor](https://en.cppreference.com/w/cpp/language/move_constructor) · [cppreference — std::move](https://en.cppreference.com/w/cpp/utility/move)

### quiz:predict: What does the program above print?
@id: l2-const-binds-copy
```cpp
const Box a{"Ada"};
Box b{std::move(a)};
std::cout << copies << ' ' << moves << '\n';
```
- [ ] `0 1`, because std::move always selects the mover
- [x] `1 0`, because the mover cannot bind a const source, so the copy runs
- [ ] `0 0`, because const sources refuse both operations
> explanation: Const bars taking. The cast is legal but the copy answers it.

### section: Elision builds in place, in narrow guaranteed cases

Elision is the compiler building a return value in place, skipping both copy and move. Since C++17 it is guaranteed for prvalues: `return Ticket{7};` builds directly in the caller's object, no move involved. For a named local (`return t;`) elision stays optional: a Named Return Value Optimization the compiler may perform. Tests must therefore assert values, never trip counts or timings; a different compiler or flag may take the other legal path with identical observable values.

```cpp
#include <iostream>
#include <utility>
struct Ticket {
    int handle{-1};
    explicit Ticket(int h) : handle{h} {}
    Ticket(Ticket&& other) noexcept : handle{std::exchange(other.handle, -1)} {}
    Ticket(const Ticket&) = delete;
    Ticket& operator=(const Ticket&) = delete;
};
Ticket make() { return Ticket{7}; }
int main() {
    Ticket t{make()};
    std::cout << t.handle << '\n';
}
```

This prints `7` on every conforming compiler: the guaranteed case needs no mover at all. Note the deleted copy still compiles here, which proves no copy was required; a mandatory copy would have rejected the program.

**Sources:** [cppreference — copy elision](https://en.cppreference.com/w/cpp/language/copy_elision) · [cppreference — move constructor](https://en.cppreference.com/w/cpp/language/move_constructor)

### quiz:mcq: The factory above prints `7` with the copy deleted. What may you assert?
@id: l2-elision-narrow
- [ ] That zero moves ran, on every compiler and flag set
- [x] That the value `7` arrives; the trip count is implementation territory
- [ ] That the destructor ran exactly once for the whole program
> explanation: Guarantee the value. Guaranteed elision covers prvalues; named locals stay optional.

### section: Return by value, without std::move on the local

Return-by-value is correct with or without elision, provided the type can move: the plain `return t;` elides when allowed and otherwise moves from the local automatically. Writing `return std::move(t);` on a named local is the one wrong spelling: it forces a move and inhibits the elision that would have skipped even that. The observable value is identical either way, so the defect is pessimization plus a lost guarantee, caught by reading the return statement, not by running output.

```cpp
#include <iostream>
#include <utility>
struct Ticket {
    int handle{-1};
    explicit Ticket(int h) : handle{h} {}
    Ticket(Ticket&& other) noexcept : handle{std::exchange(other.handle, -1)} {}
    Ticket(const Ticket&) = delete;
    Ticket& operator=(const Ticket&) = delete;
};
Ticket make(bool big) {
    Ticket t{big ? 9 : 4};
    return t;
}
int main() {
    std::cout << make(true).handle << ' ' << make(false).handle << '\n';
}
```

This prints `9 4`: both branches return correct values, elided or moved. Keep the plain return and let the compiler choose the fastest legal trip.

**Sources:** [cppreference — copy elision](https://en.cppreference.com/w/cpp/language/copy_elision) · [Core Guidelines — a move should leave its source valid](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c64-a-move-operation-should-move-and-leave-its-source-in-a-valid-state)

### quiz:mcq: Which return keeps both elision and the move fallback?
@id: l2-return-without-move
- [ ] `return std::move(t);`, which hurries the local out
- [x] `return t;`, which elides when allowed and moves otherwise
- [ ] `return Ticket{t};`, which rebuilds the local explicitly
> explanation: Plain returns stay elidable and still move when they must. Marking blocks elision.

### section: Self-assignment must stay correct

Assignment must stay correct when source and destination are the same object, under the type's documented policy. For copy assignment the `this == &other` early return keeps `a = a;` a no-op. For move assignment our `Ticket` documents the same policy: `a = std::move(same)` keeps its handle, releases nothing, and stays the owner. Trace the order: the identity check runs before any release, so the object's own handle is never destroyed while it is also the source.

```cpp
#include <iostream>
#include <string>
struct Label {
    std::string tag{"S"};
    Label& operator=(const Label& other) {
        if (this == &other) { return *this; }
        tag = other.tag;
        return *this;
    }
};
int main() {
    Label a{"L"};
    a = a;
    std::cout << a.tag << '\n';
}
```

This prints `L`: the self-check returned before any write. Exercise self-move through a named reference (`same`) rather than spelling the object twice, so the runtime path is covered without tripping compiler self-move warnings.

**Sources:** [Core Guidelines — make move assignment safe for self-assignment](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c65-make-move-assignment-safe-for-self-assignment) · [cppreference — copy assignment](https://en.cppreference.com/w/cpp/language/copy_assignment)

### quiz:ordering: Order the checks inside a correct move assignment.
@id: l2-self-assign-trace
1. Test self-move first and return early when source and destination match
2. Release the destination's old state before taking anything new
3. Take the source's state while leaving the source emptied
4. Return `*this` by reference so assignments chain
> explanation: Identity before release, release before take. Any other order loses a handle.

## L3

### section: Shallow owning copies share one resource

When a class owns a raw handle, the implicit copy duplicates the handle value, not the resource: two objects now claim one allocation, and both destructors release it. Releasing one live resource twice is a double-release defect: classify it by reading, under the lifetime rule that each owned resource has exactly one owner at a time. Never execute it for output; a double `delete` is undefined behavior, and running undefined behavior proves nothing. The repairs are a deep copy (duplicate the resource), unique ownership from module 11, or Rule-of-Zero members that manage themselves.

```cpp
#include <iostream>
struct Shallow {
    int* p;
    explicit Shallow(int v) : p{new int{v}} {}
    ~Shallow() { delete p; }
};
int main() {
    Shallow a{6};
    Shallow b{a};
    std::cout << *a.p << ' ' << *b.p << '\n';
}
```

The print shows `6 6` while hiding the defect: one `int`, two owners, and two `delete` runs at scope exit. The output is correct; the ownership is broken. Judge copies by owner counts, never by printed values alone.

**Sources:** [cppreference — copy constructor](https://en.cppreference.com/w/cpp/language/copy_constructor) · [cppreference — rule of three](https://en.cppreference.com/w/cpp/language/rule_of_three)

### quiz:bugspot: A teammate ships the `Shallow` copy above because it prints `6 6`. Which statement identifies the defect?
@id: l3-shallow-owning-copy
```cpp
Shallow a{6};
Shallow b{a};
```
- [ ] The copy is slow because it duplicates the integer twice
- [x] The default copy shares one allocation between two owners, so both destructors release it
- [ ] The copy leaves the source empty, losing the value
> explanation: Shared ownership by accident. Classify the double release; never run it for output.

### section: Move assignment that forgets the old handle

A move assignment that takes the source's handle without releasing the destination's old one abandons a live resource: the old handle becomes unreachable while still counted live, which is a leak. The destination looks right afterward (it holds the new handle), so value checks pass and only the registry counts convict: one live handle too many, one release too few. The repair is the release-before-take order from L2: self-check, release old, take and empty, return `*this`.

```cpp
#include <utility>
struct Ticket {
    int handle{-1};
    explicit Ticket(int h) : handle{h} {}
    Ticket(Ticket&& other) noexcept : handle{std::exchange(other.handle, -1)} {}
    Ticket& operator=(Ticket&& other) noexcept {
        if (this == &other) { return *this; }
        handle = std::exchange(other.handle, -1);
        return *this;
    }
    Ticket(const Ticket&) = delete;
    Ticket& operator=(const Ticket&) = delete;
};
```

With plain integers the loss is invisible (the old `3` just vanishes), which is exactly why the practice owner backs handles with a release-counting registry: there, the forgotten release fails the exactly-once check. Read every move assignment for the release step; a take without a prior release is the leak shape.

**Sources:** [cppreference — move assignment](https://en.cppreference.com/w/cpp/language/move_assignment) · [Core Guidelines — make move assignment safe for self-assignment](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c65-make-move-assignment-safe-for-self-assignment)

### quiz:bugspot: A registry-backed owner assigns into an occupied guard and the old-handle release count never rises. Which statement identifies the defect?
@id: l3-lost-old-handle
```cpp
Ticket& operator=(Ticket&& other) noexcept {
    if (this == &other) { return *this; }
    handle = std::exchange(other.handle, -1);
    return *this;
}
```
- [ ] The self-move check runs too early and blocks real transfers
- [x] The take has no prior release, so the destination's old handle leaks
- [ ] The source is emptied twice, releasing one handle two times
> explanation: Release before take. The new handle looks right while the old one is abandoned.

### section: The accidental copy at the transfer site

The most common copy defect is a missing `std::move` where transfer was intended: passing a local to a by-value sink, or copy-building a destination from a source that is never used again. The program stays correct (copies preserve values) but pays for duplication and, for owners, may refuse to compile or duplicate ownership. Spot it by asking of every expensive parameter: is the source needed afterward? If not, the call site should spell the transfer.

```cpp
#include <iostream>
#include <string>
#include <utility>
int copies{0};
struct Box {
    std::string s;
    explicit Box(std::string t) : s{std::move(t)} {}
    Box(const Box& o) : s{o.s} { ++copies; }
    Box(Box&& o) noexcept : s{std::move(o.s)} {}
};
void store(Box b) { std::cout << b.s << '\n'; }
int main() {
    Box a{"Ada"};
    store(a);
    std::cout << copies << '\n';
}
```

This prints `Ada` then `1`: the sink copied because the call site stayed silent. `store(std::move(a))` would transfer with zero copies, after which `a` is source-only. Counters like this one turn "did it copy?" from a guess into a reading.

**Sources:** [cppreference — std::move](https://en.cppreference.com/w/cpp/utility/move) · [cppreference — copy constructor](https://en.cppreference.com/w/cpp/language/copy_constructor)

### quiz:bugspot: `store(a)` was meant to hand the box over, but the counter prints `1`. Which statement identifies the defect?
@id: l3-accidental-copy
```cpp
Box a{"Ada"};
store(a);
std::cout << copies << '\n';  // prints 1
```
- [ ] The sink must take a reference, because by-value sinks always leak
- [x] The call site never marked the transfer, so the lvalue copied into the sink
- [ ] The move constructor is missing, so every build copies
> explanation: Unmarked lvalues copy. Spell `std::move(a)` where the source is done.

### section: Reading past the moved-from contract

Once an object has been moved from, only its documented operations may be used: for standard types that means destruction, assignment, and contract-specific reads. Branching on the old text, sizing a buffer from it, or printing it as if intact all assert an unspecified value. The repair is structural: treat the source as gone the moment `std::move` names it. Reassign before any read, shrink the source's remaining scope, or take the value from the destination instead.

```cpp
#include <iostream>
#include <string>
#include <utility>
int main() {
    std::string a{"Ada"};
    std::string b{std::move(a)};
    std::cout << b.size() << '\n';
}
```

This prints `3`: the question was asked of the destination, which owns specified text, instead of the source, which owns an unspecified leftover. Any test that reads `a` here encodes one library's accident as a requirement.

**Sources:** [cppreference — std::move](https://en.cppreference.com/w/cpp/utility/move) · [Core Guidelines — a move should leave its source valid](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c64-a-move-operation-should-move-and-leave-its-source-in-a-valid-state)

### quiz:bugspot: A test asserts a moved-from `std::string` prints its old text. It passes locally. Which statement identifies the defect?
@id: l3-moved-from-precondition
```cpp
std::string a{"Ada"};
std::string b{std::move(a)};
check(a == "Ada");  // passes on this library today
```
- [ ] The move failed, because moved-from strings keep their text
- [x] The check asserts an unspecified leftover, so it can fail on any other conforming library
- [ ] The destination is empty, because the source kept the text
> explanation: Valid but unspecified. Ask the destination, reassign the source, or assert nothing.

### section: std::move on a returned local blocks elision

Marking a returned local with `std::move` forces the compiler down the move path and inhibits Named Return Value Optimization: the object that could have been built in place is instead built locally and moved. Values stay correct, so no test catches it; only reading the return statement does. The repair deletes five characters: `return t;` reopens elision while keeping the automatic move for compilers that decline it.

```cpp
#include <utility>
struct Ticket {
    int handle{-1};
    explicit Ticket(int h) : handle{h} {}
    Ticket(Ticket&& other) noexcept : handle{std::exchange(other.handle, -1)} {}
    Ticket(const Ticket&) = delete;
    Ticket& operator=(const Ticket&) = delete;
};
Ticket make(bool big) {
    Ticket t{big ? 9 : 4};
    return std::move(t);
}
```

Both branches still deliver `9` and `4`, which is why this defect survives reviews that only run output. Diagnose it as a stage-and-guarantee matter: the spelling compiles and runs, but surrenders the in-place build. Link-stage assertions only; never the wording of any diagnostic.

**Sources:** [cppreference — copy elision](https://en.cppreference.com/w/cpp/language/copy_elision) · [cppreference — move constructor](https://en.cppreference.com/w/cpp/language/move_constructor)

### quiz:bugspot: `return std::move(t);` delivers correct values on every test. Which statement identifies the defect?
@id: l3-move-blocks-elision
```cpp
Ticket make(bool big) {
    Ticket t{big ? 9 : 4};
    return std::move(t);
}
```
- [ ] The values are wrong whenever elision would have applied
- [x] The mark forces a move and inhibits elision, surrendering the in-place build for identical values
- [ ] The local is destroyed before the caller receives anything
> explanation: Correct values, lost optimization. Plain `return t;` keeps both paths.

### section: Moving from const copies instead

A `std::move` on a const object is a legal no-op of intent: the mover cannot bind, the copy answers, and the program pays full duplication while wearing transfer syntax. The const-rvalue constructor trap is worse: a hand-written `Ticket(const Ticket&&)` compiles, looks like a mover, but cannot empty its source, so it copies the handle and manufactures double ownership. Move sources are always non-const; a const mark on the source side is the tell.

```cpp
#include <iostream>
#include <string>
#include <utility>
int copies{0};
int moves{0};
struct Box {
    std::string s;
    explicit Box(std::string t) : s{std::move(t)} {}
    Box(const Box& o) : s{o.s} { ++copies; }
    Box(Box&& o) noexcept : s{std::move(o.s)} { ++moves; }
};
int main() {
    const Box a{"Ada"};
    Box b{std::move(a)};
    std::cout << copies << ' ' << moves << '\n';
}
```

This prints `1 0`: intent said move, constness said copy. Never answer with a const-cast; answer by questioning why a transfer source was const, and by rejecting any `const T&&` mover in review: a source that cannot be emptied cannot be moved from.

**Sources:** [cppreference — move constructor](https://en.cppreference.com/w/cpp/language/move_constructor) · [cppreference — std::move](https://en.cppreference.com/w/cpp/utility/move)

### quiz:bugspot: A review finds `Box(const Box&&)` declared as the type's mover. Which statement identifies the defect?
@id: l3-const-move-copies
```cpp
struct Box {
    std::string s;
    Box(const Box&& other) : s{other.s} {}
};
```
- [ ] Const movers are rejected by the compiler, so nothing builds
- [x] The const source cannot be emptied, so the "move" copies and can double ownership
- [ ] Const movers run slower but transfer correctly
> explanation: Taking needs mutable. `const T&&` copies while wearing move syntax; delete or repair it.

## L4

### section: Prefer Rule of Zero

Default to composing standard members and writing no special members at all: each member already copies, moves, and destroys itself, so the whole object inherits all six operations with zero handwritten code and zero handwritten defects. Reach for custom operations only when the type owns a raw resource its members cannot express, and then write or delete the full set deliberately. "More control" is not a reason: every handwritten operation is a new way for copies, moves, and destruction to disagree after the next member is added.

```cpp
#include <iostream>
#include <string>
#include <vector>
struct Record {
    int weight{0};
    std::string tag{"S"};
    std::vector<int> stops{};
    int fee() const {
        if (weight <= 0) { return 0; }
        else if (weight <= 5) { return 4; }
        return 9;
    }
};
int main() {
    Record a{6, "L", {1, 2}};
    Record b{a};
    Record c{std::move(a)};
    std::cout << b.fee() << ' ' << c.stops.size() << '\n';
}
```

This prints `9 2`: copies price correctly, moves carry their elements, destruction needs no code. A reviewer asking "where are the special members?" gets one answer: the members already are the special members.

**Sources:** [Core Guidelines — avoid default operations when you can](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c20-if-you-can-avoid-defining-default-operations-do) · [cppreference — rule of three](https://en.cppreference.com/w/cpp/language/rule_of_three)

### quiz:scenario: A teammate adds a hand-written copy to `Record` "for safety". Which defense holds?
@id: l4-rule-of-zero-wins
- [ ] Hand-written copies are always faster than defaulted ones
- [x] The default already copies every member; a partial hand copy rots when members are added
- [ ] Records are too small to need any copy at all
> explanation: Zero is a correctness argument. Custom code must earn its keep against drift.

### section: Custom owners state invariants and a self-move policy

A custom owner earns its five functions by documenting three things where the class is declared: the invariant (what the handle means and which value counts as empty), the release rule (exactly once, at destruction or replacement), and the self-move policy (what `x = std::move(x)` guarantees; ours keeps ownership as a no-op). Reviewers check code against that document; tests pin it. An owner without a written policy has no correct implementation, because "correct" was never defined.

```cpp
#include <utility>
class Ticket {
public:
    // Invariant: handle_ is a live registry id, or -1 when empty.
    // Release rule: the live id releases exactly once, at destruction
    // or before replacement. Self-move policy: no-op, keeps ownership.
    int handle_{-1};
    explicit Ticket(int h) : handle_{h} {}
    Ticket(Ticket&& other) noexcept : handle_{std::exchange(other.handle_, -1)} {}
    Ticket& operator=(Ticket&& other) noexcept {
        if (this == &other) { return *this; }
        handle_ = std::exchange(other.handle_, -1);
        return *this;
    }
    Ticket(const Ticket&) = delete;
    Ticket& operator=(const Ticket&) = delete;
};
```

Every operation above is checkable against the three comment lines: the mover empties (invariant), the assignment releases nothing here because integers need none yet keeps self-move safe (policy), copies are deleted (role). The practice owner upgrades `handle_` to a registry id and the same document still governs.

**Sources:** [Core Guidelines — define or delete copy, move, and destructor together](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c21-if-you-define-or-delete-any-copy-move-or-destructor-function-define-or-delete-them-all) · [Core Guidelines — make move assignment safe for self-assignment](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c65-make-move-assignment-safe-for-self-assignment)

### quiz:scenario: A reviewer asks what `ticket = std::move(ticket)` does. Which defense holds?
@id: l4-owner-invariants-policy
- [ ] It is forbidden by the compiler, so no answer is needed
- [x] The documented policy decides: ours is a no-op that keeps ownership, and the check pins it
- [ ] It always empties the ticket, like every self-assignment
> explanation: Self-move behavior is a policy choice, written down and tested, never assumed.

### section: Valid-but-unspecified is not empty

"Valid but unspecified" describes what the contract withholds, not what the object holds: the object is safely usable through documented operations, while its observable leftovers are deliberately unconstrained so libraries can choose the fastest transfer. "Empty" is one legal leftover among many, which makes emptiness-asserting tests the defect, not the code. Argue from the contract outward: list the allowed operations, test only those, and treat any observed leftover (empty today on this library) as an accident the next update may change.

```cpp
#include <iostream>
#include <string>
#include <utility>
int main() {
    std::string a{"Ada"};
    std::string b{std::move(a)};
    a = "Bo";
    std::cout << b << ' ' << a << '\n';
}
```

This prints `Ada Bo`: the destination's specified text and the source's reassigned text are the only values ever observed. Moving again from `a` before the reassignment would be legal (assignment always works on moved-from objects) but observing the leftover would not be; legality of the operation and observability of the result are separate questions.

**Sources:** [cppreference — std::move](https://en.cppreference.com/w/cpp/utility/move) · [Core Guidelines — a move should leave its source valid](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c64-a-move-operation-should-move-and-leave-its-source-in-a-valid-state)

### quiz:mcq: A teammate's test passes because a moved-from string happens to be empty. What is true?
@id: l4-unspecified-not-empty
- [ ] The test proves the library drains moved-from strings
- [x] The test asserts an unspecified leftover and can break on any conforming update
- [ ] The test is safe because valid implies empty for strings
> explanation: Unspecified is not empty. Allowed operations are testable; leftovers are not.

### section: noexcept moves earn container relocation

Growing containers relocate their elements, and relocation must not lose data if a move throws mid-growth. The standard answer is `std::move_if_noexcept`: elements move when the move is `noexcept` (or when no copy exists to fall back on), otherwise they copy. Marking moves `noexcept` therefore chooses the fast relocation; leaving them throwing while a copy exists silently chooses copying. Destructors similarly never throw: a throwing destructor during cleanup terminates the program, per module 10's destructor rule.

```cpp
#include <iostream>
#include <type_traits>
#include <utility>
#include <vector>
struct Ticket {
    int handle{-1};
    explicit Ticket(int h) : handle{h} {}
    Ticket(Ticket&& other) noexcept : handle{std::exchange(other.handle, -1)} {}
    Ticket& operator=(Ticket&& other) noexcept {
        if (this == &other) { return *this; }
        handle = std::exchange(other.handle, -1);
        return *this;
    }
    Ticket(const Ticket&) = delete;
    Ticket& operator=(const Ticket&) = delete;
};
int main() {
    static_assert(std::is_nothrow_move_constructible_v<Ticket>);
    std::vector<Ticket> v;
    for (int h{1}; h <= 9; ++h) { v.push_back(Ticket{h}); }
    int total{0};
    for (const auto& t : v) { total += t.handle; }
    std::cout << v.size() << ' ' << total << '\n';
}
```

This prints `9 45`: nine move-only tickets survive repeated growth with every value intact, because the `noexcept` move relocates them. The assertion tested is the values after growth, never which relocation path ran; with the copy deleted, any conforming library must move here.

**Sources:** [Core Guidelines — make move operations noexcept](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c66-make-move-operations-noexcept) · [cppreference — move if noexcept](https://en.cppreference.com/w/cpp/utility/move_if_noexcept)

### quiz:predict: What does the program above print?
@id: l4-noexcept-relocates
```cpp
for (int h{1}; h <= 9; ++h) { v.push_back(Ticket{h}); }
int total{0};
for (const auto& t : v) { total += t.handle; }
std::cout << v.size() << ' ' << total << '\n';
```
- [ ] `9 0`, because relocation drains moved-from elements
- [x] `9 45`, because noexcept moves relocate every value intact through growth
- [ ] It fails to compile, because move-only types refuse containers
> explanation: Move-only plus noexcept relocates by move. Values survive; the path is the library's choice.

### section: Choose copy, move, or delete by role

Choose the operation set from the type's role, not from habit. Plain values (`Record`, parcels) copy and move: duplication is meaningful and cheap enough. Unique owners (`Ticket`, guards) move only: copies are deleted so double ownership fails at compile time, moves are `noexcept` so containers relocate. When no single owner exists and sharing is genuinely required, shared ownership is module 13's labeled next step, not this topic's tool. Deleting an operation is a design statement; document which role forced it.

```cpp
#include <iostream>
#include <type_traits>
#include <utility>
struct Ticket {
    int handle{-1};
    explicit Ticket(int h) : handle{h} {}
    Ticket(Ticket&& other) noexcept : handle{std::exchange(other.handle, -1)} {}
    Ticket& operator=(Ticket&& other) noexcept {
        if (this == &other) { return *this; }
        handle = std::exchange(other.handle, -1);
        return *this;
    }
    Ticket(const Ticket&) = delete;
    Ticket& operator=(const Ticket&) = delete;
};
int main() {
    std::cout << std::is_copy_constructible_v<Ticket> << ' '
              << std::is_move_constructible_v<Ticket> << '\n';
}
```

This prints `0 1`: the role (unique owner) compiled into the interface. A file-handle guard, a registry claim, a delivery ticket: one owner, transferable, never twinned.

**Sources:** [Core Guidelines — define or delete copy, move, and destructor together](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c21-if-you-define-or-delete-any-copy-move-or-destructor-function-define-or-delete-them-all) · [cppreference — move constructor](https://en.cppreference.com/w/cpp/language/move_constructor)

### quiz:scenario: Which operation set fits a delivery-ticket guard with exactly one owner?
@id: l4-choose-copy-move-delete
- [ ] Default everything: implicit copies share the ticket safely
- [x] Delete the copy pair, keep noexcept moves, release exactly once in the destructor
- [ ] Delete the moves too, so the ticket can never leave its scope
> explanation: Unique owners transfer but never twin. The deleted copy makes double ownership uncompilable.

### section: Exit task: explain selection without moved-from or elision claims

Explain the selected operations and their guarantees for the owner below without relying on any moved-from leftover or any optional elision: name which operations exist, which are deleted and why, what the source guarantees after each transfer, and what the destination guarantees. Cite only the interface and the documented contract: the moves empty the source to `-1` by this type's own rule, the copies are deleted because twinning would double ownership, and every value below holds on all conforming compilers.

```cpp
#include <iostream>
#include <utility>
struct Ticket {
    int handle{-1};
    explicit Ticket(int h) : handle{h} {}
    Ticket(Ticket&& other) noexcept : handle{std::exchange(other.handle, -1)} {}
    Ticket& operator=(Ticket&& other) noexcept {
        if (this == &other) { return *this; }
        handle = std::exchange(other.handle, -1);
        return *this;
    }
    Ticket(const Ticket&) = delete;
    Ticket& operator=(const Ticket&) = delete;
};
Ticket route(int h) { return Ticket{h}; }
int main() {
    Ticket a{route(6).handle};
    Ticket b{3};
    b = std::move(a);
    std::cout << b.handle << ' ' << a.handle << '\n';
}
```

Work it by hand: the factory value arrives correctly whether or not it elides; the assignment replaces `b`'s old state and empties `a` to this type's documented `-1`. A correct trace with no justification earns partial credit only: name the rule behind each number, and state which claims you refused to make.

**Sources:** [cppreference — move assignment](https://en.cppreference.com/w/cpp/language/move_assignment) · [cppreference — copy elision](https://en.cppreference.com/w/cpp/language/copy_elision)

### quiz:scenario: Which answer proves the exit program above?
@id: l4-exit-copy-move-proof
- [ ] It prints `6 -1` because the moved-from source is always empty and elision always runs
- [x] It prints `6 -1` because this type's contract empties its own source, and the value holds with or without elision
- [ ] It prints `3 6` because assignment keeps the old destination beside the transfer
> explanation: Type contracts and guaranteed values only. No leftover lore, no elision counting.



