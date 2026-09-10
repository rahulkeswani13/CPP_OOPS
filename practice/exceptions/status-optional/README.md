# Handle: status-optional (report absence and failure honestly)

## Prerequisites

Exceptions L1: return-status contracts (a fallible function reports through its
return value, checked at every call site) and `std::optional` absence (missing
values travel as `std::nullopt`, never as sentinels). You need a C++20
compiler.

## Objective

Implement two honest channels for one parcels lookup: `lookup_fee` reports
failure through its return value, and `optional_fee` reports absence through
`std::optional`. Negative weights are invalid; 0 prices at 0; 1–5 price at 4;
6 and up price at 9.

## Files to edit

- `starter.cpp` — two defects: `lookup_fee` reports success for negative
  weights without writing the output, and `optional_fee` returns a 0 sentinel
  instead of `std::nullopt`. Fix the channel, not the checks.
- `solution.cpp` — reference implementation and checks.
- `wrong-swallow.cpp` — plausible-but-wrong: ignores the returned status and
  trusts the output. Compiles cleanly, exits nonzero at runtime.
- `wrong-sentinel.cpp` — plausible-but-wrong: returns -1 for absence instead
  of `std::nullopt`. Compiles cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/exceptions/status-optional/starter.cpp -o /tmp/cpp-oops-exceptions-status-starter
/tmp/cpp-oops-exceptions-status-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/exceptions/status-optional/solution.cpp -o /tmp/cpp-oops-exceptions-status-solution
/tmp/cpp-oops-exceptions-status-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-swallow.cpp` or `wrong-sentinel.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: status-optional:` on stderr). The solution is expected to print
`PASS: status-optional` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: status-optional:` message.

## Hints

- A status the caller never tests is a silent lie; follow the `false` road
  before touching the output.
- Absence is a value (`std::nullopt`), not a failure code; no caller should
  have to guess what -1 means.

## Solution rubric

An adequate solution:

1. returns `false` and writes nothing for negative weights in `lookup_fee`;
2. returns `std::nullopt` for negative weights in `optional_fee`;
3. prices 0, 1, 5, 6 as 0, 4, 4, 9 through both channels;
4. changes only the defective lines, not the checks.

## Discuss

When is absence (`optional`) the honest channel, and when does the caller need
a status or an exception instead?
