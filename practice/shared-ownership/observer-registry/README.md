# Handle: observer-registry (lifetime-aware subscribers with explicit unsubscribe)

## Prerequisites

Shared-ownership L1/L3/L4: `weak_ptr` watching with `lock`/`expired`, and
weak observers versus ordinary borrows. You need a C++20 compiler.
Observers may outlive their subject, so expiry is a normal answer the code
must check, not a surprise.

## Objective

Build a report registry where the subject watches its observers. Subscribing
must not keep an observer alive; notifying must reach exactly the live
observers; explicit unsubscribe must remove exactly the named observer; and
after every owner releases, every observer must be destroyed.

## Files to edit

- `starter.cpp` — the subject holds observers by `shared_ptr`, so released
  observers stay alive and keep receiving reports, and nothing is ever
  destroyed. Watch with `weak_ptr`, lock at each notify, prune the expired,
  and implement unsubscribe by name; the checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-shared-hold.cpp` — plausible-but-wrong: keeps the `shared_ptr`
  holding so that "no report is ever missed", which pins released observers
  alive forever. Compiles cleanly, exits nonzero at runtime.
- `wrong-first-out.cpp` — plausible-but-wrong: watches correctly but
  unsubscribe removes the first entry instead of the named observer, so the
  wrong observer keeps receiving reports. Compiles cleanly, exits nonzero
  at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/shared-ownership/observer-registry/starter.cpp -o /tmp/cpp-oops-shared-observer-starter
/tmp/cpp-oops-shared-observer-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/shared-ownership/observer-registry/solution.cpp -o /tmp/cpp-oops-shared-observer-solution
/tmp/cpp-oops-shared-observer-solution
```

Compile and run each wrong repair the same way, replacing `solution.cpp` with
`wrong-shared-hold.cpp` or `wrong-first-out.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: observer-registry:` on stderr). The solution is expected to print
`PASS: observer-registry` and exit zero. Each wrong repair is expected to
compile and exit nonzero with its own `FAIL: observer-registry:` message.

## Hints

- Subscribing must not change any count: check `use_count` before and after
  a subscribe while reasoning, then rely on the destruction counter.
- Notify in two passes: first collect the live observers by locking each
  watched entry, then prune entries whose lock came back empty.
- Unsubscribe matches by observer name against the locked entries. Entries
  that expired before the call are already gone; dropping them is pruning,
  not unsubscribing.

## Solution rubric

An adequate solution:

1. keeps released observers dead: after an outside reset, notify reaches
   only the survivors and the destruction counter moves;
2. notifies exactly the live set: no missed live observer, no call into a
   released one;
3. unsubscribes exactly the named observer and leaves the rest subscribed;
4. destroys every observer once the subject and all outside owners release;
5. changes only the defective lines, not the checks.

## Discuss

Why is "the subject pins every observer alive" the wrong lifetime policy
even though it never misses a report, and where does the explicit
unsubscribe still matter once watching is weak?
