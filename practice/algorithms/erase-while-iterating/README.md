# Handle: erase-while-iterating (keep `erase`'s return, or use erase-remove)

## Prerequisites

Algorithms L2: `erase` returns the next valid iterator, and the
erase-remove idiom (`remove_if` shuffles kept rows forward, `erase` drops
the tail). You need a C++20 compiler.

## Objective

Drop every out-of-stock row (`qty == 0`) from the cart and keep every
in-stock row in order. Adjacent out-of-stock rows must both go: the classic
index-loop defect skips the second one.

## Files to edit

- `starter.cpp` — the index loop erases without revisiting the shifted
  position, so the second of two adjacent zero-qty rows survives. Repair it
  with the erase-remove idiom; keep the checks.
- `solution.cpp` — reference implementation and checks.
- `wrong-remove-instock.cpp` — plausible-but-wrong: erase-remove is used,
  but the predicate keeps the wrong rows (it drops `qty > 0`). Compiles
  cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/algorithms/erase-while-iterating/starter.cpp -o /tmp/cpp-oops-algorithms-erase-starter
/tmp/cpp-oops-algorithms-erase-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/algorithms/erase-while-iterating/solution.cpp -o /tmp/cpp-oops-algorithms-erase-solution
/tmp/cpp-oops-algorithms-erase-solution
```

Compile and run the wrong repair the same way, replacing `solution.cpp`
with `wrong-remove-instock.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: erase-while-iterating:` on stderr). The solution is expected to
print `PASS: erase-while-iterating` and exit zero. The wrong repair is
expected to compile and exit nonzero with its own
`FAIL: erase-while-iterating:` message.

## Hints

- After `cart.erase(cart.begin() + i)`, the next row shifts into position
  `i`: erasing and stepping in the same lap skips it.
- The erase-remove idiom states the kept set once, so no position needs
  revisiting by hand.

## Solution rubric

An adequate solution:

1. removes every `qty == 0` row including adjacent pairs;
2. keeps in-stock rows in their original relative order;
3. handles the empty cart and the all-removed cart without special cases.

## Discuss

Why does stating "which rows stay" (erase-remove) survive adjacent matches
while "erase and step" skips one, and where does the returned iterator fit?
