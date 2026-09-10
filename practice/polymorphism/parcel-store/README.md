# Handle: parcel-store (Project D: two stores, one contract)

## Prerequisites

Polymorphism L1–L4: abstract classes and pure virtual functions, `override`,
unique ownership with `unique_ptr`, and catch-free deterministic checks. A
`std::optional` reports a missing value (topic 10); `find` probes a map
without inserting (topic 08). You need a C++20 compiler.

## Objective

Implement `VectorStore` and `MapStore` behind the given `IParcelStore`
interface, so ONE shared behavioral contract passes for both. Then prove
destruction: after each owning base pointer dies, its live count reads zero.
This is Project D's foundation: later work adds the value type, the shared
operation, alternate implementations, and test doubles — this exercise freezes
the three-operation interface and the ownership convention.

## Files to edit

- `starter.cpp` — two planted defects: `VectorStore::fee_for` re-implements
  the fee band with an off-by-one (weight 5 slips to 9), and `MapStore` never
  decrements its live count. Fix both; the checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-raw-owner.cpp` — plausible-but-wrong: builds the stores with raw
  `new` and never deletes, so the destruction proof fails. Compiles cleanly,
  exits nonzero at runtime.
- `wrong-band-copy.cpp` — plausible-but-wrong: copies the band with the top
  threshold widened, so weight 6 costs 4 in one store. Compiles cleanly, exits
  nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/polymorphism/parcel-store/starter.cpp -o /tmp/cpp-oops-polymorphism-store-starter
/tmp/cpp-oops-polymorphism-store-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/polymorphism/parcel-store/solution.cpp -o /tmp/cpp-oops-polymorphism-store-solution
/tmp/cpp-oops-polymorphism-store-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-raw-owner.cpp` or `wrong-band-copy.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: parcel-store:` on stderr). The solution is expected to print
`PASS: parcel-store` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: parcel-store:` message.

## Hints

- Reuse `band_fee` instead of re-implementing the bands: one band rule means
  one place to get the boundary wrong.
- Every constructor increment needs its destructor decrement — that pairing
  IS the destruction proof.
- `map::find` probes without inserting; `operator[]` on a map inserts, so it
  belongs in `put`, never in `fee_for`.

## Solution rubric

An adequate solution:

1. passes the identical contract (bands 0/4/9, absent id, size 3) for both stores;
2. returns both live counts to zero through owning base pointers;
3. changes only the defective lines, not the checks.

## Discuss

Why does one shared contract over two implementations catch defects that
per-implementation tests miss, and what does the live count prove that the
fee checks cannot?
