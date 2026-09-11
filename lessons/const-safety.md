---
id: const-safety
title: "Const, views, and API contracts in depth"
order: 17
revision: curriculum-v1
layout: interleaved
quiz_policy: objective-coverage
caps: extended
objectives:
  - Tell logical from physical const and use mutable caches that never change answers.
  - Pick const and non-const overloads, as_const, ref-qualified members, and consteval deliberately.
  - Trace overload selection and view lifetimes, including how const sources block moves.
  - Diagnose hidden state changes, escaping references, const_cast writes, and temporary-backed views.
  - Design deep-read-only access and state mutation and lifetime guarantees precisely.
---

## L1

### section: Logical const promises meaning, not frozen bits

A `const` promise is logical: calling the operation must not change what the object means, even if some hidden bookkeeping bit flips underneath. Physical const would freeze every byte; C++ chose the logical promise instead, and the `mutable` keyword marks exactly the members allowed to change inside `const` operations. A const reference borrow (03) is the everyday form: the borrower reads with no copy, and the compiler refuses writes through it.

```cpp
struct Jar {
    int cookies{5};
    int count() const { return cookies; } // reads, changes nothing
};
const Jar j;
std::cout << j.count() << '\n'; // prints 5
```

The `const` after `count` is the entry ticket: only marked member functions run on const objects. Mark every reader `const` from the start.

