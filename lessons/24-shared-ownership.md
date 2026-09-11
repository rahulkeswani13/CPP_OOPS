---
id: shared-ownership
title: "Shared ownership and observation"
order: 13
revision: curriculum-v1
layout: interleaved
quiz_policy: objective-coverage
caps: extended
objectives:
  - Share a dynamic object with shared_ptr and read the shared count.
  - Watch without owning with weak_ptr, lock, and expired.
  - Trace deterministic counts in single-threaded scopes and lifetime after lock.
  - Diagnose separate control blocks, cycles, dangling get results, and count-as-protocol confusion.
  - Defend sharing only on a co-ownership requirement and prove cleanup after the final release.
---

## L1

### section: Sharing one object with shared_ptr

When no single owner exists for a dynamic object, several owners can share it. A `std::shared_ptr` is a smart owner that shares one dynamic object with every copy of itself; copying a `shared_ptr` shares the object, it never copies the object. Create one with `std::make_shared`, which builds the object and its bookkeeping together; both live in `<memory>`.

```cpp
#include <iostream>
#include <memory>
int main() {
    auto first = std::make_shared<int>(6);
    auto second = first;
    std::cout << *second << '\n';
    std::cout << first.use_count() << '\n';
}
```

`second` names the same `6`, and the count is 2: two owners, one object. Destroying or resetting one owner leaves the object alive for the rest.

