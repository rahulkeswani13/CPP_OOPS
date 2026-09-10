# Repair: partial-construction leaks

## Prerequisites

Read the guard-basics exercise and the L3 material about partially
constructed objects and member initialization order. You need a C++20
compiler.

## Objective

Hold two fake resources in one object without leaking either when the second
acquisition throws. A throwing constructor never finishes, so its destructor
never runs: only fully constructed members (or sub-objects) are destroyed
during unwinding. Rebuild the session so each handle has its own owner before
the next acquisition can fail, and confirm the success path still releases
both handles in reverse declaration order.

## Files to edit

- `starter.cpp` — a two-handle session with raw members whose destructor is
  correct on the success path but unreachable when construction throws. Give
  every handle an owner.
- `solution.cpp` — reference implementation and checks.
- `wrong-catch-no-rethrow.cpp`, `wrong-member-order.cpp` — two
  plausible-but-wrong repairs; both compile and both fail their checks at
  runtime.
- `../support/fake_resource.hpp` and `../support/checks.hpp` — shared support;
  do not edit them for this exercise.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -I practice/raii/support \
  practice/raii/partial-construct/starter.cpp -o /tmp/cpp-oops-raii-partial-starter
/tmp/cpp-oops-raii-partial-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -I practice/raii/support \
  practice/raii/partial-construct/solution.cpp -o /tmp/cpp-oops-raii-partial-solution
/tmp/cpp-oops-raii-partial-solution
```

The starter is expected to compile and exit nonzero: the success path passes,
but the failed second acquisition leaks the first handle. The solution is
expected to print `PASS: partial-construct` and exit zero. Each `wrong-*.cpp`
file compiles cleanly and exits nonzero with its own
`FAIL: partial-construct:` message.

## Hints

- The destructor only runs for fully constructed objects. Ask which parts of
  the session exist when the second `acquire_or_throw` throws.
- A member owner constructed before the throwing step is destroyed during
  unwinding. `std::optional<Guard>` with `emplace` lets the second owner come
  alive in the constructor body, after the first is already safe.
- Destruction follows reverse declaration order, not acquisition order. If a
  later member depended on an earlier one, which declaration order would you
  need?
- A `catch` that cleans up must still rethrow (or throw something clearer):
  swallowing the failure manufactures a half-alive object.

## Solution rubric

An adequate solution:

1. releases both handles on the success path, in reverse declaration order
   (`{2, 1}`), with no live handles and no duplicate releases;
2. releases the first handle when the second acquisition throws, leaving zero
   live handles and zero duplicate releases;
3. acquires and releases nothing when the first acquisition throws;
4. never relies on the session destructor to clean up a session that never
   finished construction;
5. explains why the starter's destructor, though correct on the success path,
   cannot run after a constructor throws.

## Discuss

Where should cleanup for a failed multi-step construction live — a catch
block, member destructors, or a factory function — and what goes wrong when
cleanup and error reporting are mixed in one place?
