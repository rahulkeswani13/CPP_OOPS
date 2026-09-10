# Handle: lifetime-log (print deterministic lifetime events)

## Prerequisites

Constructors L1–L2: declaration order, initializer lists, composed members,
and scope-exit destruction. You need a C++20 compiler. A lifetime event is
one letter appended to a log string at construction (uppercase) or
destruction (lowercase), so the full log spells the exact order.

## Objective

Print a deterministic construction/destruction log for a composed `Kit` and
prove that reordering the initializer list text changes nothing. Trace the
expected letters by hand before running.

## Files to edit

- `starter.cpp` — the members are declared `second` before `first`, so the
  log spells `BA` no matter what the list says. Fix the declarations; the
  checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-list-order.cpp` — plausible-but-wrong: reorders the initializer
  list text while keeping the bad declarations, so the log still spells
  `BA`. Compiles cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/constructors/lifetime-log/starter.cpp -o /tmp/cpp-oops-constructors-lifetime-starter
/tmp/cpp-oops-constructors-lifetime-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/constructors/lifetime-log/solution.cpp -o /tmp/cpp-oops-constructors-lifetime-solution
/tmp/cpp-oops-constructors-lifetime-solution
```

Compile and run the wrong repair the same way, replacing `solution.cpp`
with `wrong-list-order.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: lifetime-log:` on stderr). The solution is expected to print
`PASS: lifetime-log` and exit zero. The wrong repair is expected to compile
and exit nonzero with its own `FAIL: lifetime-log:` message.

## Hints

- Members build in declaration order and die in reverse, whatever the list
  text says. Read the declarations, not the colon.
- Predict the full four-letter log before running: two uppercase builds,
  then two lowercase teardowns in reverse.

## Rubric

Show the failing log before and the passing log after. State in one sentence
why the list reorder could never repair the order.
