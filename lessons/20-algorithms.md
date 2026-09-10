---
id: algorithms
title: "Iterators, algorithms, lambdas, and lookup"
order: 20
revision: curriculum-v1
layout: interleaved
quiz_policy: objective-coverage
caps: extended
objectives:
  - Walk iterator ranges and apply find, count, and sort with valid comparators.
  - Write lambdas with deliberate by-value and by-reference capture.
  - Look up keys in map, set, and unordered_map without accidental insertion.
  - Diagnose invalidation, dangling borrows, broken comparators, and hidden copies.
  - Defend container and algorithm choices with complexity and lifetime arguments.
---

## L1

### section: An algorithm walks a range ending one past the last element

An iterator is a position inside a sequence: it points at one element at a time. Algorithms walk iterator range + end sentinel pairs, written `[begin, end)`: `begin` is the first element and `end` marks one past the last element. The end sentinel is never dereferenced; it is only compared against. A loop runs while its iterator differs from `end`, so an empty range, where `begin == end`, runs zero laps. The cart below reuses the shared parcels stand-in: each item has a name, a weight priced by the fixed fee bands, and a quantity.

```cpp
#include <iostream>
#include <string>
#include <vector>
struct Item { std::string name; int weight; int qty; };
int main() {
    std::vector<Item> cart{{"rope", 2, 3}, {"tent", 6, 1}};
    for (auto it = cart.begin(); it != cart.end(); ++it) {
        std::cout << it->name << '\n';
    }
}
```

This prints `rope` then `tent`. With an empty cart the body never runs.

