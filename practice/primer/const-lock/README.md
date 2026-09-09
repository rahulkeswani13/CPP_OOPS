# Const lock: a const box cannot be rewritten

## Prerequisites

Read the reading-primer L1 material about boxes (a variable is a named box)
and `const` (a lock applied at init: the box can be read but never
rewritten). You need a C++20 compiler.

## Objective

Read from a `const int` box, derive new boxes from it, and predict each
value — then state where the lock lives: `seat = 99;` on a const box
refuses to compile.

## Files to edit

- `starter.cpp` — the attempt. Fix the predicted values.
- `solution.cpp` — reference answer; inspect it only after your attempt.
- `wrong-reassign.cpp` — plausible-but-wrong repair that the checks reject;
  read it after solving.
- Each file carries its own tiny `require` helper (a plain function using only
  lesson vocabulary); do not copy it elsewhere, just read it.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic practice/primer/const-lock/starter.cpp -o /tmp/cpp-oops-primer-const-lock-starter
/tmp/cpp-oops-primer-const-lock-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic practice/primer/const-lock/solution.cpp -o /tmp/cpp-oops-primer-const-lock-solution
/tmp/cpp-oops-primer-const-lock-solution
```

Compile and run the wrong repair the same way, replacing `solution.cpp` with
`wrong-reassign.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: const-lock:` on stderr). The solution is expected to print
`PASS: const-lock` and exit zero. The wrong repair is expected to compile
and exit nonzero with its own `FAIL: const-lock:` message.

## Hints

- `const int seat{42};` holds `42` — the lock freezes the value, it does not
  zero it.
- Copying a const box (`int copy{seat};`) is allowed; the copy is a separate,
  mutable box.
- Writing to the const box itself (`seat = 99;`) never compiles. If your
  "fix" edits the copy and expects the original to move, recheck which box
  the check reads.

## Solution rubric

An adequate solution:

1. expects the locked box to hold `42`;
2. derives `doubled` as `84` from the locked box without rewriting it;
3. copies the locked box and expects the copy to be `42`;
4. changes only the predictions, never removes `const` or rewrites the box.

## Discuss

If copying a const box is allowed, what exactly does `const` lock — the box
or the value — and why is a compile-time refusal better than a run-time one?
