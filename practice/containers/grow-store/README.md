# Handle: grow-store (grow a vector parcel store with push_back)

## Prerequisites

Containers L1: `std::vector<int>` as a resizable owner, `push_back` growth,
`size`, indexing with `size_t`. You need a C++20 compiler. `size` is how
many elements exist; `capacity` is how many fit before the next growth.

## Objective

Build a parcel-weight store holding exactly the boundary weights 0, 5, and 6,
one `push_back` each, then total the shared fee bands (0 for non-positive, 4
up to and including 5, 9 above) with an ordinary loop. The checks require
`size() == 3` and a total of 13, plus a 0 total for the empty store.

## Files to edit

- `starter.cpp` — the totalling loop stops one element early
  (`i + 1 < size`), so the weight-6 parcel never pays. Fix the bound; keep
  the checks.
- `solution.cpp` — reference implementation and checks.
- `wrong-resize-push.cpp` — plausible-but-wrong: `resize(3)` pre-sizes, then
  the pushes append after three default zeros. Compiles cleanly, exits
  nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/containers/grow-store/starter.cpp -o /tmp/cpp-oops-containers-grow-starter
/tmp/cpp-oops-containers-grow-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/containers/grow-store/solution.cpp -o /tmp/cpp-oops-containers-grow-solution
/tmp/cpp-oops-containers-grow-solution
```

Compile and run the wrong repair the same way, replacing `solution.cpp`
with `wrong-resize-push.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: grow-store:` on stderr). The solution is expected to print
`PASS: grow-store` and exit zero. The wrong repair is expected to compile
and exit nonzero with its own `FAIL: grow-store:` message.

## Hints

- Walk every valid index: `i` starts at 0 and the loop runs while
  `i < weights.size()`.
- `resize` changes how many elements exist; it never books empty room.
- The empty store must total 0 without any special case.

## Solution rubric

An adequate solution:

- Pushes exactly the three boundary weights and reports `size() == 3.
- Totals 13 with a loop bounded by `< size()`, using `size_t` for `i`.
- Shows the failing check before and the passing run after, and names the
  rule each fix restores (full-range walk; `resize` adds elements).
