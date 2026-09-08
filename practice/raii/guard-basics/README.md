# Implement: a noncopyable resource guard

## Prerequisites

Read the RAII L1–L2 material about ownership, destructors, early return, and
deleted copy operations. You need a C++20 compiler.

## Objective

Complete a small owner for one fake handle. Construction acquires, destruction
releases exactly once, copying and moving are prohibited for this first wrapper,
and cleanup must still happen on early return and ordinary stack unwinding after
the caller catches an exception. Also handle a deterministic acquisition failure
without manufacturing an owner for an invalid handle.

## Files to edit

- `starter.cpp` — fill the destructor's missing cleanup.
- `solution.cpp` — reference implementation and checks.
- `../support/fake_resource.hpp` and `../support/checks.hpp` — shared support;
  do not edit them for this exercise.

The starter already contains the constructor and deleted special members so
the ownership policy is explicit. Keep the guard small while you implement the
missing release operation.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -I practice/raii/support \
  practice/raii/guard-basics/starter.cpp -o /tmp/cpp-oops-raii-guard-starter
/tmp/cpp-oops-raii-guard-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -I practice/raii/support \
  practice/raii/guard-basics/solution.cpp -o /tmp/cpp-oops-raii-guard-solution
/tmp/cpp-oops-raii-guard-solution
```

The starter is expected to compile and exit nonzero because its destructor
does not release. The solution is expected to print `PASS: guard-basics` and
exit zero.

## Hints

- The destructor should release only when the stored handle is not
  `FakeResource::invalid`.
- `acquire_or_throw` throws before a guard is fully constructed when the
  registry is told to fail. The catch block should see no live handle and no
  release attempt.
- In `OwnerThenThrow`, `resource_` is fully constructed before `later_` because
  members initialize in declaration order. If `later_` throws, stack unwinding
  destroys `resource_`; check that it releases exactly once.
- `throw_after_acquire` throws after the guard is fully alive. The caller catches
  that exception, so the guard must have been destroyed during ordinary stack
  unwinding before the catch block runs.
- A deleted copy constructor prevents two objects from believing they own the
  same handle. The first exercise intentionally postpones move support.

## Solution rubric

An adequate solution:

1. releases the one acquired handle on ordinary scope exit;
2. releases it on the `return` path without a manual cleanup call;
3. releases it during ordinary stack unwinding when the caller catches a body
   exception;
4. leaves `live_count()` at zero and `duplicate_release_count()` at zero;
5. keeps copy and move construction/assignment deleted;
6. records an acquisition failure as a caught exception with no release of an
   invalid handle.
7. releases a fully constructed owner member when a later member constructor
   throws.

## Discuss

What ownership guarantee does the guard provide, and which broader guarantees
does it leave to the caller—for example, rolling back a separate database or
in-memory state update after an exception?
