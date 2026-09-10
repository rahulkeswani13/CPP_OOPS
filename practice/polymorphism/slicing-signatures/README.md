# Handle: slicing-signatures (repair three hierarchy defects)

## Prerequisites

Polymorphism L3: signature hiding and mismatch, slicing at boundaries, and
the `override` check. A const member function is callable on const objects; a
dropped `const` hides instead of overriding. You need a C++20 compiler.

## Objective

Repair three planted defects in `starter.cpp` — a by-value receipt that
slices, a derived receipt that drops `const`, and a derived quote that takes
`double` — so every check prices the boundary weights 0, 5, and 6 correctly.

## Files to edit

- `starter.cpp` — the three defects described above. Fix the signatures; the
  checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-cast-fix.cpp` — plausible-but-wrong: keeps the by-value parameter
  and probes with `dynamic_cast` inside, but a cast cannot regrow a sliced
  part. Compiles cleanly, exits nonzero at runtime.
- `wrong-virtual-sprinkle.cpp` — plausible-but-wrong: marks the non-varying
  helper virtual and drops `override`, while the `double` overload keeps
  hiding the base quote. Compiles cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/polymorphism/slicing-signatures/starter.cpp -o /tmp/cpp-oops-polymorphism-slicing-starter
/tmp/cpp-oops-polymorphism-slicing-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/polymorphism/slicing-signatures/solution.cpp -o /tmp/cpp-oops-polymorphism-slicing-solution
/tmp/cpp-oops-polymorphism-slicing-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-cast-fix.cpp` or `wrong-virtual-sprinkle.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: slicing-signatures:` on stderr). The solution is expected to print
`PASS: slicing-signatures` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: slicing-signatures:` message.

## Hints

- Read the parameter list before the body: a missing `&` slices the whole
  object before the first line runs.
- Compare each derived signature against its base character by character:
  `const`, parameter types, and `override` all take part in the match.
- A `double` parameter accepts every `int` argument silently — convenience
  that hides is still hiding.

## Solution rubric

An adequate solution:

1. borrows through `const Pricer&` at the receipt boundary;
2. spells every override exactly (`const`, `int`, `override`) so the compiler
   checks each match;
3. changes only the defective lines, not the checks.

## Discuss

Which of the three defects would a compiler flag once `override` is spelled
everywhere, and why does the slicing defect stay silent no matter what?
