# Init braces: braced init and narrowing refusal

## Prerequisites

Read the reading-primer L1 material about boxes (a variable is a named box
holding one value of one type) and init (giving the box its first value).
You need a C++20 compiler.

## Objective

Init `int` boxes with braces, predict each value by hand, and learn the one
rule braces enforce: a braced init that would silently lose information
(narrowing, e.g. stuffing `2.75` into an `int`) refuses to compile, so
fractional values must live in a `double` box.

## Files to edit

- `starter.cpp` — the attempt. Fix the predicted values.
- `solution.cpp` — reference answer; inspect it only after your attempt.
- `wrong-narrow.cpp` — plausible-but-wrong repair that the checks reject;
  read it after solving.
- Each file carries its own tiny `require` helper (a plain function using only
  lesson vocabulary); do not copy it elsewhere, just read it.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic practice/primer/init-braces/starter.cpp -o /tmp/cpp-oops-primer-init-braces-starter
/tmp/cpp-oops-primer-init-braces-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic practice/primer/init-braces/solution.cpp -o /tmp/cpp-oops-primer-init-braces-solution
/tmp/cpp-oops-primer-init-braces-solution
```

Compile and run the wrong repair the same way, replacing `solution.cpp` with
`wrong-narrow.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: init-braces:` on stderr). The solution is expected to print
`PASS: init-braces` and exit zero. The wrong repair is expected to compile
and exit nonzero with its own `FAIL: init-braces:` message.

## Hints

- `int total{apples + oranges};` with `apples{4}` and `oranges{3}` is `7`,
  not `8` — do the arithmetic before "fixing" the check.
- `int x{2.75};` does not compile under braces (narrowing refusal). That is
  the feature: keep `2.75` in a `double` box instead.
- Copy-init (`int x = 2.75;`) compiles and silently truncates to `2`. If a
  repair uses `=` to dodge the braces error, the value check will catch it.

## Solution rubric

An adequate solution:

1. inits every `int` box with braces from an exact value (`total` is `7`,
   `doubled` is `8`);
2. keeps the fractional value `2.75` in a `double` box, never in an `int`;
3. copies an `int` with braces without changing its value (`again` is `7`);
4. changes only the predictions, not the boxes or the checks' structure.

## Discuss

Why should `int x{2.75};` refuse to compile instead of quietly storing `2`,
and where would you want that refusal to save you?
