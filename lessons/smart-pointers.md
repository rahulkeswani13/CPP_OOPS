---
id: smart-pointers
title: "Dynamic storage and exclusive smart ownership"
order: 11
revision: curriculum-v1
layout: interleaved
quiz_policy: objective-coverage
caps: extended
objectives:
  - Explain automatic versus dynamic storage duration and read legacy new/delete pairs.
  - Build and trace unique ownership with make_unique, access, get, reset, release, and move handoff.
  - Diagnose leaks, double ownership, use-after-free, and mismatched allocation by rule, never by running UB.
  - Defend value-first design and deliberate borrow-versus-own parameter choices.
  - Replace a raw-pointer factory with unique ownership under deterministic failure (Project C).
---

## L1

### section: Automatic ends at the brace; dynamic waits for an owner

Automatic storage duration means a local variable dies at its scope exit: the closing brace destroys it, including on early returns. Dynamic storage duration means the object lives until something explicitly releases it — no brace will clean it up. A dynamic object with no recorded owner is a leak waiting for a forgotten road, which is why every dynamic object needs exactly one owner whose own destruction frees it.

```cpp
#include <iostream>
#include <memory>
int main() {
    int local{9};                        // automatic: dies at the brace
    auto dyn = std::make_unique<int>(9); // dynamic: lives until its owner frees it
    std::cout << local << ' ' << *dyn << '\n';
}
```

