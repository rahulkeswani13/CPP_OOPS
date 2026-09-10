# Handle: aggregate-vs-guarded (compare aggregate and guarded creation)

## Prerequisites

Constructors L1: aggregate basics, guarded classes, and the normalization
policy. You need a C++20 compiler. An aggregate is a plain bundle
constructible brace-by-brace with no guarded invariant; a guarded class uses
constructors to enforce one.

## Objective

Show that an aggregate accepts any brace combination (even a wrong fee)
while the guarded `Parcel` normalizes and prices correctly, then repair the
guarded fee bands. Trace the boundary weights 0, 5, and 6 by hand.

## Files to edit

- `starter.cpp` — the guarded fee uses strict `< 5`, so weight 5 costs 9
  while the aggregate keeps whatever it is given. Fix the guard; the checks
  stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-trusts-bundle.cpp` — plausible-but-wrong: the guard copies the
  aggregate's stored fee instead of pricing the weight, so a wrong bundle
  defeats the guard. Compiles cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/constructors/aggregate-vs-guarded/starter.cpp -o /tmp/cpp-oops-constructors-aggregate-starter
/tmp/cpp-oops-constructors-aggregate-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/constructors/aggregate-vs-guarded/solution.cpp -o /tmp/cpp-oops-constructors-aggregate-solution
/tmp/cpp-oops-constructors-aggregate-solution
```

Compile and run the wrong repair the same way, replacing `solution.cpp`
with `wrong-trusts-bundle.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: aggregate-vs-guarded:` on stderr). The solution is expected to print
`PASS: aggregate-vs-guarded` and exit zero. The wrong repair is expected to
compile and exit nonzero with its own `FAIL: aggregate-vs-guarded:` message.

## Hints

- The aggregate check documents-bundle behavior: it keeps `fee 4` for weight
  6 because nothing validates it. Do not "fix" the bundle; fix the guard.
- The guard must normalize negatives to 0 and price 0/4/9 on the bands.

## Rubric

Show the failing check before and the passing run after. State in one
sentence when a bundle is the right type and when a guard is required.
