# Handle: boundary-repair (fix laps and a stray semicolon)

## Prerequisites

Control-flow L2/L3: counted for loops, off-by-one (fencepost) counting, and
the stray semicolon that ends an `if` early. You need a C++20 compiler.
Listing the values a loop variable takes is the fastest way to check a count.

## Objective

Repair two boundary defects: `count_laps(n)` must run exactly n laps (0, 1,
5, and 10 all checked), and `nonnegative(n)` must answer 0 for negatives
while keeping other inputs unchanged.

## Files to edit

- `starter.cpp` — `count_laps` visits 0 through n (one lap too many) and a
  stray `;` makes `nonnegative` always answer 0. Repair the bound and delete
  the semicolon; the checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-fencepost.cpp` — plausible-but-wrong: renames the counter without
  changing the bound, so the extra lap survives. Compiles cleanly, exits
  nonzero at runtime.
- `wrong-absolute.cpp` — plausible-but-wrong: makes the block conditional
  again but answers 2 for -2 instead of 0. Compiles cleanly, exits nonzero
  at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/control-flow/boundary-repair/starter.cpp -o /tmp/cpp-oops-control-flow-repair-starter
/tmp/cpp-oops-control-flow-repair-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/control-flow/boundary-repair/solution.cpp -o /tmp/cpp-oops-control-flow-repair-solution
/tmp/cpp-oops-control-flow-repair-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-fencepost.cpp` or `wrong-absolute.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: boundary-repair:` on stderr). The solution is expected to print
`PASS: boundary-repair` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: boundary-repair:` message.

## Hints

- For the count: write out the values `i` takes for n = 1. `0 <= 1` and
  `1 <= 1` are both true, so that loop runs twice, not once.
- For the semicolon: read `if (n < 0);` aloud as "if n is negative, do
  nothing." The block on the next line is then just a block.

## Solution rubric

An adequate solution:

1. counts 0, 1, 5, and 10 laps exactly, including the empty (0) and
   one-step (1) cases;
2. answers 3, 0, and 0 for inputs 3, 0, and -2;
3. changes only the defective lines, not the checks.

## Discuss

Why does n = 1 expose an off-by-one that n = 10 might hide during a quick
glance, and why can't the compiler catch a stray semicolon for you?
