# String and bool boxes: text plus true/false

## Prerequisites

Read the reading-primer L1 material about boxes (a variable is a named box
holding one value of one type), including the `std::string` box (holds text)
and the `bool` box (holds `true` or `false`). You need a C++20 compiler.

## Objective

Init a `std::string` box and `bool` boxes with braces, predict the string's
size, its `empty()` answer, and each bool — then compare strings with `==`.

## Files to edit

- `starter.cpp` — the attempt. Fix the predicted values.
- `solution.cpp` — reference answer; inspect it only after your attempt.
- `wrong-empty.cpp` — plausible-but-wrong repair that the checks reject;
  read it after solving.
- Each file carries its own tiny `require` helper (a plain function using only
  lesson vocabulary); do not copy it elsewhere, just read it.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic practice/primer/string-bool/starter.cpp -o /tmp/cpp-oops-primer-string-bool-starter
/tmp/cpp-oops-primer-string-bool-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic practice/primer/string-bool/solution.cpp -o /tmp/cpp-oops-primer-string-bool-solution
/tmp/cpp-oops-primer-string-bool-solution
```

Compile and run the wrong repair the same way, replacing `solution.cpp` with
`wrong-empty.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: string-bool:` on stderr). The solution is expected to print
`PASS: string-bool` and exit zero. The wrong repair is expected to compile
and exit nonzero with its own `FAIL: string-bool:` message.

## Hints

- `"ada"` has three characters, so `size()` is `3`, not `4` — count before
  "fixing" the check.
- `empty()` answers "are there zero characters?": for `"ada"` it is `false`.
- `word == "ada"` is a `bool` holding `true`; store it in a `bool` box and
  expect `true`.

## Solution rubric

An adequate solution:

1. expects `word` to hold `"ada"` with `size()` `3`;
2. expects `empty()` to be `false` for the non-empty string;
3. expects the `bool` boxes `flag` (`true`) and `is_ada` (`true`) correctly;
4. changes only the predictions, not the boxes or comparisons.

## Discuss

`empty()` returns a `bool` while `size()` returns a size. When would you
branch on `empty()` versus comparing `size() == 0`, and why keep the
question ("is it empty?") separate from the number?
