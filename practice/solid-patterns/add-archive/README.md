# Handle: add-archive (grow behavior without editing callers)

## Prerequisites

Solid-patterns L1–L2: open/closed as a heuristic (accept new behavior without
rewriting old code) and substitution contracts (one behavioral check covers
every implementation). Project D assumption, shared with the lesson exit
task: two storages behind one small `Storage` interface, fee bands as fixed
inputs, `total_fees` as the generic operation. Morning alignment with topic
14 confirms the final D shape; this exercise only needs the interface below.

## Objective

Add a genuine third implementation, `ArchiveStorage` (one `"weight:charge"`
line per record), behind the existing `Storage` interface without touching
`store_report` or its existing callers. The archive must price weight 5 at 4
and record the line `5:4`; the list path must still price 6 at 9.

## Files to edit

- `starter.cpp` — the archive branch bypasses the injected `db` through a
  side channel, and every caller must pass a `Backend` tag. Store through
  `db` instead and drop the tag; the checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-switch-stays.cpp` — plausible-but-wrong: documenting the tag switch
  keeps the defect; each future backend still edits the function and every
  caller. Compiles cleanly, exits nonzero at runtime.
- `wrong-reuse-inherit.cpp` — plausible-but-wrong: deriving the archive from
  the list to reuse its rows. The new `put` fills archive lines while the
  inherited `count` reads the empty base rows. Compiles cleanly, exits
  nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/solid-patterns/add-archive/starter.cpp -o /tmp/cpp-oops-solid-patterns-archive-starter
/tmp/cpp-oops-solid-patterns-archive-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/solid-patterns/add-archive/solution.cpp -o /tmp/cpp-oops-solid-patterns-archive-solution
/tmp/cpp-oops-solid-patterns-archive-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-switch-stays.cpp` or `wrong-reuse-inherit.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: add-archive:` on stderr). The solution is expected to print
`PASS: add-archive` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: add-archive:` message.

## Hints

- Count the places a fourth backend would touch: a new class means one; a
  tag means the function plus every caller.
- Inheritance advertises behaves-as. If the only goal is reusing rows,
  a member or a free function reuses them with no promise attached.

## Solution rubric

An adequate solution:

1. adds `ArchiveStorage` behind `Storage` with no caller edits;
2. records `5:4` for weight 5 and keeps the list path at 9 for weight 6;
3. changes only the defective lines, not the checks.

## Discuss

Compare the tag-switch design with the interface design: what does each cost
when the fourth backend arrives, and which cost did this change request pay?
