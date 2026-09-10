# Handle: money-compare (default == with <=>, prove it with sort)

## Prerequisites

Operators L1–L2: the compound assignment core, equality/order consistency
(`==` and ordering must agree with each other and with client algorithms),
and C++20 comparison facilities to practical depth (defaulted `==` plus
`<=>`). You need a C++20 compiler. Amounts reuse the Project A fee bands
(weights 0, 5, 6 price 0, 4, 9 dollars) as Money cent values.

## Objective

Give Money a consistent comparison family: default `==` together with `<=>`
so the compiler rewrites every related operation from one declaration. Prove
the family with a client algorithm: sort a small fee table, show equal values
end up adjacent and `==`, and find a value with `std::find`.

## Files to edit

- `starter.cpp` — `==` is defaulted but `<` is hand-written with `<=`, so
  equal values report as ordered. Default `<=>` alongside `==` and drop the
  hand-written `<`; the checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-flipped-less.cpp` — plausible-but-wrong: `<` hand-written backwards
  (`>`), so the table sorts largest-first. Compiles cleanly, exits nonzero
  at runtime.
- `wrong-dollars-eq.cpp` — plausible-but-wrong: `==` compares whole dollars
  only, so 400 and 409 cents count as equal. Compiles cleanly, exits nonzero
  at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers. No ordering check ever runs `std::sort` with a broken comparator:
pairwise properties (irreflexivity, agreement with `==`) expose the defect
without invoking undefined behavior.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/operators/money-compare/starter.cpp -o /tmp/cpp-oops-operators-compare-starter
/tmp/cpp-oops-operators-compare-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/operators/money-compare/solution.cpp -o /tmp/cpp-oops-operators-compare-solution
/tmp/cpp-oops-operators-compare-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-flipped-less.cpp` or `wrong-dollars-eq.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: money-compare:` on stderr). The solution is expected to print
`PASS: money-compare` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: money-compare:` message.

## Hints

- The irreflexivity check (`!(mid < mid)`) is the fastest ordering probe: no
  value orders before itself, but `<=` says otherwise.
- `std::sort` with a comparator that violates strict ordering is undefined
  behavior, so broken comparators are probed pairwise, never by sorting.
- In the solution, `<`, `>`, `<=`, and `>=` all come from the defaulted
  `<=>`; there is no hand-written `<` left to drift from `==`.
