# Handle: dangling-diagnose (repair a returned-local fault, safely)

## Prerequisites

Functions L1 reference parameters plus the L3 material on dangling
references. You need a C++20 compiler. A dangling reference names a variable that
no longer exists; reading it is undefined behavior — it may look fine in a
demo and corrupt something later, so this exercise never reads one.

## Objective

Learn the safe repair for "function returns a reference to its local":
copy the value out while it is alive, and treat anything read after the
lifetime ends as invalid. A tiny registry stands in for the destroyed local
(a counted registry with the same sentinel idea): `destroy()`
marks the token dead, and `read()` reports dead tokens with the `-1`
sentinel plus an `ok == false` flag instead of touching dead storage.
Alongside the registry, `label_value` shows the real-world repair: return an
owning value (`int`), never a reference to a local.

## Files to edit

- `starter.cpp` — reads after `destroy()` and expects the old value back.
  Copy the value while live and honor the invalid report instead. (Its
  `label_value` repair check already passes.)
- `solution.cpp` — reference implementation and checks.
- `wrong-ignore-sentinel.cpp` — plausible-but-wrong: discards the validity
  flag and uses the post-destroy value. Compiles cleanly, exits nonzero.
- `wrong-use-after-close.cpp` — plausible-but-wrong: asserts a post-destroy
  read still reports `ok`. Compiles cleanly, exits nonzero.

No file in this directory forms or reads a real dangling reference: the
buggy `return temp;` shape appears only as a commented-out illustration.
Each runnable file is self-contained (its own tiny check helper).

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/functions/dangling-diagnose/starter.cpp -o /tmp/cpp-oops-functions-dangling-starter
/tmp/cpp-oops-functions-dangling-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/functions/dangling-diagnose/solution.cpp -o /tmp/cpp-oops-functions-dangling-solution
/tmp/cpp-oops-functions-dangling-solution
```

Compile and run each wrong variant (same shape, e.g.
`wrong-ignore-sentinel.cpp`):

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/functions/dangling-diagnose/wrong-ignore-sentinel.cpp -o /tmp/cpp-oops-functions-dangling-wrong-sentinel
/tmp/cpp-oops-functions-dangling-wrong-sentinel
```

The starter is expected to compile and exit nonzero: the post-destroy read
returns the `-1` sentinel, not `42`. The solution is expected to print
`PASS: dangling-diagnose` and exit zero. Each `wrong-*.cpp` file compiles
cleanly and exits nonzero with its own `FAIL: dangling-diagnose:` message.
No variant executes undefined behavior: invalid access is reported through
the sentinel and the `ok` flag, never by reading a dead object.

## Hints

- The only safe copy is the one taken before `destroy()`. What survives a
  destroyed token: the token, or your earlier copy?
- After `destroy()`, there are two things to assert: the `ok` flag AND the
  sentinel value. Why check both instead of just one?
- The `read()` body checks the live flag before touching anything — that
  ordering ("check validity first, touch storage second") is the whole
  pattern. Your fix should mirror it: check `ok` before using the value.

## Solution rubric

An adequate solution:

1. live read returns `42` with `ok == true`;
2. copies the value while live (copy equals `42`);
3. post-destroy read reports `ok == false` with the `-1` sentinel;
4. earlier copy still equals `42` after destroy (copies outlive tokens);
5. compiles cleanly under `-Wall -Wextra -Wpedantic`, prints
   `PASS: dangling-diagnose`;
6. never forms or reads a dangling reference (illustration stays commented).

## Discuss

Why is "it printed the right answer when I ran it" no defense for reading a
dangling reference? What real designs use this sentinel/validity pattern
instead (e.g. closed file handles, expired sessions)?
