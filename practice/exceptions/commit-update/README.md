# Handle: commit-update (prepare-then-commit with a strong guarantee)

## Prerequisites

Exceptions L3–L4: cleanup versus rollback, the three guarantee grades, and
prepare-then-commit discipline. Build the new state aside, validate it, then
commit with operations that cannot fail. You need a C++20 compiler.

## Objective

Apply a batch of parcel fees to a cart so failure leaves the cart exactly as
before: validate every price aside, then commit with a nonthrowing swap. A
batch holding a negative price must throw `std::invalid_argument` with the
live cart untouched; a clean batch must land in full.

## Files to edit

- `starter.cpp` — the defect: the batch is applied straight into the live
  cart, so the throw strands the early prices and survivors see a half-applied
  update. Prepare aside and commit; the checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-partial-commit.cpp` — plausible-but-wrong: prepares aside, then
  commits element by element with validation late, so a mid-commit throw still
  strands half the batch. Compiles cleanly, exits nonzero at runtime.
- `wrong-no-validate.cpp` — plausible-but-wrong: commits everything without
  validating, so a negative price lands in the live cart. Compiles cleanly,
  exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/exceptions/commit-update/starter.cpp -o /tmp/cpp-oops-exceptions-commit-starter
/tmp/cpp-oops-exceptions-commit-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/exceptions/commit-update/solution.cpp -o /tmp/cpp-oops-exceptions-commit-solution
/tmp/cpp-oops-exceptions-commit-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-partial-commit.cpp` or `wrong-no-validate.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: commit-update:` on stderr). The solution is expected to print
`PASS: commit-update` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: commit-update:` message.

## Hints

- Cleanup releases resources; only rollback restores what observers saw.
- The commit step must genuinely be non-throwing: a vector swap qualifies,
  element-by-element insertion does not.

## Solution rubric

An adequate solution:

1. leaves the live cart exactly as before when the batch holds a negative;
2. lands the full clean batch, preserving earlier contents in order;
3. commits with a nonthrowing swap after all validation;
4. changes only the defective lines, not the checks.

## Discuss

Why does a throwing commit step downgrade the strong guarantee to basic, and
where would you put an irreversible effect such as sending a receipt?
