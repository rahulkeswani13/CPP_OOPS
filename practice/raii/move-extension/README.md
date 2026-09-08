# Extend: move ownership safely

## Prerequisites

Read the guard-basics exercise and the copy/move prerequisite material. You
need a C++20 compiler and should be comfortable with `std::move`, deleted copy
operations, and moved-from objects.

## Objective

Extend a noncopyable owner with move construction and move assignment. Moving
must transfer the handle, leave the source empty, release a destination's old
handle during assignment, handle `guard = std::move(guard)` safely, and keep
acquisition failure observable without a leak.

## Files to edit

- `starter.cpp` — naive move operations that copy the handle and omit the
  self-assignment/transfer cleanup.
- `solution.cpp` — reference implementation and all required checks.
- `../support/fake_resource.hpp` and `../support/checks.hpp` — shared support;
  do not edit them for this exercise.

The starter compiles and fails deterministically. Its fake registry records the
duplicate release or leaked destination handle; it never calls an actual
resource API twice.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -I practice/raii/support \
  practice/raii/move-extension/starter.cpp \
  -o /tmp/cpp-oops-raii-move-starter
/tmp/cpp-oops-raii-move-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -I practice/raii/support \
  practice/raii/move-extension/solution.cpp \
  -o /tmp/cpp-oops-raii-move-solution
/tmp/cpp-oops-raii-move-solution
```

The starter is expected to print a failed check and exit nonzero. The solution
is expected to print `PASS: move-extension` and exit zero.

## Hints

- Use `std::exchange(other.handle_, FakeResource::invalid)` to take the
  handle and clear the source in one expression.
- Move assignment has two responsibilities: release the destination's current
  handle, then take the source's handle.
- Check `this == &other` before releasing anything. Self-move assignment must
  preserve the one resource still owned by the object.
- A failed acquire throws before the guard exists. The catch path should have
  zero live handles and zero successful releases.

## Solution rubric

An adequate solution:

1. deletes copy construction and copy assignment;
2. move-constructs by transferring the handle and making the source empty;
3. move-assigns after releasing any existing destination handle;
4. handles self-move assignment without releasing its own live handle;
5. releases every acquired handle exactly once, with no duplicate releases or
   leaks across all scenarios;
6. treats acquisition failure as an exception with no invalid-handle release.

## Discuss

Why is a moved-from guard required to remain valid but empty, and why should a
custom owner usually be replaced with a standard Rule-of-Zero wrapper in normal
application code when one is available?
