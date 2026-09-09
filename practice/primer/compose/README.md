# Handle: compose (stack two functions)

## Prerequisites

Trace-calls exercise (predict + run call/return trace). You need a C++20
compiler. A function is a named recipe: it takes inputs in parentheses and
`return`s one result. Calling means running the recipe with your inputs.

## Objective

Stack two tiny helpers — `add_one` then `double_it` — into one `compose`
function. Predict `compose(4)` on paper first (`(4 + 1) * 2 == 10`), then make
the program agree with your hand trace and prove call order matters.

## Files to edit

- `starter.cpp` — `compose` stacks the helpers in the wrong order. Fix the
  body; the checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-order.cpp` — plausible-but-wrong: doubles first, adds second.
  Compiles cleanly, exits nonzero.
- `wrong-drop.cpp` — plausible-but-wrong: drops the doubling step. Compiles
  cleanly, exits nonzero.

Each file carries its own tiny `require` helper; a failed check reports the failure and exits nonzero.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/primer/compose/starter.cpp -o /tmp/cpp-oops-primer-compose-starter
/tmp/cpp-oops-primer-compose-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/primer/compose/solution.cpp -o /tmp/cpp-oops-primer-compose-solution
/tmp/cpp-oops-primer-compose-solution
```

Compile and run each wrong variant (same shape, e.g. `wrong-order.cpp`):

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/primer/compose/wrong-order.cpp -o /tmp/cpp-oops-primer-compose-wrong-order
/tmp/cpp-oops-primer-compose-wrong-order
```

The starter is expected to compile and exit nonzero: `compose(4)` returns 9
instead of 10, so the hand-trace check fails. The solution is expected to
print `PASS: compose` and exit zero. Each `wrong-*.cpp` file compiles cleanly
and exits nonzero with its own `FAIL: compose:` message.

## Hints

- Read `compose` inside-out: the innermost call runs first. Which helper's
  result feeds the other?
- `compose(0)` is 2 when correct but 1 under either fault, so it proves the
  fix works without telling you which fault you had — `compose(4)` (10 vs 9
  vs 5) separates all three. Trace each on paper before running.
- The last check compares `compose(4)` against the explicitly reversed
  stacking — your fix must differ from it.

## Solution rubric

An adequate solution:

1. `add_one(4) == 5` and `double_it(5) == 10` (helpers correct);
2. `compose(4) == 10` and `compose(0) == 2` (stacked in the right order);
3. `compose(4)` differs from the reversed stacking (order proven, not luck);
4. compiles cleanly under `-Wall -Wextra -Wpedantic`, prints `PASS: compose`.

## Discuss

When you stack `f(g(x))`, which runs first and why does swapping the order
usually change the answer? Where have you seen stacked calls in real code?
