# Handle: reseat-myth (`ref = x` writes through)

## Prerequisites

Nickname-ref exercise (reference aliasing writes through) plus the L4
pointer section (address cards that can switch targets). You need a C++20
compiler. A reference is a nickname: a second name for a box that already
exists, bound once at birth.

## Objective

Kill the "reseat" misconception for good: `nick = beta` does NOT move the
nickname from `alpha` to `beta` — it copies `beta`'s value INTO `alpha`
through the nickname. Prove it three ways: the value changed, the source did
not, and the address never moved. Contrast with a pointer, which really can
be reseated.

## Files to edit

- `starter.cpp` — asserts the rebind story (alpha untouched at 1, nick now
  at beta's address). Run it, watch it fail, then rewrite the checks to state
  the write-through truth.
- `solution.cpp` — reference implementation and checks, plus the
  pointer-reseat contrast.
- `wrong-rebind.cpp` — plausible-but-wrong: full rebind story. Compiles
  cleanly, exits nonzero on the first check.
- `wrong-addr.cpp` — plausible-but-wrong: accepts the write-through value
  but still claims the nickname moved address. Compiles cleanly, exits
  nonzero on the address check.

Each file is self-contained (its own tiny check helper); no support headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/primer/reseat-myth/starter.cpp -o /tmp/cpp-oops-primer-reseat-starter
/tmp/cpp-oops-primer-reseat-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/primer/reseat-myth/solution.cpp -o /tmp/cpp-oops-primer-reseat-solution
/tmp/cpp-oops-primer-reseat-solution
```

Compile and run each wrong variant (same shape, e.g. `wrong-rebind.cpp`):

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/primer/reseat-myth/wrong-rebind.cpp -o /tmp/cpp-oops-primer-reseat-wrong-rebind
/tmp/cpp-oops-primer-reseat-wrong-rebind
```

The starter is expected to compile and exit nonzero: `alpha` is `2`, not
`1`, so the rebind expectation fails immediately. The solution is expected
to print `PASS: reseat-myth` and exit zero. Each `wrong-*.cpp` file compiles
cleanly and exits nonzero with its own `FAIL: reseat-myth:` message.

## Hints

- After `int& nick = alpha; nick = beta;`, ask three questions: what is
  `alpha`? what is `beta`? what is `&nick`? Only one story answers all three.
- `&nick == &alpha` before AND after the assignment is the killer evidence.
  A moved nickname would have a new address; check whether it does.
- The pointer contrast at the end of the solution is the memory hook:
  pointers reseat (`ptr = &beta` moves it), references never do.

## Solution rubric

An adequate solution:

1. `alpha == 2` after `nick = beta` (write-through happened);
2. `beta == 2` still (source only read);
3. `&nick == &alpha`, unchanged from before (never rebound);
4. pointer contrast: reseated `ptr == &beta` and `*ptr == 2`;
5. compiles cleanly under `-Wall -Wextra -Wpedantic`, prints
   `PASS: reseat-myth`.

## Discuss

If references cannot reseat and cannot be null, when would you still choose
a pointer? What does each choice promise the reader of your code?
