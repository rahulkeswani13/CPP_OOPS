# Handle: find-cart (replace hand search with `find_if`)

## Prerequisites

Algorithms L1: iterator ranges with the end sentinel, `std::find_if` with a
lambda predicate, capture by value and by reference. You need a C++20
compiler. A predicate is a function answering yes-or-no about one element.

## Objective

Replace the hand-written cart search with `std::find_if` plus a lambda that
borrows each item (`const Item&`). The cart fixture is local to this topic:
`Item{name, weight, qty}` with the shared fee bands (0 for non-positive, 4 up
to and including 5, 9 above). The search must return the first item with a
matching name, or report absence without visiting past the end.

## Files to edit

- `starter.cpp` — the hand loop stops one element early (`i + 1 < size`), so
  the last cart row is invisible. Replace it with `find_if`; keep the checks.
- `solution.cpp` — reference implementation and checks.
- `wrong-find-weight.cpp` — plausible-but-wrong: `find_if` is used, but the
  predicate compares weights instead of names. Compiles cleanly, exits
  nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/algorithms/find-cart/starter.cpp -o /tmp/cpp-oops-algorithms-find-starter
/tmp/cpp-oops-algorithms-find-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/algorithms/find-cart/solution.cpp -o /tmp/cpp-oops-algorithms-find-solution
/tmp/cpp-oops-algorithms-find-solution
```

Compile and run the wrong repair the same way, replacing `solution.cpp`
with `wrong-find-weight.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: find-cart:` on stderr). The solution is expected to print
`PASS: find-cart` and exit zero. The wrong repair is expected to compile
and exit nonzero with its own `FAIL: find-cart:` message.

## Hints

- Compare the found iterator against `cart.end()` before visiting `it->name`.
- Borrow each item in the lambda (`const Item&`); copying works but hides
  per-element cost on big carts.
- Searching the last row and an empty cart exposes the stopped-early loop.

## Solution rubric

An adequate solution:

1. uses `std::find_if` with a name predicate borrowing each item;
2. checks against `end` before visiting and reports absence honestly;
3. finds the first, middle, and last rows plus the empty-cart absence.

## Discuss

Why does comparing against `end` before visiting make the search safe on an
empty cart, and what does the algorithm version state that the loop hid?
