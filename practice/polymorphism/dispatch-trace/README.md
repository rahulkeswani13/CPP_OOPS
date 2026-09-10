# Handle: dispatch-trace (trace virtual dispatch by hand)

## Prerequisites

Polymorphism L1–L2: public inheritance and substitutability, `virtual` /
`override`, base references and pointers, static versus dynamic type, and
non-virtual calls. You need a C++20 compiler. A const member function is a
member call the compiler checks for no mutation.

## Objective

Predict every dispatch output in `starter.cpp` by hand — reference, pointer,
non-virtual tag, and owned-pointer borrow — before running. Fix the express
arithmetic so the boundary weights 0, 5, and 6 price at 0, 8, and 18.

## Files to edit

- `starter.cpp` — the express quote adds a flat 2 instead of doubling, so
  weight 5 costs 6. Fix the arithmetic; the checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-drop-const.cpp` — plausible-but-wrong: drops `const` (and `override`)
  to "simplify", hiding the base quote so const handles run base bands.
  Compiles cleanly, exits nonzero at runtime.
- `wrong-value-helper.cpp` — plausible-but-wrong: routes the check through a
  by-value helper, slicing the object at the call boundary. Compiles cleanly,
  exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/polymorphism/dispatch-trace/starter.cpp -o /tmp/cpp-oops-polymorphism-dispatch-starter
/tmp/cpp-oops-polymorphism-dispatch-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/polymorphism/dispatch-trace/solution.cpp -o /tmp/cpp-oops-polymorphism-dispatch-solution
/tmp/cpp-oops-polymorphism-dispatch-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-drop-const.cpp` or `wrong-value-helper.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: dispatch-trace:` on stderr). The solution is expected to print
`PASS: dispatch-trace` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: dispatch-trace:` message.

## Hints

- Trace each call in three steps: declared type of the handle, object behind
  it, then virtual-from-object versus non-virtual-from-handle.
- `const` is part of the signature: a dropped `const` hides instead of
  overriding, and no warning is owed.
- A by-value parameter is a sliced copy, not a borrow — read the `&` first.

## Solution rubric

An adequate solution:

1. prices 0, 5, and 6 as 0, 8, and 18 through reference, pointer, and owned borrow;
2. keeps `tag` non-virtual (declared-type answer `pricer`);
3. changes only the defective lines, not the checks.

## Discuss

Why does a dropped `const` compile cleanly yet run the base version, and why
is a by-value helper unfixable by any cast at the call site?
