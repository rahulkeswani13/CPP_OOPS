# Handle: remove-abstraction (delete the layer that earns no keep)

## Prerequisites

Solid-patterns L3–L4: speculative abstractions (machinery for a variation
nobody has) and the simplest-adequate-design defense with concrete change and
testing costs. Project D assumption, shared with the lesson exit task: one
report line over weights 5 and 6 (bill 13), fee bands as fixed inputs.
Morning alignment with topic 14 confirms the final D shape.

## Objective

Remove the formatter hierarchy (`Formatter`, `RegistryFormatter`, the global
`active_formatter`) and format the day report with a plain free function, so
`run_day` reads exactly `total 13`. Keep the injected `Storage` — per-depot
variation and test doubles mean it earns keep.

## Files to edit

- `starter.cpp` — the report line passes through a one-implementation
  hierarchy with one global customer, printing `[reg] total 13`. Delete the
  layer; the checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-add-impl.cpp` — plausible-but-wrong: adding a second formatter
  instead of removing the layer. More machinery, same hidden global.
  Compiles cleanly, exits nonzero at runtime.
- `wrong-delete-injection.cpp` — plausible-but-wrong: deleting the injection
  (which earns keep) instead of the formatter layer (which does not). The
  caller can no longer observe the storage. Compiles cleanly, exits nonzero
  at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/solid-patterns/remove-abstraction/starter.cpp -o /tmp/cpp-oops-solid-patterns-remove-starter
/tmp/cpp-oops-solid-patterns-remove-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/solid-patterns/remove-abstraction/solution.cpp -o /tmp/cpp-oops-solid-patterns-remove-solution
/tmp/cpp-oops-solid-patterns-remove-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-add-impl.cpp` or `wrong-delete-injection.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: remove-abstraction:` on stderr). The solution is expected to print
`PASS: remove-abstraction` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: remove-abstraction:` message.

## Hints

- Ask each layer who its second customer is. One implementation plus one
  caller is a function wearing a costume.
- Deleting is also a design decision: name what you kept and the cost that
  kept it (per-depot variation, test doubles).

## Solution rubric

An adequate solution:

1. prints exactly `total 13` with no formatter classes or globals left;
2. keeps `run_day` injected over `Storage&` with both records observable;
3. states the keep/remove argument: what varies, what it costs to test.

## Discuss

Which deletion was riskier — the formatter layer or the injection — and what
concrete change would punish deleting the wrong one first?
