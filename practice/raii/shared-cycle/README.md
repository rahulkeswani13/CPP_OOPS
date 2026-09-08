# Break: shared-ownership cycles

## Prerequisites

Read the duplicate-release exercise and the L2 material about `shared_ptr`,
`weak_ptr`, and cycles. You need a C++20 compiler.

## Objective

Two nodes point at each other. When both edges are `shared_ptr`, the pair
keeps itself alive after the last outside owner lets go: the fake handles
never release. Redesign one direction as the owning edge and the other as a
non-owning `weak_ptr` back edge, so dropping the locals destroys both nodes
and releases both handles exactly once. Also confirm what `use_count`,
`lock`, and `expired` report along the way.

## Files to edit

- `starter.cpp` — links the nodes with two `shared_ptr` edges and watches
  the pair survive `reset()`. Pick the owning direction and weaken the other.
- `solution.cpp` — reference implementation and checks.
- `wrong-weak-owner.cpp`, `wrong-manual-close.cpp` — two plausible-but-wrong
  repairs; both compile and both fail their checks at runtime.
- `../support/fake_resource.hpp` and `../support/checks.hpp` — shared support;
  do not edit them for this exercise.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -I practice/raii/support \
  practice/raii/shared-cycle/starter.cpp -o /tmp/cpp-oops-raii-cycle-starter
/tmp/cpp-oops-raii-cycle-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -I practice/raii/support \
  practice/raii/shared-cycle/solution.cpp -o /tmp/cpp-oops-raii-cycle-solution
/tmp/cpp-oops-raii-cycle-solution
```

The starter is expected to compile and exit nonzero: the cycle survives both
`reset()` calls, so the release check fails. The solution is expected to print
`PASS: shared-cycle` and exit zero. Each `wrong-*.cpp` file compiles cleanly
and exits nonzero with its own `FAIL: shared-cycle:` message.

## Hints

- A `weak_ptr` observes without owning: it never changes `use_count`, and
  `lock()` gives a temporary `shared_ptr` only while the target is alive.
- Draw the ownership arrows first. Exactly one direction between the nodes may
  own; the other must borrow. Parent-owns-child with a weak back edge is the
  usual shape.
- `expired()` after the scope proves the weak edge died with its target
  instead of prolonging it.
- Releasing the fake handles by hand does not break the cycle: the registry
  goes quiet while both `Node` objects still leak. Count live objects, not
  just live handles.

## Solution rubric

An adequate solution:

1. reproduces the leak shape (two `shared_ptr` edges survive `reset()`) in
   the diagnosis, then repairs it with a weak back edge;
2. destroys both nodes when the locals die, with zero live objects left;
3. releases both handles exactly once, with zero duplicates;
4. shows the parent `use_count` ignoring the weak edge while the child count
   includes the owning edge;
5. observes `lock()` succeeding while linked and `expired()` after teardown;
6. throws cleanly on node acquisition failure with no handle and no object
   left behind.

## Discuss

When is shared ownership the right design at all, versus unique ownership
with borrowed observation — and who decides which edge in a back-reference is
allowed to own?
