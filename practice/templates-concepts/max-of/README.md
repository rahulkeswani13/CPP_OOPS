# Handle: max-of (one constrained maximum for many types)

## Prerequisites

Templates-concepts L1: function templates, deduction, explicit arguments,
and the `std::totally_ordered` standard concept. You need a C++20 compiler.
Borrow read-only with a const reference; the compiler refuses writes through it.

## Objective

Repair a generic maximum so it returns the larger of two values for `int`,
`double` (including the mixed call with an explicit `<double>` argument), and
`std::string`. Accepted types are exercised by the checks; rejected types
(such as the conflicting-deduction call `max_of(3, 2.5)` with no explicit
argument) are covered by the lesson's substitution traces and the snippet
verifier's rejection cases, since a rejected program cannot run.

## Files to edit

- `starter.cpp` — the comparison picks the smaller value. Fix the
  comparison; the checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-first.cpp` — plausible-but-wrong: always keeps the first argument.
  Compiles cleanly, exits nonzero at runtime.
- `wrong-second.cpp` — plausible-but-wrong: always keeps the second
  argument. Compiles cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/templates-concepts/max-of/starter.cpp -o /tmp/cpp-oops-templates-max-starter
/tmp/cpp-oops-templates-max-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/templates-concepts/max-of/solution.cpp -o /tmp/cpp-oops-templates-max-solution
/tmp/cpp-oops-templates-max-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-first.cpp` or `wrong-second.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: max-of:` on stderr). The solution is expected to print
`PASS: max-of` and exit zero. Each wrong repair is expected to compile and
exit nonzero with its own `FAIL: max-of:` message.

## Hints

- Read the ternary aloud: "if a is less than b, keep …".
- The mixed call needs its explicit argument; deduction alone rejects it.
