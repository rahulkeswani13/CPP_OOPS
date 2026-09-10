# Handle: money-core (grow +=, derive +, print with <<)

## Prerequisites

Operators L1: an overload is a function with a symbol for a name, member vs
free placement (mutating `+=` is a member, symmetric `+` is free), stream
insertion returns the stream, and the compound assignment core (`+` derived
from `+=`). You need a C++20 compiler. This exercise uses the shared Project A
schedule (`parcels::fee`: 0 for non-positive weights, 4 up to and including 5,
9 above; `express_fee` doubles the price) with the boundary weights 0, 5, 6.

## Objective

Build the Money arithmetic core in cents: a member `+=` returning `Money&`, a
free `+` derived from it that leaves both operands unchanged, and a free
`operator<<` printing dollars and cents (`4.00`). Prove chaining
(`till += fee += tip`), non-mutation, and output across the fee boundaries.

## Files to edit

- `starter.cpp` — `operator+` is a non-const member that adds into its own
  object, so the left operand silently grows. Move the work into `+=` and
  derive a copying `+`; the checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-mutating-plus.cpp` — plausible-but-wrong: `+` made a member "to reach
  the private count", mutating the left operand. Compiles cleanly, exits
  nonzero at runtime.
- `wrong-assign-plus.cpp` — plausible-but-wrong: `+=` replaces instead of
  adding (`cents_ = other.cents_`), so every sum equals its right side.
  Compiles cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper plus the
parcels schedule); no support headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/operators/money-core/starter.cpp -o /tmp/cpp-oops-operators-core-starter
/tmp/cpp-oops-operators-core-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/operators/money-core/solution.cpp -o /tmp/cpp-oops-operators-core-solution
/tmp/cpp-oops-operators-core-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-mutating-plus.cpp` or `wrong-assign-plus.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: money-core:` on stderr). The solution is expected to print
`PASS: money-core` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: money-core:` message.

## Hints

- The mutating `+` passes every check that only reads the sum. The check that
  rereads the left operand afterwards is the one that catches it.
- `till += fee += tip` groups right to left: trace which `+=` runs first and
  what reference it returns.
- `express_fee(6)` is 18 dollars. If your output shows `18.0`, the two-digit
  cent padding is missing.
