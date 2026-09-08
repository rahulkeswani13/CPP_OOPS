# Debug: duplicate release

## Prerequisites

Read about owning versus borrowing, accidental copying, and why a raw owning
handle needs an explicit ownership policy. You need a C++20 compiler.

## Objective

Diagnose a copied owning wrapper. The fake registry makes the fault observable:
the first destructor releases the handle and the second destructor reports a
duplicate release. Repair the design so one resource has one owner.

## Files to edit

- `starter.cpp` — a deliberately copyable owner and a check that exposes its
  duplicate release.
- `solution.cpp` — reference repair with deleted copy operations and a safe
  single-owner use.
- `../support/fake_resource.hpp` and `../support/checks.hpp` — shared support;
  do not edit them for this exercise.

The starter compiles and runs safely, but it must fail its check. The failure is
the lesson: the registry reports the second release instead of calling a real
API twice. The solution changes the ownership boundary rather than hiding the
counter.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -I practice/raii/support \
  practice/raii/duplicate-release/starter.cpp \
  -o /tmp/cpp-oops-raii-duplicate-starter
/tmp/cpp-oops-raii-duplicate-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -I practice/raii/support \
  practice/raii/duplicate-release/solution.cpp \
  -o /tmp/cpp-oops-raii-duplicate-solution
/tmp/cpp-oops-raii-duplicate-solution
```

The starter is expected to print a failed check and exit nonzero. The solution
is expected to print `PASS: duplicate-release` and exit zero.

## Hints

- A defaulted copy constructor copies an integer handle; it does not acquire a
  second fake resource.
- A first ownership wrapper should make its policy visible with deleted copy
  construction and copy assignment.
- Do not “fix” the symptom by ignoring the registry's duplicate count. Make
  it impossible for this type to be copied.

## Solution rubric

An adequate solution:

1. explains that both wrappers held the same handle in the starter;
2. makes the repaired owner noncopyable and nonmovable for this exercise;
3. releases exactly one live handle once;
4. leaves zero live handles and zero duplicate releases;
5. demonstrates that a handle is unusable after release;
6. uses the registry's failure report as a diagnostic rather than executing a
   real double-close or relying on undefined behaviour.

## Discuss

When would copying a value legitimately acquire an independent resource, and
what extra contract and implementation work would that deep-copy design need?
