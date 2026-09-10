# Handle: reserve-room (reserve books room, resize adds labels)

## Prerequisites

Containers L1–L2: size vs capacity, `reserve` vs `resize`, `push_back`,
indexing. You need a C++20 compiler. `reserve` grows capacity without
adding elements; `resize` changes size and element count.

## Objective

Book room for 8 parcel labels without adding any: after booking, `size()`
stays 0 while `capacity()` fits at least 8. Then push three labels and keep
an exact count. The count must read `size()`, never `capacity()`.

## Files to edit

- `starter.cpp` — `book_room` calls `resize(8)`, adding eight empty labels
  instead of booking room. Book room without adding elements; keep the
  checks.
- `solution.cpp` — reference implementation and checks.
- `wrong-counts-capacity.cpp` — plausible-but-wrong: the booking is fixed,
  but `label_count` reads `capacity()` instead of `size()`. Compiles
  cleanly, exits nonzero at runtime.

Each runnable file is self-contained (its own tiny check helper); no support
headers.

## Standard and exact commands

Compile and run the starter:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/containers/reserve-room/starter.cpp -o /tmp/cpp-oops-containers-reserve-starter
/tmp/cpp-oops-containers-reserve-starter
```

Compile and run the reference solution:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic \
  practice/containers/reserve-room/solution.cpp -o /tmp/cpp-oops-containers-reserve-solution
/tmp/cpp-oops-containers-reserve-solution
```

Compile and run the wrong repair the same way, replacing `solution.cpp`
with `wrong-counts-capacity.cpp`.

The starter is expected to compile and exit nonzero with a failed check
(`FAIL: reserve-room:` on stderr). The solution is expected to print
`PASS: reserve-room` and exit zero. The wrong repair is expected to compile
and exit nonzero with its own `FAIL: reserve-room:` message.

## Hints

- `reserve(n)` promises `capacity() >= n` and touches no element.
- After `resize(8)`, the vector really holds eight empty strings.
- Room is not content: only `size()` counts labels held.

## Solution rubric

An adequate solution:

- Books with `reserve`, leaving `size() == 0` and `capacity() >= 8`.
- Counts with `size()`, reporting exactly the three pushed labels.
- Shows the failing check before and the passing run after, and names the
  rule each fix restores (reserve books, resize adds; size counts).
