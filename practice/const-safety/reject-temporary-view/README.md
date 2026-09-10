# Handle: reject-temporary-view (refuse temporary-backed borrowing at compile time)

## Prerequisites

Const-safety L2: view lifetimes against owners. L3: temporary-backed views
are diagnosed and refused. You need a C++20 compiler. A string_view is a
non-owning text view: it must not outlive its owner.
`std::is_invocable_v` asks the compile-time question "would this call
compile for these argument types". `std::forward` passes an argument along
keeping its value category (kept versus expiring).

## Objective

Add a deleted `std::string&&` overload beside the view door so temporaries
are refused at compile time, while named owners and text literals keep
working. Classify the unguarded pattern (a stored view of a dead temporary)
by its lifetime rule; never execute such a read.

## Files to edit

- `starter.cpp` — a temporary binds silently today. Add the deleted
  overload; the checks stay as they are.
- `solution.cpp` — reference implementation and checks.
- `wrong-take-by-value.cpp` — plausible-but-wrong: an owning `std::string`
  parameter still accepts temporaries silently, plus a copy. Compiles
  cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/const-safety/reject-temporary-view/starter.cpp -o /tmp/cpp-oops-const-safety-view-starter
/tmp/cpp-oops-const-safety-view-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/const-safety/reject-temporary-view/solution.cpp -o /tmp/cpp-oops-const-safety-view-solution
/tmp/cpp-oops-const-safety-view-solution
```

Compile and run the wrong repair the same way, replacing `solution.cpp` with
`wrong-take-by-value.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: reject-temporary-view:` on stderr). The solution is expected to print
`PASS: reject-temporary-view` and exit zero. The wrong repair is expected to
compile and exit nonzero with its own `FAIL: reject-temporary-view:` message.

## Hints

- The deleted overload must win overload resolution for temporaries and stay
  out of the way for kept strings: `int lookup(std::string&&) = delete;`.
- A bare literal meets two conversion sequences at once; give literals their
  own exact-match `const char*` door.
- Owning the parameter answers the lifetime question with a copy, but it
  answers the refusal question with silence.
