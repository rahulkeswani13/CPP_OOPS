---
id: containers
title: "Sequences, text, and standard container use"
order: 19
revision: curriculum-v1
layout: interleaved
quiz_policy: objective-coverage
caps: extended
objectives:
  - Use vector, array, and string through the library's template syntax with auto locals.
  - Trace growth, copies, traversal, and reserve versus resize on nested sequences.
  - Diagnose bounds, signed-boundary, invalidation, empty-sequence, and decay defects.
  - Choose vector or fixed-size array and defend standard owners over manual sequences.
  - Build inventory storage searched with ordinary loops over empty, duplicate, and large inputs.
---

## L1

### section: vector names a resizable owner you use, not author

`std::vector<int>` names the library's sequence-of-`int` type: writing `vector<T>` uses the template syntax without authoring a template of your own. (Authoring new templates is a module-16 job, named here once and never used.) A vector owns its elements, grows with `push_back`, and reports how many exist through `size()`. `auto` asks the compiler to fill in a local's type from its starting value, so `auto n = store.size();` keeps the count's true type without spelling it. Indexing with `store[i]` visits the element at position `i`, starting from 0.

```cpp
#include <iostream>
#include <vector>
int main() {
    std::vector<int> store{0, 5, 6};
    store.push_back(4);
    auto n = store.size();
    std::cout << n << ' ' << store[2] << '\n';
}
```

Three starting weights plus one push make `size()` 4, and position 2 still holds 6.

