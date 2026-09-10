# Trace: destruction order

## Prerequisites

Read the RAII L1 material about object lifetime, constructors, destructors,
scope, and nested blocks. You need a C++20 compiler.

## Objective

Predict which fake handle is released first when two owning objects live in
nested scopes, then compile the program and compare the prediction with the
registry's recorded order.

## Files to edit

- `starter.cpp` — the attempt. Change the expected order after tracing the
  scopes.
- `solution.cpp` — reference answer; inspect it only after your attempt.
- `../support/fake_resource.hpp` and `../support/checks.hpp` — shared support;
  do not edit them for this exercise.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -I practice/raii/support \
  practice/raii/trace/starter.cpp -o /tmp/cpp-oops-raii-trace-starter
/tmp/cpp-oops-raii-trace-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -I practice/raii/support \
  practice/raii/trace/solution.cpp -o /tmp/cpp-oops-raii-trace-solution
/tmp/cpp-oops-raii-trace-solution
```

The starter is expected to compile and exit nonzero with a failed check. The
solution is expected to print `PASS: trace` and exit zero. No actual resource
or undefined behaviour is involved.

## Hint

The inner block ends before the outer block. A local object is destroyed when
its scope ends; write down the handles assigned by the registry before deciding
which order the registry should record.

## Solution rubric

An adequate solution:

1. expects the inner handle (`2`) before the outer handle (`1`);
2. checks the inner release while the outer object is still alive;
3. checks the final order after both scopes, with no duplicate release and no
   live handle left;
4. keeps ownership cleanup in the guard destructor rather than adding a manual
   release at an arbitrary line.

## Discuss

Why would putting the two guards in the same scope still release them in the
opposite construction order, and why is that order useful when one member
depends on another?
