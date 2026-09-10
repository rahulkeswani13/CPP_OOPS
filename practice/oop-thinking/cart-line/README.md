# Handle: cart-line (compose one item into a priced cart line)

## Prerequisites

OOP-thinking L1–L2: composition (a member object owned by value), const
readers, and the frozen `parcels::fee` bands (0 for non-positive, 4 up to and
including 5, 9 above; `express_fee` doubles). You need a C++20 compiler.
A cart line total is `price * qty + parcels::fee(weight)`.

## Objective

Compose one validated `Item` by value inside a `CartLine` and price the
frozen fixtures: BOOK (price 12, weight 2, qty 2) totals 28; MUG (price 8,
weight 6, qty 1) totals 17; MUG express totals 26.

## Files to edit

- `starter.cpp` — `line_total` multiplies price by quantity but forgets the
  shipping fee, and it is not marked `const`. Add the fee and the `const`;
  the checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-nonconst-getter.cpp` — plausible-but-wrong: a getter hands out the
  owned item by non-const reference, so a client rewrites it. Compiles
  cleanly, exits nonzero at runtime.
- `wrong-stale-total.cpp` — plausible-but-wrong: the total is computed once
  and cached, so a later price change leaves it stale. Compiles cleanly,
  exits nonzero at runtime.
- `wrong-outside-alias.cpp` — plausible-but-wrong: the line borrows an
  outside item instead of owning one, so an outside edit moves the total.
  Compiles cleanly, exits nonzero at runtime (and risks dangling once the
  outside item dies — ownership, not aliasing, is the fix).

Each runnable file is self-contained (its own tiny check helper); no support
headers.
