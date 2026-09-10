# Handle: sorted-report (order a copy, dedup with a set, quote the bounds)

## Prerequisites

Algorithms L1/L4: `sort` with a strict comparator, `set` for unique
ordered names, big-O bounds always naming their case. You need a C++20
compiler.

## Objective

Print the cart ordered by fee, then name, without mutating the caller's
cart, and collect the reorder names (qty == 0) unique and ordered in a
`std::set<std::string>`. The comparator must be strict: `<` on both keys,
never `<=`. Complexity note for your defense: sorting is O(n log n)
comparisons, the scan collecting names is O(n) worst-case, and each `set`
insertion is O(log m) worst-case in the set size.

## Files to edit

- `starter.cpp` — the report copies the cart but never sorts it, and the
  reorder list keeps duplicates. Sort the copy with the strict comparator
  and dedup through a set; keep the checks.
- `solution.cpp` — reference implementation and checks.
- `wrong-fee-only.cpp` — plausible-but-wrong: the copy is sorted by fee
  only, so tied fees keep input order instead of name order. Compiles
  cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/algorithms/sorted-report/starter.cpp -o /tmp/cpp-oops-algorithms-report-starter
/tmp/cpp-oops-algorithms-report-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/algorithms/sorted-report/solution.cpp -o /tmp/cpp-oops-algorithms-report-solution
/tmp/cpp-oops-algorithms-report-solution
```

Compile and run the wrong repair the same way, replacing `solution.cpp`
with `wrong-fee-only.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: sorted-report:` on stderr). The solution is expected to print
`PASS: sorted-report` and exit zero. The wrong repair is expected to compile
and exit nonzero with its own `FAIL: sorted-report:` message.

## Hints

- Sort a copy: the caller's cart must read identically before and after.
- Break fee ties by name inside the same comparator; two sort passes do not
  compose (the second pass reorders the first one's ties).
- A `<=` comparator would break the strict promise: classify, never run.

## Solution rubric

An adequate solution:

1. sorts a copy by (fee, name) with `<` on both keys, caller's cart untouched;
2. gathers reorder names unique and ordered via a set;
3. quotes sort, scan, and insertion bounds each with its case.

## Discuss

Why must the tiebreak live inside one comparator, and which container gives
you uniqueness plus order for free?
