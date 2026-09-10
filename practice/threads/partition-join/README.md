# Handle: partition-join (split fixed work across joined threads)

## Prerequisites

Threads L1: a thread is a second worker running the same program; `std::jthread`
starts one and joins it automatically when it dies. Joining means waiting until
the worker finishes; `join` returns only after the worker is done. A partition
is one disjoint index range of the fixed catalog. You need a C++20 compiler.

## Objective

Split six fixed parcel weights into two disjoint partitions, run one
`std::jthread` per partition, join both, and check each partition subtotal plus
the combined total. Fixed weights are `{0, 5, 6, 3, 9, 5}` with the frozen fee
bands (0 for non-positive, 4 up to and including 5, 9 above), so the subtotals
are 13 and 17 and the combined total is 30.

## Files to edit

- `starter.cpp` — the second partition starts one index too late, so one parcel
  is never priced. Fix the split; the checks stay as they are.
- `solution.cpp` — reference implementation and checks, including an internal
  50-round determinism repeat.
- `wrong-overlap.cpp` — plausible-but-wrong: the partitions overlap at one
  index, so one parcel is priced twice. Compiles cleanly, exits nonzero.
- `wrong-gap.cpp` — plausible-but-wrong: the partitions leave a one-index gap,
  so one parcel is never priced. Compiles cleanly, exits nonzero.

Each runnable file is self-contained (its own tiny check helper); no support
headers. No timing claim appears anywhere: determinism is checked by comparing
joined partition results, never by measuring speed.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -pthread \
  practice/threads/partition-join/starter.cpp -o /tmp/cpp-oops-threads-partition-starter
/tmp/cpp-oops-threads-partition-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -pthread \
  practice/threads/partition-join/solution.cpp -o /tmp/cpp-oops-threads-partition-solution
/tmp/cpp-oops-threads-partition-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-overlap.cpp` or `wrong-gap.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: partition-join:` on stderr). The solution is expected to print
`PASS: partition-join` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: partition-join:` message.

## Hints

- Partitions are index ranges `[first, last)`; disjoint means no index appears
  in both, complete means every index appears in one.
- Each worker writes only its own subtotal slot; the main worker reads the
  slots after `join` returns.
- List which index each partition covers before running: 0..2 and 3..5.