**Sources:** [cppreference — storage duration](https://en.cppreference.com/w/cpp/language/storage_duration) · [cppreference — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr)

### quiz:mcq: A function ends with a local int and a unique_ptr<int> still in scope. Which statement is true?

```cpp
#include <memory>
void serve() {
    int local{4};
    auto dyn = std::make_unique<int>(9);
} // both names die here
```

@id: l1-auto-vs-dynamic
- [ ] Both objects live on, because naming them was enough
- [x] The local dies at the brace and the dynamic int frees with its owner
- [ ] The dynamic int survives, because nothing called delete by hand
> explanation: Automatic state dies at scope exit; the dynamic object frees when its sole owner dies.

### section: Read old pairs: every acquisition names its release

Older code spells ownership by hand: `new int` balances with `delete`, and `new int[3]` balances with `delete[]`. A C handle follows the same shape with a different partner: `fopen` balances with `fclose`, never with `delete`. Read these pairs on sight so you can understand existing code, but never author bare `new`: new code states the owner in the type instead of hoping every road remembers the matching release.

**Sources:** [cppreference — new expression](https://en.cppreference.com/w/cpp/language/new) · [cppreference — delete expression](https://en.cppreference.com/w/cpp/language/delete)

### quiz:matching: Match each acquisition to the release that balances it

@id: l1-release-pairs
- new int => delete
- new int[3] => delete[]
- fopen => fclose
- make_unique => automatic cleanup by the owner
> explanation: Scalar, array, and C-handle acquisitions each name one matching release; owned construction needs none.

### section: make_unique builds an owner; star and arrow visit

Unique ownership means exactly one `unique_ptr` owns each dynamic object: it is created with `std::make_unique`, which binds allocation to ownership inside a single call instead of exposing a bare `new` that could leak between steps. The pointer visits its object with `*` and `->` exactly like the address vocabulary from module 03, and it answers whether it currently holds anything: empty tests false, holding tests true, so callers check against emptiness before visiting.

```cpp
#include <iostream>
#include <memory>
#include <string>
struct Item { std::string name; int fee; };
int main() {
    auto item = std::make_unique<Item>(Item{"lamp", 9});
    std::cout << item->name << ' ' << (*item).fee << '\n';
    std::cout << (item ? "held\n" : "empty\n");
}
```

**Sources:** [cppreference — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr) · [cppreference — make_unique](https://en.cppreference.com/w/cpp/memory/unique_ptr/make_unique)

### quiz:predict: What does this program print?

```cpp
#include <iostream>
#include <memory>
#include <string>
struct Item { std::string name; int fee; };
int main() {
    auto item = std::make_unique<Item>(Item{"lamp", 9});
    std::cout << item->name << ' ' << (*item).fee << '\n';
    std::unique_ptr<Item> spare;
    std::cout << (spare ? "held\n" : "empty\n");
}
```

@id: l1-make-unique-access
- [ ] lamp 9 then held, because every pointer starts holding
- [x] lamp 9 then empty, because only make_unique installed an object
- [ ] Nothing, because arrow access on an owned object throws
> explanation: make_unique installs the object the pointer visits; a default-built owner starts empty.

### section: get borrows, reset replaces, release hands off

Three member calls manage the boundary of unique ownership. `get` borrows non-owning: it returns the raw address for a call that only looks, and the owner keeps every cleanup duty. `reset` ends or replaces ownership: it frees the current object now (running its destructor at once) and optionally installs a fresh one. `release` hands off: it returns the raw address, leaves the owner empty, and moves the freeing duty to the caller, who must free exactly once.

```cpp
#include <iostream>
#include <memory>
int freed{0};
struct Probe { ~Probe() { ++freed; } };
int main() {
    auto p = std::make_unique<Probe>();
    Probe* raw = p.get();              // borrow: the owner keeps cleanup
    std::cout << (raw != nullptr ? "sees\n" : "blind\n");
    p.reset();                         // replace with empty: the old object frees now
    std::cout << freed << '\n';
}
```

**Sources:** [cppreference — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr) · [Core Guidelines — R.3: a raw pointer is non-owning](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

### quiz:predict: What does this program print?

```cpp
#include <iostream>
#include <memory>
int main() {
    auto p = std::make_unique<int>(41);
    int* raw = p.release(); // handoff: p goes empty, the caller owns raw
    std::cout << (p ? "held\n" : "empty\n");
    std::cout << *raw << '\n';
    delete raw;             // a released handoff must be freed exactly once
}
```

@id: l1-release-hands-off
- [ ] held then 41, because release copies ownership alongside
- [x] empty then 41, because release empties the owner and hands the duty over
- [ ] empty then 0, because release also clears the handed object
> explanation: After release the owner is empty and the raw address carries the single freeing duty.

### section: std::move enables a transfer; it moves nothing by itself

Transfer means ownership walks from one `unique_ptr` to another while the source goes empty. `std::move` is the expression that enables a transfer by selecting the moving overload; it does not itself move any resource — the move constructor does the work and clears the source. Because a `unique_ptr` is move-only, copying one is not a sharing shortcut: the compiler refuses it, which turns an accidental second owner into a compile error instead of a runtime double delete.

```cpp
#include <memory>
#include <utility>
int main() {
    auto p = std::make_unique<int>(41);
    auto q = std::move(p); // enable the transfer: q owns, p goes empty
}
```

**Sources:** [cppreference — std::move](https://en.cppreference.com/w/cpp/utility/move) · [cppreference — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr)

### quiz:mcq: Line (A) copies a unique_ptr. What does the compiler say?

```cpp
#include <memory>
int main() {
    auto p = std::make_unique<int>(41);
    auto q = p; // (A)
}
```

@id: l1-move-enables-transfer
- [ ] It compiles and shares, because two names may co-own
- [x] It refuses: unique_ptr is move-only, so take ownership with std::move
- [ ] It compiles and empties p, because copies transfer silently
> explanation: Copying an exclusive owner is rejected at compile time; only an explicit move transfers.

### section: One C handle, one matching deleter

`unique_ptr` can own more than `new`ed memory: its second template parameter is a deleter called at destruction. Pair a C handle with the matching release — `fclose` for `fopen` — so the standard owner manages a foreign resource. A file handle below shows the shape: the alias names both the handle and its closer, and scope exit closes the file even when the middle of the function throws.

```cpp
#include <cstdio>
#include <memory>
struct FileCloser {
    void operator()(std::FILE* f) const noexcept {
        if (f) std::fclose(f);
    }
};
using FilePtr = std::unique_ptr<std::FILE, FileCloser>;
```

The deleter is part of the type, so mismatches surface at compile time. Keep the deleter nonthrowing: destructors must not let exceptions escape.

**Sources:** [cppreference — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr) · [cppreference — fclose](https://en.cppreference.com/w/cpp/io/c/fclose)

### quiz:bugspot: This compiles but destroys wrong. Which statement names the defect?

```cpp
void dump(const char* path) {
    std::unique_ptr<std::FILE> f{std::fopen(path, "r")};
    if (!f) return;
    emit(*f);
}
```

@id: l2-custom-deleters
- [x] Default delete calls delete on a FILE* instead of fclose
- [ ] unique_ptr cannot hold a C handle type at all
- [ ] The null check makes the deleter unnecessary
> explanation: Default deletion mismatches fopen. Supply a deleter that calls fclose.

## L2

### section: Factories return ownership by value

A factory is a function that builds an object and returns its ownership to the caller. Return the `unique_ptr` by value: ownership travels with the object from the factory's scope into the caller's hands, and the caller needs no further ceremony to become the sole owner. When the factory cannot acquire what it promises, it reports through the module-10 channels — for acquisition failure that means throwing — so a factory either returns a live owner or no object at all.

```cpp
#include <iostream>
#include <memory>
std::unique_ptr<int> fee_of(int weight) {
    if (weight <= 5) { return std::make_unique<int>(4); }
    return std::make_unique<int>(9);
}
int main() {
    auto fee = fee_of(6);
    std::cout << *fee << '\n';
}
```

**Sources:** [cppreference — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr) · [cppreference — throw expression](https://en.cppreference.com/w/cpp/language/throw)

### quiz:predict: What does this program print?

```cpp
#include <iostream>
#include <memory>
std::unique_ptr<int> fee_of(int weight) {
    if (weight <= 5) { return std::make_unique<int>(4); }
    return std::make_unique<int>(9);
}
int main() {
    auto low = fee_of(5);
    auto high = fee_of(6);
    std::cout << *low << ' ' << *high << '\n';
}
```

@id: l2-factory-returns-owner
- [ ] 9 9, because the second return overwrites the first owner
- [x] 4 9, because each call returns its own sole owner
- [ ] 4 4, because factories share one cached object
> explanation: Each factory call builds and returns a separate owner carrying its own object.

### section: An explicit handoff empties the source

Some owners cannot be born where they are needed: a cart built in one helper must live in another. The explicit handoff `auto q = std::move(p);` walks ownership across that gap, and the source goes empty at once — the same empty state a default-built owner starts in. After the handoff exactly one name answers true to the bool test, and only that name may visit the object.

```cpp
#include <iostream>
#include <memory>
#include <utility>
int main() {
    auto p = std::make_unique<int>(41);
    auto q = std::move(p);
    std::cout << (p ? "p " : "p-empty ");
    std::cout << (q ? "q\n" : "q-empty\n");
}
```

**Sources:** [cppreference — std::move](https://en.cppreference.com/w/cpp/utility/move) · [cppreference — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr)

### quiz:predict: After these two lines, what is true of p and q?

```cpp
auto p = std::make_unique<int>(41);
auto q = std::move(p);
```

@id: l2-unique-ptr-make-unique
- [ ] Both own the value, so *p and *q equal 41
- [x] q owns the value and p is empty after the move
- [ ] Both are empty; the value is lost
> explanation: unique_ptr is move-only: the move transfers ownership and empties the source.

### section: Borrowed views die before their owner

An observer is a non-owning accessor tied to its owner's lifetime: a reference or a `get` result that looks while the owner lives. The discipline is ordering — the observer's scope must end first, so no borrow is ever visited after the owner frees. Reading through a live owner is ordinary work; keeping the borrow past the owner's scope is the use-after-free defect of L3, so trace every borrow against the brace that frees its owner.

```cpp
#include <iostream>
#include <memory>
int main() {
    auto owner = std::make_unique<int>(4);
    const int& seen = *owner; // observer: tied to the owner's lifetime
    std::cout << seen << '\n';
    owner.reset();            // owner frees now; seen must not be visited below
    std::cout << (owner ? "held\n" : "empty\n");
}
```

**Sources:** [cppreference — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr) · [Core Guidelines — R.3: a raw pointer is non-owning](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

### quiz:predict: What does this program print?

```cpp
#include <iostream>
#include <memory>
int main() {
    auto owner = std::make_unique<int>(4);
    const int& seen = *owner;
    std::cout << seen << '\n';
    owner.reset();
    std::cout << (owner ? "held\n" : "empty\n");
}
```

@id: l2-observer-before-reset
- [ ] 4 then held, because a live borrow keeps its owner alive
- [x] 4 then empty, because the borrow reads while live and reset frees
- [ ] 0 then empty, because reset also clears borrowed views
> explanation: The observer reads through the live owner; reset frees the object and empties the owner.

### section: The full journey: factory, borrow, then exactly-once free

One trace ties the stage together. A factory returns the sole owner; an observer borrows through a reference while the owner lives; the observer's scope ends with the object still alive; the owner's scope ends and the destructor frees the object exactly once. Count the frees the way module 09 counts releases: one acquisition, one free, zero strays on every road including the throwing road, where unwinding from module 10 carries the owner out intact.

**Sources:** [cppreference — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr) · [cppreference — destructors](https://en.cppreference.com/w/cpp/language/destructor)

### quiz:ordering: Order the lifetime events when a factory-built owner meets an observer

@id: l2-ownership-events
1. The factory builds the object and returns its sole owner
2. The observer borrows through a reference tied to the owner
3. The observer's scope ends while the object is still alive
4. The owner's scope ends and the object frees exactly once
> explanation: Sole ownership travels factory to caller, borrows stay inside the owner's life, one free closes the journey.

## L3

### section: A lost owner is a leak

A leak is a dynamic object whose last road home forgets it: every name that could free it is gone, so the memory stays claimed until the program ends. The classic shape is a hand-written factory with an early return between `new` and `delete` — the happy road frees, the guard road walks past the cleanup. Suspect every `new` whose function has more than one return, and confirm by naming which road skips the release.

```cpp
#include <iostream>
int fee_of(int weight) {
    int* fee = new int{weight <= 5 ? 4 : 9};
    if (weight < 0) { return 0; } // leaks: this road loses the owner
    int out{*fee};
    delete fee;
    return out;
}
```

**Sources:** [cppreference — new expression](https://en.cppreference.com/w/cpp/language/new) · [Core Guidelines — R.11: avoid calling new and delete explicitly](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

### quiz:bugspot: Which road leaks, and what is the cheapest repair?

```cpp
#include <iostream>
int fee_of(int weight) {
    int* fee = new int{weight <= 5 ? 4 : 9};
    if (weight < 0) { return 0; }
    int out{*fee};
    delete fee;
    return out;
}
```

@id: l3-lost-owner-leaks
- [x] The negative road returns past the delete; hold the fee in a unique_ptr instead
- [ ] The happy road double-frees, because out copies the pointer
- [ ] No road leaks, because the program end reclaims everything anyway
> explanation: The guard road skips the matching release; an owning pointer frees on every road.

### section: Two owners, one object: double delete

Double ownership means two `unique_ptr` objects both believe they own the same address — built by wrapping one raw pointer twice, or by handing the same `get` result to two owners. At scope exit each owner frees what it believes is its own, so the second free destroys an already destroyed object. That second delete is undefined behavior per the delete rule: classify it, cite the rule, and never run it for output — no observed crash pattern is portable.

```cpp
#include <memory>
int main() {
    int* raw = new int{41};
    auto first = std::unique_ptr<int>(raw);
    auto second = std::unique_ptr<int>(raw); // second owner for one object
}
```

**Sources:** [cppreference — delete expression](https://en.cppreference.com/w/cpp/language/delete) · [cppreference — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr)

### quiz:bugspot: Name the defect class for the snippet above

```cpp
#include <memory>
int main() {
    int* raw = new int{41};
    auto first = std::unique_ptr<int>(raw);
    auto second = std::unique_ptr<int>(raw);
}
```

@id: l3-double-ownership
- [ ] A leak, because neither owner knows the other exists
- [x] Double ownership ending in a double delete, which is undefined behavior
- [ ] A mismatched pair, because make_unique was not used
> explanation: One address with two exclusive owners frees twice; the second delete is undefined behavior.

### section: Borrows must not outlive their owner

Use-after-free means visiting an object through a borrow whose owner already freed it: a `get` result kept past the owner's scope, or a reference handed outward from a dying scope. The visit may look fine in one run and fail in the next — that instability is exactly why the standard calls it undefined behavior per the lifetime rule. Diagnose by drawing both braces: if any visit sits outside the owner's brace, the borrow dangles, no matter what today's run printed.

```cpp
#include <iostream>
#include <memory>
int main() {
    int* peek{nullptr};
    {
        auto owner = std::make_unique<int>(9);
        peek = owner.get(); // the borrow escapes its owner's scope
    }
    std::cout << *peek << '\n'; // use after free: undefined behavior
}
```

**Sources:** [cppreference — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr) · [Core Guidelines — R.3: a raw pointer is non-owning](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

### quiz:bugspot: Where does the borrow dangle?

```cpp
#include <iostream>
#include <memory>
int main() {
    int* peek{nullptr};
    {
        auto owner = std::make_unique<int>(9);
        peek = owner.get();
    }
    std::cout << *peek << '\n';
}
```

@id: l3-borrow-outlives-owner
- [ ] At the get call, because get always detaches from its owner
- [x] At the print, because the owner freed when its scope ended
- [ ] Nowhere, because nullptr-able borrows extend the owner's life
> explanation: The owner's brace frees the object; the print visits through a borrow that outlived it.

### section: Mismatched pairs destroy wrong

Mismatched allocation pairs the wrong release with an acquisition: `delete` for `new int[3]`, `delete[]` for `new int`, or the default deleter for a `fopen` handle. Scalar and array forms are different operations — the array form runs every element destructor — so crossing them is undefined behavior, not a cosmetic slip. When a crash report sits near manual memory calls, check the pairing first: the acquisition line names the release the code owes.

**Sources:** [cppreference — new expression](https://en.cppreference.com/w/cpp/language/new) · [cppreference — delete expression](https://en.cppreference.com/w/cpp/language/delete)

### quiz:scenario: Which pairings destroy correctly? Select all that apply

@id: l3-matched-pairs
- [x] new int with delete; one object, one scalar release
- [x] new int[3] with delete[]; every element destructor runs
- [ ] new int[3] with delete; the count is small so one release suffices
- [ ] A fopen handle under a default-deleted unique_ptr; ownership alone closes files
> explanation: Scalar, array, and C-handle acquisitions each owe their own matching release; crossing them is undefined behavior.

## L4

### section: Values first; dynamic lifetime only on demand

A plain value is still the default answer: a local `Item` answers a fee lookup with no allocation, no owner to name, and no lifetime to trace. Reach for `unique_ptr` only when the object's lifetime genuinely escapes its maker's scope — a service that must outlive the setup call, or a factory result whose size is known only at runtime. When several parts genuinely co-own one object, a later topic introduces shared_ptr for that narrower need; until that requirement appears, shared ownership is a heavier answer to a question nobody asked.

**Sources:** [cppreference — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr) · [Core Guidelines — R.11: avoid calling new and delete explicitly](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

### quiz:scenario: Which designs fit the value-first rule? Select all that apply

@id: l4-values-first
- [x] A local Item answers a fee lookup by value; no lifetime escapes the call
- [x] A setup call returns a unique_ptr service that must outlive its maker
- [ ] Every lookup allocates its result dynamically, for uniformity
- [ ] Hand-written new with manual delete for everyday objects, for control
> explanation: Values answer locally; unique ownership covers only lifetimes that escape; manual management is never the default.

### section: Borrow-a-T versus own-a-T at the boundary

Function parameters choose between borrowing a `T` and owning a `T`, and the choice is the design. Borrow with a reference when the caller keeps ownership: a `const` reference borrows read-only with no copy, and a pointer adds absence-or-reseat from the module-03 contracts. Take a `unique_ptr` by value only when the call transfers ownership — the caller must `std::move` at the boundary, which makes the handoff visible in the code. A sink that merely looks but demands a `unique_ptr` overcharges every caller; an owner that accepts a bare reference silently borrows what it should hold.

**Sources:** [cppreference — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr) · [cppreference — std::move](https://en.cppreference.com/w/cpp/utility/move)

### quiz:matching: Match each parameter shape to the ownership it declares

@id: l4-borrow-vs-own
- const Item& => borrow read-only; the caller keeps ownership
- Item* => borrow with absence-or-reseat; the caller keeps ownership
- std::unique_ptr<Item> => take ownership; the caller moves at the boundary
- Item => take a private copy; ownership questions do not arise
> explanation: References and pointers borrow under the caller; a by-value smart pointer takes the freeing duty.

### section: Failed allocation throws; factories return or throw

Allocation failure uses exceptions: when dynamic storage cannot be provided, the allocation throws `std::bad_alloc` instead of dealing an empty pointer, and a factory that cannot acquire what it promises throws its own error the same way. There is no check-new-for-null discipline to maintain — the invariant is simpler: past the factory call, either a live owner answers or an exception is travelling. Destructors and owners along the travel path still run, so partial acquisitions unwind instead of stranding.

```cpp
#include <iostream>
#include <memory>
#include <stdexcept>
std::unique_ptr<int> must_make(bool fail) {
    if (fail) { throw std::runtime_error{"acquire failed"}; }
    return std::make_unique<int>(9);
}
int main() {
    try { auto p = must_make(true); }
    catch (const std::runtime_error&) { std::cout << "failed\n"; }
    std::cout << "alive\n";
}
```

**Sources:** [cppreference — operator new](https://en.cppreference.com/w/cpp/memory/new/operator_new) · [cppreference — throw expression](https://en.cppreference.com/w/cpp/language/throw)

### quiz:predict: What does this program print?

```cpp
#include <iostream>
#include <memory>
#include <stdexcept>
std::unique_ptr<int> must_make(bool fail) {
    if (fail) { throw std::runtime_error{"acquire failed"}; }
    return std::make_unique<int>(9);
}
int main() {
    try { auto p = must_make(true); }
    catch (const std::runtime_error&) { std::cout << "failed\n"; }
    std::cout << "alive\n";
}
```

@id: l4-factory-throws
- [ ] alive only, because the throw skips the handler too
- [x] failed then alive, because the factory throws and the caller continues
- [ ] Nothing, because a throwing factory poisons its caller
> explanation: The factory reports failure by throwing; the handler answers and the program continues whole.

### section: Project C: name the owner on every path

Project C extends the parcels inventory with a dynamically owned fee service: acquisition can fail deterministically (a flag, never a dice roll), updates can fail the same way, and cleanup must run exactly once on every road. The shape layers this topic onto module 10: acquire into a `unique_ptr` inside the factory, let acquisition throws travel with no half-built owner, borrow the live service through references, and commit updates aside before swapping so failure keeps the old state. The exit task for this topic is the same discipline on unseen code: point at every path — happy, failing, and throwing — and name the owner alive there, then choose the parameter kind (value, reference, pointer, or `unique_ptr`) that declares exactly that.

**Sources:** [cppreference — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr) · [cppreference — RAII](https://en.cppreference.com/w/cpp/language/raii)

### quiz:codeorder: Put these steps in the order that keeps Project C's service owned on every path

@id: l4-owner-every-path
1. Acquire the service into a unique_ptr inside the factory
2. On acquisition failure let the throw travel with no half-built owner
3. Borrow the live service through references while the owner lives
4. Commit updates aside, then swap, so failure keeps the old state
> explanation: Own from birth, never half-build, borrow inside the owner's life, commit without half-states.
