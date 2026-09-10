# Handle: validated-parcel (construct validated values)

## Prerequisites

Constructors L1: default member initializers, constructors with initializer
lists, and delegation. You need a C++20 compiler. The parcel fee bands are
fixed: `fee` is 0 for non-positive weights, 4 up to and including 5, 9 above
that; `express_fee` doubles the price. The normalization policy for this
exercise: negative weights normalize to 0 at construction.

## Objective

Build a guarded `Parcel` class whose every constructor path establishes the
invariant (weight is never negative) and prices the boundary weights 0, 5,
and 6 correctly. Trace the checks by hand before running.

## Files to edit

- `starter.cpp` — the constructor assigns in its body and never normalizes,
  so negative weights survive. Fix the construction; the checks stay as is.
- `solution.cpp` — reference implementation and checks.
- `wrong-band.cpp` — plausible-but-wrong: strict `< 5` on the middle band,
  so weight 5 costs 9. Compiles cleanly, exits nonzero at runtime.
- `wrong-clamp-one.cpp` — plausible-but-wrong: negatives clamp to 1 instead
  of 0, so `Parcel{-2}` weighs 1. Compiles cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/constructors/validated-parcel/starter.cpp -o /tmp/cpp-oops-constructors-validated-starter
/tmp/cpp-oops-constructors-validated-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/constructors/validated-parcel/solution.cpp -o /tmp/cpp-oops-constructors-validated-solution
/tmp/cpp-oops-constructors-validated-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-band.cpp` or `wrong-clamp-one.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: validated-parcel:` on stderr). The solution is expected to print
`PASS: validated-parcel` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: validated-parcel:` message.

## Hints

- Test the exact boundary weights first: 0, 5, 6, plus one negative.
- Build the member in the initializer list from a normalizing helper, and let
  the default constructor delegate to the validating build.
- A const member would refuse body assignment entirely; the list is the only
  site that works for every member kind.

## Rubric

Show the failing check before and the passing run after. Name the rule each
fix restores (list construction, delegation, documented normalization).
