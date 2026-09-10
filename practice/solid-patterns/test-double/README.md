# Handle: test-double (prove the boundary is testable)

## Prerequisites

Solid-patterns L1: a test double is a stand-in implementation proving a
boundary is testable. You need a C++20 compiler. The double implements the
same small `Storage` contract (`put`, `count`) and records what it observes.

## Objective

Write `RecordingStorage` so it observes every `store_report` call in order:
three stores (weights 5, 6, 0) must read back as charges 4, 9, 0 with count 3.
A double that guesses, hardcodes, or filters is a lie the tests would bless.

## Files to edit

- `starter.cpp` — the double remembers only the latest charge and always
  counts 1, so history is lost. Record every observed charge in order; the
  checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-hardcoded.cpp` — plausible-but-wrong: returning the expected count
  and charges as literals instead of observing. Compiles cleanly, exits
  nonzero at runtime.
- `wrong-filters-zero.cpp` — plausible-but-wrong: silently dropping zero
  charges "because nothing happened". Compiles cleanly, exits nonzero at
  runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/solid-patterns/test-double/starter.cpp -o /tmp/cpp-oops-solid-patterns-double-starter
/tmp/cpp-oops-solid-patterns-double-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/solid-patterns/test-double/solution.cpp -o /tmp/cpp-oops-solid-patterns-double-solution
/tmp/cpp-oops-solid-patterns-double-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-hardcoded.cpp` or `wrong-filters-zero.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: test-double:` on stderr). The solution is expected to print
`PASS: test-double` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: test-double:` message.

## Hints

- A double's only job is faithful observation: record first, interpret never.
- Zero is a real observation. Which production bug would a filtering double
  hide from the test that trusts it?

## Solution rubric

An adequate solution:

1. records all three charges in call order, including 0;
2. reports count 3 with no literals standing in for observations;
3. changes only the defective lines, not the checks.

## Discuss

Why must a double implement the same small contract as the real thing, and
what breaks when it quietly promises less?
