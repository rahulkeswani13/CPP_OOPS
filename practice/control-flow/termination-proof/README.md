# Handle: termination-proof (argue a loop finishes, then prove it)

## Prerequisites

Control-flow L2/L4: termination arguments (name the progress, count the
laps) and the empty / one-step / boundary test trio. You need a C++20
compiler. Integer division drops the fraction: 7 / 2 is 3, and 1 / 2 is 0.

## Objective

Implement `count_halvings(n)`: how many integer halvings it takes n to reach
0. Cover the empty input (0 needs 0 laps), one step (1 needs 1), and the
boundaries (7 needs 3, 8 needs 4, 100 needs 7). Then write the termination
argument in one or two sentences: what shrinks, and why it must reach 0.

## Files to edit

- `starter.cpp` — the loop quits while n is still positive-but-1 (`n > 1`),
  so 1 answers 0 and 8 answers 3. Fix the exit condition; the checks stay as
  they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-stops-early.cpp` — plausible-but-wrong: renames the counter without
  changing the exit, so the early quit survives. Compiles cleanly, exits
  nonzero at runtime.
- `wrong-subtracts.cpp` — plausible-but-wrong: subtracts instead of halving,
  so the loop terminates with the wrong counts. Compiles cleanly, exits
  nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/control-flow/termination-proof/starter.cpp -o /tmp/cpp-oops-control-flow-proof-starter
/tmp/cpp-oops-control-flow-proof-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/control-flow/termination-proof/solution.cpp -o /tmp/cpp-oops-control-flow-proof-solution
/tmp/cpp-oops-control-flow-proof-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-stops-early.cpp` or `wrong-subtracts.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: termination-proof:` on stderr). The solution is expected to print
`PASS: termination-proof` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: termination-proof:` message.

## Hints

- Trace n = 1 by hand: it is positive, so it needs one more halving. Which
  exit condition lets that final lap run?
- Halving strictly shrinks every positive n (n / 2 < n for n >= 1), so the
  loop cannot run forever. Say that, with the lap counts, and the argument
  is complete.

## Solution rubric

An adequate solution:

1. answers 0, 1, 2, 3, 4, and 7 laps for inputs 0, 1, 2, 7, 8, and 100;
2. states the termination argument (halving strictly shrinks positive n, so
   0 is reached after finitely many laps);
3. defends the while form in one sentence (the exit is discovered by the
   body's shrinking work, not by a preset count).

## Discuss

Why is n = 1 the single most valuable test for any loop exit, and what would
a for version of this loop have to pretend to know up front?
