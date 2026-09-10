# Handle: catch-handler (exact handlers, const reference, rethrow)

## Prerequisites

Exceptions L1–L2: try/throw/catch, standard exception types, catch by const
reference, rethrow with a bare `throw;`, and first-match handler selection.
You need a C++20 compiler.

## Objective

Route three failure kinds to three different answers: `handle` returns 1 for
an invalid argument, 2 for a runtime error, and 3 for anything else; `relayed`
catches an invalid argument locally and re-signals the unchanged error with a
bare `throw;` so the outer layer still sees it.

## Files to edit

- `starter.cpp` — two defects: the invalid-argument kind has no exact handler
  so it falls through to the catch-all and answers 3, and `relayed` drops the
  error instead of rethrowing. Add the handler and the rethrow; the checks
  stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-swallow.cpp` — plausible-but-wrong: an empty catch-all consumes all
  three kinds and answers 0. Compiles cleanly, exits nonzero at runtime.
- `wrong-wrap.cpp` — plausible-but-wrong: catches the invalid argument and
  throws a fresh runtime error, so the outer layer sees a different cause.
  Compiles cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/exceptions/catch-handler/starter.cpp -o /tmp/cpp-oops-exceptions-catch-starter
/tmp/cpp-oops-exceptions-catch-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/exceptions/catch-handler/solution.cpp -o /tmp/cpp-oops-exceptions-catch-solution
/tmp/cpp-oops-exceptions-catch-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-swallow.cpp` or `wrong-wrap.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: catch-handler:` on stderr). The solution is expected to print
`PASS: catch-handler` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: catch-handler:` message.

## Hints

- Clauses are tried top to bottom; the catch-all belongs last or the precise
  clauses never run.
- A bare `throw;` re-signals the same error; naming a fresh error destroys
  the original cause.

## Solution rubric

An adequate solution:

1. orders exact-type handlers before the catch-all and answers 1, 2, 3;
2. catches by const reference throughout;
3. rethrows the unchanged error in `relayed`;
4. changes only the defective lines, not the checks.

## Discuss

Why does handler order decide which clause runs, and why does rethrow keep the
original cause while a fresh throw loses it?
