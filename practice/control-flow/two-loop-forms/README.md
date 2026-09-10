# Handle: two-loop-forms (same sum as for and while)

## Prerequisites

Control-flow L1/L2: counted for headers and while loops with explicit
progress. You need a C++20 compiler. Two spellings of one computation must
agree on every input, including the empty one.

## Objective

Implement `sum_while(n)` so it matches the reference `sum_for(n)` on 0, 1,
5, and 100. The for form is the contract; the while form is your work. Then
state which spelling you would keep for a known count, and why.

## Files to edit

- `starter.cpp` — `sum_while` stops one lap early (`i < n`), so 1..5 sums to
  10. Fix the bound; the checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-parrot.cpp` — plausible-but-wrong: ignores the input and answers 0,
  matching only the empty case. Compiles cleanly, exits nonzero at runtime.
- `wrong-double-step.cpp` — plausible-but-wrong: steps by 2, so half the
  laps are skipped. Terminates, compiles cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/control-flow/two-loop-forms/starter.cpp -o /tmp/cpp-oops-control-flow-forms-starter
/tmp/cpp-oops-control-flow-forms-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/control-flow/two-loop-forms/solution.cpp -o /tmp/cpp-oops-control-flow-forms-solution
/tmp/cpp-oops-control-flow-forms-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-parrot.cpp` or `wrong-double-step.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: two-loop-forms:` on stderr). The solution is expected to print
`PASS: two-loop-forms` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: two-loop-forms:` message.

## Hints

- Lay the two spellings side by side: init, condition, body, progress. The
  for header holds three of the four; find each one in the while version.
- Trace n = 1 by hand first. One lap is the smallest input that separates
  `<` from `<=`.

## Solution rubric

An adequate solution:

1. matches the reference on 0, 1, 5, and 100, including the empty input;
2. runs the laps independently in the while form (no parroting);
3. names the kept spelling with one reason (e.g. the for header shows a
   known count in one line).

## Discuss

When the count is known up front, what does the for header show that the
while version spreads across three places, and why does that matter to a
reader hunting a missing progress step?
