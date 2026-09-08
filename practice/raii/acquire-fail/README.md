# Handle: acquisition failure

## Prerequisites

Read the guard-basics exercise and the L2 material about acquire-or-fail
construction and empty states. You need a C++20 compiler.

## Objective

Make failure impossible to ignore. A session constructor either acquires its
fake handle or throws: there is no zombie object that looks alive but owns
nothing. Provide both a throwing factory (`open_session`, for callers that
treat failure as exceptional) and a non-throwing factory (`try_open`, which
reports failure as a null pointer). A later failure must leave an earlier live
session untouched, and destroying an empty session must release nothing.

## Files to edit

- `starter.cpp` — its constructor uses the non-throwing `acquire` and never
  checks the invalid sentinel. Switch to `acquire_or_throw` and keep both
  factories honest.
- `solution.cpp` — reference implementation and checks.
- `wrong-swallow.cpp`, `wrong-release-invalid.cpp` — two plausible-but-wrong
  repairs; both compile and both fail their checks at runtime.
- `../support/fake_resource.hpp` and `../support/checks.hpp` — shared support;
  do not edit them for this exercise.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -I practice/raii/support \
  practice/raii/acquire-fail/starter.cpp -o /tmp/cpp-oops-raii-acquire-starter
/tmp/cpp-oops-raii-acquire-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic -I practice/raii/support \
  practice/raii/acquire-fail/solution.cpp -o /tmp/cpp-oops-raii-acquire-solution
/tmp/cpp-oops-raii-acquire-solution
```

The starter is expected to compile and exit nonzero: a failed open returns
instead of throwing, so the very first failure check fails. The solution is
expected to print `PASS: acquire-fail` and exit zero. Each `wrong-*.cpp` file
compiles cleanly and exits nonzero with its own `FAIL: acquire-fail:` message.

## Hints

- `FakeResource::acquire_or_throw` throws before the object exists, so a failed
  open has no destructor to worry about — but it must have no live handle and
  no release either.
- An earlier session is an independent object. Ask what a throwing inner open
  could possibly do to it, then check `live_count()` to confirm the answer.
- `try_open` must be `noexcept`: catch the construction failure inside and
  return `nullptr`. The empty pointer, not an empty session, is the report.
- The default-constructed empty session owns nothing, so its destructor must
  release nothing — guard on the `invalid` sentinel.

## Solution rubric

An adequate solution:

1. opens successfully and releases exactly once on scope exit;
2. throws `std::runtime_error` on a deterministic acquisition failure, leaving
   zero live handles, zero releases, and zero duplicate releases;
3. leaves an earlier live session owning its handle after a later open throws;
4. reports `try_open` failure as `nullptr` without throwing, and success as an
   owning session;
5. destroys an empty session with no release and no duplicate release;
6. keeps copying and moving deleted so no second owner can appear.

## Discuss

When should a constructor throw on acquisition failure, and when should the
type instead offer a non-throwing factory? What changes for the caller in each
case?
