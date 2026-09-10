# Handle: split-project (split one file into a header and sources)

## Prerequisites

Headers L1: a translation unit is one `.cpp` file with its includes expanded;
headers declare, exactly one `.cpp` file defines; guards keep one copy per
unit; `parcels::fee` qualifies. You need a C++20 compiler. Work from inside
this directory for the short commands, or prefix every path with
`practice/headers/split-project/` from the repo root.

## Objective

Split a single-file parcels fee calculator into `calc.hpp` (`parcels`
namespace declarations), `calc.cpp` (the single definitions), and a main file
that includes the header first. `fee`: 0 for non-positive weights, 4 up to
and including 5, 9 above that. `tag_for`: `S` for Small, `L` for Large.
Compile each `.cpp` file on its own, then link the objects.

## Files to edit

- `starter.cpp` — the whole calculator in one file. It compiles alone and its
  checks pass; your task is its shape, not its numbers. Split it without
  changing any price or glyph.
- `calc.hpp` / `calc.cpp` / `solution.cpp` — reference split and checks.
- `wrong-decl.hpp` + `wrong-main.cpp` + `wrong-extra.cpp` — plausible-but-wrong:
  the fee body sits in the header without `inline`, included by two
  translation units. Each unit compiles; the link fails on the duplicate
  definition.

Each header is self-contained (includes what its own names need; here it
needs nothing) and every `.cpp` file includes its header first.

## Standard and exact commands

Compile each translation unit of the reference split, then link:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -c \
  practice/headers/split-project/calc.cpp -o /tmp/cpp-oops-headers-split-calc.o
c++ -std=c++20 -Wall -Wextra -Wpedantic -c \
  practice/headers/split-project/solution.cpp -o /tmp/cpp-oops-headers-split-solution.o
c++ /tmp/cpp-oops-headers-split-calc.o /tmp/cpp-oops-headers-split-solution.o \
  -o /tmp/cpp-oops-headers-split
/tmp/cpp-oops-headers-split
```

Compile and run the monolith starter the single-file way, replacing the three
build lines with:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/headers/split-project/starter.cpp -o /tmp/cpp-oops-headers-split-starter
/tmp/cpp-oops-headers-split-starter
```

Show the duplicate-definition failure by compiling both wrong units (each
compile succeeds) and linking them (the link fails):

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -c \
  practice/headers/split-project/wrong-main.cpp -o /tmp/cpp-oops-headers-split-wrong-main.o
c++ -std=c++20 -Wall -Wextra -Wpedantic -c \
  practice/headers/split-project/wrong-extra.cpp -o /tmp/cpp-oops-headers-split-wrong-extra.o
c++ /tmp/cpp-oops-headers-split-wrong-main.o /tmp/cpp-oops-headers-split-wrong-extra.o \
  -o /tmp/cpp-oops-headers-split-wrong
```

The starter is expected to compile, link, and print `PASS: split-project`
with exit zero (its logic is right; its shape is the task). The reference
split is expected to print `PASS: split-project` and exit zero. The wrong
repair is expected to compile both units cleanly and then fail at the link
stage with a nonzero exit.

## Hints

- Compile each `.cpp` on its own first; only link once every object file builds.
- The header carries declarations plus the guard plus the namespace; the body
  lives in exactly one `.cpp` file.
- Name the stage of each failure aloud: a bad include fails the compile, a
  missing object fails the link.

## Solution rubric

An adequate solution:

1. prices 0, 1, 5, and 6 as 0, 4, 4, 9 with the middle band closed at 5;
2. maps both enumerators to their glyphs with no fallthrough;
3. shows the per-unit compile commands plus the link command, and names which
   stage each failure belonged to.

## Discuss

Why does the same fee body belong in exactly one `.cpp` file, and what in the
build output tells you whether a failure was a compile or a link problem?
