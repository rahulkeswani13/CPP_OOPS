# Handle: cmake-build (describe a warning-clean repeatable build)

## Prerequisites

Project-engineering L1: a minimal CMake build, warning flags, repeatable
local tests with fixed inputs. You need a C++20 compiler plus CMake 3.28 or
newer. Work from inside this directory for the short commands, or prefix
every path with `practice/project-engineering/cmake-build/` from the repo root.

## Objective

Split the single-file parcels catalog calculator into `catalog.hpp`
(`parcels` namespace declarations), `catalog.cpp` (the single definitions),
and a main file that includes the header first. `fee`: 0 for non-positive
weights, 4 up to and including 5, 9 above that. `express_fee` doubles that
price. Describe the build in `CMakeLists.txt` with warnings on, then build
from a clean directory and run the program.

## Files to edit

- `starter.cpp` — the whole calculator in one file. It compiles alone and its
  checks pass; your task is its shape, not its numbers. Split it without
  changing any price.
- `catalog.hpp` / `catalog.cpp` / `solution.cpp` / `CMakeLists.txt` —
  reference split, checks, and build description.
- `wrong-missing.cpp` — plausible-but-wrong: calls `parcels::fee` with no
  declaration above the use. The unit is refused at the compile stage.

Every header carries a unique guard macro. Every `.cpp` file includes its
project header first.

## Standard and exact commands

Configure and build the reference split from a clean directory, then run it:

```sh
cmake -S practice/project-engineering/cmake-build -B /tmp/cpp-oops-projeng-build
cmake --build /tmp/cpp-oops-projeng-build
/tmp/cpp-oops-projeng-build/report-app
```

Show the same join stage by stage with direct compiles, then link:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -c \
  practice/project-engineering/cmake-build/catalog.cpp -o /tmp/cpp-oops-projeng-catalog.o
c++ -std=c++20 -Wall -Wextra -Wpedantic -c \
  practice/project-engineering/cmake-build/solution.cpp -o /tmp/cpp-oops-projeng-solution.o
c++ /tmp/cpp-oops-projeng-catalog.o /tmp/cpp-oops-projeng-solution.o \
  -o /tmp/cpp-oops-projeng-report
/tmp/cpp-oops-projeng-report
```

Compile and run the monolith starter the single-file way:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/project-engineering/cmake-build/starter.cpp -o /tmp/cpp-oops-projeng-starter
/tmp/cpp-oops-projeng-starter
```

Show the compile-stage refusal of the wrong repair:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -c \
  practice/project-engineering/cmake-build/wrong-missing.cpp -o /tmp/cpp-oops-projeng-wrong.o
```

The starter is expected to compile, link, and print `PASS: cmake-build`
with exit zero (its logic is right; its shape is the task). The reference
split is expected to print `PASS: cmake-build` and exit zero, whether built
by CMake or by the direct commands. The wrong repair is expected to be
refused at the compile stage with a nonzero exit.

## Hints

- Configure from a clean directory: wipe `build/` before reconfiguring, or a
  stale object will answer for code you already changed.
- Name the stage of each failure aloud: a bad include fails the compile, a
  missing object fails the link.
- Warnings are part of the build: a new warning after an edit points at the
  edit, so rebuild until the build is silent.

## Solution rubric

An adequate solution:

1. prices 0, 5, and 6 as 0, 4, 9 with the middle band closed at 5, and
   doubles each price for `express_fee`;
2. shows the configure command plus the build command (or every per-unit
   compile plus the link), and names which stage each failure belonged to;
3. rebuilds warning-clean from an emptied build directory on demand.

## Discuss

Why does the build description belong in a file rather than in anyone's
memory, and what in the build output tells you whether a failure was a
compile or a link problem?
