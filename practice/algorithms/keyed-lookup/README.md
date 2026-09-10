# Handle: keyed-lookup (probe with `find`, never `[]`)

## Prerequisites

Algorithms L1: `map` keyed lookup, pair access, and lookup insertion
(accessing a missing key with `[]` inserts it). You need a C++20 compiler.

## Objective

Index cart rows by SKU in a `std::map<std::string, int>` and answer
presence questions with `find` compared against `end`. Probing must never
change the map: after any lookup, the size and the stored positions are
unchanged.

## Files to edit

- `starter.cpp` — presence is probed with `idx[sku]`, which inserts a
  phantom row for every miss. Switch the probe to `find`; keep the checks.
- `solution.cpp` — reference implementation and checks.
- `wrong-inverted.cpp` — plausible-but-wrong: `find` is used, but the
  end-check is inverted, so hits report misses and misses visit `end`.
  Compiles cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/algorithms/keyed-lookup/starter.cpp -o /tmp/cpp-oops-algorithms-keyed-starter
/tmp/cpp-oops-algorithms-keyed-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/algorithms/keyed-lookup/solution.cpp -o /tmp/cpp-oops-algorithms-keyed-solution
/tmp/cpp-oops-algorithms-keyed-solution
```

Compile and run the wrong repair the same way, replacing `solution.cpp`
with `wrong-inverted.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: keyed-lookup:` on stderr). The solution is expected to print
`PASS: keyed-lookup` and exit zero. The wrong repair is expected to compile
and exit nonzero with its own `FAIL: keyed-lookup:` message.

## Hints

- `find` returns `end` on a miss; `it->second` is the stored position on a
  hit. Take the map by const reference so `[]` cannot even compile.
- Check the size after probing a missing key: still means probe, grown
  means insertion.

## Solution rubric

An adequate solution:

1. probes with `find` against `end` and never calls `operator[]` to ask;
2. returns stored positions for present keys and -1 for missing ones;
3. leaves size and contents unchanged after every probe.

## Discuss

Why does taking the map by const reference turn the accidental-insertion
defect from a runtime surprise into a compile-time refusal?
