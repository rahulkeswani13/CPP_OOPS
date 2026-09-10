# Handle: conversion-guard (explicit cents, symmetric free +)

## Prerequisites

Operators L1–L3: member vs free placement, `explicit` blocking silent hops,
asymmetric conversions (a member `+` never converts its left side), and the
compound assignment core. You need a C++20 compiler. Amounts reuse the
Project A fee bands (weights 0, 5, 6 price 0, 4, 9 dollars) as Money cent
values.

## Objective

Guard Money against silent conversions while keeping arithmetic symmetric:
an `explicit` cent constructor plus free `+` overloads that accept a plain
cent count on either side (`m + 200` and `200 + m` reach the same core).
Prove with `std::is_convertible_v` that `int` and `double` no longer hop
silently, and that brace construction still works.

## Files to edit

- `starter.cpp` — the constructor is implicit and `+` is a member, so cents
  hop silently while left-side amounts are rejected. Mark the constructor
  `explicit` and move `+` to symmetric free overloads; the checks stay as
  they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-implicit.cpp` — plausible-but-wrong: "fixes" symmetry by dropping
  `explicit` instead of adding overloads, so `double` amounts convert
  silently again. Compiles cleanly, exits nonzero at runtime.
- `wrong-drops-cents.cpp` — plausible-but-wrong: adds the one-sided cent
  overload but forgets to add the cents in its body. Compiles cleanly, exits
  nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper plus the
parcels schedule); no support headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/operators/conversion-guard/starter.cpp -o /tmp/cpp-oops-operators-guard-starter
/tmp/cpp-oops-operators-guard-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/operators/conversion-guard/solution.cpp -o /tmp/cpp-oops-operators-guard-solution
/tmp/cpp-oops-operators-guard-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-implicit.cpp` or `wrong-drops-cents.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: conversion-guard:` on stderr). The solution is expected to print
`PASS: conversion-guard` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: conversion-guard:` message.

## Hints

- `std::is_convertible_v<int, Money>` asks whether an int hops silently
  (copy-initialization). `explicit` must make that answer false while
  `std::is_constructible_v<Money, long long>` (brace-style) stays true.
- A member `+` can never accept `200 + m`: the fix is free overloads, not a
  wider constructor.
- Test both orders with the same expected total; symmetry means one core,
  not two hand-tuned bodies.
