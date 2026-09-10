# Move: construct with transfer

## Prerequisites

Copy-move L1 (copy vs move construction, `std::move` overload selection) and
L2 (transfer traces, const sources). You need a C++20 compiler.

## Objective

Add an explicit, non-throwing move constructor to a noncopyable claim owner.
Moving takes the registry handle with `std::exchange`, leaving the source
holding the `empty` sentinel: still valid, owning nothing, destroying
silently. Construction-only transfer must hold across single moves, chained
moves, and factory returns, and acquisition failure must still throw before
any object exists. Move assignment stays deleted here — it gets its own
exercise.

## Files to edit

- `starter.cpp` — its move constructor copies the handle without emptying the
  source, so two tickets own one claim. Transfer, then clear.
- `solution.cpp` — reference implementation and checks.
- `wrong-const-source.cpp`, `wrong-zero-sentinel.cpp` — two
  plausible-but-wrong repairs; both compile and both fail their checks at
  runtime.

Each runnable file is self-contained (its own tiny check helper and bounded
claim registry); no support headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/copy-move/move-construct/starter.cpp -o /tmp/cpp-oops-copy-move-construct-starter
/tmp/cpp-oops-copy-move-construct-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/copy-move/move-construct/solution.cpp -o /tmp/cpp-oops-copy-move-construct-solution
/tmp/cpp-oops-copy-move-construct-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp`
with `wrong-const-source.cpp` or `wrong-zero-sentinel.cpp`.

The starter is expected to compile and exit nonzero: the moved-from ticket is
not empty, so the first transfer check fails. The solution is expected to
print `PASS: move-construct` and exit zero. Each `wrong-*.cpp` file compiles
cleanly and exits nonzero with its own `FAIL: move-construct:` message.

## Hints

- `std::exchange(other.handle_, Ledger::empty)` takes the handle and clears
  the source in one expression. Clearing with any other value (even 0, an
  ordinary live-looking handle) leaves a value the destructor treats as
  owned.
- The move source is always non-const: a `const&&` parameter cannot be
  emptied, so it can only copy while wearing move syntax.
- Destroying a moved-from ticket must change no registry counter. Check the
  duplicate-release count after the scope, not just the live count inside it.
- A factory that returns the ticket by value exercises the move constructor
  on the return path; assert the delivered value, never the trip count.

## Solution rubric

An adequate solution:

1. deletes copying and move assignment while declaring a `noexcept` move
   constructor;
2. transfers the handle and leaves the source empty on every move;
3. keeps exactly one handle live across a three-ticket move chain;
4. owns the factory-returned handle with a correct value;
5. treats acquisition failure as an exception with no live handle;
6. leaves zero live handles and zero duplicate releases in every scenario.

## Discuss

Why must a moved-from object stay valid, and why does the standard library
require moved-from standard owners to be safe to destroy and reassign —
without promising any particular leftover value?
