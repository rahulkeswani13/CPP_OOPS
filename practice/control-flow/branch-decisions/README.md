# Handle: branch-decisions (decide with else-if and switch)

## Prerequisites

Control-flow L1: else-if chains (first true branch wins), switch jumps to the
matching case label, and enum class names a fixed set of choices. You need a
C++20 compiler. A boundary is a value where the decision changes, such as the
exact weight where one fee band ends and the next begins.

## Objective

Price parcels with an else-if chain (`fee`: 0 for non-positive weights, 4 up
to and including 5, 9 above that) and name parcel sizes with a switch on an
enum class (`tag_for`: `S` for Small, `L` for Large). Trace the boundary
weights 0, 5, and 6 by hand before running.

## Files to edit

- `starter.cpp` — the middle-band threshold is off by one, so weight 5 costs
  9. Fix the comparison; the checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-threshold.cpp` — plausible-but-wrong: strict `<` on both thresholds,
  so weight 0 slips into the middle band. Compiles cleanly, exits nonzero at
  runtime.
- `wrong-missing-break.cpp` — plausible-but-wrong: the first switch case has
  no ending, so Small falls through to `L`. Compiles cleanly (possibly with a
  warning), exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/control-flow/branch-decisions/starter.cpp -o /tmp/cpp-oops-control-flow-branch-starter
/tmp/cpp-oops-control-flow-branch-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/control-flow/branch-decisions/solution.cpp -o /tmp/cpp-oops-control-flow-branch-solution
/tmp/cpp-oops-control-flow-branch-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-threshold.cpp` or `wrong-missing-break.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: branch-decisions:` on stderr). The solution is expected to print
`PASS: branch-decisions` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: branch-decisions:` message.

## Hints

- Test the exact boundary weights first: 0, 5, 6. A middle value like 2
  passes under either `<` or `<=`, so it can never expose the defect.
- A switch jumps to the matching label and keeps going until `break` or
  `return`. Read every case ending before trusting the result.

## Solution rubric

An adequate solution:

1. prices 0, 1, 5, and 6 as 0, 4, 4, 9 with the middle band closed at 5;
2. maps both enumerators to their glyphs with no fallthrough;
3. changes only the defective lines, not the checks.

## Discuss

Why do boundary inputs catch threshold defects that middle inputs miss, and
why does a switch case need its own ending?
