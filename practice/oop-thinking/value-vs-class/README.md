# Handle: value-vs-class (discount in two shapes, invariant intact in one)

## Prerequisites

OOP-thinking L1 + L4: free versus member functions, the struct-vs-class
choice, and OOP as one design tool. You need a C++20 compiler. A discount
is an integer percent from 0 to 100; anything else is rejected with the
price unchanged.

## Objective

Extend the value-plus-free-functions shape (`ItemValue` struct) and the
class shape (`Item`) with a discount, and show which shape keeps the
`price >= 0` promise when a 150-percent discount arrives.

## Files to edit

- `starter.cpp` — the free function subtracts the discount with no range
  check, so a 150-percent discount drives the price negative. Guard it;
  the checks stay as they are.
- `solution.cpp` — reference: the class member validates and reports
  `false`; the free function must repeat the check by hand, which is the
  lesson (the guard lives in one place only in the class shape).
- `wrong-free-tweak.cpp` — plausible-but-wrong: the free function clamps to
  zero silently and returns nothing, so the caller cannot tell a real price
  from a rescued one. Compiles cleanly, exits nonzero at runtime.
- `wrong-member-skips.cpp` — plausible-but-wrong: the member assigns the
  discounted price directly, bypassing its own setter. Compiles cleanly,
  exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.
