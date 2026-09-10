# Handle: sanitizer-sweep (sanitizer purpose and limits, stated with every run)

## Prerequisites

Project-engineering L1: repeatable local tests, loud checks, fixed boundary
weights 0, 5, and 6. You need a C++20 compiler with AddressSanitizer and
UndefinedBehaviorSanitizer (`-fsanitize=address,undefined`; Apple clang 21
and recent GCC both qualify). Work from inside this directory for the short
commands, or prefix every path with
`practice/project-engineering/sanitizer-sweep/` from the repo root.

## Objective

Sweep a defined parcels program under both sanitizers and state the result
with its purpose and its limits in the same breath. `fee`: 0 for
non-positive weights, 4 up to and including 5, 9 above that.
`express_fee` doubles that price. No test reads `cin` or `argv`.

## Files to edit

- `starter.cpp` — the defined program with fixed boundary checks. It runs
  green; your task is the sweep plus the two-sentence PURPOSE/LIMITS
  statement in the comment block.
- `solution.cpp` — reference sweep with the purpose-and-limits statement
  written out.
- `wrong-proof.cpp` — plausible-but-wrong: one middle-weight check plus a
  comment claiming a green sanitizer run proves correctness on all inputs
  and schedules. It prints PASS anyway, which is exactly the trap: a green
  run with weak checks evidences nothing about the unchecked bands, and
  sanitizers cannot see wrong prices at all.

## Standard and exact commands

Compile and run the reference suite the ordinary way:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/project-engineering/sanitizer-sweep/solution.cpp -o /tmp/cpp-oops-projeng-sweep
/tmp/cpp-oops-projeng-sweep
```

Sweep the same file under both sanitizers (flag at compile AND at link;
here both happen in one command):

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -fsanitize=address,undefined \
  practice/project-engineering/sanitizer-sweep/solution.cpp -o /tmp/cpp-oops-projeng-sweep-asan
/tmp/cpp-oops-projeng-sweep-asan
```

Compile and run the weak starter (it passes; name what it fails to state):

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/project-engineering/sanitizer-sweep/starter.cpp -o /tmp/cpp-oops-projeng-sweep-starter
/tmp/cpp-oops-projeng-sweep-starter
```

Show that the overclaim still prints PASS, normally and under sanitizers:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/project-engineering/sanitizer-sweep/wrong-proof.cpp -o /tmp/cpp-oops-projeng-sweep-wrong
/tmp/cpp-oops-projeng-sweep-wrong
c++ -std=c++20 -Wall -Wextra -Wpedantic -fsanitize=address,undefined \
  practice/project-engineering/sanitizer-sweep/wrong-proof.cpp -o /tmp/cpp-oops-projeng-sweep-wrong-asan
/tmp/cpp-oops-projeng-sweep-wrong-asan
```

The starter is expected to print `PASS: sanitizer-sweep` with exit zero
(its logic passes; its statement is the task). The reference suite is
expected to print `PASS: sanitizer-sweep` and exit zero in both builds.
The wrong repair is expected to print `PASS: sanitizer-sweep` in both
builds too — green, and proving nothing about weights 0, 5, or 6.

## Classify your green run

Write one sentence in the shape the lesson teaches: "No memory or
undefined-behavior defect fired on these inputs, this build, these flags;
prices still rest on the checks." That sentence is the whole deliverable
beside the builds: purpose stated, limits stated, no `prove` word used.

## Hints

- Sanitizers observe defect classes; checks observe prices. Neither tool
  covers the other's class, so keep both.
- A green sanitizer run is evidence about the tested configuration, never
  proof about all inputs or schedules: state both halves every time.
- If you cannot name the defect class a tool watches, you cannot cite its
  silence as evidence of anything.

## Solution rubric

An adequate solution:

1. runs `PASS: sanitizer-sweep` in the ordinary build and in the
   `-fsanitize=address,undefined` build;
2. carries a PURPOSE sentence (which defect classes each sanitizer
   watches) and a LIMITS sentence (tested configuration only; prices rest
   on checks), with no prove/proof claim;
3. explains why the wrong repair prints PASS without evidencing the
   boundary bands.

## Discuss

Why does a green sanitizer run leave the fee bands entirely unaddressed,
and what would have to change before anyone could claim anything about
untested inputs?
