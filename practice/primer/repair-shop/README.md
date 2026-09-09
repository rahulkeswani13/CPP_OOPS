# Handle: repair-shop (build, trace, and repair a small program)

## Prerequisites

All of L1–L3: variables and braces, `const`, references, functions and calls, tracing,
narrowing refusals, scope rules, and initialization-versus-assignment. You need a C++20
compiler and, for the last step, either `lldb` or `gdb`. A breakpoint pauses
the program on a line so you can inspect variables mid-run.

## Objective

Independently repair a small shop program that prints a bill tag. Three
defects stand in the way: two compiler refusals to reproduce and explain, and
one wrong value to trace, predict, and fix. The finished program prints
exactly `ada: 29` and exits zero.

## Files to edit

- `starter.cpp` — the attempt. It compiles, but its checks fail. Repair all
  three defects; do not restructure the program.
- `solution.cpp` — reference implementation and checks; open it only after
  your run is green.
- `wrong-silence-chop.cpp` — plausible-but-wrong: silences the narrowing
  check with parens and drops the fee. Compiles cleanly, exits nonzero.

Each file is self-contained (its own tiny check helper); no support headers.

## Standard and exact commands

Compile and run the starter (expect a check failure, not a compile error):

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/primer/repair-shop/starter.cpp -o /tmp/cpp-oops-primer-repair-starter
/tmp/cpp-oops-primer-repair-starter
```

Compile and run the reference solution (expect `ada: 29` and a PASS line):

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/primer/repair-shop/solution.cpp -o /tmp/cpp-oops-primer-repair-solution
/tmp/cpp-oops-primer-repair-solution
```

Compile and run the wrong variant (expect `FAIL: repair-shop:`):

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/primer/repair-shop/wrong-silence-chop.cpp -o /tmp/cpp-oops-primer-repair-wrong
/tmp/cpp-oops-primer-repair-wrong
```

## Experiments (do these before repairing)

Experiment 1 — reproduce the narrowing refusal. Change the total's declaration to
braces (`int total{subtotal + 0.5};`) and compile. Copy the first compiler
report into row 1 of the table below, in your own words, then repair the
declaration honestly (one that holds exactly what the bill needs).

Experiment 2 — reproduce the scope refusal. Wrap `int fee{5};` in its own
braces `{ ... }`, leaving `total = total + fee;` outside, and compile. Copy
the first report into row 2, then repair (declare what later lines need in the
outer scope, or move the use inside).

Experiment 3 — trace the running program. With both refusals repaired, trace
by hand, write down your predicted tag, run, and only then repair the line
that overwrites the total.

| # | Refused line | What the report means (one sentence) | Honest repair |
| --- | --- | --- | --- |
| 1 | | | |
| 2 | | | |

## Under the debugger

Prove the fee line does its job. Build the repaired program as `shop`, open
it in your debugger, and set a breakpoint on the `total = total + fee;` line:

- lldb: `lldb ./shop`, then `breakpoint set --line <N>`, `run`,
  `print total` (expect 24 — the line has not run yet), `next`,
  `print total` (expect 29), `quit`.
- gdb: `gdb ./shop`, then `break <N>`, `run`, `print total` (24), `next`,
  `print total` (29), `quit`.

## Hints

- A refusal is a diagnosis, not an enemy: parens make it compile, braces
  make it honest. The checks accept only the honest version's tag.
- `total = fee;` reads as "throw away the total, store the fee". If the
  printed tag equals the fee, an overwrite ate your running total.
- The debugger pair (24 then 29) is the fee line's whole story: before it
  runs, after it runs.

## Solution rubric

An adequate repair:

1. prints exactly `ada: 29` and exits zero;
2. shows both compiler reports with a one-sentence meaning each, plus the
   honest repair for each (no paren silencing, no use past a closing brace);
3. states the hand-traced prediction (`ada: 5`) with the line-by-line values
   before the overwrite was repaired;
4. states the debugger breakpoint line with both printed values (24, 29)
   and what the pair proves;
5. compiles cleanly under `-Wall -Wextra -Wpedantic`.

## Discuss

Which defect was cheapest to fix and which taught the most? When is a
compiler refusal more useful than a passing run?
