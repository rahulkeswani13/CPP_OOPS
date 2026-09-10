# Commit: an exception-safe record/index update

## Prerequisites

Read the partial-construct exercise and the L3–L4 material about cleanup
versus rollback, the basic/strong guarantees, and prepare-and-commit. You
need a C++20 compiler.

## Objective

Keep a record list and a lookup index in agreement while an index update can
throw. The record list owns fake handles; the index borrows them. The naive
order — mutate the records, then throw before the index entry exists — cleans
up (the destructor still releases everything) but never rolls back: the
agreement is broken. Rebuild the update as prepare-and-commit: acquire into a
guard, prepare the new index off to the side where failure is harmless, then
commit with only non-throwing steps. A failed update must leave the store
exactly as it was — the strong guarantee.

## Files to edit

- `starter.cpp` — mutates the record list first and throws before indexing.
  Restructure so every fallible step precedes every commit step.
- `solution.cpp` — reference implementation and checks.
- `wrong-double-rollback.cpp`, `wrong-pad-index.cpp` — two plausible-but-wrong
  repairs; both compile and both fail their checks at runtime.
- `../support/fake_resource.hpp` and `../support/checks.hpp` — shared support;
  do not edit them for this exercise.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -I practice/raii/support \
  practice/raii/record-index/starter.cpp -o /tmp/cpp-oops-raii-records-starter
/tmp/cpp-oops-raii-records-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -I practice/raii/record-index/solution.cpp -o /tmp/cpp-oops-raii-records-solution
/tmp/cpp-oops-raii-records-solution
```

The starter is expected to compile and exit nonzero: the failed update throws
as required, but the store keeps the unindexed record, so the invariant check
fails. The solution is expected to print `PASS: record-index` and exit zero.
Each `wrong-*.cpp` file compiles cleanly and exits nonzero with its own
`FAIL: record-index:` message.

## Hints

- Name the agreement first: same size, every index entry live, every entry
  owned by the records. That predicate is the test oracle.
- Hold the new handle in a small guard until commit. If preparation throws,
  the guard hands the handle back and the store never changed.
- Build the new index as a separate candidate vector. All fallible work
  (allocations, the throwing update) happens on the candidate.
- Commit with reserved `push_back` plus `noexcept` `swap`, after the last
  throwing step. Capacity is reserved in the constructor so the commit cannot
  throw in this model; name that assumption in your own words.
- A rollback must move ownership out of the failed update, not release a
  handle the store still owns — and a placeholder entry restores sizes while
  destroying meaning.

## Solution rubric

An adequate solution:

1. commits successful adds with the invariant holding and one live handle per
   record;
2. leaves size, invariant, and live count exactly unchanged after a failed
   index update (strong guarantee), with no duplicate release;
3. stays usable after a failure: a later add commits normally;
4. leaves size and invariant unchanged after a failed acquisition;
5. releases every record exactly once when the store dies;
6. explains why the starter leaks nothing yet still breaks its contract.

## Discuss

Which operations in the commit step must be non-throwing for the strong
guarantee to hold, and what is the fallback guarantee when an operation (like
an unreserved allocation) can still fail at commit time?