**Sources:** [cppreference — iterator library](https://en.cppreference.com/w/cpp/iterator) · [cppreference — vector begin/end](https://en.cppreference.com/w/cpp/container/vector)

### quiz:mcq: Which statement about the end iterator is true?
@id: l1-end-sentinel
- [ ] It points at the last element, so the loop must stop one step earlier
- [x] It marks one past the last element and is compared, never dereferenced
- [ ] It stores the element count, so subtracting begin from it counts the laps
> explanation: end is a sentinel: compare against it, never visit what it marks.

### section: Step, visit, compare: the three iterator moves

Three moves cover nearly every walk: `++it` steps to the next element, `*it` visits the pointed-at element, and `==` or `!=` compares two positions. `it->name` is shorthand for visiting a member through the iterator. A vector iterator also supports jumps such as `it + 2`, but every iterator supports stepping, visiting, and comparing.

```cpp
#include <iostream>
#include <vector>
int main() {
    std::vector<int> weights{2, 5, 6};
    auto it = weights.begin();
    ++it;
    std::cout << *it << '\n';
}
```

`begin` points at 2; one step lands on 5, which is visited and printed.

**Sources:** [cppreference — iterator library](https://en.cppreference.com/w/cpp/iterator) · [cppreference — vector begin/end](https://en.cppreference.com/w/cpp/container/vector)

### quiz:predict: What does the walk above print?
@id: l1-iterator-operations
```cpp
#include <iostream>
#include <vector>
int main() {
    std::vector<int> weights{2, 5, 6};
    auto it = weights.begin();
    ++it;
    std::cout << *it << '\n';
}
```
- [ ] 2, because begin always visits the first element
- [x] 5, because one step moves from the first element to the second
- [ ] 6, because stepping twice reaches the boundary weight
> explanation: begin visits 2; a single step lands on 5, which is printed.

### section: find, count, sort, and the price tag called big-O

Prefer a named algorithm over a hand-written loop: `std::find` returns the first match or `end`, `std::count` tallies matches, and `std::sort` orders the range. Every complexity claim here uses big-O with average/worst-case: counted work as input size `n` scales, always naming which case the bound describes. `find` and `count` scan element by element, so each is O(n) worst-case. `sort` costs O(n log n) comparisons. State the operation counted, the input size, and the case, or the bound means nothing.

```cpp
#include <algorithm>
#include <iostream>
#include <vector>
int main() {
    std::vector<int> weights{2, 6, 5, 6};
    std::cout << std::count(weights.begin(), weights.end(), 6) << '\n';
    std::sort(weights.begin(), weights.end());
}
```

This prints 2, then orders the range as 2, 5, 6, 6.

**Sources:** [cppreference — std::count](https://en.cppreference.com/w/cpp/algorithm/count) · [cppreference — std::sort](https://en.cppreference.com/w/cpp/algorithm/sort)

### quiz:matching: Match each algorithm to what it delivers
@id: l1-find-count-sort
- `std::find` => first element equal to the value, or end when absent
- `std::count` => how many elements equal the value
- `std::sort` => the whole range ordered, using a comparator
> explanation: find locates one, count tallies, sort orders with an ordering rule.

### section: A comparator is a strict ordering promise

Sorting and ordered containers need a comparator: the strict ordering predicate answering "does `a` go before `b`?". Strict means `comp(a, a)` is always false, and the answers must agree: ordering `a` before `b` and `b` before `c` requires `a` before `c`. `std::sort` trusts the promise; a broken comparator voids every guarantee, so the output may be unordered and may differ across libraries. The default `<` on numbers and strings already keeps the promise.

```cpp
#include <algorithm>
#include <string>
#include <vector>
struct Item { std::string name; int weight; int qty; };
int main() {
    std::vector<Item> cart{{"tent", 6, 1}, {"rope", 2, 3}};
    std::sort(cart.begin(), cart.end(),
              [](const Item& a, const Item& b) { return a.weight < b.weight; });
}
```

`<` never claims an element goes before itself, so the cart orders rope first.

**Sources:** [cppreference — std::sort](https://en.cppreference.com/w/cpp/algorithm/sort) · [cppreference — named requirements Compare](https://en.cppreference.com/w/cpp/named_req/Compare)

### quiz:bugspot: Which statement identifies the defect in this call?
@id: l1-broken-comparator
```cpp
#include <algorithm>
#include <vector>
int main() {
    std::vector<int> w{3, 1, 2};
    std::sort(w.begin(), w.end(), [](int a, int b) { return a <= b; });
}
```
- [ ] The lambda takes copies, so sorting rearranges nothing afterwards
- [x] `<=` claims an element goes before itself, breaking the strict promise
- [ ] `sort` needs reverse iterators, so the range walks the wrong way
> explanation: Strictness forbids comp(a, a); <= answers true there, voiding the guarantee.

### section: A lambda bundles a test with its captures

A lambda is a nameless function written where it is used: `[capture](params) { body }`. A predicate is a function answering yes-or-no about one element, and algorithms take lambdas as throwaway predicates. The capture list names which surrounding variables enter the body: `[limit]` copies it by value, `[&total]` borrows it by reference with lifetime risk, `[=]` copies everything used, and `[&]` borrows everything used. Copying freezes the value at creation; borrowing sees later changes but dangles if the original dies first.

```cpp
#include <algorithm>
#include <iostream>
#include <vector>
int main() {
    int limit{5};
    std::vector<int> weights{2, 6, 5};
    std::cout << std::count_if(weights.begin(), weights.end(),
                                [limit](int w) { return w <= limit; }) << '\n';
}
```

The lambda copies `limit` and answers yes for 2 and 5, so this prints 2.

**Sources:** [cppreference — lambda expressions](https://en.cppreference.com/w/cpp/language/lambda) · [cppreference — std::count](https://en.cppreference.com/w/cpp/algorithm/count)

### quiz:predict: What does the capture below print?
@id: l1-lambda-capture-value
```cpp
#include <iostream>
int main() {
    int limit{5};
    auto cheap = [limit](int w) { return w <= limit; };
    limit = 1;
    std::cout << cheap(4) << '\n';
}
```
- [x] 1, because the lambda copied limit while it was still 5
- [ ] 0, because limit is 1 when the lambda finally runs
- [ ] 4, because the argument replaces the captured variable
> explanation: By-value capture freezes limit at creation; the later change is invisible.

### section: Maps answer by key, but asking can insert

Three keyed containers cover lookup: `map` keeps unique keys ordered, `set` keeps unique elements ordered, and `unordered_map` trades ordering for hashed lookup that is O(1) average-case and O(n) worst-case. A hash turns a key into a bucket number; equal keys share a bucket. Entries arrive as pairs: `it->first` is the key, `it->second` is the value. Beware lookup insertion: asking with `idx[key]` inserts that key with a zero value when it is missing. Probe with `find` when presence is the question.

```cpp
#include <iostream>
#include <map>
#include <string>
int main() {
    std::map<std::string, int> idx{{"rope", 0}, {"tent", 1}};
    auto it = idx.find("stove");
    std::cout << (it == idx.end()) << ' ' << idx.size() << '\n';
}
```

`find` reports the miss without inserting, so this prints `1 2`.

**Sources:** [cppreference — std::map](https://en.cppreference.com/w/cpp/container/map) · [cppreference — std::unordered_map](https://en.cppreference.com/w/cpp/container/unordered_map)

### quiz:predict: What does the probe below print?
@id: l1-lookup-insertion
```cpp
#include <iostream>
#include <map>
#include <string>
int main() {
    std::map<std::string, int> idx{{"rope", 0}};
    idx["tent"];
    std::cout << idx.size() << '\n';
}
```
- [ ] 1, because reading a missing key leaves the map untouched
- [x] 2, because asking with `[]` inserts the missing key with value 0
- [ ] 0, because the miss clears the map before measuring
> explanation: `[]` inserts on a miss; find is the probe that never inserts.

### section: string_view borrows text it does not own

A string_view borrow is a non-owning text view over characters owned by a string elsewhere: it holds a position plus a length, never the characters. Copying a view is cheap, and comparing or slicing one reads through to the owner. The single rule: the view must not outlive its owner. A view over a live cart name is safe; a view kept after its string dies dangles. Later const-safety work hardens view contracts; this topic's borrow rule is enough for now.

```cpp
#include <iostream>
#include <string>
#include <string_view>
int main() {
    std::string name{"parcels"};
    std::string_view tag{name};
    std::cout << tag.size() << ' ' << tag.substr(0, 3) << '\n';
}
```

The owner lives to the end of `main`, so the view is valid and prints `7 par`.

**Sources:** [cppreference — std::string_view](https://en.cppreference.com/w/cpp/string/basic_string_view) · [cppreference — std::string](https://en.cppreference.com/w/cpp/string/basic_string)

### quiz:mcq: Which string_view use is safe?
@id: l1-view-borrow-rule
- [ ] Keep the view after its string is destroyed; the characters stay readable
- [x] Use the view while its owner lives, then drop it before the owner dies
- [ ] Copy the view to extend the owner's life past its scope
> explanation: A view borrows; only the owner keeps characters alive. Copying a view copies no text.

## L2

### section: Trace an algorithm result across the cart

Read `find_if` as a question over the range: it returns the first element whose predicate answers yes, or `end` when none does. Always compare against `end` before visiting. Here the predicate asks for the first overweight parcel (weight above 5), and the fixed fee bands price weight 6 at 9.

```cpp
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
struct Item { std::string name; int weight; int qty; };
int fee(int w) { return w <= 0 ? 0 : (w <= 5 ? 4 : 9); }
int main() {
    std::vector<Item> cart{{"rope", 2, 3}, {"tent", 6, 1}, {"stove", 6, 2}};
    auto it = std::find_if(cart.begin(), cart.end(),
                            [](const Item& i) { return i.weight > 5; });
    std::cout << it->name << ' ' << fee(it->weight) << '\n';
}
```

Rope fails the test, tent passes first, so this prints `tent 9`. Stove is never reached.

**Sources:** [cppreference — std::find](https://en.cppreference.com/w/cpp/algorithm/find) · [cppreference — lambda expressions](https://en.cppreference.com/w/cpp/language/lambda)

### quiz:predict: What does the search above print?
@id: l2-find-if-result
```cpp
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
struct Item { std::string name; int weight; int qty; };
int fee(int w) { return w <= 0 ? 0 : (w <= 5 ? 4 : 9); }
int main() {
    std::vector<Item> cart{{"rope", 2, 3}, {"tent", 6, 1}, {"stove", 6, 2}};
    auto it = std::find_if(cart.begin(), cart.end(),
                            [](const Item& i) { return i.weight > 5; });
    std::cout << it->name << ' ' << fee(it->weight) << '\n';
}
```
- [ ] `rope 4`, because the search starts at the first element
- [x] `tent 9`, because tent is the first element passing the weight test
- [ ] `stove 9`, because the search keeps the last overweight match
> explanation: find_if stops at the first yes; rope fails, tent passes, stove is unvisited.

### section: Trace capture by value against capture by reference

Two lambdas can share a body and differ only in capture. The by-value copy freezes the total at creation; the by-reference borrow reads and writes the live variable. Trace which one the call site uses: writes through a borrowed capture change the original, while a copied capture keeps its frozen value.

```cpp
#include <iostream>
int main() {
    int total{0};
    auto add = [&total](int w) { total = total + w; };
    add(4);
    add(9);
    std::cout << total << '\n';
}
```

Each call adds through the borrow, so this prints 13. With `[total]` instead, the program would not compile: a by-value capture is read-only unless the lambda is marked mutable.

**Sources:** [cppreference — lambda expressions](https://en.cppreference.com/w/cpp/language/lambda) · [cppreference — std::string](https://en.cppreference.com/w/cpp/string/basic_string)

### quiz:predict: What does the borrowing adder print?
@id: l2-capture-reference-trace
```cpp
#include <iostream>
int main() {
    int total{0};
    auto add = [&total](int w) { total = total + w; };
    add(4);
    add(9);
    std::cout << total << '\n';
}
```
- [ ] 0, because the lambda body runs on a copy of total
- [ ] 4, because the second call restarts from the frozen capture
- [x] 13, because each call adds through the borrow to the live total
> explanation: [&total] borrows the variable itself, so both additions accumulate.

### section: Trace find against bracket lookup

`find` and `operator[]` answer different questions. `find` probes: it returns the position or `end`, changing nothing. `operator[]` fetches-or-creates: on a miss it inserts a zero value and returns that. Trace the size after each style: `find` leaves it still, `[]` grows it. Choosing wrong turns a stock check into a phantom entry.

```cpp
#include <iostream>
#include <map>
#include <string>
int main() {
    std::map<std::string, int> idx{{"rope", 0}};
    auto it = idx.find("tent");
    std::cout << (it == idx.end()) << ' ' << idx.size() << '\n';
    std::cout << idx["tent"] << ' ' << idx.size() << '\n';
}
```

The probe reports the miss and changes nothing (`1 1`); the bracket call then inserts tent with 0 (`0 2`).

**Sources:** [cppreference — std::map](https://en.cppreference.com/w/cpp/container/map) · [cppreference — std::pair](https://en.cppreference.com/w/cpp/utility/pair)

### quiz:predict: What does the two-style trace print?
@id: l2-find-vs-bracket
```cpp
#include <iostream>
#include <map>
#include <string>
int main() {
    std::map<std::string, int> idx{{"rope", 0}};
    auto it = idx.find("tent");
    std::cout << (it == idx.end()) << ' ' << idx.size() << '\n';
    std::cout << idx["tent"] << ' ' << idx.size() << '\n';
}
```
- [x] `1 1` then `0 2`, because the probe is clean and the bracket inserts
- [ ] `0 1` then `0 1`, because both styles only read the missing key
- [ ] `1 0` then `0 0`, because a miss also removes the neighboring entry
> explanation: find reports end with size still; [] creates tent at 0 and size grows.

### section: Trace erasure: erase hands back the next valid iterator

Erasing inside a walk needs the return value: `erase` invalidates the erased position and returns an iterator to the element after it. The idiom keeps that return instead of stepping: on a removed element, take the returned position; otherwise step by hand. The standard erase-remove idiom packs the same idea for one predicate: `remove_if` shuffles kept elements forward and returns the new end, then `erase` drops the tail.

```cpp
#include <algorithm>
#include <string>
#include <vector>
struct Item { std::string name; int weight; int qty; };
int main() {
    std::vector<Item> cart{{"rope", 2, 3}, {"tent", 6, 0}, {"stove", 6, 2}};
    cart.erase(std::remove_if(cart.begin(), cart.end(),
                              [](const Item& i) { return i.qty == 0; }),
               cart.end());
}
```

Tent drops and the cart holds rope, stove. Stepping past `erase` without its return would walk a dead position.

**Sources:** [cppreference — std::remove](https://en.cppreference.com/w/cpp/algorithm/remove) · [cppreference — vector erase](https://en.cppreference.com/w/cpp/container/vector)

### quiz:codeorder: Order the lines of a correct erase-while-iterating loop
@id: l2-erase-idiom-order
1. `auto it = cart.begin();`
2. `while (it != cart.end()) {`
3. `if (it->qty == 0) { it = cart.erase(it); }`
4. `else { ++it; }`
5. `}`
> explanation: Keep erase's returned position on removal; step by hand only for kept rows.

### section: Trace borrowed text over a live owner

A view is only as alive as its owner. Trace both lifetimes together: the string is constructed first and destroyed last, and every view use sits between those two points. Slicing with `substr` builds another view over the same owner, so the same rule covers it. If the owner is a temporary that dies at the end of its line, any view of it dangles on the next line.

```cpp
#include <iostream>
#include <string>
#include <string_view>
int main() {
    std::string name{"parcels"};
    std::string_view tag{name};
    std::cout << tag.size() << ' ' << tag.substr(0, 3) << '\n';
}
```

`name` outlives both views, so this prints `7 par`. A view of a temporary would dangle instead.

**Sources:** [cppreference — std::string_view](https://en.cppreference.com/w/cpp/string/basic_string_view) · [cppreference — std::string](https://en.cppreference.com/w/cpp/string/basic_string)

### quiz:predict: What does the borrowed-text trace print?
@id: l2-view-live-owner
```cpp
#include <iostream>
#include <string>
#include <string_view>
int main() {
    std::string name{"parcels"};
    std::string_view tag{name};
    std::cout << tag.size() << ' ' << tag.substr(0, 3) << '\n';
}
```
- [ ] `3 par`, because the view holds only the sliced characters
- [x] `7 par`, because the view spans the whole live owner and slices read through it
- [ ] `7 parcels`, because slicing a view copies the full text back out
> explanation: The view borrows all 7 characters; substr reads the first 3 through the live owner.

## L3

### section: Growth moves storage: re-acquire element references

A vector that grows may relocate all its elements to bigger storage. From the earlier containers work, invalidation means exactly this: after any possibly-growing call, existing element references may dangle, so re-acquire them. The walk below holds `first` across one hundred `push_back` calls; any one of them may move the storage. Reading `first` afterwards uses a possibly-dead borrow: classify it as invalidation and never run it to "see what happens".

```cpp
#include <iostream>
#include <string>
#include <vector>
struct Item { std::string name; int weight; int qty; };
int main() {
    std::vector<Item> cart{{"rope", 2, 3}};
    const Item& first = cart[0];
    for (int i = 0; i < 100; ++i) { cart.push_back({"x", 1, 1}); }
    std::cout << first.name << '\n';
}
```

The repair re-acquires after the growth (`first` rebound, or an index instead of a reference) or reserves up front.

**Sources:** [cppreference — vector push_back](https://en.cppreference.com/w/cpp/container/vector) · [cppreference — iterator library](https://en.cppreference.com/w/cpp/iterator)

### quiz:bugspot: Which statement identifies the defect?
@id: l3-invalidation
```cpp
#include <iostream>
#include <string>
#include <vector>
struct Item { std::string name; int weight; int qty; };
int main() {
    std::vector<Item> cart{{"rope", 2, 3}};
    const Item& first = cart[0];
    for (int i = 0; i < 100; ++i) { cart.push_back({"x", 1, 1}); }
    std::cout << first.name << '\n';
}
```
- [ ] The loop copies each new item, so the cart holds one hundred dead rows
- [x] Growth may relocate storage, so first can dangle before it is read
- [ ] `push_back` sorts the cart, so first no longer means the cheapest item
> explanation: Any growing call may move elements; re-acquire references after growth, or reserve first.

### section: A borrow must never outlive its owner

Captures and views are borrows, and a borrow that outlives its owner dangles. Below, `rate` dies when `make` returns, so the lambda's borrowed capture points at a dead variable. Calling it reads dead state, which is undefined behavior: classify it by reading and never run it. The same verdict covers a view kept past its string. The repairs mirror each other: capture `rate` by value, or keep the owner alive until the last use.

```cpp
#include <iostream>
auto make() {
    int rate{4};
    return [&rate](int w) { return w * rate; };
}
int main() {
    auto price = make();
}
```

`price(2)` must never be called. With `[rate]` the copy would survive the return and print 8.

**Sources:** [cppreference — lambda expressions](https://en.cppreference.com/w/cpp/language/lambda) · [cppreference — std::string_view](https://en.cppreference.com/w/cpp/string/basic_string_view)

### quiz:bugspot: Why must `price(2)` never be called?
@id: l3-dangling-capture
```cpp
#include <iostream>
auto make() {
    int rate{4};
    return [&rate](int w) { return w * rate; };
}
int main() {
    auto price = make();
}
```
- [ ] The lambda body is empty at the call site, so the call cannot compile
- [ ] `rate` is const inside the lambda, so doubling it fails at link time
- [x] `rate` dies at return, so the borrow dangles and calling is undefined behavior
> explanation: A by-reference capture of a dead local dangles; classify by reading, never run.

### section: A broken comparator voids the ordering guarantee

`sort` promises an ordered range only when the comparator keeps its strict promise on every pair. `>=` answers true for two equal elements, claiming each goes before the other, so the answers contradict themselves. The library then owes nothing: the range may come out unordered, and the exact result may change with the library or the input size. Never "test" a suspect comparator by eyeballing one run; check strictness on equal and cycled inputs by reading.

```cpp
#include <algorithm>
#include <vector>
int main() {
    std::vector<int> w{1, 2, 3, 2};
    std::sort(w.begin(), w.end(), [](int a, int b) { return a >= b; });
}
```

The repair is one character: `>`. Strictness restored, the guarantee returns.

**Sources:** [cppreference — std::sort](https://en.cppreference.com/w/cpp/algorithm/sort) · [cppreference — named requirements Compare](https://en.cppreference.com/w/cpp/named_req/Compare)

### quiz:bugspot: Which statement identifies the defect?
@id: l3-broken-comparator
```cpp
#include <algorithm>
#include <vector>
int main() {
    std::vector<int> w{1, 2, 3, 2};
    std::sort(w.begin(), w.end(), [](int a, int b) { return a >= b; });
}
```
- [ ] The lambda sorts descending, so the test expecting ascending is wrong
- [x] `>=` claims an element goes before itself, contradicting the strict promise
- [ ] `sort` cannot order four elements, so the range must be shortened first
> explanation: Equal elements must both answer false; >= answers true and voids the guarantee.

### section: A stock check must probe, never insert

Presence is a question, and `operator[]` is not how to ask it: on a miss it inserts the key with a zero value, so the "check" silently stocks a phantom row and every later size or iteration sees it. The defect below never prints anything yet still grows the map, because `idx["tent"]` creates tent at 0 before the comparison runs. The repair probes with `find` and compares against `end`.

```cpp
#include <iostream>
#include <map>
#include <string>
int main() {
    std::map<std::string, int> idx{{"rope", 3}};
    if (idx["tent"] > 0) { std::cout << "in stock\n"; }
    std::cout << idx.size() << '\n';
}
```

Nothing prints, but the size is 2: the question itself added a row.

**Sources:** [cppreference — std::map](https://en.cppreference.com/w/cpp/container/map) · [cppreference — std::pair](https://en.cppreference.com/w/cpp/utility/pair)

### quiz:bugspot: The author only meant to ask. Which statement nails it?
@id: l3-accidental-insertion
```cpp
#include <iostream>
#include <map>
#include <string>
int main() {
    std::map<std::string, int> idx{{"rope", 3}};
    if (idx["tent"] > 0) { std::cout << "in stock\n"; }
    std::cout << idx.size() << '\n';
}
```
- [x] `[]` inserts tent at 0, so a read grows the map; find would only probe
- [ ] The comparison runs before the lookup, so the size line prints first
- [ ] Missing keys throw, so the program ends before printing the size
> explanation: Bracket lookup fetches-or-creates; a presence question must use find against end.

### section: Copies hide inside friendly loop spellings

Value spellings copy: a range-for over `auto item` copies every element, and a lambda taking `Item` copies each argument it receives. One copy is noise; a report over thousands of items with long names pays for every one. The repair borrows: `const auto&` in the loop and `const Item&` in the lambda parameter. Borrowed parameters still read every member, they just skip the duplication. Reserve copies for the moments something must be stored or mutated independently.

```cpp
#include <iostream>
#include <string>
#include <vector>
struct Item { std::string name; int weight; int qty; };
int fee(int w) { return w <= 0 ? 0 : (w <= 5 ? 4 : 9); }
int total(const std::vector<Item>& cart) {
    int sum{0};
    for (const auto& item : cart) { sum = sum + fee(item.weight); }
    return sum;
}
```

Borrowing loop, borrowing contract: the total matches the copying version with none of the duplication.

**Sources:** [cppreference — range-for](https://en.cppreference.com/w/cpp/language/range-for) · [cppreference — lambda expressions](https://en.cppreference.com/w/cpp/language/lambda)

### quiz:scenario: A report loop copies every item and runs slowly. Which repair keeps the answers and drops the copies?
@id: l3-hidden-copies
- [ ] Copy the whole cart first so the loop walks a fresh, compact range
- [x] Walk with `const auto&` and take lambda parameters as `const Item&`
- [ ] Capture the cart by value so the lambda owns its own compact copy
> explanation: Borrowing reads the same members with no per-element duplication; extra copies add cost, not safety.

## L4

### section: Choose the container by ordering and uniqueness first

Semantics pick the container; complexity only breaks ties. The report needs SKUs kept unique, printed in key order, with lookup by key: `map` gives all three, with O(log n) worst-case lookup. `set` keeps order and uniqueness but stores no fee beside the key. `unordered_map` averages O(1) lookup but promises no order, so the printed report would scramble. `vector` keeps insertion order only and scans at O(n) worst-case per lookup. Name the semantic need first, then quote the bound with its case.

```cpp
#include <map>
#include <string>
int main() {
    std::map<std::string, int> fee_by_sku{{"rope", 4}, {"tent", 9}};
    fee_by_sku["stove"] = 9;
}
```

Unique keys, key order, direct lookup: the map matches the need before any timing is measured.

**Sources:** [cppreference — std::map](https://en.cppreference.com/w/cpp/container/map) · [cppreference — std::set](https://en.cppreference.com/w/cpp/container/set)

### quiz:scenario: The report needs unique SKUs in key order with lookup by key. Which choice is defensible?
@id: l4-choose-container
- [ ] `unordered_map`, because average O(1) lookup beats every other concern
- [x] `map`, because unique ordered keys plus lookup match the need at O(log n) worst-case
- [ ] `vector` of pairs, because a linear scan avoids learning keyed containers
> explanation: Ordering plus uniqueness plus lookup is the map shape; speed without order fails the report.

### section: Quote complexity with its case before touching the code

Complexity arguments compare named cases, not vibes. Counting heavy parcels once with `count_if` is O(n) worst-case: one bounded pass, done. Sorting "to help" first costs O(n log n) comparisons and helps nothing, because counting still needs its pass. Caching the count across frames is a design change with staleness risk, not a free speedup. The honest sentence has three parts: the operation counted, the input size, and the case.

```cpp
#include <algorithm>
#include <string>
#include <vector>
struct Item { std::string name; int weight; int qty; };
int heavies(const std::vector<Item>& cart) {
    return static_cast<int>(std::count_if(cart.begin(), cart.end(),
                                          [](const Item& i) { return i.weight > 5; }));
}
```

One pass, O(n) worst-case in the cart size, no setup cost. Anything fancier must beat that total honestly.

**Sources:** [cppreference — std::count](https://en.cppreference.com/w/cpp/algorithm/count) · [cppreference — std::sort](https://en.cppreference.com/w/cpp/algorithm/sort)

### quiz:scenario: A million-row report counts heavy parcels fifty times. Which change is honest?
@id: l4-complexity-argument
- [ ] Sort first so the count "goes faster": sorting is O(n log n), then each count rescans anyway
- [x] Keep one `count_if` per report: O(n) worst-case each, no setup cost to amortize
- [ ] Skip counting on small frames: the bound only matters when nobody measures
> explanation: One linear pass is the cheapest honest shape here; setup costs must be repaid by real saved passes.

### section: Defend every borrow with a lifetime sentence

Every view, borrowed capture, and element reference needs one sentence naming its owner and the last use. "The views borrow `names`, which outlives the report" is a defense; "views are efficient" is not. Storing views past a cart reload, returning a borrowed capture, or holding a reference across growth each fail the sentence test: the owner dies or moves before the last use. Where no such sentence holds, store owning strings or re-borrow after the reload.

```cpp
#include <string>
#include <string_view>
#include <vector>
int main() {
    std::vector<std::string> names{"rope", "tent"};
    std::string_view first{names[0]};
    names.push_back("stove");
}
```

`first` has no defense: the growth may relocate `names`, so using `first` after it is classified invalidation, never "tested".

**Sources:** [cppreference — std::string_view](https://en.cppreference.com/w/cpp/string/basic_string_view) · [cppreference — vector push_back](https://en.cppreference.com/w/cpp/container/vector)

### quiz:scenario: A teammate stores name views across a cart reload for tomorrow's report. Which feedback holds?
@id: l4-borrow-lifetimes
- [ ] Ship it: views are cheap copies, so they survive whatever the cart does
- [x] Refuse: the views borrow rows the reload may move or destroy; store owning strings or re-borrow
- [ ] Copy the cart first: two owners keep every outstanding view alive
> explanation: No owner outlives the reload, so no view survives it. Owning strings do.

### section: Exit task: a multi-container report with a defended design

Build the parcels summary from three containers at once: the `vector` cart owns every item, a `map` indexes SKU to position for O(log n) worst-case lookup, and a `set` gathers the names needing reorder, unique and ordered. Sort a copy of the cart by fee, then name, with a strict `<` comparator; state the sort as O(n log n) comparisons and each lookup with its case. Print every view only while the cart that owns its text is alive. Deliver the program plus four defense lines: ordering source, uniqueness source, complexity with cases, and the borrow sentence for every view.

```cpp
#include <algorithm>
#include <string>
#include <vector>
struct Item { std::string name; int weight; int qty; };
int fee(int w) { return w <= 0 ? 0 : (w <= 5 ? 4 : 9); }
bool before(const Item& a, const Item& b) {
    if (fee(a.weight) != fee(b.weight)) { return fee(a.weight) < fee(b.weight); }
    return a.name < b.name;
}
```

`<` on both keys keeps the strict promise: never true for an item against itself, and agreed across the tiebreak.

**Sources:** [cppreference — std::set](https://en.cppreference.com/w/cpp/container/set) · [cppreference — named requirements Compare](https://en.cppreference.com/w/cpp/named_req/Compare)

### quiz:scenario: Which justification set completes the exit report?
@id: l4-exit-justification
- [ ] Fast on my machine, short code, views everywhere, map because maps are modern
- [x] Comparator strictness for order, set for uniqueness, bounds with cases, borrow sentences for views
- [ ] One container only, no complexity claims, views stored for the next run
> explanation: Order, uniqueness, cased bounds, and lifetimes: each claim names its source or it is missing.
