# Move: construct with transfer

## Prerequisites

Read the guard-basics exercise and the L4 material about move semantics and
moved-from contracts. You need a C++20 compiler.

## Objective

Add an explicit, non-throwing move constructor to a noncopyable owner.
Moving takes the handle with `std::exchange`, leaving the source holding the
`invalid` sentinel: still valid, owning nothing, destroying silently.
Construction-only transfer must hold across single moves, chained moves, and
factory returns, and acquisition failure must still throw before any object
exists. Move assignment stays deleted here — it gets its own exercise.

## Files to edit

- `starter.cpp` — its move constructor copies the handle without emptying the
  source, so two objects own one resource. Transfer, then clear.
- `solution.cpp` — reference implementation and checks.
- `wrong-zero-sentinel.cpp`, `wrong-const-rvalue.cpp` — two
  plausible-but-wrong repairs; both compile and both fail their checks at
  runtime.
- `../support/fake_resource.hpp` and `../support/checks.hpp` — shared support;
  do not edit them for this exercise.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -I practice/raii/support \
  practice/raii/move-construct/starter.cpp -o /tmp/cpp-oops-raii-movector-starter
/tmp/cpp-oops-raii-movector-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -I practice/raii/support \
  practice/raii/move-construct/solution.cpp -o /tmp/cpp-oops-raii-movector-solution
/tmp/cpp-oops-raii-movector-solution
```

The starter is expected to compile and exit nonzero: the moved-from guard is
not empty, so the first transfer check fails. The solution is expected to
print `PASS: move-construct` and exit zero. Each `wrong-*.cpp` file compiles
cleanly and exits nonzero with its own `FAIL: move-construct:` message.

## Hints

- `std::exchange(other.handle_, FakeResource::invalid)` takes the handle and
  clears the source in one expression. Clearing with any other value (even 0)
  leaves a handle the destructor treats as owned.
- The move source is always non-const: a `const&&` parameter cannot be
  pilfered, so it can only copy while wearing move syntax.
- Destroying a moved-from guard must change no registry counter. Check the
  duplicate-release count after the scope, not just the live count inside it.
- A factory that returns the guard by value exercises the move constructor on
  the return path; the released-once count at the end covers it.

## Solution rubric

An adequate solution:

1. deletes copying and move assignment while declaring a `noexcept` move
   constructor;
2. transfers the handle and leaves the source empty on every move;
3. keeps exactly one handle live across a three-guard move chain;
4. releases the factory-returned handle exactly once;
5. treats acquisition failure as an exception with no live handle;
6. leaves zero live handles and zero duplicate releases in every scenario.

## Discuss

Why must a moved-from object stay valid but empty, and why does the standard
library require moved-from standard owners (like `unique_ptr`) to be safe to
destroy and reassign?
