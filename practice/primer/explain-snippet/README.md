# Handle: explain-snippet (trace + defend a mini-case)

## Prerequisites

All of L1–L2 plus the `compose`, `const-lock`, `nickname-ref`, and
`string-bool` exercises. You need a C++20 compiler. A `bool` box holds
`true`/`false`; `std::string` holds text; `done ? "ready" : "waiting"` picks
one of two values from the condition.

## Objective

Trace this 8-line snippet by hand, then defend its three design choices:

```cpp
int total{3};                          // box holding 3
const int limit{5};                    // locked box holding 5
int& nick = total;                     // nickname for total
nick = nick + 2;                       // writes through: total becomes 5
bool done = (total == limit);          // 5 == 5
std::string label = done ? "ready" : "waiting";
```

Defend: (1) `{}` init keeps narrowing values out of `total`/`limit`;
(2) `const` on `limit` lets the compiler stop any later mutation, so
`limit == 5` can be relied on; (3) a reference (not a pointer) for `nick`
because the alias must never be null and must never reseat.

## Files to edit

- `starter.cpp` — traces the snippet wrong (total stuck at 3, "waiting").
  Fix the expected values to match your hand trace.
- `solution.cpp` — reference implementation, checks, and defended choices.
- `wrong-trace.cpp` — plausible-but-wrong: arithmetic slip from a
  misremembered start (expects 6). Compiles cleanly, exits nonzero.
- `wrong-alias.cpp` — plausible-but-wrong: "nickname is a copy" reading
  (expects total 3). Compiles cleanly, exits nonzero.

Each file is self-contained (its own tiny check helper); no support headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/primer/explain-snippet/starter.cpp -o /tmp/cpp-oops-primer-explain-starter
/tmp/cpp-oops-primer-explain-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/primer/explain-snippet/solution.cpp -o /tmp/cpp-oops-primer-explain-solution
/tmp/cpp-oops-primer-explain-solution
```

Compile and run each wrong variant (same shape, e.g. `wrong-trace.cpp`):

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/primer/explain-snippet/wrong-trace.cpp -o /tmp/cpp-oops-primer-explain-wrong-trace
/tmp/cpp-oops-primer-explain-wrong-trace
```

The starter is expected to compile and exit nonzero: `total` is `5`, not
`3`, so the first check fails. The solution is expected to print
`PASS: explain-snippet` and exit zero. Each `wrong-*.cpp` file compiles
cleanly and exits nonzero with its own `FAIL: explain-snippet:` message.

## Hints

- Cover the checks and trace line by line on paper: write the value of every
  box after every line before you run anything.
- `nick = nick + 2` reads `nick` (sees 3 through to `total`), adds 2, and
  writes 5 back through `nick` into `total`. Which box changed?
- For the defense: what would break if `limit` were not `const`? What would
  a pointer allow that the reference forbids (null? reseat?), and is either
  wanted here?

## Solution rubric

An adequate solution:

1. `total == 5` with the write-through reason stated;
2. `limit == 5`, `done == true`, `label == "ready"`;
3. `&nick == &total` (alias never reseated);
4. defends all three choices (`{}` vs narrowing, `const`-as-contract,
   reference vs pointer) in own words — see `solution.cpp` comments and the
   Discuss prompt;
5. compiles cleanly under `-Wall -Wextra -Wpedantic`, prints
   `PASS: explain-snippet`.

## Discuss

Explain this snippet aloud in under a minute: what does it compute, and why
is each of `{}`, `const`, and `&` the right tool for its line? What single
change would break the `label == "ready"` outcome?
