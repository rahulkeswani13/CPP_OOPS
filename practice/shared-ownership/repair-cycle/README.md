# Handle: repair-cycle (break a shared ownership cycle)

## Prerequisites

Shared-ownership L1/L2: `shared_ptr`/`make_shared` sharing, the control block
count, and `weak_ptr` watching with `lock`. You need a C++20 compiler.
A cycle is co-owners holding each other alive forever; it is broken by
weakening one link.

## Objective

Repair a two-node ownership cycle. After both outside owners release, both
nodes must be destroyed (`Node::destroyed == 2`). Linking must still work:
each node reaches its partner's name through the link before release.

## Files to edit

- `starter.cpp` — both `partner` links are `shared_ptr`, so the pair holds
  itself alive and the destruction check fails. Weaken one link and lock it
  at each visit; the checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-partial-reset.cpp` — plausible-but-wrong: keeps the cycle and resets
  only one outside owner, so nothing is destroyed. Compiles cleanly, exits
  nonzero at runtime.
- `wrong-self-link.cpp` — plausible-but-wrong: repoints one link at its own
  node instead of weakening it, so the pair still holds itself alive.
  Compiles cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/shared-ownership/repair-cycle/starter.cpp -o /tmp/cpp-oops-shared-repair-starter
/tmp/cpp-oops-shared-repair-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/shared-ownership/repair-cycle/solution.cpp -o /tmp/cpp-oops-shared-repair-solution
/tmp/cpp-oops-shared-repair-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-partial-reset.cpp` or `wrong-self-link.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: repair-cycle:` on stderr). The solution is expected to print
`PASS: repair-cycle` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: repair-cycle:` message.

## Hints

- Read the counts: after linking, each node's count is 2 (one outside owner
  plus one partner). Resetting the two outside owners leaves 1 and 1.
- A `weak_ptr` link is not visitable directly. Lock it into a short-lived
  `shared_ptr` first, and check the lock before visiting.
- Resetting fewer owners, or repointing a `shared_ptr` at a different node,
  never lowers a count to zero. Only fewer owning links do.

## Solution rubric

An adequate solution:

1. leaves the destruction check green: both nodes destroyed after both
   outside owners release;
2. keeps linking working: each partner name is readable through the link
   before release;
3. weakens exactly one owning link (the other stays `shared_ptr`) and locks
   the weak link at every visit;
4. changes only the defective lines, not the checks.

## Discuss

Why does resetting one outside owner prove nothing about the cycle, and why
must the weakened link be locked at each visit rather than once and stored?
