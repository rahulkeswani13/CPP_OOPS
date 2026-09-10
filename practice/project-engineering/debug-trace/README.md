# Handle: debug-trace (debugger investigation with an expected-vs-actual table)

## Prerequisites

Project-engineering L1/L2: debugger inspection, expected versus actual
comparison, fixed weights 0, 5, and 6 totaling 13. You need a C++20
compiler and a debugger (`lldb` or `gdb`). Work from inside this directory
for the short commands, or prefix every path with
`practice/project-engineering/debug-trace/` from the repo root.

## Objective

Diagnose a wrong report total the disciplined way: reproduce it, inspect
the live running total row by row, record the expected-vs-actual table
below, and repair exactly the convicted row. `fee`: 0 for non-positive
weights, 4 up to and including 5, 9 above that.

## Files to edit

- `starter.cpp` — totals 8 for weights {0, 5, 6} and its own check fires.
  That failure is your symptom, not your diagnosis. Investigate before
  editing.
- `solution.cpp` — reference repair changing only the convicted row.
- `wrong-guess.cpp` — plausible-but-wrong: edits the first addition, which
  was already right, and lands on 12. Still fails, differently.

## Expected-vs-actual table (fill this during investigation)

| Row | Expected addition | Expected running | Actual running |
| --- | --- | --- | --- |
| `fee(0)` | 0 | 0 | ? |
| `fee(5)` | 4 | 4 | ? |
| third call | 9 | 13 | ? |

Read the `?` column from the debugger, not from re-reading the code: break
on each addition, print `total`, and write down the live value.

## Standard and exact commands

Compile with debug information and reproduce the symptom:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -g \
  practice/project-engineering/debug-trace/starter.cpp -o /tmp/cpp-oops-projeng-trace-starter
/tmp/cpp-oops-projeng-trace-starter
```

Inspect the live values (lldb shown; gdb users: `break`, `run`, `print`):

```sh
lldb /tmp/cpp-oops-projeng-trace-starter
(lldb) breakpoint set --line 34
(lldb) run
(lldb) print total
(lldb) next
(lldb) print total
```

Compile and run the reference repair:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/project-engineering/debug-trace/solution.cpp -o /tmp/cpp-oops-projeng-trace
/tmp/cpp-oops-projeng-trace
```

Show that the guessed edit still fails:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/project-engineering/debug-trace/wrong-guess.cpp -o /tmp/cpp-oops-projeng-trace-wrong
/tmp/cpp-oops-projeng-trace-wrong
```

The starter is expected to print `total: 8` and then fail its check with a
nonzero exit. The reference repair is expected to print `total: 13` plus
`PASS: debug-trace` and exit zero. The wrong repair is expected to print
`total: 12` and fail its check with a nonzero exit.

## Hints

- The first row where actual departs from expected is the defect's address;
  everything above it is alibi, everything below it is fallout.
- One row changed means one row repaired: a diff touching two additions is
  guessing.
- End with the filled table, not just a green run: the table is the
  investigation's record.

## Solution rubric

An adequate solution:

1. reproduces `total: 8` before any edit;
2. fills the table from debugger-printed values and convicts the third row;
3. changes only that row and reruns to `PASS: debug-trace`.

## Discuss

Why does the investigation end in a table rather than in a passing run, and
what distinguishes the reference repair from the guessed edit?
