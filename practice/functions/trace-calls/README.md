# Handle: trace-calls (trace nested value and reference calls)

## Prerequisites

Functions L2: nested calls finish inside out, and a reference parameter names
the caller's variable while a plain parameter takes a private copy. You need a
C++20 compiler. Predict every printed number by hand before running anything.

## Objective

Hand-trace nested calls that mix value and reference parameters, then confirm
by running. `twice` doubles one value; `add_twice` grows the caller's total by
`twice(v)`. Starting from 0, adding `twice(3)` then `twice(4)` must reach 14.

## Files to edit

- `starter.cpp` — `add_twice` takes `total` by value, so the caller's total
  never moves. Mark each parameter at the door and fix the signature; the
  checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-twice-total.cpp` — plausible-but-wrong: doubles the running total
  instead of the new value. Compiles cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/functions/trace-calls/starter.cpp -o /tmp/cpp-oops-functions-trace-starter
/tmp/cpp-oops-functions-trace-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/functions/trace-calls/solution.cpp -o /tmp/cpp-oops-functions-trace-solution
/tmp/cpp-oops-functions-trace-solution
```

Compile and run the wrong repair the same way, replacing `solution.cpp` with
`wrong-twice-total.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: trace-calls:` on stderr). The solution is expected to print
`PASS: trace-calls` and exit zero. The wrong repair is expected to compile
and exit nonzero with its own `FAIL: trace-calls:` message.

## Hints

- Read the signature before the body: `int total` is a private copy, `int&
  total` is the caller's variable. The body is identical either way.
- Trace the first call fully on paper: `twice(3)` returns 6, then 0 + 6 lands
  wherever the parameter really lives.

## Solution rubric

An adequate solution:

1. predicts 6 then 14 before running;
2. changes only the parameter (`int& total`), not the checks;
3. names which parameter copied (`v`) and which borrowed (`total`).

## Discuss

Why does the same body behave differently under the two signatures, and what
in the signature tells you which behavior you will get?
