# Handle: report (Project F: partitioned report with joined results)

## Prerequisites

Threads L1–L4 and the three earlier exercises: joined partitions, locked
aggregation, and the ordering-proof shape. Project F partitions the catalog
report's independent per-parcel work across joined threads, combines the
parts under one lock, and argues race freedom in writing. You need a C++20
compiler.

## Objective

Print the partitioned parcel report for the fixed catalog (weights
`{0, 5, 6, 3, 9, 5}`, frozen fee bands): one line per partition subtotal and
one combined total line, computed by two joined `std::jthread` workers and one
guarded total. Expected output ends with `partition 0: 13`, `partition 1: 17`,
`total: 30`, and the `PASS: report` marker. `ORDERING_PROOF.md` carries the
written argument.

## Files to edit

- `starter.cpp` — the boundary weight 5 is priced at 9, so both partition
  lines and the total are wrong. Repair the fee band; the checks stay.
- `solution.cpp` — reference implementation and checks, including an internal
  50-round determinism repeat.
- `wrong-express.cpp` — plausible-but-wrong: every fee is doubled as if all
  parcels were express, so the total is 60. Compiles cleanly, exits nonzero.

Each runnable file is self-contained (its own tiny check helper); no support
headers. E-assumptions: this report is built standalone from the frozen fee
bands and the fixed six-weight catalog, so it needs no files from the
project-engineering topic; if that topic's catalog differs, only the fixture
table and the traced constants change, never the partition/join/lock shape.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -pthread \
  practice/threads/report/starter.cpp -o /tmp/cpp-oops-threads-report-starter
/tmp/cpp-oops-threads-report-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -pthread \
  practice/threads/report/solution.cpp -o /tmp/cpp-oops-threads-report-solution
/tmp/cpp-oops-threads-report-solution
```

Compile and run the wrong repair the same way, replacing `solution.cpp` with
`wrong-express.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: report:` on stderr). The solution is expected to print the three
report lines plus `PASS: report` and exit zero. The wrong repair is expected
to compile and exit nonzero with its own `FAIL: report:` message.

## Hints

- Price on workers into private slots; print only after both joins.
- The shared total is updated through one guarded helper, never by hand.
- Trace the boundary weights 0, 5, 6 first: they decide the whole report.
