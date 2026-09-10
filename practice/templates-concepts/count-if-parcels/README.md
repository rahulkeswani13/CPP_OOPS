# Handle: count-if-parcels (extract one generic algorithm)

## Prerequisites

Templates-concepts L1–L2: function templates, iterator ranges with the end
sentinel, and lambda capture by value. You need a C++20 compiler. The fee
bands are fixed: 0 for non-positive weights, 4 up to and including 5, 9
above. Boundary weights are always 0, 5, 6.

## Objective

Extract a generic counting algorithm from parcel storage: count the stored
weights whose fee matches a target price. The algorithm must work over any
iterator pair with any predicate, and prove itself on empty, duplicate, and
large inputs with expected counts.

## Morning-alignment note (wave race)

Project D lands in the same wave via topic 14, so its real storage interface
is unknown at build time. This exercise defines its own minimal range of
parcel weights inline, using the frozen fee bands both topics share. The
assumption for morning alignment: swap this fixture for D's storage type and
keep the algorithm unchanged, since it depends only on iterators and a
predicate, never on the container.

## Files to edit

- `starter.cpp` — the match test is inverted, so non-matching parcels are
  counted. Fix the test; the checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-skips-first.cpp` — plausible-but-wrong: the walk starts past the
  first element. Compiles cleanly, exits nonzero at runtime.
- `wrong-first-only.cpp` — plausible-but-wrong: the loop stops after the
  first match. Compiles cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/templates-concepts/count-if-parcels/starter.cpp -o /tmp/cpp-oops-templates-count-starter
/tmp/cpp-oops-templates-count-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/templates-concepts/count-if-parcels/solution.cpp -o /tmp/cpp-oops-templates-count-solution
/tmp/cpp-oops-templates-count-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-skips-first.cpp` or `wrong-first-only.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: count-if-parcels:` on stderr). The solution is expected to print
`PASS: count-if-parcels` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: count-if-parcels:` message.

## Hints

- Read the walk as begin-to-end with the end sentinel never dereferenced.
- The capture `[price]` carries the target into the lambda by value.
