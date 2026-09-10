# Handle: project-c-service (Project C: owned fee service under failure)

## Prerequisites

Smart-pointers L1–L4: unique ownership, factory return-or-throw, observer
discipline, borrow-versus-own parameters, and prepare-then-commit from
module 10. You need a C++20 compiler.

## Objective

Introduce Project C: the parcels inventory gains a dynamically owned fee
service. Acquisition can fail deterministically, updates can fail the same
way, and cleanup must run exactly once on every road. Boundary weights 0, 5,
6 answer base fees 0, 4, 9; `express_fee` doubles that price; a failed update
keeps the old markup; observers borrow only while the owner lives.

## Files to edit

- `starter.cpp` — two defects: the service travels as a raw pointer whose
  update-failure road skips its `delete`, and the update assigns the new
  markup before validating, so a failed update corrupts the live state. Own
  the service and prepare aside; the checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-shared-borrow.cpp` — plausible-but-wrong: the observer keeps its
  borrow past the owner's scope, detected here by an explicit generation
  check (real code would be undefined behavior, so the defect is simulated,
  never executed). Compiles cleanly, exits nonzero at runtime.
- `wrong-double-release.cpp` — plausible-but-wrong: releases the handoff
  and deletes it by hand beside the owner, so cleanup no longer runs through
  the owner exactly once. Compiles cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers. All failures are injected with plain boolean flags — no threads, no
timing, nothing random.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/smart-pointers/project-c-service/starter.cpp -o /tmp/cpp-oops-smart-pointers-service-starter
/tmp/cpp-oops-smart-pointers-service-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/smart-pointers/project-c-service/solution.cpp -o /tmp/cpp-oops-smart-pointers-service-solution
/tmp/cpp-oops-smart-pointers-service-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-shared-borrow.cpp` or `wrong-double-release.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: project-c-service:` on stderr). The solution is expected to print
`PASS: project-c-service` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: project-c-service:` message.

## Hints

- Acquire into a `unique_ptr` inside the factory; a throwing acquisition
  leaves no half-built owner behind.
- Validate the new markup aside and assign only on success; observers take
  `const` references and never outlive the brace that owns the service.

## Solution rubric

An adequate solution:

1. acquires the service into a `unique_ptr`, throwing on injected failure;
2. answers 0, 4, 9 on weights 0, 5, 6 with `express_fee` doubling;
3. keeps the old markup when an update fails and applies it when it succeeds;
4. borrows through references inside the owner's life and frees exactly once.

## Discuss

Which road in the starter lost the owner, and why does preparing the update
aside turn a corrupt-on-failure service into a stable-on-failure one?
