# Handle: constexpr-sum (prove totals at build time)

## Prerequisites

Templates-concepts L1: constexpr functions, static_assert, and if constexpr
discard. You need a C++20 compiler. `constexpr` evaluates at compile time;
`const` only forbids reassignment.

## Objective

Prove triangular totals during the build with `static_assert`, then confirm
them at run time across 0, 1, 4, 6, and 100. Show that an `if constexpr`
branch on the blank selects the right label for `int` and `int*`, where the
losing arm is never compiled.

## Files to edit

- `starter.cpp` — the triangular formula is off by one pairing, and the two
  `static_assert` lines are commented out (they only compile once the formula
  is right). Fix the formula, then restore both assertions; the checks stay
  as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-swapped.cpp` — plausible-but-wrong: the kind labels are swapped.
  Compiles cleanly, exits nonzero at runtime.
- `wrong-formula.cpp` — plausible-but-wrong: the total squares instead of
  triangulating. Compiles cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/templates-concepts/constexpr-sum/starter.cpp -o /tmp/cpp-oops-templates-cesum-starter
/tmp/cpp-oops-templates-cesum-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/templates-concepts/constexpr-sum/solution.cpp -o /tmp/cpp-oops-templates-cesum-solution
/tmp/cpp-oops-templates-cesum-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-swapped.cpp` or `wrong-formula.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: constexpr-sum:` on stderr). The solution is expected to print
`PASS: constexpr-sum` and exit zero. Each wrong repair is expected to compile
and exit nonzero with its own `FAIL: constexpr-sum:` message.

## Hints

- Pair the numbers 0..n by hand for n = 4 before trusting a formula.
- The discarded arm may name operations this blank lacks; that is the point.
