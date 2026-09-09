# Nickname ref: a reference is a nickname for one box

## Prerequisites

Read the reading-primer L1 material about boxes (a variable is a named box)
and nicknames (a reference `int&` is a second name for the same box, not a
second box). You need a C++20 compiler.

## Objective

Bind `int& nick{original};`, write through the nickname, and predict what
`original` holds — then prove aliasing by comparing addresses.

## Files to edit

- `starter.cpp` — the attempt. Fix the predicted values.
- `solution.cpp` — reference answer; inspect it only after your attempt.
- `wrong-copy.cpp` — plausible-but-wrong repair that the checks reject; read
  it after solving.
- Each file carries its own tiny `require` helper (a plain function using only
  lesson vocabulary); do not copy it elsewhere, just read it.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic practice/primer/nickname-ref/starter.cpp -o /tmp/cpp-oops-primer-nickname-ref-starter
/tmp/cpp-oops-primer-nickname-ref-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic practice/primer/nickname-ref/solution.cpp -o /tmp/cpp-oops-primer-nickname-ref-solution
/tmp/cpp-oops-primer-nickname-ref-solution
```

Compile and run the wrong repair the same way, replacing `solution.cpp` with
`wrong-copy.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: nickname-ref:` on stderr). The solution is expected to print
`PASS: nickname-ref` and exit zero. The wrong repair is expected to compile
and exit nonzero with its own `FAIL: nickname-ref:` message.

## Hints

- `int& nick{original};` creates no new box: `nick = 20;` writes `20` into
  `original`.
- `&nick == &original` must hold — one box, two names, one address.
- `int nick = original;` (no `&`) is a copy: a second box. Editing it leaves
  `original` untouched, which is exactly what `wrong-copy.cpp` shows.

## Solution rubric

An adequate solution:

1. binds the nickname with `int& nick{original};` at declaration;
2. expects `original` to be `20` after `nick = 20;`;
3. expects `nick` to read `20` and `&nick == &original` to hold;
4. changes only the predictions, not the binding or the write.

## Discuss

A nickname must bind at birth (`int& r;` never compiles) and cannot be
reseated. Why would reseating break the "two names, one box" promise?
