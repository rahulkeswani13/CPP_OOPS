# Handle: const-borrow (borrow text without copying)

## Prerequisites

Functions L1: a `const std::string&` parameter borrows read-only and binds
every caller, while a plain `std::string&` turns away locked variables and
temporaries. You need a C++20 compiler.

## Objective

Borrow text as `const std::string&`. `long_enough` only reads its input, so
it must accept a plain variable, a locked (`const`) variable, and a
temporary. Repair the starter's writable borrow; a by-value parameter would
also compile, but it copies the whole string on every call for no reason.

## Files to edit

- `starter.cpp` — takes `std::string&`, so the locked and temporary callers
  are refused at compile time. This starter never runs: the compiler rejects
  it, and that refusal is the expected outcome. Fix the signature; the checks
  stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-nonconst.cpp` — plausible-but-wrong: adds `const` to the return type
  instead of the parameter, so the callers are still refused. Never runs; the
  compiler rejects it like the starter.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile the starter (expect refusal, not a binary):

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/functions/const-borrow/starter.cpp -o /tmp/cpp-oops-functions-const-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/functions/const-borrow/solution.cpp -o /tmp/cpp-oops-functions-const-solution
/tmp/cpp-oops-functions-const-solution
```

Compile the wrong repair the same way as the starter, replacing
`starter.cpp` with `wrong-nonconst.cpp` (expect refusal again).

The starter is expected to fail compilation: a writable borrow cannot bind a
locked variable or a temporary. The solution is expected to print
`PASS: const-borrow` and exit zero. The wrong repair is expected to fail
compilation the same way the starter does.

## Hints

- Read the refusal as the diagnosis: which callers are turned away, and what
  promise would let them in?
- `const` belongs on the borrow when the function only reads. Marking the
  return value changes nothing about who may call.

## Solution rubric

An adequate solution:

1. takes `const std::string&` and reads through it only;
2. compiles all four callers, including the locked variable and both
   temporaries;
3. explains why the borrow needs `const` in one sentence.

## Discuss

When is a by-value string parameter still the honest choice, and what would
you lose by borrowing everything?
