# Handle: recurse-sum (same sum as loop and recursion)

## Prerequisites

Functions L2: recursion needs a base case answered directly plus a call on a
smaller input; the topic-02 loop twin counts upward. You need a C++20
compiler. A base case is the input a recursive function answers with no
further call.

## Objective

Implement the 1..n sum as recursion with a base case that matches the loop
reference on 0, 1, 5, and 100. Repair the starter's off-by-one base case. A
missing base case would be worse (runaway recursion bursts the stack), so
this exercise never runs one: the verifier runs only repaired code, including
a depth-100 check that stays far inside the stack.

## Files to edit

- `starter.cpp` — the base case answers 1 instead of 0, so `sum(0)` is off
  by one. Name the base case first, then the smaller call; the checks stay as
  they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-early-base.cpp` — plausible-but-wrong: the base case swallows
  `sum(1)` as 0, so every positive sum lands one short. Compiles cleanly,
  exits nonzero at runtime.
- `wrong-drops-n.cpp` — plausible-but-wrong: recurses but forgets to add `n`
  on the way back out, so every sum collapses to 0. Compiles cleanly, exits
  nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/functions/recurse-sum/starter.cpp -o /tmp/cpp-oops-functions-recurse-starter
/tmp/cpp-oops-functions-recurse-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/functions/recurse-sum/solution.cpp -o /tmp/cpp-oops-functions-recurse-solution
/tmp/cpp-oops-functions-recurse-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp`
with `wrong-early-base.cpp` or `wrong-drops-n.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: recurse-sum:` on stderr). The solution is expected to print
`PASS: recurse-sum` and exit zero. Each wrong repair is expected to compile
and exit nonzero with its own `FAIL: recurse-sum:` message.

## Hints

- Test 0 first: it exercises nothing but the base case, so it isolates the
  defect immediately.
- State the termination argument in two sentences: what shrinks, and which
  input stops the calls.

## Solution rubric

An adequate solution:

1. matches the loop on 0, 1, 5, and 100;
2. states the base case (`n <= 0` answers 0) and why every call reaches it;
3. names which spelling (loop or recursion) it would keep for a known count,
   and why.

## Discuss

Why is testing 0 more revealing than testing 100, and what makes the
depth-100 check safe to run while a missing base case is not?
