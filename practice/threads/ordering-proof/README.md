# Handle: ordering-proof (prove race freedom in words, check determinism by run)

## Prerequisites

Threads L1–L4: joined partitions, locked aggregation, and the ordering-proof
shape. An ordering proof is a short written argument naming, for every shared
value, which partition owns it, which `join` makes it visible, and which mutex
covers each shared update. Passing runs are determinism checks only: they never
prove the absence of a data race. You need a C++20 compiler.

## Objective

Finish the partitioned catalog program (weights `{0, 5, 6, 3, 9, 5}`, frozen
fee bands, total 30), complete `ORDERING_PROOF.md` from its template, and keep
the program's 50-round determinism check green. The proof must contain an
ownership table, a join-visibility statement, a same-mutex coverage statement,
a lifetime table, and one sentence stating that timing never proves
correctness.

## Files to edit

- `starter.cpp` — the program is complete but its expected constants are
  unfilled `TODO` markers, so every check fails. Fill them (13, 17, 30).
- `solution.cpp` — reference implementation and checks.
- `ORDERING_PROOF.md` — the written ordering proof (complete in the reference;
  a template with `TODO` gaps is described in the starter README section
  below — in this exercise the template ships inside the starter's comments).
- `wrong-timing-claim.cpp` — plausible-but-wrong reasoning cast as a program:
  it runs the work a thousand times, sees green, and claims race freedom. It
  rejects itself with `FAIL: ordering-proof:` because repeated timing proves
  nothing about other schedules.
- `wrong-expected.cpp` — plausible-but-wrong: filled constants with the
  boundary weight 5 priced at 9 (total 34). Compiles cleanly, exits nonzero.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -pthread \
  practice/threads/ordering-proof/starter.cpp -o /tmp/cpp-oops-threads-proof-starter
/tmp/cpp-oops-threads-proof-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -pthread \
  practice/threads/ordering-proof/solution.cpp -o /tmp/cpp-oops-threads-proof-solution
/tmp/cpp-oops-threads-proof-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-timing-claim.cpp` or `wrong-expected.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: ordering-proof:` on stderr). The solution is expected to print
`PASS: ordering-proof` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: ordering-proof:` message.

## Hints

- The proof template asks for five things: ownership, join visibility,
  same-mutex coverage, lifetimes, and the timing disclaimer. One sentence each
  is enough; hand-waving earns nothing.
- Ownership table first: which worker writes which slot, and who reads it
  after which `join`.
- Same-mutex coverage means: name the mutex, then list every line that touches
  the shared total and confirm each one holds that mutex.
