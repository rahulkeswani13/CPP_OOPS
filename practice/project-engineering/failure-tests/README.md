# Handle: failure-tests (boundary and failure tests with loud checks)

## Prerequisites

Project-engineering L1: repeatable local tests, checks that fail loudly,
fixed boundary weights 0, 5, and 6. You need a C++20 compiler. Work from
inside this directory for the short commands, or prefix every path with
`practice/project-engineering/failure-tests/` from the repo root.

## Objective

Harden the parcels fee test suite: fixed boundary inputs 0, 5, and 6, one
non-positive input, and the `express_fee` doubling, each checked against an
expectation written from the brief (0, 4, 9, doubled) with a message naming
its band. `fee`: 0 for non-positive weights, 4 up to and including 5, 9
above that. `express_fee` doubles that price. No test reads `cin` or
`argv`.

## Files to edit

- `starter.cpp` — a weak suite checking one middle weight. It passes, and
  that is the defect: a moved band edge passes unnoticed. Harden it without
  changing any price.
- `solution.cpp` — reference suite with boundary, failure, and doubling
  checks plus the totals check.
- `wrong-expectation.cpp` — plausible-but-wrong: expects `fee(6) == 4`
  against the brief's 9. The loud check fires and the run stops nonzero.
- `wrong-mirror.cpp` — plausible-but-wrong: expects the total to equal the
  same `fee(0) + fee(5) + fee(6)` calls it tests, so any price agrees with
  itself and the suite passes vacuously. It prints `PASS` here, which is
  the defect demonstrating itself.

## Standard and exact commands

Compile and run the reference suite:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/project-engineering/failure-tests/solution.cpp -o /tmp/cpp-oops-projeng-failure
/tmp/cpp-oops-projeng-failure
```

Compile and run the weak starter (it passes; name what it fails to cover):

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/project-engineering/failure-tests/starter.cpp -o /tmp/cpp-oops-projeng-failure-starter
/tmp/cpp-oops-projeng-failure-starter
```

Show the loud failure of the wrong expectation:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/project-engineering/failure-tests/wrong-expectation.cpp -o /tmp/cpp-oops-projeng-failure-wrong
/tmp/cpp-oops-projeng-failure-wrong
```

Show the vacuous pass of the mirrored expectation:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/project-engineering/failure-tests/wrong-mirror.cpp -o /tmp/cpp-oops-projeng-failure-mirror
/tmp/cpp-oops-projeng-failure-mirror
```

The starter is expected to print `PASS: failure-tests` with exit zero (its
logic passes; its coverage is the task). The reference suite is expected to
print `PASS: failure-tests` and exit zero. The wrong repair is expected to
print `FAIL: failure-tests: weight 6 must cost 4` and exit nonzero.

## Hints

- Write each expectation from the brief before reading the implementation;
  a test recomputing its expectation from the code under test agrees with
  any price, right or wrong.
- Cover both edges of the middle band: 5 inside it, 6 outside it, 0 and a
  negative weight below it.
- Name the band in every message so the failure tells you where to look.

## Solution rubric

An adequate solution:

1. checks weights 0, 5, and 6 plus one non-positive input against 0, 4, 9;
2. checks the express doubling 0, 8, 18 and the weights-{0, 5, 6} total 13;
3. fails loudly with the band named on any moved price, exit nonzero.

## Discuss

Why must test expectations come from the brief rather than from the code,
and what does a passing weak suite actually evidence?
