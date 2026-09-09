# Trace calls: predict a call/return trace

## Prerequisites

Read the reading-primer L1 material about functions (a named recipe: it takes
an input in, gives a result back out with `return`) and calls (using the
recipe by name). You need a C++20 compiler.

## Objective

Trace `add_one(double_it(3))` by hand — which function runs first, what each
one returns — then compile the program and compare your prediction with what
the checks observe.

## Files to edit

- `starter.cpp` — the attempt. Fix the predicted result and call order.
- `solution.cpp` — reference answer; inspect it only after your attempt.
- `wrong-order.cpp`, `wrong-value.cpp` — plausible-but-wrong repairs that the
  checks reject; read them after solving.
- Each file carries its own tiny `require` helper (a plain function using only
  lesson vocabulary); do not copy it elsewhere, just read it.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic practice/primer/trace-calls/starter.cpp -o /tmp/cpp-oops-primer-trace-calls-starter
/tmp/cpp-oops-primer-trace-calls-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic practice/primer/trace-calls/solution.cpp -o /tmp/cpp-oops-primer-trace-calls-solution
/tmp/cpp-oops-primer-trace-calls-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-order.cpp` or `wrong-value.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: trace-calls:` on stderr). The solution is expected to print
`PASS: trace-calls` and exit zero. Each wrong repair is expected to compile
and exit nonzero with its own `FAIL: trace-calls:` message.

## Hints

- In `add_one(double_it(3))`, the inner call must finish before the outer call
  can use its result. Work out `double_it(3)` first.
- Reading order is not execution order: the outer name appears first when you
  read left to right, but the inner call runs first.

## Solution rubric

An adequate solution:

1. predicts the final result `7` (`3 * 2 = 6`, then `6 + 1`);
2. predicts `8` for the swapped nesting `double_it(add_one(3))`
   (`3 + 1 = 4`, then `4 * 2`), proving the inner job always runs first;
3. changes only the predictions, not the traced functions.

## Discuss

Why must the inner call finish before the outer call starts, and why do the
two nestings (`7` vs `8`) prove it?
