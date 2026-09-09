# Handle: narrowing-fix (repair the bug {} catches)

## Prerequisites

Init-braces exercise (`{}` init + narrowing refusal). You need a C++20
compiler. Narrowing means squeezing a value into a type that cannot hold all
of it (e.g. `3.7` into an `int` drops `.7`); braces `{}` refuse to do this
silently, while casts obey without checking.

## Objective

Write `checked_narrow`: convert a `double` to `int` only when the value is a
whole number that fits in an `int`, and report rejection with a false return
otherwise. Whole values like
`3.0` convert; `3.7` (fraction lost) and `1.0e20` (too big) must be rejected
via the return value instead of silently truncating.

## Files to edit

- `starter.cpp` — casts without checking, so `3.7` silently becomes `3`. Add
  the fractional-part and range checks; the checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-unchecked-cast.cpp` — plausible-but-wrong: C-style cast, no checks.
  Compiles cleanly, exits nonzero at runtime.
- `wrong-paren-narrowing.cpp` — plausible-but-wrong: silences the `{}` refusal
  by switching to parens `int count(value);`. Compiles cleanly, exits nonzero
  at runtime when `3.7` truncates to `3`.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/primer/narrowing-fix/starter.cpp -o /tmp/cpp-oops-primer-narrowing-starter
/tmp/cpp-oops-primer-narrowing-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/primer/narrowing-fix/solution.cpp -o /tmp/cpp-oops-primer-narrowing-solution
/tmp/cpp-oops-primer-narrowing-solution
```

Compile and run the runtime wrong variant:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/primer/narrowing-fix/wrong-unchecked-cast.cpp -o /tmp/cpp-oops-primer-narrowing-wrong-cast
/tmp/cpp-oops-primer-narrowing-wrong-cast
```

Compile and run the parens wrong variant:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/primer/narrowing-fix/wrong-paren-narrowing.cpp -o /tmp/cpp-oops-primer-narrowing-wrong-parens
/tmp/cpp-oops-primer-narrowing-wrong-parens
```

The starter is expected to compile and exit nonzero: `3.7` truncates to `3`
instead of being rejected, so the fractional-rejection check fails. The solution is
expected to print `PASS: narrowing-fix` and exit zero. Both wrong variants
compile cleanly and exit nonzero with `FAIL: narrowing-fix:`.

## Hints

- `std::modf(value, &whole)` splits a `double` into fractional and whole
  parts: a zero fractional part means "no information would be lost".
- Compare against `static_cast<double>((std::numeric_limits<int>::min)())`
  and `...max()` for the range check — compare in `double`, not in `int`.
- `std::isnan` is worth one line: NaN is not a whole value in any range.
- A cast (`static_cast` or C-style) always obeys; the checks before it are
  what make the conversion honest.

## Solution rubric

An adequate solution:

1. `checked_narrow(3.0) == 3` and `checked_narrow(-2.0) == -2`;
2. `checked_narrow(3.7)` reports rejection instead of returning 3;
3. `checked_narrow(1.0e20)` reports rejection instead of returning a wrapped value;
4. compiles cleanly under `-Wall -Wextra -Wpedantic`, prints
   `PASS: narrowing-fix`;
5. can explain why `wrong-narrowing-listinit.cpp` must not compile.

## Discuss

`{}` refuses while casts obey: when is each behavior what you want? Why reject
`3.7` instead of rounding it?
