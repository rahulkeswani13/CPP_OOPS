# Handle: search-loop (hand-written linear search over the cart)

## Prerequisites

Containers L1–L3: indexing with `size_t`, empty-sequence guards, the -1 miss
convention for an `int` position. You need a C++20 compiler. No algorithms
yet: this module searches with ordinary loops only.

## Objective

Write `find_position` over a cart of `Item{name, weight, qty}` with the
shared fee bands. It returns the first position whose name matches, or -1 on
a miss. The checks cover a duplicate name (first wins), a missing name, an
empty cart, and a 1000-row cart for both a hit and a miss.

## Files to edit

- `starter.cpp` — the walk starts at 1, so the first row is invisible and
  the duplicate `"rope"` reports 2 instead of 0. Start at 0; keep the
  checks.
- `solution.cpp` — reference implementation and checks.
- `wrong-size-sentinel.cpp` — plausible-but-wrong: a miss reports `size()`
  instead of -1. Compiles cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/containers/search-loop/starter.cpp -o /tmp/cpp-oops-containers-search-starter
/tmp/cpp-oops-containers-search-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/containers/search-loop/solution.cpp -o /tmp/cpp-oops-containers-search-solution
/tmp/cpp-oops-containers-search-solution
```

Compile and run the wrong repair the same way, replacing `solution.cpp`
with `wrong-size-sentinel.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: search-loop:` on stderr). The solution is expected to print
`PASS: search-loop` and exit zero. The wrong repair is expected to compile
and exit nonzero with its own `FAIL: search-loop:` message.

## Hints

- Walk `i` from 0 while `i < cart.size()`; the empty cart then runs zero
  laps with no special case.
- Return inside the loop on the first match so duplicates report the first
  position.
- Report a miss as -1, never as `size()`: `size()` is a valid count, not a
  missing position.

## Solution rubric

An adequate solution:

- Finds the first duplicate, reports misses as -1, and stays safe on the
  empty and 1000-row carts.
- Uses `size_t` for the index and converts to `int` only at the return.
- Shows the failing check before and the passing run after, and names the
  rule each fix restores (full-range walk from 0; -1 means absent).
