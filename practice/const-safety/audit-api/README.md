# Handle: audit-api (audit a cart API for mutation and lifetime)

## Prerequisites

Const-safety L1: logical const, mutable caches, and shallow const of owning
handles. L3: escaping references and caches that change answers. You need a
C++20 compiler. The fee bands are fixed: 0 for non-positive weights, 4 up to
and including 5, 9 above that.

## Objective

Audit the `Cart` API: mark readers `const`, close the escaping `items()`
handle with a deep-read-only return, and make the cached `total()` refresh
when weights change. State the guarantee for each operation when done: what
may mutate, what may only read, and how long the lent list stays valid.

## Files to edit

- `starter.cpp` — two defects: `total()` caches once and replays stale math
  after `weights` changes; `items()` escapes a mutable handle through a const
  door (`const_cast` removes const from a view; it never changes whether the
  object itself may be written). Fix the cache, the escape, and the marks; the
  checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-const-marks-only.cpp` — plausible-but-wrong: every reader marked
  const, but the escape left open. Compiles cleanly, exits nonzero at runtime.
- `wrong-mutable-sort.cpp` — plausible-but-wrong: a const reader reorders the
  member through `mutable`. Compiles cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/const-safety/audit-api/starter.cpp -o /tmp/cpp-oops-const-safety-audit-starter
/tmp/cpp-oops-const-safety-audit-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/const-safety/audit-api/solution.cpp -o /tmp/cpp-oops-const-safety-audit-solution
/tmp/cpp-oops-const-safety-audit-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-const-marks-only.cpp` or `wrong-mutable-sort.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: audit-api:` on stderr). The solution is expected to print
`PASS: audit-api` and exit zero. Each wrong repair is expected to compile and
exit nonzero with its own `FAIL: audit-api:` message.

## Hints

- A cache is honest only with an invalidation story: name the one mutating
  door that clears it.
- Shallow const check: through a `const Cart&`, can any line rewrite a
  weight? If yes, the design fails review.
- A const operation that reorders, counts up, or accumulates into a member is
  a visible change, not bookkeeping.
