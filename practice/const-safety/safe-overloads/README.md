# Handle: safe-overloads (const/nonconst accessor pair with a ref-qualified guard)

## Prerequisites

Const-safety L1: const/nonconst overloads and ref-qualified members. L3: the
escaping-reference defect. You need a C++20 compiler. A `mutable` counter is
a variable the class may update inside const operations; here the counters
only record which door ran, never answers.

## Objective

Split the single `get()` into a const/nonconst overload pair so caller
constness picks the door, and ref-qualify the mutating door with `&` so
temporaries cannot enter it. Prove the pick with the read/write counters:
const reads must never increment `writes`.

## Files to edit

- `starter.cpp` — one accessor serves every caller, so even reads take the
  write path. Add the pair plus the `&` guard; the checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-const-returns-mutable.cpp` — plausible-but-wrong: the const door
  escapes a mutable handle, so const borrowers rewrite the label. Compiles
  cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/const-safety/safe-overloads/starter.cpp -o /tmp/cpp-oops-const-safety-overloads-starter
/tmp/cpp-oops-const-safety-overloads-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/const-safety/safe-overloads/solution.cpp -o /tmp/cpp-oops-const-safety-overloads-solution
/tmp/cpp-oops-const-safety-overloads-solution
```

Compile and run the wrong repair the same way, replacing `solution.cpp` with
`wrong-const-returns-mutable.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: safe-overloads:` on stderr). The solution is expected to print
`PASS: safe-overloads` and exit zero. The wrong repair is expected to compile
and exit nonzero with its own `FAIL: safe-overloads:` message.

## Hints

- The read door returns `const std::string&` from a `const &` method; the
  write door returns `std::string&` from a `&` method.
- If a "read" increments `writes`, the wrong door ran: check caller
  constness at that call site.
- A const method returning a non-const handle is the L3 escape: the mark
  guards nothing.
