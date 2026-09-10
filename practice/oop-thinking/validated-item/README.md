# Handle: validated-item (guard one inventory item with an invariant)

## Prerequisites

OOP-thinking L1: class vs struct defaults, objects with per-object state,
const member functions, and the frozen item invariant
(`price >= 0 && qty >= 0 && weight >= 0`). You need a C++20 compiler.
Money is whole-unit `int`; an invalid update returns `false` and changes nothing.

## Objective

Build an `Item` class with private state, validating setters, and const
readers. Prove a rejected update leaves the old state whole by running it.

## Files to edit

- `starter.cpp` — the setters assign unconditionally and always report
  success. Add the `p < 0` style guards so invalid updates return `false`
  untouched; the checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-public-state.cpp` — plausible-but-wrong: public data lets a client
  assign `-5` directly. Compiles cleanly, exits nonzero at runtime.
- `wrong-mutating-reader.cpp` — plausible-but-wrong: the only "reader" takes
  one unit off the shelf per call. Compiles cleanly, exits nonzero at runtime.
- `wrong-lying-setter.cpp` — plausible-but-wrong: clamps negatives to zero
  but still reports success. Compiles cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.
