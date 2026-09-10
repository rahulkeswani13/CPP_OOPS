# Wrap: a C handle with a custom deleter

## Prerequisites

Read the acquire-fail exercise and the L2 material about `unique_ptr` and
custom deleters. You need a C++20 compiler.

## Objective

Wrap a C-style handle in `std::unique_ptr` with a hand-written deleter. The
fake resource plays the C handle: an integer produced by `acquire_or_throw`
and consumed by `release`. The deleter releases the fake handle and then frees
the owning slot, exactly once, without throwing. Also cover the rest of the
`unique_ptr` contract: unwinding runs the deleter, reassignment releases the
old handle, `release()` relinquishes ownership without cleaning up, and a
failed open throws before anything needs deleting.

## Files to edit

- `starter.cpp` — uses the default `unique_ptr` deleter, which deletes the
  slot integer but never releases the fake handle. Write the deleter.
- `solution.cpp` — reference implementation and checks.
- `wrong-manual-close.cpp`, `wrong-release-detach.cpp` — two
  plausible-but-wrong repairs; both compile and both fail their checks at
  runtime.
- `../support/fake_resource.hpp` and `../support/checks.hpp` — shared support;
  do not edit them for this exercise.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -I practice/raii/support \
  practice/raii/custom-deleter/starter.cpp -o /tmp/cpp-oops-raii-deleter-starter
/tmp/cpp-oops-raii-deleter-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -I practice/raii/support \
  practice/raii/custom-deleter/solution.cpp -o /tmp/cpp-oops-raii-deleter-solution
/tmp/cpp-oops-raii-deleter-solution
```

The starter is expected to compile and exit nonzero: the slot is deleted but
the C handle leaks. The solution is expected to print `PASS: custom-deleter`
and exit zero. Each `wrong-*.cpp` file compiles cleanly and exits nonzero
with its own `FAIL: custom-deleter:` message.

## Hints

- The deleter signature is `void operator()(int*) const noexcept`. Handle the
  null slot, release the fake handle first, then `delete` the slot.
- The factory should acquire before allocating, and hand the handle back if
  the allocation itself throws — otherwise one failure path leaks.
- `file = open_c_file("second")` must run the deleter for the replaced
  handle: that is `unique_ptr` move assignment, and it already does this once
  the deleter is right.
- `release()` does not clean up; it transfers the burden to you. After a
  detach, exactly one manual release plus one `delete` must follow.

## Solution rubric

An adequate solution:

1. releases the C handle exactly once on ordinary scope exit;
2. runs the deleter during stack unwinding after a body exception;
3. releases the replaced handle on reassignment and the final handle at scope
   exit, with no leaks and no duplicate releases;
4. detaches with `release()` without cleaning up, then cleans up exactly once
   by hand;
5. throws on acquisition failure with no live handle and no deleter call;
6. keeps the deleter non-throwing (see the `static_assert`).

## Discuss

Why does a custom deleter belong to the owner's type rather than to each call
site, and what would go wrong if two different deleters could own the same C
handle?
