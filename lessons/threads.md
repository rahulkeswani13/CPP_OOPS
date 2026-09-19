---
id: threads
title: "Threads and synchronization"
order: 20
revision: curriculum-v1
layout: interleaved
quiz_policy: objective-coverage
caps: extended
objectives:
  - Tell concurrency from parallelism; run disjoint work on joined jthreads.
  - Reason about happens-before at join and lock boundaries; separate possible schedules from guaranteed output.
  - Diagnose data races, dangling arguments, deadlock, partial locking, joinable unwinding, and detached lifetimes.
  - Defend granularity, pointee synchronization, and const/thread-safety choices; argue race freedom in writing.
  - Build a partitioned report with locked aggregation, deterministic checks, and a written ordering proof.
---

## L1

### section: Concurrency shares time, parallelism shares work

Concurrency means two workers overlap in time; parallelism means they overlap while doing parts of one job on separate cores. A concurrent program may run interleaved on one core and still be concurrent. More workers never promise more speed: splitting, starting, and combining cost work of their own.

**Sources:** [cppreference — memory model](https://en.cppreference.com/w/cpp/language/memory_model) · [cppreference — thread support](https://en.cppreference.com/w/cpp/thread)

### quiz:mcq: Two pricers overlap in time on a single core. What is that?
@id: l1-concurrency-vs-parallelism
- [ ] Parallelism, because two workers exist
- [x] Concurrency, because their lifetimes overlap in time
- [ ] A data race, because two workers touch parcels
> explanation: Overlap in time is concurrency. Parallelism needs parts of one job advancing together.

### section: jthread starts a worker and joins it back

A `std::jthread` is a worker that runs a function beside the main worker. Its destructor waits for the worker to finish, which is called joining. Calling `join` waits on purpose; after `join` returns, the worker is done and its results may be read.

```cpp
#include <iostream>
#include <thread>
int main() {
    int slot{0};
    std::jthread worker([](int& out) { out = 7; }, std::ref(slot));
    worker.join();
    std::cout << slot << '\n';
}
```

The worker writes 7, `join` waits for it, and the print shows `7`.

**Sources:** [cppreference — jthread](https://en.cppreference.com/w/cpp/thread/jthread) · [cppreference — thread](https://en.cppreference.com/w/cpp/thread/thread)

### quiz:predict: What does the jthread program above print?
@id: l1-jthread-joins-itself
```cpp
#include <iostream>
#include <thread>
int main() {
    int slot{0};
    std::jthread worker([](int& out) { out = 7; }, std::ref(slot));
    worker.join();
    std::cout << slot << '\n';
}
```
- [ ] 0, because the worker may not have run before the print
- [x] 7, because join returns only after the worker finishes
- [ ] Nothing fixed, because workers race the print
> explanation: join waits for the worker, so the write is finished before the read.

### section: join waits, and arguments must outlive the worker

`join` returns only after the worker finishes, so everything the worker wrote is visible after that line. Anything the worker borrows must stay alive until then: a reference or pointer argument must name a variable that outlives the `join`. A local that dies first leaves a dangling thread argument.

```cpp
#include <iostream>
#include <thread>
int main() {
    int ready{0};
    std::jthread worker([](int& flag) { flag = 1; }, std::ref(ready));
    worker.join();
    std::cout << ready << '\n';
}
```

`ready` outlives the `join`, so the worker's write of 1 is what the print shows.

**Sources:** [cppreference — jthread](https://en.cppreference.com/w/cpp/thread/jthread) · [cppreference — thread](https://en.cppreference.com/w/cpp/thread/thread)

### quiz:mcq: A worker borrows the catalog by reference. When may the catalog die?
@id: l1-join-lifetime
- [ ] As soon as the worker starts, because it copied what it needs
- [x] After join returns, because the worker may read it until then
- [ ] Before join, because joining copies the catalog back
> explanation: Borrowed arguments must outlive the worker; join marks the worker done.

### section: Disjoint partitions plus reference passing

A partition is one index range of the work, and partitions are disjoint when no index appears in two of them. `std::ref` passes a reference into the worker function; `std::cref` passes a read-only reference. Plain passing would copy or refuse, so references are how workers share the catalog and their result slots.

```cpp
#include <iostream>
#include <thread>
#include <vector>
int fee(int w) { return w <= 0 ? 0 : (w <= 5 ? 4 : 9); }
int main() {
    std::vector<int> weights{0, 5, 6, 3, 9, 5};
    std::vector<int> parts(2, 0);
    auto price = [&](std::size_t f, std::size_t l, int& s) {
        for (std::size_t i{f}; i < l; ++i) s = s + fee(weights[i]);
    };
    std::jthread a([&](std::stop_token) { price(0, 3, parts[0]); });
    std::jthread b([&](std::stop_token) { price(3, 6, parts[1]); });
    a.join();
    b.join();
    std::cout << parts[0] << ' ' << parts[1] << '\n';
}
```

Ranges `[0, 3)` and `[3, 6)` are disjoint and complete, pricing `{0, 4, 9}` and `{4, 9, 4}`, so this prints `13 17`.

**Sources:** [cppreference — jthread](https://en.cppreference.com/w/cpp/thread/jthread) · [cppreference — thread support](https://en.cppreference.com/w/cpp/thread)

### quiz:predict: What does the partition program above print?
@id: l1-disjoint-partitions
```cpp
#include <iostream>
#include <thread>
int fee(int w) { return w <= 0 ? 0 : (w <= 5 ? 4 : 9); }
void price(int x, int y, int z, int& out) { out = fee(x) + fee(y) + fee(z); }
int main() {
    int a{0}, b{0};
    {
        std::jthread t1(price, 0, 5, 6, std::ref(a));
        std::jthread t2(price, 3, 9, 5, std::ref(b));
    }
    std::cout << a << ' ' << b << '\n';
}
```
- [ ] 0 0, because workers cannot write the main worker's vector
- [x] 13 17, because each worker owns one disjoint range and both join
- [ ] 30 30, because both workers price the whole catalog
> explanation: Disjoint ranges price {0,4,9} and {4,9,4}; joins make both visible.

### section: A data race is unsynchronized sharing with a write

A data race is two unsynchronized accesses to shared state with at least one write. Either two writes, or one write beside a read, with no lock or join ordering them, is a race. A data race is undefined behavior: classify it by this rule, never run it for output. `const` alone never prevents one.

```cpp
#include <thread>
int main() {
    int total{0};
    std::jthread first([&] { total = total + 13; });
    std::jthread second([&] { total = total + 17; });
    first.join();
    second.join();
}
```

**Sources:** [cppreference — memory model](https://en.cppreference.com/w/cpp/language/memory_model) · [cppreference — mutex](https://en.cppreference.com/w/cpp/thread/mutex)

### quiz:mcq: Which pair is a data race by definition?
@id: l1-data-race-definition
- [ ] Two workers reading the same finished subtotal after join
- [x] Two workers adding to one total with no lock between them
- [ ] Two workers pricing disjoint ranges into separate slots
> explanation: A race needs shared state, no ordering, and at least one write.

### section: One mutex, three holder types

A mutex is a lock that lets only one worker hold it at a time. A `std::lock_guard` holds the mutex from its construction to its destruction, so the guarded lines never overlap across workers; never call plain `lock`/`unlock` by hand (Guideline CP.20). A `std::unique_lock` is the flexible holder: it can wait to lock, try without blocking, and move between owners. A `std::scoped_lock` holds several mutexes at once in a deadlock-free order.

```cpp
#include <iostream>
#include <mutex>
int main() {
    std::mutex guard;
    int total{0};
    {
        std::lock_guard<std::mutex> hold(guard);
        total = total + 13;
    }
    {
        std::lock_guard<std::mutex> hold(guard);
        total = total + 17;
    }
    std::cout << total << '\n';
}
```

Each guarded update runs alone, so the print shows `30`.

**Sources:** [cppreference — lock_guard](https://en.cppreference.com/w/cpp/thread/lock_guard) · [cppreference — unique_lock](https://en.cppreference.com/w/cpp/thread/unique_lock)

### quiz:matching: Match each holder to its job
@id: l1-lock-types
- `std::lock_guard` => holds one mutex until the end of its scope
- `std::unique_lock` => flexible holder that can defer, try, or move
- `std::scoped_lock` => holds several mutexes together in a safe order
> explanation: lock_guard is the default; unique_lock flexes; scoped_lock takes many.

### section: A mutex protects an invariant, not lines

A protected invariant is the condition the guarded data must keep, such as "the total equals the sum of the finished partitions". The mutex protects it only if every access to that data holds the same mutex. Locking a different mutex per worker, or forgetting one path, leaves the invariant unguarded even though locks appear.

```cpp
#include <iostream>
#include <mutex>
#include <thread>
int main() {
    std::mutex guard;
    int total{0};
    auto add = [&](int part) {
        std::lock_guard<std::mutex> hold(guard);
        total = total + part;
    };
    std::jthread first([&] { add(13); });
    std::jthread second([&] { add(17); });
    first.join();
    second.join();
    std::cout << total << '\n';
}
```

**Sources:** [cppreference — mutex](https://en.cppreference.com/w/cpp/thread/mutex) · [cppreference — scoped_lock](https://en.cppreference.com/w/cpp/thread/scoped_lock)

### quiz:mcq: What makes the total's invariant actually protected?
@id: l1-protected-invariant
- [ ] Each worker locks its own private mutex before adding
- [x] Every update to the total holds the same shared mutex
- [ ] Most updates hold the mutex; rare ones skip it for speed
> explanation: One shared mutex on every path, or the invariant is unguarded.

### section: std::thread is the manual legacy spelling

`std::thread` is the older worker type: it never joins itself, so the program must call `join` (or `detach`) before the object dies, or the program ends. Prefer `std::jthread`; read `std::thread` only to analyze older code, where a missing `join` is the first suspect.

```cpp
#include <iostream>
#include <thread>
int main() {
    int slot{0};
    std::thread worker([](int& out) { out = 4; }, std::ref(slot));
    worker.join();
    std::cout << slot << '\n';
}
```

The explicit `join` waits for the write, so this prints `4`.

**Sources:** [cppreference — thread](https://en.cppreference.com/w/cpp/thread/thread) · [cppreference — jthread](https://en.cppreference.com/w/cpp/thread/jthread)

### quiz:predict: What does the legacy thread program above print?
@id: l1-legacy-thread-manual-join
```cpp
#include <iostream>
#include <thread>
int main() {
    int slot{0};
    std::thread worker([](int& out) { out = 4; }, std::ref(slot));
    worker.join();
    std::cout << slot << '\n';
}
```
- [ ] 0, because std::thread never runs its function without detach
- [x] 4, because the explicit join waits for the worker's write
- [ ] Nothing fixed, because legacy threads cannot share locals
> explanation: Manual join orders the write before the read, exactly like jthread.

## L2

### section: join orders memory

Joining is a happens-before boundary: everything the worker did before finishing becomes visible to the worker that joins it. Reading a worker's slot after `join` returns is therefore ordered, not lucky. This is the visibility half of every partition argument in this topic.

```cpp
#include <iostream>
#include <thread>
int main() {
    int value{0};
    std::jthread worker([](int& out) { out = 9; }, std::ref(value));
    worker.join();
    std::cout << value << '\n';
}
```

The write happens before the finish, the finish happens before `join` returns, so the print shows `9`.

**Sources:** [cppreference — jthread](https://en.cppreference.com/w/cpp/thread/jthread) · [cppreference — memory model](https://en.cppreference.com/w/cpp/language/memory_model)

### quiz:predict: What does the join-visibility program print?
@id: l2-join-orders-memory
```cpp
#include <iostream>
#include <thread>
int main() {
    int value{0};
    std::jthread worker([](int& out) { out = 9; }, std::ref(value));
    worker.join();
    std::cout << value << '\n';
}
```
- [ ] 0, because the worker's write may still be in flight
- [x] 9, because join makes the worker's writes visible
- [ ] Either value, depending on the schedule
> explanation: join is a visibility boundary: prior worker writes are seen after it.

### section: One mutex orders its holders

Locking the same mutex draws the second happens-before boundary: a region that unlocks the mutex happens before the next region that locks it. The later holder therefore sees the earlier holder's guarded writes. Only holders of that same mutex are ordered; anything outside the lock is not.

```cpp
#include <iostream>
#include <mutex>
#include <thread>
int main() {
    std::mutex guard;
    int total{0};
    auto add = [&](int part) {
        std::lock_guard<std::mutex> hold(guard);
        total = total + part;
    };
    std::jthread a([&](std::stop_token) { add(13); });
    std::jthread b([&](std::stop_token) { add(17); });
    a.join();
    b.join();
    std::cout << total << '\n';
}
```

Both updates hold `guard`, so they never overlap, and the joins precede the read; this prints `30` on every schedule.

**Sources:** [cppreference — mutex](https://en.cppreference.com/w/cpp/thread/mutex) · [cppreference — lock_guard](https://en.cppreference.com/w/cpp/thread/lock_guard)

### quiz:predict: What does the same-mutex program print?
@id: l2-lock-orders-holders
```cpp
#include <iostream>
#include <mutex>
#include <thread>
std::mutex guard;
int total{0};
void add(int p) { std::lock_guard<std::mutex> h(guard); total = total + p; }
int main() {
    std::jthread a(add, 13), b(add, 17);
    a.join();
    b.join();
    std::cout << total << '\n';
}
```
- [ ] 13 or 17, depending on which worker wins
- [ ] 0, because the workers may run after the print
- [x] 30, because one mutex serializes the updates and joins precede the read
> explanation: Same-mutex updates never overlap; both joins precede the final read.

### section: Many schedules are possible, few outputs are guaranteed

An interleaving is one possible order the workers' steps could take; the output on one run shows one interleaving only. Guaranteed output needs a boundary: a `join` before the read, or one mutex around every shared update. Never claim timing proves correctness: a thousand green runs observe a thousand interleavings and say nothing about the rest.

**Sources:** [cppreference — memory model](https://en.cppreference.com/w/cpp/language/memory_model) · [cppreference — thread support](https://en.cppreference.com/w/cpp/thread)

### quiz:scenario: The locked sum printed 30 on every one of 500 runs. What is proven?
@id: l2-schedule-vs-guarantee
- [ ] No schedule can ever fail, because 500 runs cover every interleaving
- [x] This schedule family is deterministic, but only the join/lock argument covers all schedules
- [ ] The program is now fast enough, because repeated runs warmed it up
> explanation: Runs show interleavings; only ordering boundaries argue every schedule.

### section: Trace a joined partition run

Trace partitions the way the machine joins them: each worker writes only its own slot, each `join` waits for one worker, and the combination reads finished slots. With weights `{0, 5, 6, 3, 9, 5}` and the frozen bands, `[0, 3)` prices `{0, 4, 9}` and `[3, 6)` prices `{4, 9, 4}`.

```cpp
#include <iostream>
#include <thread>
#include <vector>
int fee(int w) { return w <= 0 ? 0 : (w <= 5 ? 4 : 9); }
int main() {
    std::vector<int> weights{0, 5, 6, 3, 9, 5};
    std::vector<int> parts(2, 0);
    auto price = [&](std::size_t f, std::size_t l, int& s) {
        for (std::size_t i{f}; i < l; ++i) s = s + fee(weights[i]);
    };
    std::jthread a([&](std::stop_token) { price(0, 3, parts[0]); });
    std::jthread b([&](std::stop_token) { price(3, 6, parts[1]); });
    a.join();
    b.join();
    std::cout << parts[0] + parts[1] << '\n';
}
```

The slots hold 13 and 17 after the joins, so this prints `30`.

**Sources:** [cppreference — jthread](https://en.cppreference.com/w/cpp/thread/jthread) · [cppreference — thread](https://en.cppreference.com/w/cpp/thread/thread)

### quiz:predict: What does the joined partition trace print?
@id: l2-partition-trace
```cpp
#include <iostream>
#include <thread>
int fee(int w) { return w <= 0 ? 0 : (w <= 5 ? 4 : 9); }
void price(int x, int y, int z, int& out) { out = fee(x) + fee(y) + fee(z); }
int main() {
    int a{0}, b{0};
    {
        std::jthread t1(price, 0, 5, 6, std::ref(a));
        std::jthread t2(price, 3, 9, 5, std::ref(b));
    }
    std::cout << a + b << '\n';
}
```
- [ ] 0, because the combination may read before the workers finish
- [x] 30, because both slots are finished before the combination reads them
- [ ] 13 or 17, because only one worker is guaranteed to finish
> explanation: Each join finishes one slot; the read after both joins sees 13 and 17.

### section: Trace a locked aggregation

Trace aggregation update by update: private subtotals are computed without any lock, then each finished subtotal is added under the one shared mutex. Short locked regions keep the combination ordered without serializing the pricing work itself.

```cpp
#include <iostream>
#include <mutex>
#include <thread>
int main() {
    std::mutex guard;
    int total{0};
    auto add = [&](int part) {
        std::lock_guard<std::mutex> hold(guard);
        total = total + part;
    };
    std::jthread a([&](std::stop_token) { add(4); });
    std::jthread b([&](std::stop_token) { add(13); });
    std::jthread c([&](std::stop_token) { add(13); });
    a.join();
    b.join();
    c.join();
    std::cout << total << '\n';
}
```

Three guarded updates of 4, 13, and 13 combine in some order to `30` on every schedule.

**Sources:** [cppreference — lock_guard](https://en.cppreference.com/w/cpp/thread/lock_guard) · [cppreference — mutex](https://en.cppreference.com/w/cpp/thread/mutex)

### quiz:predict: What does the locked aggregation print?
@id: l2-locked-aggregation
```cpp
#include <iostream>
#include <mutex>
#include <thread>
std::mutex guard;
int total{0};
void add(int p) { std::lock_guard<std::mutex> h(guard); total = total + p; }
int main() {
    {
        std::jthread a(add, 4), b(add, 13), c(add, 13);
    }
    std::cout << total << '\n';
}
```
- [ ] 4, 13, or 30 depending on which worker holds the lock longest
- [x] 30, because every update holds the same mutex and all joins precede the read
- [ ] 0, because locked updates are invisible until the mutex is destroyed
> explanation: Same-mutex updates serialize; the sum is order-free, so every schedule prints 30.

## L3

### section: Diagnose the unlocked shared counter

Two workers adding to one shared total with no lock perform two unsynchronized writes: a data race by definition. The failure may look like a lost update on one run and vanish on the next, which is exactly why output can never diagnose it. Name the race from the code shape — shared state, at least one write, no mutex, no join between — and add one shared mutex on every path.

```cpp
#include <mutex>
#include <thread>
int total{0};  // shared
void add(int part) { total = total + part; }  // BUG: no lock
int main() {
    std::jthread a([](std::stop_token) { add(13); });
    std::jthread b([](std::stop_token) { add(17); });
    a.join();
    b.join();
}
```

**Sources:** [cppreference — memory model](https://en.cppreference.com/w/cpp/language/memory_model) · [cppreference — mutex](https://en.cppreference.com/w/cpp/thread/mutex)

### quiz:bugspot: Both workers call add with no lock. Which statement names the defect?
@id: l3-unlocked-shared-counter
```cpp
int total{0};
void add(int part) { total = total + part; }
```
- [x] Data race: two unsynchronized writes to one shared int
- [ ] Deadlock: the workers wait on each other forever
- [ ] Dangling argument: total dies before the workers finish
> explanation: Shared state plus writes plus no ordering is a race; classify it, never run it.

### section: Diagnose the borrowed temporary

A worker that borrows a reference to a temporary, or to a local that dies before the `join`, reads a dead variable: a dangling thread argument. The program may print the right answer while the memory happens to survive, then fail elsewhere. Fix it by giving the borrowed value an owner that outlives the `join`.

```cpp
#include <iostream>
#include <thread>
#include <vector>
int main() {
    std::jthread worker;
    {
        std::vector<int> weights{0, 5, 6};  // dies at the closing brace
        worker = std::jthread([&](std::stop_token) {
            std::cout << weights.size() << '\n';  // BUG: borrows a dead vector
        });
    }
    worker.join();
}
```

**Sources:** [cppreference — thread](https://en.cppreference.com/w/cpp/thread/thread) · [cppreference — jthread](https://en.cppreference.com/w/cpp/thread/jthread)

### quiz:bugspot: The worker borrows weights, which dies before join. What is the defect?
@id: l3-dangling-thread-argument
```cpp
std::jthread worker;
{
    std::vector<int> weights{0, 5, 6};
    worker = std::jthread([&](std::stop_token) { use(weights); });
}
worker.join();
```
- [ ] Data race: two workers write the vector at once
- [x] Dangling thread argument: the borrow outlives its owner
- [ ] Partial locking: the vector is read without a mutex
> explanation: The owner dies at the brace; the worker may still read it at join.

### section: Diagnose the opposite lock order

Deadlock is workers waiting on each other forever: one holds mutex A and wants B while another holds B and wants A. Neither can proceed, so the program hangs rather than printing wrong output. Never run a suspected deadlock for evidence; read the lock order instead. Fix it with one mutex, a fixed global order, or a single `scoped_lock` over both.

```cpp
#include <mutex>
std::mutex ma, mb;
void first() {
    std::lock_guard<std::mutex> ha(ma);  // takes A, then wants B
    std::lock_guard<std::mutex> hb(mb);  // BUG if another path takes B first
}
void second() {
    std::lock_guard<std::mutex> hb(mb);  // takes B, then wants A
    std::lock_guard<std::mutex> ha(ma);
}
```

**Sources:** [cppreference — mutex](https://en.cppreference.com/w/cpp/thread/mutex) · [cppreference — scoped_lock](https://en.cppreference.com/w/cpp/thread/scoped_lock)

### quiz:bugspot: first takes A then B; second takes B then A. What is the defect?
@id: l3-opposite-lock-order
```cpp
void first() { lock(ma); lock(mb); /* work */ }
void second() { lock(mb); lock(ma); /* work */ }
```
- [ ] Data race: the two paths write without holding any lock
- [ ] Partial locking: one of the two mutexes is never used
- [x] Deadlock: opposite orders let each worker hold what the other wants
> explanation: Opposite acquisition orders can wait forever; classify by reading, never run.

### section: Diagnose the path that skips the lock

Partial locking is some paths updating shared state under the mutex while another path touches the same state without it. The locked paths look correct in isolation, so review every line naming the shared value, not just the locked helper. The fix is mechanical: every access to that state holds the same mutex.

```cpp
#include <mutex>
std::mutex guard;
int total{0};
void add(int part) {
    std::lock_guard<std::mutex> hold(guard);
    total = total + part;
}
void reset() { total = 0; }  // BUG: writes total with no lock
```

**Sources:** [cppreference — lock_guard](https://en.cppreference.com/w/cpp/thread/lock_guard) · [cppreference — mutex](https://en.cppreference.com/w/cpp/thread/mutex)

### quiz:bugspot: add locks but reset writes total bare. What is the defect?
@id: l3-partial-locking
```cpp
void add(int part) { std::lock_guard<std::mutex> hold(guard); total = total + part; }
void reset() { total = 0; }
```
- [x] Partial locking: one path touches shared state outside the mutex
- [ ] Deadlock: add and reset wait on guard forever
- [ ] Dangling argument: total dies while a worker still adds
> explanation: Every path touching total must hold guard; one bare path breaks the invariant.

### section: Diagnose the throw past a joinable thread

A joinable worker is one that has started and not yet joined. If an exception travels past a joinable `std::thread`, its destructor ends the program instead of waiting. `std::jthread` joins on destruction, so it survives unwinding; the legacy spelling needs a `join` on every path, including the throwing one.

```cpp
#include <thread>
void run(bool bad) {
    std::thread worker([] { work(); });
    if (bad) throw std::runtime_error("oops");  // BUG: skips join
    worker.join();
}
```

**Sources:** [cppreference — thread](https://en.cppreference.com/w/cpp/thread/thread) · [cppreference — jthread](https://en.cppreference.com/w/cpp/thread/jthread)

### quiz:bugspot: run throws before worker.join on the bad path. What is the defect?
@id: l3-unwinding-past-joinable
```cpp
std::thread worker([] { work(); });
if (bad) throw std::runtime_error("oops");
worker.join();
```
- [ ] Data race: the throw and the worker write at once
- [x] Unwinding past a joinable thread, which ends the program
- [ ] Detached lifetime failure, because the worker was never detached
> explanation: A joinable std::thread must join on every exit path; jthread does this itself.

### section: Diagnose the detached borrower

Detaching releases the worker to run without any handle, so nothing waits for it and nothing bounds its lifetime. A detached worker that borrows a local reads whatever happens to occupy that memory after the owner returns. Prefer joining; if a worker must outlive its starter, hand it owned values, never borrows.

```cpp
#include <thread>
void start() {
    int part{13};
    std::thread worker([](int& p) { publish(p); }, std::ref(part));
    worker.detach();  // BUG: part dies at return while the worker borrows it
}
```

**Sources:** [cppreference — thread](https://en.cppreference.com/w/cpp/thread/thread) · [cppreference — jthread](https://en.cppreference.com/w/cpp/thread/jthread)

### quiz:bugspot: start detaches a worker borrowing the local part. What is the defect?
@id: l3-detached-borrower
```cpp
int part{13};
std::thread worker([](int& p) { publish(p); }, std::ref(part));
worker.detach();
```
- [ ] Partial locking: publish runs without holding any mutex
- [ ] Opposite lock order: detach and publish acquire in different orders
- [x] Detached lifetime failure: the borrow outlives the dead local
> explanation: Detach removes the only wait; the borrowed local dies at return.

## L4

### section: Defend whether threads pay

Parallelism is worthwhile only when the split work outweighs splitting, starting, and combining. Six parcel fees cost less to price directly than to distribute; a million-row catalog may pay. Argue with measured work counts, never with a stopwatch proof of correctness: timing describes one machine, not all schedules.

```text
Direct loop over six weights: one worker, no locks, no joins.
Two workers over the same six weights: two starts, two joins, one lock.
The second is the teaching shape, not the faster program.
```

**Sources:** [cppreference — thread support](https://en.cppreference.com/w/cpp/thread) · [cppreference — memory model](https://en.cppreference.com/w/cpp/language/memory_model)

### quiz:scenario: Which defense of the two-worker six-parcel report is honest?
@id: l4-whether-parallelism-pays
- [ ] It is proven faster, because two workers always beat one
- [x] It practices the partition shape; six fees are too small to claim a speedup
- [ ] It is proven race-free, because the small input finished quickly
> explanation: Small work cannot carry a speedup claim; speed and safety need separate arguments.

### section: Defend the lock granularity

Lock granularity is how much work each lock acquisition covers. Coarse locking (one hold around the whole pricing loop) is simple but serializes everything; fine locking (one hold per short update) keeps pricing parallel at the cost of more acquisitions. Both stay correct only while every shared access holds the same mutex.

```text
Coarse: hold guard around the whole worker loop. Simple, fully serial.
Fine: price privately, then hold guard for total = total + part only.
This topic uses fine: disjoint pricing stays parallel, updates stay ordered.
```

**Sources:** [cppreference — mutex](https://en.cppreference.com/w/cpp/thread/mutex) · [cppreference — scoped_lock](https://en.cppreference.com/w/cpp/thread/scoped_lock)

### quiz:scenario: Which granularity argument should the report use?
@id: l4-lock-granularity
- [ ] Lock the whole pricing loop for speed, because fewer acquisitions run faster
- [x] Price privately, then lock only the short shared update
- [ ] Lock only the first update per worker, because one sample proves the rest
> explanation: Short locked updates keep pricing parallel while every shared touch stays ordered.

### section: Sharing an owner is not syncing the object

A `shared_ptr` shares ownership through its control block (the shared bookkeeping holding the reference count beside the managed object, home topic 13): copying the pointer is safe across workers without a lock. The pointed-at state is separate: two workers writing through their own copies still perform unsynchronized writes. Control-block sharing never replaces pointee synchronization; the object needs its own mutex.

```cpp
#include <iostream>
#include <memory>
#include <thread>
struct Catalog {
    int total{0};
};
int main() {
    auto catalog = std::make_shared<Catalog>();
    std::jthread first([catalog] { catalog->total = catalog->total + 13; });
    std::jthread second([catalog] { catalog->total = catalog->total + 17; });
    first.join();
    second.join();
    std::cout << catalog->total << '\n';
}
```

**Sources:** [cppreference — shared_ptr](https://en.cppreference.com/w/cpp/memory/shared_ptr) · [cppreference — mutex](https://en.cppreference.com/w/cpp/thread/mutex)

### quiz:mcq: Two workers hold shared_ptr copies to one catalog and both update its total. Safe?
@id: l4-control-block-vs-pointee
- [ ] Safe, because the shared control block synchronizes every access
- [x] Unsafe, because sharing the owner does not synchronize the pointee
- [ ] Safe, because reference counting serializes member writes
> explanation: The count is shared safely; the object's own state still needs its mutex.

### section: const never syncs

A `const` member call promises no meaningful state change, but it still reads memory that a concurrent write may be changing: a const read beside a write is a data race like any other. Thread safety is about ordering (joins, mutexes), never about `const`. Design deep-read-only access where required, and lock it like any shared read.

```cpp
#include <iostream>
#include <memory>
#include <thread>
struct Catalog {
    int total_{0};
    int total() const { return total_; }
    void add(int part) { total_ = total_ + part; }
};
int main() {
    auto catalog = std::make_shared<Catalog>();
    std::jthread writer([catalog] { catalog->add(30); });
    std::jthread reader([catalog] {
        const int observed = catalog->total();
        (void)observed;
    });
    writer.join();
    reader.join();
    std::cout << catalog->total() << '\n';
}
```

**Sources:** [cppreference — memory model](https://en.cppreference.com/w/cpp/language/memory_model) · [cppreference — mutex](https://en.cppreference.com/w/cpp/thread/mutex)

### quiz:mcq: A const reader runs beside a writer on one shared total. What holds?
@id: l4-const-vs-thread-safety
- [ ] Safe, because const calls cannot observe concurrent writes
- [ ] Safe, because the compiler serializes const access automatically
- [x] Data race, because const never orders memory
> explanation: const promises no mutation through that call, not synchronization with others.

### section: Shape the ordering proof

An ordering proof argues every schedule in five steps: name each shared value's single writer (ownership), state which `join` makes each write visible (join visibility), list every shared update under its one mutex (same-mutex coverage), show every borrow outlives its worker (lifetimes), and disclaim timing (runs check determinism only). A proof missing any step argues only the schedules it mentions.

```text
Proof skeleton for the report: ownership table, join lines,
guard coverage list, lifetime table, timing disclaimer.
See practice/threads/ordering-proof/ORDERING_PROOF.md for the filled shape.
```

**Sources:** [cppreference — jthread](https://en.cppreference.com/w/cpp/thread/jthread) · [cppreference — mutex](https://en.cppreference.com/w/cpp/thread/mutex)

### quiz:ordering: Put the ordering-proof steps in order
@id: l4-proof-shape
1. Name each shared value's single writer
2. State which join makes each write visible
3. List every shared update under its one mutex
4. Show every borrow outlives its worker
5. Disclaim timing: runs check determinism only
> explanation: Ownership, visibility, coverage, lifetimes, then the timing disclaimer.

### section: Exit task: partitioned report with ordering proof

Project F partitions the catalog report's independent per-parcel work across joined threads, combines the parts under one lock, and argues race freedom in writing. Deliver three things: (1) per-partition subtotals and the combined total for the fixed catalog, each traced by hand; (2) a 50-round joined determinism check that agrees exactly; (3) the five-step ordering proof. A correct total with no proof earns partial credit only: passing runs never prove all schedules.

**Sources:** [cppreference — jthread](https://en.cppreference.com/w/cpp/thread/jthread) · [cppreference — lock_guard](https://en.cppreference.com/w/cpp/thread/lock_guard)

### quiz:scenario: Which Project F submission proves race freedom?
@id: l4-exit-proof-critique
- [ ] Total 30 plus a log of 1000 green runs with timings
- [x] Total 30 plus ownership, join, same-mutex, lifetime, and timing-disclaimer steps
- [ ] Total 30 plus the fastest single run highlighted as the proof
> explanation: Only the five-step ordering argument covers schedules no run observed.