**Sources:** [cppreference — std::vector](https://en.cppreference.com/w/cpp/container/vector) · [cppreference — vector push_back](https://en.cppreference.com/w/cpp/container/vector/push_back)

### quiz:mcq: Which statement about the store above is true?
@id: l1-vector-use
- [ ] `vector<int>` authors a new template, and `auto` delays the type choice until the first call
- [x] `vector<int>` uses the library template syntax, and `auto` fills the type from the starting value
- [ ] `push_back` books empty room without adding an element, so the size stays 3
> explanation: Use the syntax, never author it here; push_back adds, auto deduces from the initializer.

### section: Strings carry text with size, indexing, and appending

A `std::string` is the owning sequence for text: `size()` counts its characters, `tag[i]` visits one, `+=` appends, and `==` compares whole contents. Appending never touches the stored characters except by adding at the end, so earlier positions keep their letters. Comparing with `==` answers on the full text, not on one character.

```cpp
#include <iostream>
#include <string>
int main() {
    std::string tag{"rope"};
    tag += "-L";
    std::cout << tag << ' ' << tag.size() << ' ' << tag[0] << '\n';
}
```

This prints `rope-L 6 r`: the appended text, six characters, and the kept first letter.

**Sources:** [cppreference — std::basic_string](https://en.cppreference.com/w/cpp/string/basic_string) · [cppreference — string append](https://en.cppreference.com/w/cpp/string/basic_string/append)

### quiz:predict: What does the program above print?
@id: l1-string-ops
```cpp
#include <iostream>
#include <string>
int main() {
    std::string tag{"rope"};
    tag += "-L";
    std::cout << tag << ' ' << tag.size() << ' ' << tag[0] << '\n';
}
```
- [ ] `rope 4 r`, because `+=` on a string replaces the last character
- [x] `rope-L 6 r`, because appending adds two characters and keeps the first
- [ ] `rope-L 5 L`, because `size()` skips the dash and `[0]` reads the end
> explanation: Append adds at the end only; size counts every character including the dash.

### section: array fixes its length at compile time

`std::array<int, 3>` is a fixed-size sequence: the 3 is part of the type, set when the program is written, and no call can grow or shrink it. There is no `push_back`; every element exists from construction, each reachable by index. `size()` still reports how many exist, so the same reading loops work on both kinds of sequence.

```cpp
#include <array>
#include <iostream>
int main() {
    std::array<int, 3> bands{0, 4, 9};
    std::cout << bands.size() << ' ' << bands[2] << '\n';
}
```

This prints `3 9`: three slots fixed by the type, last slot holding 9.

**Sources:** [cppreference — std::array](https://en.cppreference.com/w/cpp/container/array) · [cppreference — array at](https://en.cppreference.com/w/cpp/container/array/at)

### quiz:predict: What does the program above print?
@id: l1-array-fixed
```cpp
#include <array>
#include <iostream>
int main() {
    std::array<int, 3> bands{0, 4, 9};
    std::cout << bands.size() << ' ' << bands[2] << '\n';
}
```
- [ ] `0 0`, because a fixed array starts empty until something is pushed
- [ ] `3 0`, because every slot must be written before any can be read
- [x] `3 9`, because all three slots exist from construction with the given values
> explanation: Fixed means all slots exist at once; size is 3 and position 2 holds 9.

### section: size counts elements, capacity counts room

Size is how many elements exist; capacity is how many fit before the next growth. `size_t` is the unsigned element-count and index type: loop variables meeting `size()` should be `size_t`, never plain `int`. A range-for visits every element of a whole sequence without an index. Spelling the element `auto&` names each element itself, so writes through it land in the sequence; plain `auto` would silently work on a copy.

```cpp
#include <iostream>
#include <vector>
int main() {
    std::vector<int> weights{0, 5, 6};
    weights.reserve(10);
    for (auto& w : weights) {
        w = w + 1;
    }
    std::cout << weights.size() << ' ' << (weights.capacity() >= 10) << ' ' << weights[2] << '\n';
}
```

Reserving never adds elements, so this prints `3 1 7`: three elements, room for ten confirmed, last weight raised by one through its reference.

**Sources:** [cppreference — std::vector](https://en.cppreference.com/w/cpp/container/vector) · [cppreference — vector reserve](https://en.cppreference.com/w/cpp/container/vector/reserve) · [cppreference — range-based for](https://en.cppreference.com/w/cpp/language/range-for)

### quiz:predict: What does the program above print?
@id: l1-size-capacity
```cpp
#include <iostream>
#include <vector>
int main() {
    std::vector<int> weights{0, 5, 6};
    weights.reserve(10);
    for (auto& w : weights) {
        w = w + 1;
    }
    std::cout << weights.size() << ' ' << (weights.capacity() >= 10) << ' ' << weights[2] << '\n';
}
```
- [ ] `10 1 7`, because reserving ten adds elements up to the booked room
- [x] `3 1 7`, because reserve books room only and `auto&` edits the elements in place
- [ ] `3 1 6`, because `auto&` still copies each element before adding
> explanation: Reserve changes capacity, not size; a reference spells the element itself, so the write sticks.

### section: C arrays decay, so read them but never author them

A C array such as `int bins[3]` carries no owner and no `size()`. Worse, passed to a function it degrades to a pointer and loses its length: this is C-array decay, and it is recognition-only vocabulary in this course. Read a legacy signature such as `int legacy_total(const int* weights, int n)` as "a pointer plus a separate count", and write every new sequence as a `vector`, `array`, or `string`.

```cpp
#include <iostream>
int legacy_total(const int* weights, int n) {
    int sum{0};
    for (int i{0}; i < n; ++i) {
        sum = sum + weights[i];
    }
    return sum;
}
int main() {
    int bins[3]{0, 5, 6};
    std::cout << legacy_total(bins, 3) << '\n';
}
```

The call compiles because `bins` decays to a pointer, and the separate 3 is the only thing that knows the length. This prints 11.

**Sources:** [cppreference — array declaration and decay](https://en.cppreference.com/w/cpp/language/array) · [cppreference — pointer declaration](https://en.cppreference.com/w/cpp/language/pointer)

### quiz:mcq: A teammate writes a new helper taking `int bins[3]`. Which statement holds?
@id: l1-decay-recognition
- [ ] The callee sees a three-element array, so no count parameter is needed
- [x] The parameter degrades to a pointer, so the length is lost and new code must use vector, array, or string
- [ ] The decay copies all three elements, so the callee cannot change the caller's data
> explanation: Decay keeps the address and drops the length; recognition only, never a pattern to copy.

## L2

### section: Growth appends at the end while copies keep their own elements

Each `push_back` appends one element at the end and raises `size()` by exactly one; earlier elements keep their positions and values. Copying a vector duplicates its elements: the copy is a second owner, so pushes into one side never change the other side's `size()`. Passing a vector by value into a function copies it the same way, which is why readers borrow with a const reference instead.

```cpp
#include <iostream>
#include <vector>
int main() {
    std::vector<int> weights{0, 5};
    std::vector<int> snapshot{weights};
    weights.push_back(6);
    std::cout << weights.size() << ' ' << snapshot.size() << ' ' << weights[2] << '\n';
}
```

This prints `3 2 6`: the grown original holds three, the snapshot keeps two, and the newcomer sits at the end.

**Sources:** [cppreference — std::vector](https://en.cppreference.com/w/cpp/container/vector) · [cppreference — vector push_back](https://en.cppreference.com/w/cpp/container/vector/push_back)

### quiz:predict: What does the program above print?
@id: l2-growth-copies
```cpp
#include <iostream>
#include <vector>
int main() {
    std::vector<int> weights{0, 5};
    std::vector<int> snapshot{weights};
    weights.push_back(6);
    std::cout << weights.size() << ' ' << snapshot.size() << ' ' << weights[2] << '\n';
}
```
- [ ] `3 3 6`, because the copy shares its elements with the original
- [x] `3 2 6`, because the copy owns its own duplicates and misses the later push
- [ ] `2 2 5`, because pushing to a copied-from vector reuses the snapshot's room
> explanation: A copy is a second owner; growth on one side never reaches the other.

### section: Nested sequences read through borrowed views of each row

A `vector<vector<int>>` is a sequence of sequences: the outer index picks a row, the inner index picks inside that row. Nested range-for loops walk every cell, and borrowing each row with `const auto&` reads without copying. A const reference borrow reads with no copy while the compiler refuses writes through it, so a reporting pass over the table copies nothing.

```cpp
#include <iostream>
#include <vector>
int zone_total(const std::vector<std::vector<int>>& zones) {
    int sum{0};
    for (const auto& row : zones) {
        for (const auto& w : row) {
            sum = sum + w;
        }
    }
    return sum;
}
int main() {
    const std::vector<std::vector<int>> zones{{0, 5}, {6}};
    std::cout << zone_total(zones) << '\n';
}
```

The walk visits 0, 5, then 6, printing 11 with no copy of any row.

**Sources:** [cppreference — std::vector](https://en.cppreference.com/w/cpp/container/vector) · [cppreference — range-based for](https://en.cppreference.com/w/cpp/language/range-for)

### quiz:predict: What does the program above print?
@id: l2-nested-const
```cpp
#include <iostream>
#include <vector>
int zone_total(const std::vector<std::vector<int>>& zones) {
    int sum{0};
    for (const auto& row : zones) for (const auto& w : row) sum = sum + w;
    return sum;
}
int main() {
    const std::vector<std::vector<int>> zones{{0, 5}, {6}};
    std::cout << zone_total(zones) << '\n';
}
```
- [ ] 5, because the inner loop restarts the sum on every row
- [ ] 6, because `const auto&` skips the first row it cannot write to
- [x] 11, because every cell of every row is visited exactly once without copying
> explanation: Outer picks the row, inner picks the cell; borrowing reads each value once.

### section: reserve books room while resize rewrites the census

`reserve(n)` grows capacity without adding elements: `size()` is unchanged and no new value exists to read. `resize(n)` changes the size and the element count: growing appends default-built elements (`""` for strings, 0 for ints), shrinking drops elements from the end. Confusing the two either invents labels that were never received or walks past room that holds nothing.

```cpp
#include <iostream>
#include <string>
#include <vector>
int main() {
    std::vector<std::string> labels{};
    labels.reserve(2);
    std::cout << labels.size() << ' ' << (labels.capacity() >= 2) << '\n';
    labels.resize(2);
    std::cout << labels.size() << ' ' << labels[0].empty() << '\n';
}
```

This prints `0 1` then `2 1`: booking adds nothing, while resizing adds two empty strings.

**Sources:** [cppreference — vector reserve](https://en.cppreference.com/w/cpp/container/vector/reserve) · [cppreference — vector resize](https://en.cppreference.com/w/cpp/container/vector/resize)

### quiz:predict: What does the program above print?
@id: l2-reserve-resize
```cpp
#include <iostream>
#include <string>
#include <vector>
int main() {
    std::vector<std::string> labels{};
    labels.reserve(2);
    std::cout << labels.size() << ' ' << (labels.capacity() >= 2) << '\n';
    labels.resize(2);
    std::cout << labels.size() << ' ' << labels[0].empty() << '\n';
}
```
- [ ] `2 1` then `2 1`, because booking room and adding elements are the same call
- [x] `0 1` then `2 1`, because reserve touches capacity only while resize adds default elements
- [ ] `0 0` then `4 0`, because reserve promises nothing and resize doubles
> explanation: Room is not content: reserve leaves size at 0, resize moves it to 2 with empty strings.

## L3

### section: Unchecked indexing trusts you, so guard first

`v[i]` performs no bounds checking: reading outside the size is undefined behavior, classified here and never executed for output. `v.at(i)` checks and reports the failure through an exception object, whose handling belongs to module 10 (named once as the next step, never used here). `front()` and `back()` need a living element too, so every use starts with an `empty()` guard or a comparison against `size()`.

```cpp
#include <iostream>
#include <vector>
int first_or(const std::vector<int>& v, int fallback) {
    if (v.empty()) {
        return fallback;
    }
    return v.front();
}
int main() {
    const std::vector<int> full{0, 5, 6};
    const std::vector<int> none{};
    std::cout << first_or(full, -1) << ' ' << first_or(none, -1) << ' ' << full.at(2) << '\n';
}
```

Guarded reads stay inside the size, printing `0 -1 6`: first element, fallback, and checked access at position 2.

**Sources:** [cppreference — std::vector](https://en.cppreference.com/w/cpp/container/vector) · [cppreference — vector at](https://en.cppreference.com/w/cpp/container/vector/at)

### quiz:bugspot: A teammate ships `int first(const std::vector<int>& v) { return v.front(); }` and calls it on every cart, including empty ones. Which statement identifies the defect?
@id: l3-bounds-check
```cpp
#include <vector>
int first(const std::vector<int>& v) {
    return v.front();
}
```
- [ ] `front()` is slow on small carts, so the fix is caching the size beside it
- [x] An empty cart has no first element, so the call must guard with `empty()` before visiting `front()`
- [ ] `front()` returns a copy, so the fix is returning `v[0]` to borrow instead
> explanation: No element, no visit: the guard decides before front ever runs.

### section: Signed loop variables smuggle a boundary defect

Comparing a plain `int i` against `v.size()` mixes a signed value with an unsigned count, inviting warnings and wrap-around at the boundaries. The repair is boring on purpose: declare the loop variable `size_t`, or drop the index entirely for a range-for. The walk below stays inside the size on every input, including the empty store, which runs zero laps with no special case.

```cpp
#include <iostream>
#include <vector>
int fee(int w) {
    return w <= 0 ? 0 : (w <= 5 ? 4 : 9);
}
int total_fee(const std::vector<int>& weights) {
    int sum{0};
    for (std::size_t i{0}; i < weights.size(); ++i) {
        sum = sum + fee(weights[i]);
    }
    return sum;
}
int main() {
    const std::vector<int> weights{0, 5, 6};
    const std::vector<int> none{};
    std::cout << total_fee(weights) << ' ' << total_fee(none) << '\n';
}
```

The bands total 0 + 4 + 9, printing `13 0`.

**Sources:** [cppreference — std::vector](https://en.cppreference.com/w/cpp/container/vector) · [cppreference — range-based for](https://en.cppreference.com/w/cpp/language/range-for)

### quiz:bugspot: A teammate writes `for (int i{0}; i < weights.size(); ++i)` and the build warns at the comparison. Which statement identifies the defect?
@id: l3-signed-boundary
```cpp
#include <vector>
int fee(int w) {
    return w <= 0 ? 0 : (w <= 5 ? 4 : 9);
}
int total_fee(const std::vector<int>& weights) {
    int sum{0};
    for (int i{0}; i < weights.size(); ++i) {
        sum = sum + fee(weights[i]);
    }
    return sum;
}
```
- [ ] The loop reads one element too few, so the fix is `<=` against the size
- [x] A signed counter meets an unsigned count at the boundary, so the counter must be `size_t` or the loop a range-for
- [ ] The fee helper takes `int`, so the fix is casting `size()` down to `int` at the bound
> explanation: Signed against unsigned is the defect; the unsigned index or index-free loop removes it.

### section: Growth can relocate elements, so re-acquire references after it

Invalidation is this module's standing rule: after growth-class operations such as `push_back`, existing element references may dangle, so re-acquire after any possibly-growing call. The defect below is classified, never executed: holding `first` across the push and then reading it has no defined answer once the vector relocates. The repair reads through a fresh index after the growth, which always names the current element.

```cpp
#include <iostream>
#include <vector>
int main() {
    std::vector<int> weights{0, 5};
    weights.push_back(6);
    std::size_t first_pos{0};
    std::cout << weights[first_pos] << ' ' << weights.size() << '\n';
}
```

Re-acquiring after the push prints `0 3`: the element is named at its current home, after growth finished.

**Sources:** [cppreference — vector push_back](https://en.cppreference.com/w/cpp/container/vector/push_back) · [cppreference — std::vector](https://en.cppreference.com/w/cpp/container/vector)

### quiz:scenario: A review finds `int& first = weights[0]; weights.push_back(6); log(first);`. Which feedback holds?
@id: l3-invalidation
```cpp
#include <vector>
void log(int);
int main() {
    std::vector<int> weights{0, 5};
    int& first = weights[0];
    weights.push_back(6);
    log(first);
}
```
- [ ] Ship it: references track their element across growth, so the log reads 0
- [ ] Guard it: an `empty()` check before the push keeps the reference alive
- [x] Repair it: the push may relocate the elements, so re-acquire after growth and never read a possibly-dangling reference
> explanation: Growth ends every outstanding element reference; name the element again after the push.

### section: Empty sequences and decayed lengths fail the same way: silently

Two defects share one shape: trusting a length nobody holds. An empty vector still answers `size() == 0`, so index 0 and `front()` have no element behind them. A decayed C-array parameter never knew its length at all, so `sizeof` on it measures the pointer, not the row. Match each guard to the trust it replaces: the check runs before the visit, never after.

**Sources:** [cppreference — std::vector](https://en.cppreference.com/w/cpp/container/vector) · [cppreference — array declaration and decay](https://en.cppreference.com/w/cpp/language/array)

### quiz:matching: Match each guard to what it replaces
@id: l3-empty-decay
- `empty()` before `front()` or `back()` => trust that a vector always has a first element
- Comparing the index against `size()` => trust that position 0 exists on every cart
- Passing the length beside a C-array pointer => trust that a decayed parameter remembers its row
> explanation: Every visit needs a held length: the guard states it, the visit uses it.

## L4

### section: Fix the length at compile time or grow it at run time, never both

Choose `vector` when the count is known only at run time: carts gain and lose rows while the program runs. Choose `std::array` when the count is fixed by the problem itself, such as the three fee bands 0, 4, 9: the length sits in the type and no growth path can surprise a reader. A fixed count stored in a vector invites resize-then-push doubling; a growing intake forced into an array invites overflow-by-construction. Name the count's source, then the container follows.

```cpp
#include <array>
#include <iostream>
#include <vector>
int main() {
    const std::array<int, 3> bands{0, 4, 9};
    std::vector<int> intake{0, 5};
    intake.push_back(6);
    std::cout << bands.size() << ' ' << intake.size() << '\n';
}
```

The bands were always three; the intake grew to three. This prints `3 3` for opposite reasons.

**Sources:** [cppreference — std::array](https://en.cppreference.com/w/cpp/container/array) · [cppreference — std::vector](https://en.cppreference.com/w/cpp/container/vector)

### quiz:scenario: The depot needs the three fixed fee bands beside a growing intake list. Which choice is defensible?
@id: l4-choose-sequence
- [ ] Both in vectors, because one container kind keeps the code uniform
- [x] Bands in `array<int, 3>` since the problem fixes three, intake in `vector` since arrivals grow it
- [ ] Both in C arrays, because fixed stack rows dodge every container rule
> explanation: The count's source picks the type: problem-fixed goes in array, run-time-grown in vector.

### section: Standard owners beat manual sequences on every path

A manually allocated sequence (`new int[n]`) is recognition-only here: it owns nothing, releases nothing by itself, and every early return needs a hand-written release that someone will forget. A `vector` owns its elements on every path: growth, copies, and scope exit all run without extra code. Read legacy `new[]` as "a manual sequence needing an owner", and write every new sequence as a standard container. (The owning smart handles for single objects arrive in module 11, named once and never used here.)

```cpp
#include <iostream>
#include <vector>
int main() {
    std::vector<int> weights{0, 5, 6};
    std::cout << weights.size() << '\n';
}
```

No release call exists because none is needed: the owner cleans up at scope exit. This prints 3.

**Sources:** [cppreference — std::vector](https://en.cppreference.com/w/cpp/container/vector) · [cppreference — vector size](https://en.cppreference.com/w/cpp/container/vector/size)

### quiz:scenario: A teammate proposes `new int[n]` for the intake list "for control". Which feedback holds?
@id: l4-standard-owners
- [ ] Agree: manual sequences skip the container rules and run faster
- [ ] Compromise: allocate manually but wrap each access in an `empty()` check
- [x] Refuse: the manual sequence owns nothing and leaks on forgotten paths, so the intake stays a `vector`
> explanation: Control without ownership is a leak schedule; the standard owner releases on every path.

### section: vector-bool is postponed, not patterned

One specialization is deliberately absent from this module: `vector<bool>` packs bits instead of storing real `bool` elements, so its element access breaks the element-reference promise the whole module relies on. Postpone it: never use it here, never reason from it, and reach for `vector<char>` or a string when tiny flags are needed. Later modules may name it once as a labeled next step; this one only records the postponement.

**Sources:** [cppreference — std::vector](https://en.cppreference.com/w/cpp/container/vector) · [cppreference — vector-bool specialization](https://en.cppreference.com/w/cpp/container/vector_bool)

### quiz:mcq: Which line about `vector<bool>` matches this module's position?
@id: l4-bool-postponed
- [ ] Prefer it for flag carts, because packed bits are just compact bools
- [x] Postponed: it breaks the element-reference promise, so this module never uses it
- [ ] Treat it as the default example, because every vector rule is clearest on it
> explanation: Packed storage voids the reference rule, so the specialization stays out of scope.

### section: Exit task: inventory storage with defended sequence use

Build the parcel-weight storage from `practice/containers/`: `grow-store` pushes the boundary weights 0, 5, and 6 and totals the 0/4/9 bands with a full-range hand loop; `reserve-room` books label room with `reserve` and counts with `size()`; `search-loop` finds the first duplicate name with an ordinary `size_t` loop and reports misses as -1 across empty, duplicate, and 1000-row inputs. Every element reference is re-acquired after any possibly-growing call, every visit is guarded by `size()` or `empty()`, and no `new[]`, lambda, or keyed container appears anywhere. Deliver the three programs plus four defense lines: why each sequence is a `vector`, where `reserve` replaced `resize`, how the miss is reported, and which reference was re-acquired after growth.

```cpp
#include <iostream>
#include <vector>
int fee(int w) {
    return w <= 0 ? 0 : (w <= 5 ? 4 : 9);
}
int main() {
    std::vector<int> store{0, 5, 6};
    int sum{0};
    for (std::size_t i{0}; i < store.size(); ++i) {
        sum = sum + fee(store[i]);
    }
    std::cout << sum << '\n';
}
```

Boundary weights through a guarded full-range walk print 13.

**Sources:** [cppreference — std::vector](https://en.cppreference.com/w/cpp/container/vector) · [cppreference — vector reserve](https://en.cppreference.com/w/cpp/container/vector/reserve)

### quiz:scenario: Which evidence set completes the exit storage?
@id: l4-exit-storage
- [ ] Totals only, since guards and reference rules slow the happy path down
- [x] Band totals on 0/5/6, reserve-vs-resize counts, -1 misses on empty/duplicate/large, and one re-acquired reference
- [ ] A `new[]` fast path beside the vector, keeping whichever totals first
> explanation: Bands, booking-vs-adding, miss reporting, and re-acquisition: each claim names its check.
