# Ordering proof — Project F partitioned report

Fixed inputs: weights `{0, 5, 6, 3, 9, 5}` with the frozen fee bands (0 for
non-positive, 4 up to and including 5, 9 above), priced as `{0, 4, 9, 4, 9, 4}`.
Two partitions split at index 3: `[0, 3)` subtotals 13, `[3, 6)` subtotals 17,
combined total 30. Standalone fixture: if the project-engineering catalog
differs, only this table and the traced constants change.

## 1. Ownership table

| Shared value | Writer | Readers | Rule |
| --- | --- | --- | --- |
| `weights` | main worker before spawn | both workers, read-only | never written after spawn |
| `parts[0]` | first worker only | main worker after `first.join()` | one writer, read after join |
| `parts[1]` | second worker only | main worker after `second.join()` | one writer, read after join |
| `total` | main worker only, inside `add_guarded` | main worker only | one mutex, one worker |

## 2. Join visibility

Both `join` calls precede the combination step, so each partition write is
finished and visible before it is read. The printed report lines describe
finished values only.

## 3. Same-mutex coverage

`guard` is the only mutex and `add_guarded` is the only code touching `total`;
it holds `guard` for the whole update. The two updates therefore never overlap.

## 4. Lifetime table

| Borrowed value | Owner | Why it outlives the workers |
| --- | --- | --- |
| `weights` via `cref` | main worker's vector | both joins precede scope end |
| `parts[i]` via `ref` | main worker's vector | both joins precede scope end |

No temporaries are borrowed; `std::jthread` joins on every exit path.

## 5. Timing disclaimer

The 50-round rerun checks determinism only. Race freedom rests on sections
1–4, not on the green runs.
