# Move: assignment and self-move

## Prerequisites

Finish the move-construct exercise first, then read the L4 material about
move assignment, replacement cleanup, and self-move. You need a C++20
compiler.

## Objective

Implement move assignment for the noncopyable owner whose move constructor
already works. Assignment has two responsibilities the constructor never
faces: release the destination's current handle before taking over, and
survive `guard = std::move(guard)` with the owned resource intact. Also cover
assignment from an empty (moved-from) source and acquisition failure.

## Files to edit

- `starter.cpp` — releases the old destination handle but forgets both the
  self-move check and clearing the source. Finish the transfer.
- `solution.cpp` — reference implementation and checks.
- `wrong-no-self-check.cpp`, `wrong-leak-old.cpp` — two plausible-but-wrong
  repairs; both compile and both fail their checks at runtime.
- `../support/fake_resource.hpp` and `../support/checks.hpp` — shared support;
  do not edit them for this exercise.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -I practice/raii/support \
  practice/raii/move-assign/starter.cpp -o /tmp/cpp-oops-raii-moveassign-starter
/tmp/cpp-oops-raii-moveassign-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -I practice/raii/support \
  practice/raii/move-assign/solution.cpp -o /tmp/cpp-oops-raii-moveassign-solution
/tmp/cpp-oops-raii-moveassign-solution
```

The starter is expected to compile and exit nonzero: the source is never
emptied, so the first transfer check fails. The solution is expected to print
`PASS: move-assign` and exit zero. Each `wrong-*.cpp` file compiles cleanly
and exits nonzero with its own `FAIL: move-assign:` message.

## Hints

- Check `this == &other` before releasing anything. Self-move must be a
  no-op that preserves the one owned resource.
- After the self-move check, the shape mirrors construction cleanup plus
  transfer: release the owned handle, then
  `handle_ = std::exchange(other.handle_, FakeResource::invalid)`.
- Assigning from an empty source is legal: the destination becomes empty
  after releasing its old handle, and nothing is transferred.
- The self-move check in the tests uses a named reference (`same`) for the
  same object so the runtime path is exercised without tripping `-Wself-move`
  under `-Wall`.

## Solution rubric

An adequate solution:

1. deletes copying while keeping the given move constructor;
2. releases the destination's old handle on assignment into an occupied guard;
3. empties the source and transfers ownership, leaving one live handle;
4. turns assignment from an empty source into an empty destination with the
   old handle released;
5. preserves ownership across self-move with no early release;
6. releases every handle exactly once across all scenarios, with zero leaks
   and zero duplicate releases.

## Discuss

Why is move assignment harder than move construction — which extra states
must it handle — and why do some types delete move assignment while keeping
move construction?