**Sources:** [cppreference — cv qualifiers](https://en.cppreference.com/w/cpp/language/cv) · [LearnCpp — const class objects and member functions](https://www.learncpp.com/cpp-tutorial/const-class-objects-and-member-functions/)

### quiz:mcq: What does the const mark on a member function promise?
@id: l1-logical-vs-physical
- [ ] Every byte of the object stays frozen during the call
- [x] The call changes nothing the object means to its readers
- [ ] The object becomes safe for any simultaneous use
- [ ] Only const objects may ever be constructed again
> explanation: Const is logical: hidden cache bits may move, but visible answers must not.

### section: mutable caches hide work, never answers

A `mutable` member is a variable the class may update even inside `const` operations. Its one honest job is a cache: expensive work done once, answer replayed after. Two calls through a const handle must return the same answer, and a build counter must show the work happened once. No threads appear here: caches in this topic are single-caller memo tables, nothing more.

```cpp
#include <iostream>
struct Report {
    mutable int builds{0};
    mutable int cached{0};
    mutable bool ready{false};
    int total() const {
        if (!ready) {
            builds = builds + 1;
            cached = 42;
            ready = true;
        }
        return cached;
    }
};
int main() {
    const Report r;
    std::cout << r.total() << '\n' << r.total() << '\n' << r.builds << '\n';
}
```

This prints 42, 42, 1: two const reads, one build. If the second read ever disagreed, the `mutable` would be lying, and L3 names that defect.

**Sources:** [cppreference — cv qualifiers](https://en.cppreference.com/w/cpp/language/cv) · [LearnCpp — const class objects and member functions](https://www.learncpp.com/cpp-tutorial/const-class-objects-and-member-functions/)

### quiz:predict: What does the cached report above print?
@id: l1-mutable-cache
```cpp
const Report r;
std::cout << r.total() << '\n' << r.total() << '\n' << r.builds << '\n';
```
- [ ] 42 0 1, because const calls skip the cache body
- [x] 42 42 1, because the second read replays the stored answer
- [ ] 42 42 2, because each const call rebuilds from scratch
> explanation: The first call builds once; the ready flag replays the answer after.

### section: Overloads can differ by caller constness

A class may offer two member functions with the same name, one `const` and one not. The compiler picks by the caller: a const handle takes the read path, a plain handle takes the write path. Name the paths in output while learning so the pick is visible; real code names them by return type instead (L2 traces this, L4 designs it).

```cpp
#include <iostream>
struct Shelf {
    void tag() const { std::cout << "read\n"; }
    void tag() { std::cout << "write\n"; }
};
int main() {
    Shelf s;
    const Shelf& cs = s;
    s.tag();
    cs.tag();
}
```

This prints `write` then `read`: the same name, two doors, caller constness chooses. A const member function (05) is the read door; the unmarked twin is the write door.

**Sources:** [cppreference — const member functions](https://en.cppreference.com/w/cpp/language/member_functions) · [cppreference — overload resolution](https://en.cppreference.com/w/cpp/language/overload_resolution)

### quiz:predict: What does the two-door shelf above print?
@id: l1-overload-pick
```cpp
Shelf s;
const Shelf& cs = s;
s.tag();
cs.tag();
```
- [ ] read read, because tag never assigns to a member
- [x] write read, because caller constness picks the overload
- [ ] write write, because s itself is not const
> explanation: Plain s takes the write door; the const borrow cs takes the read door.

### section: const on a handle does not const its contents

Const on an owning handle is shallow: it locks the handle (you cannot reseat the pointer or reference member), but the owned object behind it stays as mutable as it was. This is the shallow const of owning handles: `const Box` holding an `int*` still lets the integer change. Deep-read-only access must be designed member by member; it never comes free with one `const`.

```cpp
#include <iostream>
struct Box {
    int* owned;
};
int main() {
    int kilos{4};
    const Box b{&kilos};
    *b.owned = 9; // legal: the handle is const, the owned int is not
    std::cout << kilos << '\n'; // prints 9
}
```

Reading this surprises once and then protects forever: whenever you see a const handle over a pointer member, ask what stops writes to the pointee. Usually nothing, until L4 adds the guard.

**Sources:** [cppreference — cv qualifiers](https://en.cppreference.com/w/cpp/language/cv) · [cppreference — const member functions](https://en.cppreference.com/w/cpp/language/member_functions)

### quiz:mcq: Why does kilos print 9 through a const Box?
@id: l1-shallow-handle
- [ ] The compiler missed the const violation on this input
- [x] Const locks the handle, not the owned object behind it
- [ ] Pointer members are exempt from every const rule
- [ ] kilos was never really an int variable
> explanation: Shallow const: b.owned cannot reseat, but the pointee stays mutable.

### section: as_const borrows const; const returns block moves

`std::as_const` is a tiny helper with one job: it wraps a plain object in a const reference borrow (03) so the call below picks the read overload. Say it in one sentence: `as_const` adds const to the view for this call only. Its mirror pitfall is the const return: handing back a `const` value forces every receiver to copy, because the moving overload needs a non-const source (L2 traces exactly this).

```cpp
#include <iostream>
#include <utility>
struct Shelf {
    void tag() const { std::cout << "read\n"; }
    void tag() { std::cout << "write\n"; }
};
int main() {
    Shelf s;
    std::as_const(s).tag(); // prints read
}
```

Reach for `as_const` when a plain object must take the read door this once. Never return `const` values from factories: the `const` buys no safety and bills a copy on every return.

**Sources:** [cppreference — as_const](https://en.cppreference.com/w/cpp/utility/as_const) · [cppreference — move constructor](https://en.cppreference.com/w/cpp/language/move_constructor)

### quiz:predict: What does the as_const call above print, and why?
@id: l1-as-const-pick
```cpp
Shelf s;
std::as_const(s).tag();
```
- [ ] write, because s itself was never declared const
- [x] read, because as_const lends a const view for this call
- [ ] read, because as_const permanently freezes s
> explanation: as_const borrows const for one call, so overload resolution picks the read door.

### section: Ref-qualified members pick by value category

Overloads can also differ by the caller's value category: `&` serves kept objects (lvalues), `&&` serves temporaries about to die. A label that is kept lends its text; a label that is expiring hands its text over. Move construction and assignment (12) are the famous pair built this way; here the mechanism generalizes to any member.

```cpp
#include <iostream>
#include <string>
struct Label {
    std::string text{"parcel"};
    const std::string& get() const & {
        std::cout << "kept\n";
        return text;
    }
    std::string get() && {
        std::cout << "taken\n";
        return text;
    }
};
int main() {
    Label l;
    l.get();
    Label{}.get();
}
```

This prints `kept` then `taken`: the named object lends, the temporary surrenders. This pairing is also why a const source sometimes refuses to move: a `&&` door never opens for a const caller, so the `const &` door answers instead.

**Sources:** [cppreference — member functions](https://en.cppreference.com/w/cpp/language/member_functions) · [cppreference — overload resolution](https://en.cppreference.com/w/cpp/language/overload_resolution)

### quiz:predict: What does the kept-versus-temporary label above print?
@id: l1-ref-qualified
```cpp
Label l;
l.get();
Label{}.get();
```
- [ ] taken taken, because get always copies the text out
- [x] kept taken, because value category picks the overload
- [ ] kept kept, because both calls read the same member
> explanation: The named lvalue takes the & door; the temporary takes the && door.

### section: consteval forces compile time; constexpr only permits it

A `constexpr` function (16) may run at compile time or at run time; `consteval` forces compile time, every call, no exceptions. `consteval` says "this answer must exist before the program runs"; `constexpr` says "this answer may be precomputed when the inputs are known". Fee bands with fixed inputs are the natural demo: band edges never change, so they can be proven before `main` starts.

```cpp
#include <iostream>
consteval int fee_band(int w) { return w <= 0 ? 0 : 5; }
constexpr int flex_band(int w) { return w <= 0 ? 0 : 5; }
static_assert(fee_band(6) == 5); // proven before the program runs
int main() {
    int w{6};
    std::cout << flex_band(w) << '\n'; // prints 5, computed at run time
}
```

Calling `fee_band` with a run-time variable is refused at compile time: that refusal is the feature, a guarantee the value is truly fixed. `flex_band` accepts the same variable and simply runs later.

**Sources:** [cppreference — consteval](https://en.cppreference.com/w/cpp/language/consteval) · [cppreference — constexpr](https://en.cppreference.com/w/cpp/language/constexpr)

### quiz:mcq: When must each band function above be evaluated?
@id: l1-consteval-forces
- [ ] Both only at run time, because main passes a variable
- [x] fee_band always before the run; flex_band whenever its inputs allow
- [ ] fee_band only when its result feeds a static_assert
- [ ] Neither ever, because band edges are mere documentation
> explanation: consteval forces compile-time evaluation; constexpr permits it but also runs late.

## L2

### section: Trace overload selection across callers

Read each call site and ask two questions: is the caller const, and is it expiring? A plain named object takes the write door, a const borrow takes the read door, and a temporary takes the write door too, because temporaries are not const. Trace the three calls below before checking the output line.

```cpp
#include <iostream>
struct Shelf {
    void tag() const { std::cout << "R"; }
    void tag() { std::cout << "W"; }
};
void show(const Shelf& s) { s.tag(); } // const borrow: read door
int main() {
    Shelf s;
    s.tag();       // plain object: write door
    show(s);       // const borrow: read door
    Shelf{}.tag(); // temporary, not const: write door
}
```

This prints `WRW`. The surprise for most readers is the last letter: expiring is not const, so the temporary walks through the write door.

**Sources:** [cppreference — overload resolution](https://en.cppreference.com/w/cpp/language/overload_resolution) · [cppreference — const member functions](https://en.cppreference.com/w/cpp/language/member_functions)

### quiz:predict: What does the three-caller trace above print?
@id: l2-overload-trace
```cpp
Shelf s;
s.tag();
show(s);
Shelf{}.tag();
```
- [ ] RRR, because tag performs no writes
- [x] WRW, because constness (not lifetime) picks the door
- [ ] WWW, because only the declaration site matters
> explanation: Plain takes write, const borrow takes read, non-const temporary takes write.

### section: Trace view lifetimes against their owners

A string_view borrow (08) is a non-owning text view: it must not outlive its owner. Trace the owner first, then the view. Below, the named string outlives the view, so every read is safe. A view built over a temporary dies with the temporary at the semicolon; L3 classifies that case and refuses to run it.

```cpp
#include <iostream>
#include <string>
#include <string_view>
int main() {
    std::string owner{"parcel"};
    std::string_view view = owner; // borrows while owner lives
    std::cout << view << '\n';     // prints parcel
}
```

The rule to trace by: the view is valid on exactly the lines where the owner is alive. Move the view one line past the owner's death and it dangles; the compiler will not warn you.

**Sources:** [cppreference — basic_string_view](https://en.cppreference.com/w/cpp/string/basic_string_view) · [cppreference — lifetime](https://en.cppreference.com/w/cpp/language/lifetime)

### quiz:predict: What does the owner-backed view above print?
@id: l2-view-lifetime
```cpp
std::string owner{"parcel"};
std::string_view view = owner;
std::cout << view << '\n';
```
- [ ] Nothing, because views need an explicit refresh
- [x] parcel, because the owner outlives every read
- [ ] parcel parcel, because a view duplicates its owner
> explanation: The named owner is alive on the print line, so the borrow reads safely.

### section: A const source selects the copy, not the move

Transfer (11) needs a non-const source: the taking overload `load(Crate&&)` cannot bind a const caller, so a const source falls back to the borrowing overload `load(const Crate&)`. Receiving a `const` return value behaves identically: callers can only borrow from it, never take. Trace which door each call below takes.

```cpp
#include <iostream>
struct Crate {};
void load(const Crate&) { std::cout << "borrow\n"; }
void load(Crate&&) { std::cout << "take\n"; }
const Crate boxed() { return {}; } // const return: borrowers only
int main() {
    const Crate kept;
    load(kept);    // const caller: borrow
    load(Crate{}); // expiring caller: take
    load(boxed()); // const return: borrow
}
```

This prints `borrow`, `take`, `borrow`. The third line is the const-return pitfall made visible: one `const` on the return type silently converts every receiver's take into a borrow.

**Sources:** [cppreference — overload resolution](https://en.cppreference.com/w/cpp/language/overload_resolution) · [cppreference — move constructor](https://en.cppreference.com/w/cpp/language/move_constructor)

### quiz:predict: What does the borrow-versus-take trace above print?
@id: l2-const-source-copies
```cpp
const Crate kept;
load(kept);
load(Crate{});
load(boxed());
```
- [ ] take take take, because every argument expires after the call
- [x] borrow take borrow, because const callers cannot enter the && door
- [ ] borrow borrow borrow, because load never takes ownership
> explanation: Const callers bind only the const& door; only the plain temporary takes.

## L3

### section: mutable must not change answers

A `mutable` member that alters visible results is a defect wearing a cache costume. Below, a "reader" returns a different answer on every const call: the first read says 1, the second says 2. Classify by reading: same object, same const call, different answers means the `mutable` hides meaningful state, not bookkeeping. The repair replays one stored answer, as L1 taught.

```cpp
#include <iostream>
struct Counter {
    mutable int calls{0};
    int next() const {
        calls = calls + 1;
        return calls; // visible change through a const door
    }
};
int main() {
    const Counter c;
    std::cout << c.next() << '\n' << c.next() << '\n'; // prints 1 then 2
}
```

This runs and prints 1 then 2: defined behavior, dishonest API. The control below answers 7 twice. Demand answer-stability from every const operation; audit any counter that lives behind `mutable`.

**Sources:** [cppreference — cv qualifiers](https://en.cppreference.com/w/cpp/language/cv) · [LearnCpp — const class objects and member functions](https://www.learncpp.com/cpp-tutorial/const-class-objects-and-member-functions/)

### quiz:bugspot: The reader should answer 7 twice, but the program prints 1 then 2. Which statement identifies the defect?
@id: l3-mutable-visible-change
```cpp
mutable int calls{0};
int next() const {
    calls = calls + 1;
    return calls;
}
```
- [ ] calls should be a plain member so the compiler freezes it
- [x] mutable hides a visible state change; return one stored answer instead
- [ ] const methods must never mention any member variable
- [ ] The second call replays a stale cache and must rebuild
> explanation: Same const call, different answers: the mutable member is meaning, not bookkeeping.

### section: A const method that hands out mutation

Shallow const turns dangerous when a const method returns a non-const handle to member state: any const borrower can then rewrite the object. Below, `slot()` is marked const yet hands out a mutable reference to the owned integer, and the caller sets it to 9 through a const crate. Classify by reading: the `const` on the method guards nothing, because the returned reference outlives the call unguarded.

```cpp
#include <iostream>
struct Crate {
    int* kilos;
    int& slot() const { return *kilos; } // escapes: mutable ref from a const door
};
int main() {
    int k{4};
    const Crate c{&k};
    c.slot() = 9;
    std::cout << k << '\n'; // prints 9
}
```

This runs and prints 9: defined, because the integer itself was never const, but the API lied. The repair returns `const int&`: borrowers read, and any write attempt is refused at compile time.

**Sources:** [cppreference — const member functions](https://en.cppreference.com/w/cpp/language/member_functions) · [cppreference — cv qualifiers](https://en.cppreference.com/w/cpp/language/cv)

### quiz:bugspot: The crate is const, yet k becomes 9. Which statement identifies the defect?
@id: l3-escaping-reference
```cpp
int& slot() const { return *kilos; }
const Crate c{&k};
c.slot() = 9;
```
- [ ] slot forgot the mutable keyword on its return type
- [x] slot escapes a mutable reference, so the const mark guards nothing; return const int&
- [ ] c should have been declared without const to allow reading
- [ ] References returned from methods always dangle
> explanation: A mutable handle outlives the const call, so borrowers rewrite the object.

### section: const_cast cannot unmake a truly const object

`const_cast` removes const from a view. That is legal only when the underlying object was never const: a const view of a plain variable may be written back through the cast. Writing to a truly const object through the cast is undefined behavior: classify it by reading the object's birth (declared `const`), and never run it for output. Say it in one sentence: the cast changes the view, never the object's nature.

```cpp
#include <iostream>
void bump(int& v) { v = v + 1; }
int main() {
    int kilos{4};
    const int& view = kilos;      // const view, plain object
    bump(const_cast<int&>(view)); // legal: kilos itself is not const
    std::cout << kilos << '\n';   // prints 5
}
```

This runs and prints 5. Its evil twin declares `const int kilos{4};` and writes through the same cast: that twin is classified, never compiled for output, because the write has no defined result to observe.

**Sources:** [cppreference — const_cast conversion](https://en.cppreference.com/w/cpp/language/const_cast) · [cppreference — cv qualifiers](https://en.cppreference.com/w/cpp/language/cv)

### quiz:bugspot: A teammate writes through a const_cast to a truly const object and it "works". Which statement is correct?
@id: l3-const-cast-write
```cpp
const int limit{4};
bump(const_cast<int&>(limit)); // classified: never run
```
- [ ] It is safe, because const_cast is compiler-approved for this
- [x] It is undefined: the cast changes the view, never the object's const nature
- [ ] It is safe on weekdays but not in optimized builds
- [ ] It merely needs a mutable keyword on limit to become defined
> explanation: Writing a truly const object through any cast is undefined; observed output proves nothing.

### section: Views over temporaries dangle

A temporary-backed view is diagnosed and refused: the temporary dies at the end of the full expression, so any view kept past the semicolon dangles. Classify by reading: find the temporary's death line, then check every later read against it. Never run the dangling read for output. The repair refuses the call at compile time with a deleted overload, revisiting the 03/08 borrow rules by link: a const reference borrow extends a temporary's life, but a view taken from it does not inherit that safety.

```cpp
#include <iostream>
#include <string>
#include <string_view>
void label(std::string_view v) { std::cout << v << '\n'; }
void label(std::string&&) = delete; // temporaries refused at compile time
int main() {
    std::string owner{"parcel"};
    label(owner); // prints parcel: named owner outlives the call
}
```

Without the deleted overload, `label(std::string{"parcel"})` would compile and read safely only inside the call; any version that stores the view dangles. Deleting the `&&` overload turns a lifetime defect into a compile refusal.

**Sources:** [cppreference — lifetime](https://en.cppreference.com/w/cpp/language/lifetime) · [cppreference — basic_string_view](https://en.cppreference.com/w/cpp/string/basic_string_view)

### quiz:bugspot: A stored view reads a temporary after its semicolon. Which statement identifies the defect and the repair?
@id: l3-temporary-view
```cpp
std::string_view kept = std::string{"parcel"}; // classified: never run past this line
```
- [ ] string_view copies text, so the fix is a larger view buffer
- [x] The temporary dies at the semicolon, so kept dangles; delete the && overload to refuse such calls
- [ ] The temporary lives until main ends, so any read is safe
- [ ] as_const would extend the temporary past the semicolon
> explanation: Temporary-backed views dangle at the semicolon; refuse them at compile time.

## L4

### section: Design deep-read-only access where required

Shallow const is the default; deep-read-only is a design decision. Where callers must truly not mutate, return const references to member state, mark every reader const, and keep the one mutating path behind a separate non-const door. The manifest below lends its item list read-only while totaling fees through const calls only; the fixed fee bands (0 up to non-positive, 4 through 5, 9 above) ride inside a const method.

```cpp
#include <iostream>
#include <vector>
struct Manifest {
    std::vector<int> weights{0, 5, 6};
    const std::vector<int>& items() const { return weights; } // deep read-only
    int total() const {
        int sum{0};
        for (int w : weights) {
            sum += (w <= 0 ? 0 : (w <= 5 ? 4 : 9));
        }
        return sum;
    }
};
int main() {
    const Manifest m;
    std::cout << m.items().size() << '\n' << m.total() << '\n'; // prints 3 then 13
}
```

State the guarantee out loud: "through a const Manifest, weights are readable and unreachable for writes." If any accessor returns a mutable handle, the sentence is false and the design fails review.

**Sources:** [cppreference — const member functions](https://en.cppreference.com/w/cpp/language/member_functions) · [cppreference — cv qualifiers](https://en.cppreference.com/w/cpp/language/cv)

### quiz:scenario: A teammate's const manifest still allows weight edits through items(). Which feedback defends the deep-read-only design?
@id: l4-deep-readonly
- [ ] Mark the manifest mutable so borrowers stop complaining
- [x] Return const vector<int>& from a const items(): readable and unreachable for writes
- [ ] Return a fresh copy on every call and drop the const marks
- [ ] Hand out int& slots so borrowers can fix mistakes faster
> explanation: Deep-read-only means const handles on member state, not copies or escapes.

### section: const is not a synchronization guarantee

Const promises no meaningful change through this path; it promises nothing about other paths acting at the same time. The language itself allows change through const doors: `mutable` caches update, shallow handles expose mutable pointees, and opened views keep reading while others write. So const alone can never stand in for shared-access protection. Caches in this topic stay single-caller for exactly this reason. The labeled next step is topic 20 (Threads and synchronization), which designs the missing protection; nothing here assumes it.

```cpp
#include <iostream>
struct Jar {
    mutable int reads{0};
    int count() const {
        reads = reads + 1; // legal through const: proof const never meant exclusive
        return 7;
    }
};
int main() {
    const Jar j;
    std::cout << j.count() << '\n'; // prints 7
}
```

Read the method body as the argument: a const operation that assigns to a member compiles by design, so no reader may treat const as "nobody else is changing this." State sharing rules separately, in the threading topic, not here.

**Sources:** [cppreference — cv qualifiers](https://en.cppreference.com/w/cpp/language/cv) · [cppreference — const member functions](https://en.cppreference.com/w/cpp/language/member_functions)

### quiz:scenario: A review claims a const cache needs no protection because const means frozen. Which reply is correct?
@id: l4-const-not-synchronization
- [ ] Agree: the compiler serializes all const calls automatically
- [x] Disagree: const allows mutable and shallow change, so sharing rules belong to topic 20
- [ ] Agree for reads but add mutable to every shared member
- [ ] Disagree: delete every const mark so the sharing is visible
> explanation: Const governs meaning through one path, never simultaneous access; protection is a topic-20 design.

### section: Exit task: state the guarantees

Audit this unseen checkout API end to end and write its guarantee table: for each operation, state exactly what may mutate, what may only read, and how long every borrowed view stays valid. The fee bands are fixed (0, 4, 9 at the usual edges); the whole cart is reached through a const borrow, and the item list it lends must be unreachable for writes.

```cpp
#include <iostream>
#include <vector>
struct Cart {
    std::vector<int> weights{0, 5, 6};
    const std::vector<int>& items() const { return weights; }
    int total() const {
        int sum{0};
        for (int w : weights) {
            sum += (w <= 0 ? 0 : (w <= 5 ? 4 : 9));
        }
        return sum;
    }
};
int checkout(const Cart& c) { return c.total(); }
int main() {
    const Cart c;
    std::cout << checkout(c) << '\n' << c.items().size() << '\n'; // prints 13 then 3
}
```

Deliver three lines: (1) the exact output with the fee math per weight (0, 4, 9); (2) one sentence per operation naming its mutation and borrow guarantees; (3) the lifetime bound on the `items()` view (valid while the cart lives, never past it). Precision, not adjectives, earns full credit: "const" alone is never an acceptable guarantee statement.

**Sources:** [cppreference — const member functions](https://en.cppreference.com/w/cpp/language/member_functions) · [cppreference — lifetime](https://en.cppreference.com/w/cpp/language/lifetime)

### quiz:scenario: Which guarantee table proves the checkout above?
@id: l4-exit-guarantees
- [ ] Everything is const, so nothing can change and views live forever
- [x] total/checkout read only; items() lends a view valid while the cart lives; output 13 then 3
- [ ] Output 13 proves the cart is deeply frozen on all paths
- [ ] items() copies the weights, so the view needs no lifetime bound
> explanation: Name per-operation mutation rights plus the view's lifetime bound; output alone proves nothing.
