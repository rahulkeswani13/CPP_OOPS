# Rule of Zero: compose, do not hand-roll

## Prerequisites

Copy-move L1 (Rule of Three/Five/Zero, implicit members) and L4 (prefer
Rule of Zero). You need a C++20 compiler. The parcel fee bands are fixed:
`fee` is 0 for non-positive weights, 4 up to and including 5, 9 above that;
`express_fee` doubles the price.

## Objective

Build a `ParcelRecord` from standard members only (`int`, `std::string`,
`std::vector<int>`) with zero handwritten special members, and prove the
compiler-supplied copies and moves stay coherent: copies are independent,
moves carry every member, self-assignment is safe, and the fee bands price
0, 5, and 6 correctly. Then compare against the claim-ticket owner: state in
one sentence why the record needs no custom code while the ticket does.

## Files to edit

- `starter.cpp` — adds a hand-written copy assignment that copies weight and
  tag but abandons `stops`. Delete the hand-rolled operation; the default is
  correct.
- `solution.cpp` — reference implementation and checks.
- `wrong-drops-tag.cpp` — plausible-but-wrong: a hand-written copy
  constructor that forgets the tag. Compiles cleanly, exits nonzero.
- `wrong-deletes-moves.cpp` — plausible-but-wrong: deleted moves "for
  safety", which breaks relocation. Compiles cleanly, exits nonzero.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/copy-move/rule-of-zero/starter.cpp -o /tmp/cpp-oops-copy-move-zero-starter
/tmp/cpp-oops-copy-move-zero-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/copy-move/rule-of-zero/solution.cpp -o /tmp/cpp-oops-copy-move-zero-solution
/tmp/cpp-oops-copy-move-zero-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp`
with `wrong-drops-tag.cpp` or `wrong-deletes-moves.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: rule-of-zero:` on stderr). The solution is expected to print
`PASS: rule-of-zero` and exit zero. Each wrong repair is expected to compile
and exit nonzero with its own `FAIL: rule-of-zero:` message.

## Hints

- The fix is deletion: remove the hand-written operation and let the default
  copy every member. Defaults never forget a member you add next month.
- Test the exact boundary weights first: 0, 5, 6, plus express doubling.
- After moving from a record, reassign it before reading it again — the same
  moved-from discipline as the ticket, applied to standard members.
- `std::is_copy_constructible_v` and `std::is_move_constructible_v` are
  compile-time true/false questions about which operations exist; the checks
  ask them at runtime so a deleted operation fails loudly instead of
  confusing the next error.

## Rubric

Show the failing check before and the passing run after. Name the rule each
fix restores (member-wise default copies, full-member moves, Rule of Zero).
State the one-sentence comparison: the record composes self-managing
members, while the ticket owns a raw handle no member can express.
