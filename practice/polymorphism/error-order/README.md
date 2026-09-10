# Handle: error-order (order handlers derived-first, catch by reference)

## Prerequisites

Polymorphism L2: custom exception hierarchies, catch by const reference, and
handler ordering. Errors travel by thrown object; the first matching handler
wins. You need a C++20 compiler.

## Objective

Repair the parcel classifier in `starter.cpp` so overweight parcels report
`over:2`, empty parcels report `parcel:1`, and shippable parcels report their
band fee — by ordering handlers most-derived-first and catching by const
reference.

## Files to edit

- `starter.cpp` — two planted defects: the base handler sits first (swallowing
  the derived diagnosis) and catches by value (slicing the error code).
  Reorder and re-spell the handlers; the checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-general-first.cpp` — plausible-but-wrong: leads with an over-general
  `std::exception` handler, swallowing every diagnosis into `generic`.
  Compiles cleanly, exits nonzero at runtime.
- `wrong-by-value.cpp` — plausible-but-wrong: catches into a base-typed value,
  so the message survives but the code still slices to the base answer.
  Compiles cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/polymorphism/error-order/starter.cpp -o /tmp/cpp-oops-polymorphism-error-starter
/tmp/cpp-oops-polymorphism-error-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/polymorphism/error-order/solution.cpp -o /tmp/cpp-oops-polymorphism-error-solution
/tmp/cpp-oops-polymorphism-error-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-general-first.cpp` or `wrong-by-value.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: error-order:` on stderr). The solution is expected to print
`PASS: error-order` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: error-order:` message.

## Hints

- The first matching handler wins: a base handler above a derived handler
  makes the derived one dead on arrival.
- Catching by value copies only the base part — the message survives, but the
  dynamic type (and its virtual answers) does not.
- An over-general handler first matches everything, so anything below it never
  runs — order from most derived to most general.

## Solution rubric

An adequate solution:

1. routes weights 0, 5, and 6 to `parcel:1`, `ok:4`, and `over:2`;
2. lists handlers most-derived-first with no leading `catch (...)`;
3. catches every named error by const reference, never by value;
4. changes only the defective lines, not the checks.

## Discuss

Why does catch-by-value print the right message with the wrong code, and what
does that split reveal about which half of an object slicing cuts?
