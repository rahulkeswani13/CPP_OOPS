# Handle: change-request (Project E core: extend without a rewrite)

## Prerequisites

Project-engineering L1–L4: minimal CMake builds, loud boundary checks,
expected-vs-actual tracing, and old-suites-stay-green discipline. You need
a C++20 compiler plus CMake 3.28 or newer. Work from inside this directory
for the short commands, or prefix every path with
`practice/project-engineering/change-request/` from the repo root.

## Objective

Take the unseen requirement change — the report gains an express-fee
column beside the existing fee column — and implement it without a
rewrite. `fee`: 0 for non-positive weights, 4 up to and including 5, 9
above that. `express_fee` doubles that price. The fixed catalog is weights
0, 5, and 6: fees total 13, express fees total 26. No test reads `cin` or
`argv`.

## Files to edit

- `starter.cpp` — the report main printing the fee column and the `13`
  total, with old checks green. Add the express column beside it; do not
  touch a price, a signature, or an old check.
- `solution.cpp` — reference change: fee lines and `total: 13` untouched,
  express lines and `express total: 26` added beside them, new checks
  beside the old ones.
- `wrong-regression.cpp` — plausible-but-wrong: a single-file rewrite that
  changes `fee(5)` to 8 "to match the new column". The kept `total == 13`
  check fires, convicting the regression.
- `catalog.hpp` / `catalog.cpp` / `CMakeLists.txt` — given and frozen:
  the parcels declarations, their single definitions, and the build
  description. The change touches none of them.

Every `.cpp` file includes its project header first.

## Standard and exact commands

Build the reference change unit by unit, then link and run:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -c \
  practice/project-engineering/change-request/catalog.cpp -o /tmp/cpp-oops-projeng-change-catalog.o
c++ -std=c++20 -Wall -Wextra -Wpedantic -c \
  practice/project-engineering/change-request/solution.cpp -o /tmp/cpp-oops-projeng-change-solution.o
c++ /tmp/cpp-oops-projeng-change-catalog.o /tmp/cpp-oops-projeng-change-solution.o \
  -o /tmp/cpp-oops-projeng-change
/tmp/cpp-oops-projeng-change
```

Build the starter the same way (old behavior, still green):

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -c \
  practice/project-engineering/change-request/starter.cpp -o /tmp/cpp-oops-projeng-change-starter.o
c++ /tmp/cpp-oops-projeng-change-catalog.o /tmp/cpp-oops-projeng-change-starter.o \
  -o /tmp/cpp-oops-projeng-change-starter
/tmp/cpp-oops-projeng-change-starter
```

Rebuild clean from the documented commands (wipe, reconfigure, rebuild,
rerun — the configuration-mismatch repair doubles as the delivery check):

```sh
rm -rf /tmp/cpp-oops-projeng-change-build
cmake -S practice/project-engineering/change-request -B /tmp/cpp-oops-projeng-change-build
cmake --build /tmp/cpp-oops-projeng-change-build
/tmp/cpp-oops-projeng-change-build/change-report
```

Show that the rewriting wrong repair fails its kept check:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/project-engineering/change-request/wrong-regression.cpp -o /tmp/cpp-oops-projeng-change-wrong
/tmp/cpp-oops-projeng-change-wrong
```

The starter is expected to print the three fee lines plus `total: 13` and
`PASS: change-request` with exit zero (its logic is right; the express
column is the task). The reference change is expected to print both
columns plus `total: 13`, `express total: 26`, and `PASS: change-request`
with exit zero, identically from direct compiles and from the clean CMake
rebuild. The wrong repair is expected to print `FAIL: change-request` and
exit nonzero.

## Hints

- Additions sit beside old behavior: new lines, new checks, same prices,
  same signatures, same old expectations.
- An edit to an old check to "make it pass" is the regression smell. The
  old suite passes unmodified or the change is wrong.
- Keep the build instructions current: after the change, a stranger wipes
  the build directory and follows them to green.

## Solution rubric

An adequate solution:

1. prints fee lines 0, 4, 9 with `total: 13` exactly as the starter did;
2. prints express lines 0, 8, 18 with `express total: 26`, checked by new
   expectations written from the brief;
3. leaves `catalog.hpp`, `catalog.cpp`, every old check, and every price
   byte-identical in meaning, and rebuilds warning-clean from an emptied
   build directory.

## Discuss

What distinguishes extending the report from rewriting it, and which kept
green check would have convicted the wrong repair first?
