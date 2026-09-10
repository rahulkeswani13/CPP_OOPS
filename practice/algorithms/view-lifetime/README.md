# Handle: view-lifetime (borrow names with `string_view`, defend the owner)

## Prerequisites

Algorithms L1/L2: `string_view` borrows text owned elsewhere and must not
outlive its owner. You need a C++20 compiler.

## Objective

Build reorder labels of the form `"reorder:<name>"` by borrowing each name
through a `std::string_view` over the live cart owners. Every view use must
sit between the owner's construction and destruction: the names vector
outlives the whole report.

## Files to edit

- `starter.cpp` — the label slices each name with hand-rolled offsets that
  drop the first character (`"eorder:tent"`). Borrow with `string_view`
  over the live names and fix the slice; keep the checks.
- `solution.cpp` — reference implementation and checks.
- `wrong-wrong-owner.cpp` — plausible-but-wrong: views are used, but bound
  to a live yet wrong string (the format prefix), so every label names the
  prefix. Compiles cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Never run (classified, not executed)

```cpp
std::string_view dangling{std::string{"tent"}};  // owner dies on this line
```

The temporary string dies at the end of its own line, so the view dangles
on the next one. Using it afterwards is undefined behavior: classify it by
reading (borrow outlives owner) and never compile-and-see. All runnable
files in this exercise bind their views to the live `names` owner only.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/algorithms/view-lifetime/starter.cpp -o /tmp/cpp-oops-algorithms-view-starter
/tmp/cpp-oops-algorithms-view-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/algorithms/view-lifetime/solution.cpp -o /tmp/cpp-oops-algorithms-view-solution
/tmp/cpp-oops-algorithms-view-solution
```

Compile and run the wrong repair the same way, replacing `solution.cpp`
with `wrong-wrong-owner.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: view-lifetime:` on stderr). The solution is expected to print
`PASS: view-lifetime` and exit zero. The wrong repair is expected to compile
and exit nonzero with its own `FAIL: view-lifetime:` message.

## Hints

- Borrow first, then slice: `std::string_view tag{name};` then build from
  `tag`, never from a temporary.
- State the borrow sentence for your views: which owner, and what outlives
  the last use.

## Solution rubric

An adequate solution:

1. binds every view to the live `names` owner and uses it before the owner dies;
2. labels every row exactly `"reorder:<name>"`, including the empty cart;
3. changes the slicing, not the checks.

## Discuss

Which owner keeps your views alive, and what one edit would break that
sentence (reload the names mid-report, return a view, or worse)?
