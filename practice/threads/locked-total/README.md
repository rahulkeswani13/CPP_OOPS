# Handle: locked-total (combine partition results under one lock)

## Prerequisites

Threads L1–L2: joined partitions, plus the mutex unit. A mutex is a lock that
lets only one worker hold it at a time; a `std::lock_guard` holds the mutex
from its construction to its destruction, so the guarded lines never overlap
across workers. You need a C++20 compiler.

## Objective

Run three `std::jthread` workers over three disjoint partitions of the fixed
catalog (weights `{0, 5, 6, 3, 9, 5}`, frozen fee bands), and add each
partition subtotal to one shared total with every update guarded by the same
mutex. Expected partition subtotals are 4, 13, and 13; the shared total is 30.

## Files to edit

- `starter.cpp` — two partitions are combined but the third `TODO` is never
  added, so the total stops at 17. Add the missing guarded update.
- `solution.cpp` — reference implementation and checks, including an internal
  50-round determinism repeat.
- `wrong-drop-last.cpp` — plausible-but-wrong: looks complete but never adds
  the last partition. Compiles cleanly, exits nonzero.
- `wrong-double-middle.cpp` — plausible-but-wrong: adds the middle partition
  twice, so the total is 43. Compiles cleanly, exits nonzero.

Each runnable file is self-contained (its own tiny check helper); no support
headers. Locking defects that stay silent (a lock that happens to work, a
partially locked update) cannot be caught by output checks: they are classified
in the lesson diagnoses, never demonstrated by runs. These files check
deterministic combination only.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -pthread \
  practice/threads/locked-total/starter.cpp -o /tmp/cpp-oops-threads-locked-starter
/tmp/cpp-oops-threads-locked-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -pthread \
  practice/threads/locked-total/solution.cpp -o /tmp/cpp-oops-threads-locked-solution
/tmp/cpp-oops-threads-locked-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-drop-last.cpp` or `wrong-double-middle.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: locked-total:` on stderr). The solution is expected to print
`PASS: locked-total` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: locked-total:` message.

## Hints

- One mutex guards the shared total; every worker locks that same mutex for
  its update. A second mutex, or one mutex per worker, guards nothing shared.
- Workers compute their subtotal privately first, then hold the lock only for
  the short `total = total + part` step: short locked regions, not whole loops.
- After `join`, no worker is running, so the final read needs no lock.
