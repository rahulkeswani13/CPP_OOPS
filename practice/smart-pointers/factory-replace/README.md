# Handle: factory-replace (legacy raw-pointer factory → unique ownership)

## Prerequisites

Smart-pointers L1–L2: automatic versus dynamic storage duration, `make_unique`,
pointer-like access, factory return by value, and allocation failure through
exceptions. You need a C++20 compiler.

## Objective

Replace a legacy factory that returns a raw owning pointer (ownership by
convention, manual `delete` on every road) with one that returns
`std::unique_ptr<FeeBox>`: boundary weights 0, 5, 6 answer 0, 4, 9, a negative
weight throws without leaving a live box, and scope exit frees exactly once.

## Files to edit

- `starter.cpp` — two defects: the legacy factory returns a raw pointer, and
  its negative-weight road returns `nullptr` without freeing the box it just
  built. Return an owning pointer and free on every road; the checks stay.
- `solution.cpp` — reference implementation and checks.
- `wrong-manual-delete.cpp` — plausible-but-wrong: keeps hand-written `new`
  plus manual `delete`, and a throwing validation step skips the release.
  Compiles cleanly, exits nonzero at runtime.
- `wrong-release-detach.cpp` — plausible-but-wrong: takes the `release`
  handoff for a quick look and never frees it. Compiles cleanly, exits
  nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/smart-pointers/factory-replace/starter.cpp -o /tmp/cpp-oops-smart-pointers-factory-starter
/tmp/cpp-oops-smart-pointers-factory-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/smart-pointers/factory-replace/solution.cpp -o /tmp/cpp-oops-smart-pointers-factory-solution
/tmp/cpp-oops-smart-pointers-factory-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-manual-delete.cpp` or `wrong-release-detach.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: factory-replace:` on stderr). The solution is expected to print
`PASS: factory-replace` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: factory-replace:` message.

## Hints

- A factory either returns a live owner or throws; there is no third road
  where a half-built box survives.
- `release` moves the freeing duty to your hands; a look that keeps no plan
  to free is a leak with extra steps.

## Solution rubric

An adequate solution:

1. returns `std::unique_ptr<FeeBox>` from the factory, built by `make_unique`;
2. throws on a negative weight with zero live boxes left behind;
3. answers 0, 4, 9 for weights 0, 5, 6;
4. shows one acquisition balanced by one release at scope exit.

## Discuss

Why does returning the owner by value remove the leak that the legacy
negative-weight road had, and what duty does `release` hand you that `get`
never does?
