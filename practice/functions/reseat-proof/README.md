# Handle: reseat-proof (`ref = x` writes through)

## Prerequisites

Functions L1 reference parameters plus the L4 pointer section. A pointer
holds a variable's address, may be reseated, and may be empty (`nullptr`);
a reference can do none of those, and that contrast is the point. A reference
is a second name for a variable that already exists, bound once at birth.
You need a C++20 compiler.

## Objective

Kill the "reseat" misconception for good: `ref = beta` does NOT move the
reference from `alpha` to `beta` — it copies `beta`'s value INTO `alpha`
through the reference. Prove it three ways: the value changed, the source did
not, and the address never moved. Contrast with a pointer, which really can
be reseated.

## Files to edit

- `starter.cpp` — asserts the rebind story (alpha untouched at 1, ref now
  at beta's address). Run it, watch it fail, then rewrite the checks to state
  the write-through truth.
- `solution.cpp` — reference implementation and checks, plus the
  pointer-reseat contrast.
- `wrong-rebind.cpp` — plausible-but-wrong: full rebind story. Compiles
  cleanly, exits nonzero on the first check.
- `wrong-addr.cpp` — plausible-but-wrong: accepts the write-through value
  but still claims the reference moved address. Compiles cleanly, exits
  nonzero on the address check.

Each file is self-contained (its own tiny check helper); no support headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/functions/reseat-proof/starter.cpp -o /tmp/cpp-oops-functions-reseat-starter
/tmp/cpp-oops-functions-reseat-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/functions/reseat-proof/solution.cpp -o /tmp/cpp-oops-functions-reseat-solution
/tmp/cpp-oops-functions-reseat-solution
```

Compile and run each wrong variant (same shape, e.g. `wrong-rebind.cpp`):

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/functions/reseat-proof/wrong-rebind.cpp -o /tmp/cpp-oops-functions-reseat-wrong-rebind
/tmp/cpp-oops-functions-reseat-wrong-rebind
```

The starter is expected to compile and exit nonzero: `alpha` is `2`, not
`1`, so the rebind expectation fails immediately. The solution is expected
to print `PASS: reseat-proof` and exit zero. Each `wrong-*.cpp` file compiles
cleanly and exits nonzero with its own `FAIL: reseat-proof:` message.

## Hints

- After `int& ref = alpha; ref = beta;`, ask three questions: what is
  `alpha`? what is `beta`? what is `&ref`? Only one story answers all three.
- `&ref == &alpha` before AND after the assignment is the killer evidence.
  A moved reference would have a new address; check whether it does.
- The pointer contrast at the end of the solution is the memory hook:
  pointers reseat (`ptr = &beta` moves it), references never do.

## Solution rubric

An adequate solution:

1. `alpha == 2` after `ref = beta` (write-through happened);
2. `beta == 2` still (source only read);
3. `&ref == &alpha`, unchanged from before (never rebound);
4. pointer contrast: reseated `ptr == &beta` and `*ptr == 2`;
5. compiles cleanly under `-Wall -Wextra -Wpedantic`, prints
   `PASS: reseat-proof`.

## Discuss

If references cannot reseat and cannot be null, when would you still choose
a pointer? What does each choice promise the reader of your code?
