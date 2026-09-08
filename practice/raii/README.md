# RAII practice

These four single-file exercises turn the RAII lesson into executable C++20
practice. They use a deterministic fake resource registry instead of files,
sockets, mutexes, or operating-system handles. The registry counts successful
acquisitions and releases, records release order, and reports a duplicate
release as a failed check. A duplicate release therefore remains safe to run
while still exposing the ownership bug.

The exercises are deliberately separate translation units. `support/` contains
the shared harness and assertion helper; each exercise owns its `starter.cpp`
and `solution.cpp`.

## Prerequisites and commands

You need a C++20 compiler (`c++`, `clang++`, or `g++`) and Node.js with the
repository's existing `tsx` dependency. From the repository root, run the
complete deterministic gate with:

```sh
npx tsx scripts/verify-raii-practice.ts
```

The verifier detects a compiler, prints its version, compiles every solution,
runs each solution with a timeout, and then compiles and runs every starter.
Solutions must exit successfully. Starters are expected to compile and exit
with a failed check because they contain one clearly marked teaching defect.
The verifier removes its temporary binaries even when a check fails. Set
`CXX` to choose a compiler explicitly:

```sh
CXX=clang++ npx tsx scripts/verify-raii-practice.ts
```

For an individual exercise, use the exact command in that exercise's README.
The common include directory is supplied with `-I practice/raii/support`.

## Shared harness

[`support/fake_resource.hpp`](support/fake_resource.hpp) provides the
`raii_practice::FakeResource` registry:

- `acquire_or_throw(label)` returns a unique integer handle, or throws after a
  requested deterministic failure;
- `release(handle, label)` removes a live handle once and returns `false` for
  an invalid or already released handle;
- `live_count()`, `successful_releases()`, and
  `duplicate_release_count()` expose ownership outcomes;
- `release_order_is({ ... })` lets the trace exercise check destruction order;
- `reset()` gives every test a clean registry.

The registry uses fixed-capacity arrays and does not allocate while releasing
or recording an acquisition. That keeps the fake cleanup operation `noexcept`
and avoids teaching a destructor that can strand a resource while trying to log
its own failure. The label is used only to build the error for a failed acquire;
that path has no live handle to clean up.

[`support/checks.hpp`](support/checks.hpp) throws a small `Failure` exception
with a readable message. Each program converts an unexpected check into a
nonzero exit status, so the verifier can distinguish a passing solution from
an intentionally incomplete starter.

The harness is not a production resource manager. It is a teaching stand-in:
it makes the lifetime events observable and avoids running an example with
actual undefined behaviour.

## Exercise sequence

1. [`trace/`](trace/README.md) — predict reverse destruction order in nested
   scopes and compare the prediction with a compiled program.
2. [`guard-basics/`](guard-basics/README.md) — implement one noncopyable owner
   that releases exactly once, including on early return and acquisition
   failure.
3. [`duplicate-release/`](duplicate-release/README.md) — diagnose a copied
   owner, then repair the ownership boundary so the bug cannot recur.
4. [`move-extension/`](move-extension/README.md) — add explicit move
   construction and move assignment, including moved-from state, replacement
   cleanup, self-move assignment, and acquisition failure.

Attempt each starter before opening its solution. The starter comments identify
the intended defect but do not supply the correction. A solution rubric and a
short discussion prompt are included in every exercise README.
