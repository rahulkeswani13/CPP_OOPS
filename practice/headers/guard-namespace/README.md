# Handle: guard-namespace (unique guards plus a parcels namespace)

## Prerequisites

Headers L1 and L3: guards keep one copy per unit, `Name::f` qualifies, a
shared guard macro empties the second header, and using-directives never
belong in headers. You need a C++20 compiler.

## Objective

Repair a two-header shop whose guard macros collide and whose names sit in
the global scope. Give each header its own guard macro, move both fee
functions into `namespace parcels`, qualify every call site, and prove the
split links: `fee` prices parcels (0 for non-positive weights, 4 up to and
including 5, 9 above), `express_fee` doubles that price.

## Files to edit

- `starter.cpp` — includes the colliding pair `shop.hpp` + `shop_rates.hpp`
  (both guarded by one shared macro) and calls both fees. The second header
  arrives empty, so this unit cannot compile.
- `shop.hpp` / `shop_rates.hpp` — the broken pair: keep them as the record
  of the defect; do not repair them.
- `parcels.hpp` / `rates.hpp` — the repaired headers: unique guard macros,
  `namespace parcels` declarations, self-contained (each includes what its
  own names need).
- `parcels.cpp` / `rates.cpp` — the single definitions, each including its
  header first.
- `solution.cpp` — reference main with qualified calls and checks.
- `wrong-same-guard.cpp` — plausible-but-wrong: swaps the include order of
  the broken pair instead of fixing the macro. Still cannot compile.
- `wrong-fix-note.md` — why the other wrong fix (a using-directive in the
  header) has no runtime check here, and what the reviewer checks instead.

## Standard and exact commands

Show the starter failing at the compile stage:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -c \
  practice/headers/guard-namespace/starter.cpp -o /tmp/cpp-oops-headers-guard-starter.o
```

Build the reference repair unit by unit, then link and run:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -c \
  practice/headers/guard-namespace/parcels.cpp -o /tmp/cpp-oops-headers-guard-parcels.o
c++ -std=c++20 -Wall -Wextra -Wpedantic -c \
  practice/headers/guard-namespace/rates.cpp -o /tmp/cpp-oops-headers-guard-rates.o
c++ -std=c++20 -Wall -Wextra -Wpedantic -c \
  practice/headers/guard-namespace/solution.cpp -o /tmp/cpp-oops-headers-guard-solution.o
c++ /tmp/cpp-oops-headers-guard-parcels.o /tmp/cpp-oops-headers-guard-rates.o \
  /tmp/cpp-oops-headers-guard-solution.o -o /tmp/cpp-oops-headers-guard
/tmp/cpp-oops-headers-guard
```

Show the wrong repair failing the same way, replacing `starter.cpp` with
`wrong-same-guard.cpp` in the single compile line.

The starter is expected to be refused at the compile stage with a nonzero
exit (no object file, nothing to link). The solution is expected to print
`PASS: guard-namespace` and exit zero. The wrong repair is expected to be
refused at the compile stage with a nonzero exit.

## Hints

- When a clearly-included name is "not declared", read the guard macros
  before reading anything else: the header may have pasted empty.
- A guard macro is named after its own file, and only that file.
- Namespace first, then qualify: move the declarations inside
  `namespace parcels`, then spell `parcels::` at every use.

## Solution rubric

An adequate solution:

1. gives each header a macro named after its own file and shows both
   headers compiling when included in either order;
2. moves both fees into `namespace parcels` with qualified definitions
   and qualified call sites, and no using-directive in any header;
3. shows the per-unit compiles plus the three-object link, naming the
   stage of the starter and wrong-repair failures.

## Discuss

Why does a shared guard fail silently instead of loudly, and why is a
using-directive in a header a defect even when everything still compiles?
