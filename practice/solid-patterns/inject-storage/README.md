# Handle: inject-storage (hand the storage in)

## Prerequisites

Solid-patterns L1: dependency injection means handing implementations in from
outside so creation choices stay visible and testable. You need a C++20
compiler. A `Storage&` parameter borrows one of the caller's storages without
copying it; `virtual` routing of `put`/`count` arrives from topic 14.

## Objective

Repair `store_report` so it stores through its injected `Storage&` instead of
a hidden file-global log. Both `ListStorage` and `TallyStorage` must observe
their own records, with charges 4 for weight 5, 9 for weight 6, and 0 for
weight 0.

## Files to edit

- `starter.cpp` — the report ignores its `db` parameter and writes to a
  global log, so both injected storages stay empty. Route the record into
  `db`; the checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-rename-global.cpp` — plausible-but-wrong: renaming the hidden log
  changes no coupling. Compiles cleanly, exits nonzero at runtime.
- `wrong-double-store.cpp` — plausible-but-wrong: storing every record twice
  ("one for the log, one for the report") doubles every count. Compiles
  cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/solid-patterns/inject-storage/starter.cpp -o /tmp/cpp-oops-solid-patterns-inject-starter
/tmp/cpp-oops-solid-patterns-inject-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/solid-patterns/inject-storage/solution.cpp -o /tmp/cpp-oops-solid-patterns-inject-solution
/tmp/cpp-oops-solid-patterns-inject-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-rename-global.cpp` or `wrong-double-store.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: inject-storage:` on stderr). The solution is expected to print
`PASS: inject-storage` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: inject-storage:` message.

## Hints

- Read the parameter list as the function's needs: a `Storage&` nobody
  writes to is a creation choice hiding somewhere else.
- Renaming a global changes its label, not its coupling. Deleting the global
  is the repair; the parameter is its replacement.

## Solution rubric

An adequate solution:

1. stores every record through the injected `db`, never the global;
2. prices 5, 6, and 0 as 4, 9, and 0 through both implementations;
3. changes only the defective lines, not the checks.

## Discuss

Why does a hidden log defeat a recording test double, even when the charges
come out right?
