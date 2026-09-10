# Handle: link-error (read the stage: compile ok, link failed)

## Prerequisites

Headers L2: a missing declaration stops the compiler ("was not declared");
a missing definition stops the linker ("undefined reference"). You need a
C++20 compiler. Name the stage before touching any command.

## Objective

Diagnose a two-file program whose call compiles but never links.
`starter.cpp` declares `parcels::fee_for` through the header and calls it,
yet no translation unit defines it: the compile succeeds and the link fails.
Repair it by defining the fee bands once in `calc.cpp` (0 for non-positive
weights, 4 up to and including 5, 9 above), then linking both objects.

## Files to edit

- `starter.cpp` — declares through `calc.hpp` and calls `fee_for`, but the
  program links this unit alone. Watch the compile pass and the link fail.
- `calc.hpp` — declares `parcels::fee_for` (shared by all units).
- `calc.cpp` — defines `parcels::fee_for` exactly once.
- `solution.cpp` — reference main: same calls as the starter, linked with
  both objects.
- `wrong-signature.cpp` — plausible-but-wrong: defines `fee_for` for a
  different parameter type. It compiles cleanly, yet the link still fails,
  because the declared signature is still undefined.

Each `.cpp` file includes its header first.

## Standard and exact commands

Show the starter failing at the link stage (the compile passes):

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -c \
  practice/headers/link-error/starter.cpp -o /tmp/cpp-oops-headers-link-starter.o
c++ /tmp/cpp-oops-headers-link-starter.o -o /tmp/cpp-oops-headers-link-starter
```

Build the reference repair unit by unit, then link and run:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -c \
  practice/headers/link-error/calc.cpp -o /tmp/cpp-oops-headers-link-calc.o
c++ -std=c++20 -Wall -Wextra -Wpedantic -c \
  practice/headers/link-error/solution.cpp -o /tmp/cpp-oops-headers-link-solution.o
c++ /tmp/cpp-oops-headers-link-calc.o /tmp/cpp-oops-headers-link-solution.o \
  -o /tmp/cpp-oops-headers-link
/tmp/cpp-oops-headers-link
```

Show the wrong repair failing the same way, replacing `calc.cpp` with
`wrong-signature.cpp` in the two compile lines and linking the result.

The starter is expected to compile cleanly and then fail at the link stage
with a nonzero exit. The solution is expected to print `PASS: link-error`
and exit zero. The wrong repair is expected to compile cleanly and still
fail at the link stage with a nonzero exit.

## Hints

- If the failure names a line in one file, it is a compile error; if it
  names the whole join after every unit compiled, it is a link error.
- A new overload is a new function: the declared signature stays undefined
  until its own exact body exists.

## Solution rubric

An adequate solution:

1. states the starter's stage (compile passed, link failed) before repairing;
2. defines the declared signature exactly once and links both objects;
3. explains why the wrong overload leaves the declared signature undefined.

## Discuss

Why does compiling check the announcement while only linking checks the
body, and what does that split tell you about where to look first?
