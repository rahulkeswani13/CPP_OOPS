# Handle: transfer-handoff (explicit ownership handoff, empty source)

## Prerequisites

Smart-pointers L1–L2: transfer through `std::move`, moved-source emptiness,
borrow-a-T versus own-a-T parameters, and the move-only compiler refusal.
You need a C++20 compiler.

## Objective

Hand a factory-built `FeeBox` across a helper boundary exactly once: the sink
takes ownership by value, the caller moves visibly at the boundary, the source
reads empty afterward, and the box frees exactly once at the end.

## Files to edit

- `starter.cpp` — two defects: the caller moves the box into the sink and
  then keeps treating the source as live, asserting the wrong belief instead
  of the empty source. Acknowledge the handoff; the checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-copy-owner.cpp` — plausible-but-wrong: copies the owner instead of
  moving it. Marked `EXPECT-COMPILE-FAIL`: the compiler must refuse it, and
  the verifier never runs it.
- `wrong-raw-flag.cpp` — plausible-but-wrong: carries ownership as a raw
  pointer plus a boolean flag, and the "keep sharing" road never frees.
  Compiles cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/smart-pointers/transfer-handoff/starter.cpp -o /tmp/cpp-oops-smart-pointers-handoff-starter
/tmp/cpp-oops-smart-pointers-handoff-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/smart-pointers/transfer-handoff/solution.cpp -o /tmp/cpp-oops-smart-pointers-handoff-solution
/tmp/cpp-oops-smart-pointers-handoff-solution
```

Compile and run the runtime wrong repair the same way, replacing
`solution.cpp` with `wrong-raw-flag.cpp`. For `wrong-copy-owner.cpp`, expect
the compile itself to fail and never run a binary.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: transfer-handoff:` on stderr). The solution is expected to print
`PASS: transfer-handoff` and exit zero. The runtime wrong repair is expected
to compile and exit nonzero with its own `FAIL: transfer-handoff:` message.

## Hints

- `std::move` enables the transfer; the move constructor does the work and
  clears the source. Read the source after a move only to confirm emptiness.
- A sink that takes `unique_ptr` by value advertises the handoff; a raw
  pointer plus a flag advertises nothing the compiler can check.

## Solution rubric

An adequate solution:

1. takes the sink parameter by value as `std::unique_ptr<FeeBox>`;
2. moves visibly at the call boundary and never visits through the source;
3. shows the source empty and the sink-held value intact;
4. frees the box exactly once with balanced counts.

## Discuss

Why is the copy refusal a better teacher than a runtime guard, and what does
the visible `std::move` at a call boundary promise a reader that a raw
pointer handoff cannot?
