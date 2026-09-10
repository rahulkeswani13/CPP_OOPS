# Ordering proof — partitioned catalog report

Fixed inputs: weights `{0, 5, 6, 3, 9, 5}` with the frozen fee bands (0 for
non-positive, 4 up to and including 5, 9 above), priced as `{0, 4, 9, 4, 9, 4}`.
Two partitions split at index 3: `[0, 3)` subtotals 13, `[3, 6)` subtotals 17,
combined total 30.

## 1. Ownership table

| Shared value | Writer | Readers | Rule |
| --- | --- | --- | --- |
| `weights` | main worker before spawn | both workers, read-only | never written after spawn |
| `parts[0]` | first worker only | main worker after `first.join()` | one writer, read after join |
| `parts[1]` | second worker only | main worker after `second.join()` | one writer, read after join |
| `total` | main worker only, inside `add_guarded` | main worker only | one mutex, one worker |

No value has two writers; no value is written by one worker while another
reads it.

## 2. Join visibility

`first.join()` returns only after the first worker finishes, so the write to
`parts[0]` is visible to every read after that line. `second.join()` gives the
same guarantee for `parts[1]`. The combination step runs after both joins, so
it reads finished values only.

## 3. Same-mutex coverage

The mutex `guard` is the only mutex. Every line touching `total` runs inside
`add_guarded`, which holds `guard` for the whole update. No other line in the
program names `total`. Two updates therefore never overlap.

## 4. Lifetime table

| Borrowed value | Owner | Why it outlives the workers |
| --- | --- | --- |
| `weights` via `cref` | main worker's vector, destroyed at scope end | both joins precede scope end |
| `parts[i]` via `ref` | main worker's vector, destroyed at scope end | both joins precede scope end |
| `guard`, `total` | main worker's locals, untouched by workers | workers never name them |

No worker borrows a temporary; no worker outlives its arguments. The threads
are `std::jthread`, so even an early exit joins them before destruction.

## 5. Timing disclaimer

The 50-round rerun checks determinism only: it shows joined partitions agree
with themselves. It proves nothing about unobserved schedules. Race freedom
rests on sections 1–4 above, not on the green runs.