**Sources:** [cppreference — shared_ptr](https://en.cppreference.com/w/cpp/memory/shared_ptr) · [C++ Core Guidelines R.20](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#r20-use-unique_ptr-or-shared_ptr-to-represent-ownership)

### quiz:predict: What does the program above print?
@id: l1-shared-make-copy
```cpp
#include <iostream>
#include <memory>
int main() {
    auto first = std::make_shared<int>(6);
    auto second = first;
    std::cout << *second << '\n';
    std::cout << first.use_count() << '\n';
}
```
- [ ] 6 then 1, because each name holds its own copy of the object
- [x] 6 then 2, because the copy shares the object and raises the count
- [ ] 6 then 0, because sharing moves the object out of first
> explanation: Copying shares one object. Two owners exist, so use_count is 2.

### section: The control block holds the count

A control block is the shared bookkeeping holding the reference count beside the managed object. Every new `shared_ptr` copy raises the count; every destroyed or reset owner lowers it; the final owner to release destroys the object and its bookkeeping. `use_count` reports the count for hand-tracing in single-threaded scopes.

```cpp
#include <iostream>
#include <memory>
#include <string>
int main() {
    std::cout << "start\n";
    {
        auto outer = std::make_shared<std::string>("parcel");
        std::cout << outer.use_count() << '\n';
        {
            auto inner = outer;
            std::cout << outer.use_count() << '\n';
        }
        std::cout << outer.use_count() << '\n';
    }
    std::cout << "end\n";
}
```

This prints 1, then 2, then 1: the inner copy raises the count and its destruction at scope exit lowers it. The object dies with `outer`, before `end`.

**Sources:** [cppreference — shared_ptr](https://en.cppreference.com/w/cpp/memory/shared_ptr) · [LearnCpp — std::shared_ptr](https://www.learncpp.com/cpp-tutorial/stdshared_ptr/)

### quiz:mcq: When is the managed object destroyed?
@id: l1-control-block-final-owner
```cpp
auto first = std::make_shared<int>(6);
auto second = first;
first.reset();
```
- [ ] At `first.reset()`, because reset always destroys the object
- [x] When the final owner releases, so the object above still lives under second
- [ ] Never, because a shared object outlives every owner
> explanation: Release lowers the count; only the final release destroys the object.

### section: Watching without owning with weak_ptr

A weak observation is a `weak_ptr` that watches without owning; `lock` yields temporary shared ownership and `expired` reports release. Building or copying a `weak_ptr` never changes the count. `lock` returns a `shared_ptr`: valid while an owner lives, empty once every owner has released, so check it before use. A `weak_ptr` cannot be visited directly; locking first is mandatory.

```cpp
#include <iostream>
#include <memory>
#include <string>
int main() {
    auto owner = std::make_shared<std::string>("report");
    std::weak_ptr<std::string> watcher = owner;
    std::cout << watcher.use_count() << '\n';
    if (auto locked = watcher.lock()) {
        std::cout << *locked << '\n';
    }
    owner.reset();
    std::cout << watcher.expired() << '\n';
    if (auto late = watcher.lock()) {
        std::cout << *late << '\n';
    } else {
        std::cout << "gone\n";
    }
}
```

This prints 1, `report`, 1 (expired is true), then `gone`: watching never owned, and the late lock is honestly empty.

**Sources:** [cppreference — weak_ptr](https://en.cppreference.com/w/cpp/memory/weak_ptr) · [LearnCpp — std::weak_ptr](https://www.learncpp.com/cpp-tutorial/circular-dependency-issues-with-stdshared_ptr-and-stdweak_ptr/)

### quiz:predict: What does the watcher program above print?
@id: l1-weak-lock-expired
```cpp
auto owner = std::make_shared<std::string>("report");
std::weak_ptr<std::string> watcher = owner;
// ... lock prints report, owner.reset() ...
std::cout << watcher.expired() << '\n';
if (auto late = watcher.lock()) { std::cout << *late << '\n'; }
else { std::cout << "gone\n"; }
```
- [ ] 0 then report, because watching adds no count and lock revives the object
- [ ] 1 then nothing, because lock after release throws instead of returning empty
- [x] 1 then gone, because expired is true and the late lock is empty
> explanation: Watching never raises the count; lock after release yields an empty owner.

## L2

### section: Tracing counts through nested scopes

Counts in single-threaded scopes are deterministic: each copy adds exactly one, each scope exit or `reset` removes exactly one, and the object dies with the final owner. Trace them the way you trace loop values: write the count after every line that copies, moves, resets, or ends a scope.

```cpp
#include <iostream>
#include <memory>
int main() {
    auto a = std::make_shared<int>(5);
    std::cout << a.use_count() << '\n';
    {
        auto b = a;
        auto c = b;
        std::cout << a.use_count() << '\n';
    }
    std::cout << a.use_count() << '\n';
}
```

Two copies join inside the block (count 3), both die at its end (count 1). Nothing here depends on timing or threads.

**Sources:** [cppreference — shared_ptr](https://en.cppreference.com/w/cpp/memory/shared_ptr) · [LearnCpp — std::shared_ptr](https://www.learncpp.com/cpp-tutorial/stdshared_ptr/)

### quiz:predict: What three counts does the trace above print?
@id: l2-scope-count-trace
```cpp
auto a = std::make_shared<int>(5);
std::cout << a.use_count() << '\n';
{ auto b = a; auto c = b; std::cout << a.use_count() << '\n'; }
std::cout << a.use_count() << '\n';
```
- [ ] 1 then 2 then 0, because c steals from b instead of sharing
- [x] 1 then 3 then 1, because each copy adds one and each scope exit removes one
- [ ] 0 then 2 then 1, because make_shared starts unowned
> explanation: Copies add one each; destroyed copies each remove one. Single-threaded counts are exact.

### section: Reset releases one owner early

`reset` on one `shared_ptr` releases that owner at once: the count drops by one while the object survives under the remaining owners. Releasing early is how an owner that is done first steps aside without disturbing the rest.

```cpp
#include <iostream>
#include <memory>
int main() {
    auto keeper = std::make_shared<int>(9);
    auto early = keeper;
    std::cout << keeper.use_count() << '\n';
    early.reset();
    std::cout << keeper.use_count() << '\n';
    std::cout << *keeper << '\n';
}
```

This prints 2, then 1, then 9: `early` stepped aside and the object stayed alive for `keeper`.

**Sources:** [cppreference — shared_ptr](https://en.cppreference.com/w/cpp/memory/shared_ptr) · [C++ Core Guidelines R.20](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#r20-use-unique_ptr-or-shared_ptr-to-represent-ownership)

### quiz:predict: What does the early-release program print?
@id: l2-reset-releases-early
```cpp
auto keeper = std::make_shared<int>(9);
auto early = keeper;
std::cout << keeper.use_count() << '\n';
early.reset();
std::cout << keeper.use_count() << '\n';
std::cout << *keeper << '\n';
```
- [ ] 2 then 0 then a crash, because reset destroys the shared object
- [x] 2 then 1 then 9, because one owner left and the object survives
- [ ] 1 then 1 then 9, because the copy never raised the count
> explanation: reset drops one owner. The survivor keeps a count of 1 and a live object.

### section: A locked copy keeps the object alive

Lifetime after lock is the weak observer's payoff: a `shared_ptr` from `lock` is a real owner, so the object survives as long as that locked copy lives, even if every original owner releases meanwhile. When the locked copy dies, the object dies with it if nobody else owns it.

```cpp
#include <iostream>
#include <memory>
#include <string>
int main() {
    std::weak_ptr<std::string> watcher;
    {
        auto owner = std::make_shared<std::string>("held");
        watcher = owner;
        if (auto locked = watcher.lock()) {
            owner.reset();
            std::cout << *locked << '\n';
            std::cout << watcher.expired() << '\n';
        }
    }
    std::cout << watcher.expired() << '\n';
}
```

This prints `held`, then 0 (not expired: the lock still owns), then 1 (the lock died at the block end). The object outlived its original owner by exactly the lock's lifetime.

**Sources:** [cppreference — weak_ptr](https://en.cppreference.com/w/cpp/memory/weak_ptr) · [LearnCpp — std::weak_ptr](https://www.learncpp.com/cpp-tutorial/circular-dependency-issues-with-stdshared_ptr-and-stdweak_ptr/)

### quiz:predict: What does the lock-lifetime program print?
@id: l2-lifetime-after-lock
```cpp
#include <iostream>
#include <memory>
#include <string>
int main() {
    auto owner{std::make_shared<std::string>("held")};
    std::weak_ptr<std::string> watcher{owner};
    {
        auto locked{owner}; owner.reset();
        std::cout << *locked << ' ' << watcher.expired() << '\n';
    }
    std::cout << watcher.expired() << '\n';
}
```
- [ ] held then 1 then 1, because reset destroys through the lock
- [x] held then 0 then 1, because the lock owns until its own scope ends
- [ ] held then 0 then 0, because the lock extends the object forever
> explanation: The locked copy is a true owner. Expiry flips only when it dies.

### section: Moving unique ownership into shared

A `unique_ptr` owner can hand its object to shared ownership: moving (transferring) a `unique_ptr` into a `shared_ptr` ends exclusivity and starts sharing with a count of 1. `std::move` is the expression enabling transfer by selecting the moving overload; it does not itself move resources. After the move the source `unique_ptr` is empty.

```cpp
#include <iostream>
#include <memory>
int main() {
    auto single = std::make_unique<int>(4);
    std::shared_ptr<int> shared = std::move(single);
    std::cout << (single == nullptr) << '\n';
    std::cout << shared.use_count() << '\n';
    std::cout << *shared << '\n';
}
```

This prints 1 (the source is empty), 1 (one shared owner), 4. Sharing starts exactly where exclusivity ended, with one object and one owner.

**Sources:** [cppreference — shared_ptr](https://en.cppreference.com/w/cpp/memory/shared_ptr) · [C++ Core Guidelines R.21](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#r21-prefer-unique_ptr-over-shared_ptr-unless-you-need-to-share-ownership)

### quiz:mcq: What holds the object after the move above?
@id: l2-unique-to-shared-transfer
```cpp
auto single = std::make_unique<int>(4);
std::shared_ptr<int> shared = std::move(single);
```
- [ ] Both, because the move copies the object into shared ownership
- [x] Only shared, with single empty and the count at 1
- [ ] Neither, because the move destroys the object in transit
> explanation: Transfer ends exclusivity. One object, one shared owner, empty source.

## L3

### section: Two control blocks for one object

Building two `shared_ptr` owners from the same raw pointer makes two separate control blocks for one object, and each block believes it is the final owner. Both will try to destroy the same object: a double delete, which is undefined behavior. This defect is classified by reading, never run for output. The repair is one owning group: copy from the first `shared_ptr`, or build once with `make_shared`.

```cpp
int* raw = new int(7);
std::shared_ptr<int> first(raw);
std::shared_ptr<int> second(raw); // DEFECT: second control block, same object
```

Recognize the shape: two `shared_ptr` constructions from one raw pointer. `first` and `second` report a count of 1 each, and that lie is the tell: true co-owners always agree on one count.

**Sources:** [cppreference — shared_ptr](https://en.cppreference.com/w/cpp/memory/shared_ptr) · [LearnCpp — std::shared_ptr](https://www.learncpp.com/cpp-tutorial/stdshared_ptr/)

### quiz:bugspot: What is wrong with the two owners above?
@id: l3-separate-control-blocks
```cpp
int* raw = new int(7);
std::shared_ptr<int> first(raw);
std::shared_ptr<int> second(raw); // DEFECT
```
- [ ] Nothing: two owners simply share, and the count reads 2
- [x] Two control blocks own one object, so both destroy it; build once and copy instead
- [ ] The raw pointer leaks, because shared_ptr never deletes what it holds
> explanation: One raw pointer feeds two counts of 1. Both blocks delete the same object.

### section: Cycles hold each other alive forever

A cycle is co-owners holding each other alive forever; it is broken by weakening one link. When object A owns B and B owns A with `shared_ptr`, releasing every outside owner still leaves each count at 1: each object is kept alive by the other, so neither destructor ever runs. The leak is deterministic and observable with a destruction counter, and the repair is one `weak_ptr` link broken with `lock` at each use.

```cpp
#include <iostream>
#include <memory>
struct Node {
    std::shared_ptr<Node> partner;
    static inline int destroyed{0};
    ~Node() { ++destroyed; }
};
int main() {
    auto a = std::make_shared<Node>();
    auto b = std::make_shared<Node>();
    a->partner = b;
    b->partner = a;
    a.reset();
    b.reset();
    std::cout << Node::destroyed << '\n';
}
```

This prints 0: both outside owners released, yet nothing was destroyed. Change one `partner` to `weak_ptr<Node>` and lock it at each visit, and the same program prints 2.

**Sources:** [cppreference — weak_ptr](https://en.cppreference.com/w/cpp/memory/weak_ptr) · [C++ Core Guidelines R.24](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#r24-use-stdweak_ptr-to-break-cycles-of-shared_ptrs)

### quiz:bugspot: Why does the cycle program print 0?
@id: l3-cycle-holds-alive
```cpp
a->partner = b; // shared_ptr both directions
b->partner = a;
a.reset();
b.reset();
std::cout << Node::destroyed << '\n'; // prints 0
```
- [ ] reset is ignored on shared_ptr, so the outside owners never released
- [x] Each object is kept alive by the other, so no destructor runs; weaken one link
- [ ] The counter is shared, so two destructions cancel back to 0
> explanation: Mutual ownership leaves every count above zero. One weak link breaks it.

### section: A get pointer is a momentary borrow

`get` returns the raw address for momentary non-owning access, such as answering one question while its owner is provably alive. The result dangles once the final owner releases: storing it and visiting it later reads a dead object, which is undefined behavior classified by reading, never run. Keep `get` results short-lived and unstored; reach for `weak_ptr` when the visit may outlive the owner.

```cpp
#include <iostream>
#include <memory>
int main() {
    int* borrowed = nullptr;
    {
        auto owner = std::make_shared<int>(3);
        borrowed = owner.get(); // fine here: owner is alive
        std::cout << *borrowed << '\n';
    } // owner dies here; borrowed dangles from here on
}
```

Printing 3 inside the block is safe. Reading `*borrowed` after the block would visit a destroyed object: never do it, never test it.

**Sources:** [cppreference — shared_ptr](https://en.cppreference.com/w/cpp/memory/shared_ptr) · [LearnCpp — std::shared_ptr](https://www.learncpp.com/cpp-tutorial/stdshared_ptr/)

### quiz:bugspot: A teammate stores a get result for later use. What is the defect?
@id: l3-dangling-get
```cpp
int* cached = nullptr;
{ auto owner = std::make_shared<int>(3); cached = owner.get(); }
// ... later, after the block ...
std::cout << *cached << '\n';
```
- [ ] The pointer is null, because get releases ownership when it reads the address
- [x] cached dangles once owner dies, so the late visit is undefined; keep get momentary or use weak_ptr
- [ ] The object leaks, because get adds an owner that is never reset
> explanation: get borrows without owning. After the final release the stored address is dead.

### section: The count is not a synchronization protocol

The count answers one question, "how many owners exist right now", and no other. In particular it never answers "is it safe to proceed": reading `use_count` and then acting assumes nothing changed between the read and the act, which single-threaded tracing guarantees and co-ownership in general does not promise. Any cross-thread reading of the count belongs to topic 20 (Threads and synchronization), named here once as the next step and used nowhere in this topic.

```cpp
#include <iostream>
#include <memory>
int main() {
    auto service = std::make_shared<int>(8);
    auto helper = service;
    if (service.use_count() == 2) {
        std::cout << *service << '\n'; // safe HERE: this scope owns both
    }
}
```

Safe only because this very scope holds every owner it counted. The count proved nothing beyond the scope's own reasoning.

**Sources:** [cppreference — shared_ptr](https://en.cppreference.com/w/cpp/memory/shared_ptr) · [C++ Core Guidelines R.20](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#r20-use-unique_ptr-or-shared_ptr-to-represent-ownership)

### quiz:scenario: A teammate gates work on use_count elsewhere in the program. What do you say?
@id: l3-count-not-protocol
```cpp
if (service.use_count() == 1) { /* act as if sole owner elsewhere */ }
```
- [ ] Approve: a count of 1 elsewhere proves no other owner can appear
- [x] Reject: the count reports owners, it never promises safety; reason from held owners, defer threads to 20
- [ ] Approve with a retry loop: re-reading the count until it repeats makes it a protocol
> explanation: Counts describe ownership now. Safety needs reasoning this topic does not teach.

## L4

### section: Share only on a co-ownership requirement

A co-ownership requirement means sharing is used only when no single owner exists; otherwise unique ownership or plain borrows win. Ask who should own the object if every other candidate vanished: if one answer survives, that candidate owns it (uniquely, or by value) and everyone else borrows. `shared_ptr` is for the case with no surviving answer, such as Project C's dynamically owned service under deterministic failure, where callers and the registry must each keep the service alive across failure-injection points.

```cpp
#include <iostream>
#include <memory>
// Project C shape: no single owner spans every failure point, so the
// service is shared; each scoped user below is one co-owner.
int main() {
    auto service = std::make_shared<int>(4);
    {
        auto user = service; // co-owner across one failure point
        std::cout << *user << '\n';
    }
    std::cout << service.use_count() << '\n';
}
```

This prints 4, then 1. The defense is the requirement ("no one owner spans the failure points"), not convenience.

**Sources:** [C++ Core Guidelines R.21](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#r21-prefer-unique_ptr-over-shared_ptr-unless-you-need-to-share-ownership) · [C++ Core Guidelines R.20](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#r20-use-unique_ptr-or-shared_ptr-to-represent-ownership)

### quiz:scenario: Project C needs a service across deterministic failure points. Which design is defensible?
@id: l4-co-ownership-requirement
```cpp
// Candidate 1: one unique owner plus reference borrows across failure points.
// Candidate 2: shared service; each span across a failure point co-owns it.
```
- [ ] Candidate 1, because borrows are always cheaper than sharing
- [x] Candidate 2, because no single owner spans every failure point; document the borrows that remain
- [ ] Either, because unique and shared ownership are interchangeable spellings
> explanation: No surviving sole owner means a real co-ownership requirement. Share, then document borrows.

### section: Weak observers versus ordinary borrows

Choose weak versus ordinary borrows by lifetime needs. When the borrower provably dies first, borrow ordinarily: a reference names the object with no bookkeeping and no cost. When the observer may outlive the subject, as in this topic's observer registry, hold a `weak_ptr` and `lock` at each visit: expiry becomes a checkable answer instead of a dangling reference. Borrowing a `T` and owning a `T` stay separate decisions: references borrow, smart pointers own or watch.

```cpp
#include <iostream>
#include <memory>
#include <string>
void report(const std::string& name) { // ordinary borrow: caller outlives the call
    std::cout << name << '\n';
}
int main() {
    auto subject = std::make_shared<std::string>("fee-table");
    report(*subject);
    std::weak_ptr<std::string> late = subject; // may outlive: watch, do not borrow
    subject.reset();
    std::cout << late.expired() << '\n';
}
```

This prints `fee-table`, then 1. The call borrowed; the late watcher observed, and says so honestly.

**Sources:** [cppreference — weak_ptr](https://en.cppreference.com/w/cpp/memory/weak_ptr) · [LearnCpp — std::weak_ptr](https://www.learncpp.com/cpp-tutorial/circular-dependency-issues-with-stdshared_ptr-and-stdweak_ptr/)

### quiz:scenario: An observer may outlive its subject. Which holding is defensible?
@id: l4-weak-versus-borrow
```cpp
// Candidate 1: observer stores const std::string& to the subject.
// Candidate 2: observer stores weak_ptr and locks at each visit.
// Candidate 3: observer stores shared_ptr to the subject.
```
- [ ] Candidate 1, because references never dangle when stored
- [ ] Candidate 3, because pinning the subject alive is always correct
- [x] Candidate 2, because expiry is checkable; 1 may dangle and 3 can cycle
> explanation: Outliving observers watch. Lock per visit; treat expiry as a normal answer.

### section: Exit task: defend sharing and show cleanup

Defend a sharing design with two artifacts: the necessity argument (name the sole-owner candidate that fails, and why) and the cleanup proof (a destruction counter reaching its total after the final owner releases). Trace the unseen program below by hand, then deliver three things: (1) the exact printed output; (2) one sentence naming why sharing is necessary here rather than unique ownership; (3) the counter value after the final release and what it proves. Fee bands are the shared fixed inputs: weight 0 prices 0, up to and including 5 prices 4, above prices 9.

```cpp
#include <iostream>
#include <memory>
struct Service {
    static inline int cleaned{0};
    int total{0};
    ~Service() { ++cleaned; }
    void add(int weight) {
        if (weight <= 0) { return; }
        else if (weight <= 5) { total = total + 4; }
        else { total = total + 9; }
    }
};
int main() {
    std::cout << Service::cleaned << '\n';
    {
        auto primary = std::make_shared<Service>();
        {
            auto helper = primary;
            helper->add(6);
            helper->add(5);
            helper->add(0);
            std::cout << primary->total << '\n';
        }
        std::cout << primary.use_count() << '\n';
    }
    std::cout << Service::cleaned << '\n';
}
```

Work it by hand: 6 prices 9, 5 prices 4, 0 prices 0, so the total is 13. The helper's scope ends (count back to 1), then the primary's scope ends and the counter proves cleanup.

**Sources:** [cppreference — shared_ptr](https://en.cppreference.com/w/cpp/memory/shared_ptr) · [C++ Core Guidelines R.21](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#r21-prefer-unique_ptr-over-shared_ptr-unless-you-need-to-share-ownership)

### quiz:scenario: Which delivery proves the exit program?
@id: l4-exit-defend-cleanup
```cpp
// helper adds weights 6, 5, 0 to a shared Service; both owners release.
```
- [ ] Output 13 only; the printed total is the whole proof
- [x] Output 0, 13, 1, 1 with one sharing-necessity sentence: the counter proves final cleanup
- [ ] Output 0, 13, 2, 0 with no sentence; counts alone defend the design
> explanation: Output plus necessity plus counter. 13 prices the bands; final 1 proves cleanup.
