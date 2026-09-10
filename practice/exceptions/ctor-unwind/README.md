# Handle: ctor-unwind (member owners survive a throwing constructor)

## Prerequisites

Exceptions L1/L3: unwinding, failed constructors, and member-owner repair.
Each acquisition needs its own owner from the moment it succeeds, because the
half-built object's destructor never runs. You need a C++20 compiler.

## Objective

Prove that a throwing constructor cleans up after itself: after the throw is
caught, every finished member is destroyed (construction and destruction
counts balance) and the body's completion flag stays down, proving no
half-built object ever lands.

## Files to edit

- `starter.cpp` — the defect: the second acquisition is a raw `new` result
  held in a plain pointer, so the throw strands it with no owner and the
  allocation count never balances. Give every step its own member owner; the
  checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-swallow.cpp` — plausible-but-wrong: catches the failure inside the
  constructor and continues with a broken invariant. Compiles cleanly, exits
  nonzero at runtime.
- `wrong-raw.cpp` — plausible-but-wrong: holds both acquisitions as raw
  pointers released only by a destructor that never runs on the failing path.
  Compiles cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/exceptions/ctor-unwind/starter.cpp -o /tmp/cpp-oops-exceptions-ctor-starter
/tmp/cpp-oops-exceptions-ctor-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/exceptions/ctor-unwind/solution.cpp -o /tmp/cpp-oops-exceptions-ctor-solution
/tmp/cpp-oops-exceptions-ctor-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-swallow.cpp` or `wrong-raw.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: ctor-unwind:` on stderr). The solution is expected to print
`PASS: ctor-unwind` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: ctor-unwind:` message.

## Hints

- The destructor cannot rescue a birth that failed; only finished members
  unwind, newest first.
- Count acquisitions and releases separately: a gap names the unowned step.

## Solution rubric

An adequate solution:

1. balances construction and destruction counts on both the failing and the
   success path;
2. leaves the completion flag down when the body throws;
3. holds every acquisition in a member owner from the moment it succeeds;
4. changes only the defective lines, not the checks.

## Discuss

Why does a member owner clean up where a destructor never gets the chance,
and what does the completion flag prove about the half-built object?
