---
id: raii
title: "RAII: ownership, cleanup, and failure"
order: 4
revision: ownership-v2
layout: interleaved
quiz_policy: objective-coverage
objectives:
  - Separate owning a resource from borrowing access to it.
  - Trace cleanup through scope exit, return, and caught exceptions.
  - Implement and test a noncopyable resource guard.
  - Diagnose failed construction and duplicate release.
  - Defend ownership and exception-safety choices in an interview.
---

## L1

### section: Who is responsible for cleanup?

A resource is something your program must acquire and later release: an open file, a locked mutex, or allocated memory. **RAII** means Resource Acquisition Is Initialization. An owning object takes responsibility for cleanup; its destructor performs that cleanup when the object is destroyed.

**Your task at this level:** identify the owner, distinguish a borrower, and locate the end of a local object's lifetime. Read the primer and constructors lesson first if references, braces, or destructors are unfamiliar.

A library loan is a useful starting analogy: one person is responsible for returning the book, even if someone else reads it. In C++, the crucial extra mechanism is a destructor. A borrowed pointer or reference gives access; it does not by itself arrange cleanup.

**Sources:** [cppreference — RAII](https://en.cppreference.com/w/cpp/language/raii.html) · [Core Guidelines — resource management](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-resource)

### quiz:mcq: A function receives a reference to a file wrapper owned by its caller. Who should normally close the file?
@id: owner-versus-borrower

- [ ] Every function that reads through the reference
- [x] The owning wrapper, according to its lifetime and close contract
- [ ] The reference itself when the called function returns

> Borrowing grants access, not a second cleanup responsibility. The wrapper owns the file; the reference does not own the wrapper.

### section: A real standard-library owner

Here `lock_guard` acquires `mutex` during construction and releases the lock when `hold` is destroyed. `count` is just an integer reference; it does not own the mutex. The guard must remain named and alive throughout the protected operation.

```cpp
#include <mutex>
void increment(std::mutex& mutex, int& count) {
    std::lock_guard<std::mutex> hold{mutex};
    ++count;
}
```

This is a function excerpt, not a complete executable. The practice files below provide full programs. The same ownership pattern also appears in containers that manage memory. Use an existing library owner when it fits, rather than writing cleanup code for every caller.

**Sources:** [cppreference — lock_guard](https://en.cppreference.com/w/cpp/thread/lock_guard.html) · [Core Guidelines — automatic resource management](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rr-raii)

### quiz:predict: In increment above, when is the mutex unlocked on an ordinary call that returns normally?
@id: guard-scope

```cpp
std::lock_guard<std::mutex> hold{mutex};
++count;
// function scope ends
```

- [ ] Immediately after the guard's constructor finishes
- [ ] When the caller's mutex object is destroyed
- [x] When hold is destroyed at function-scope exit

> The guard's lifetime spans the increment. Its destructor unlocks the mutex as the function scope ends.

### quiz:mcq: Which resource-management job can an ordinary local RAII wrapper perform?
@id: resources-beyond-memory

- [ ] Ensure the process never exhausts its CPU budget
- [x] Release an acquired file handle when its owner is destroyed
- [ ] Keep every borrowed reference valid after its owner dies

> A wrapper manages an acquired resource. It does not create unlimited resources or extend the lifetime of borrowers automatically.

### section: Scope is the first model, not the whole model

For the local objects in this lesson, leaving their scope normally destroys them. That includes an early return. Ownership can also live inside another object, or move to another owner; do not equate RAII with “everything is on the stack.”

RAII is not a promise that destructors run after every kind of program shutdown. We will examine that boundary in L3. For now, state your assumption: an ordinary scope exit in a running C++ program.

**Sources:** [C++ draft — declaration statements and scope exit](https://eel.is/c++draft/stmt.dcl) · [cppreference — destructors](https://en.cppreference.com/w/cpp/language/destructor.html)

### quiz:mcq: A local owning wrapper has been fully constructed. The function returns before its final line. What happens to that wrapper?
@id: early-return

- [x] It is destroyed as its scope is exited
- [ ] It survives until the program exits because the last line was skipped
- [ ] Its caller must explicitly invoke its destructor

> An early return still exits the local scope. Cleanup belongs to destruction, not to a manually placed last statement.

## L2

### section: Trace lifetimes before writing a wrapper

**Your task at this level:** predict destruction order and implement a guard that releases exactly once. Local objects in the same scope are destroyed in reverse order of completed construction. An inner scope ends before its surrounding scope.

In this complete program, predict the letters before compiling. The destructor prints the object's name; it models the moment cleanup would happen. In real cleanup code, do not depend on logging that might throw.

```cpp
#include <cstdio>
struct Trace {
    char name;
    ~Trace() { std::putchar(name); }
};
int main() {
    Trace outer{'A'};
    { Trace inner{'B'}; }
    Trace later{'C'};
}
```

**Sources:** [C++ draft — automatic object destruction](https://eel.is/c++draft/stmt.dcl) · [C++ draft — destructors](https://eel.is/c++draft/class.dtor)

### quiz:predict: What letters does the complete Trace program print?
@id: nested-destruction

```cpp
Trace outer{'A'};
{ Trace inner{'B'}; }
Trace later{'C'};
// enclosing scope ends
```

- [ ] ABC
- [x] BCA
- [ ] CBA

> B's inner scope ends first. C and then A are destroyed when the enclosing scope ends.

### section: Define the ownership contract

The implementation exercise uses a fake handle registry, so a missed or repeated release becomes a test failure instead of an operating-system resource leak. The shared registry lives for the program’s duration. A different design that borrows a registry would require it to outlive each guard.

Design your first guard with one invariant: after successful construction it owns one live handle, and destruction releases that handle once. Acquisition may throw before returning a handle. Store the returned handle immediately; do not perform another throwing operation between acquisition and establishing an owner.

Delete copy construction and copy assignment: duplicating an integer handle does not duplicate the resource it identifies. For this first exercise, delete move operations too. We will deliberately add ownership transfer in L4.

**Sources:** [Core Guidelines — special member functions](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-five) · [cppreference — Rule of Three/Five/Zero](https://en.cppreference.com/w/cpp/language/rule_of_three.html)

### quiz:mcq: A guard stores an integer identifying one exclusively owned resource. Why is default memberwise copying a problem?
@id: handle-copy

- [ ] Integer members cannot be copied in C++
- [ ] Copying automatically transfers the original owner's responsibility
- [x] Two objects would hold the same handle and both try to release it

> Copying the identifier does not acquire a second resource. Both destructors would act on the same resource unless ownership semantics change.

### quiz:mcq: Which signature explicitly forbids copying a Guard?
@id: delete-copy

- [x] Guard(const Guard&) = delete;
- [ ] Guard(const Guard&) = default;
- [ ] ~Guard() = default;

> A deleted copy constructor rejects copy construction at compile time. Also address copy assignment when designing an exclusive owner.

### section: Practice — build the guard

Open **Implement a guard** in the practice section. First run the starter to see the failed checks. The starter already acquires a handle. Implement its missing cleanup, then verify ordinary scope exit, early return, and a caught exception. Do not change the checks to accept the starter.

Passing the tests is only half the exercise. Explain why the registry must outlive the guard and why copying is disabled. Then change one test path yourself: add a second guard in an inner scope and predict the release sequence before running it.

**Sources:** [Core Guidelines — RAII and resource handles](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rr-raii) · [cppreference — destructors](https://en.cppreference.com/w/cpp/language/destructor.html)

### quiz:mcq: Consider a different guard that stores Registry& instead of using the shared practice registry. Which lifetime requirement belongs in its contract?
@id: registry-lifetime

- [ ] The registry may be destroyed immediately after acquisition
- [x] The registry must remain alive until the guard has finished cleanup
- [ ] Storing a reference automatically keeps the registry alive

> A reference does not prolong the registry's lifetime. The destructor needs a live registry when it releases the handle.

## L3

### section: Exceptions and partially constructed objects

**Your task at this level:** diagnose duplicate release and failed construction. When an exception unwinds to a matching handler, fully constructed local objects in the exited scopes are destroyed. This is why a guard works when a later operation throws.

If an ordinary, non-delegating constructor throws, the containing object never finishes construction. Its own destructor does not run. Its already constructed members and bases are destroyed. Therefore a resource must already belong to a member owner before a later construction step can fail.

In this schematic type, `File` and `Index` are hypothetical owning member types. Assume `file` constructs successfully and `index` then throws.

```cpp
struct Session {
    File file;
    Index index;
    Session() : file{}, index{} {}
    ~Session() { /* session-level work */ }
};
```

**Sources:** [C++ draft — exceptions in constructors](https://eel.is/c++draft/except.ctor) · [cppreference — stack unwinding](https://en.cppreference.com/w/cpp/language/throw.html#Stack_unwinding)

### quiz:mcq: In Session above, index construction throws after file completed construction. What cleanup happens before the exception reaches the caller's handler?
@id: partial-construction

- [ ] Session's destructor runs, then both member destructors run
- [x] file is destroyed; Session and index did not finish construction
- [ ] No member cleanup occurs because Session was never fully constructed

> Fully constructed members are unwound. The failed member and the containing non-delegating object do not have their destructors called.

### quiz:bugspot: Assume acquire succeeds, configure throws, and both are external functions. Why can this constructor leak?
@id: raw-member-leak

```cpp
struct Bad {
    int handle;
    Bad() : handle{acquire()} { configure(); }
    ~Bad() { release(handle); }
};
```

- [ ] C++ forbids calling functions in initializer lists
- [x] Bad never finishes construction, and its integer member has no cleanup
- [ ] A destructor cannot access an integer member

> Bad's destructor will not run on this constructor failure. Put the resource in an owning member before configure can throw.

### section: Detect ownership faults without invoking undefined behavior

The debug exercise intentionally gives two wrappers the same fake handle. The registry records duplicate release attempts. It does not double-delete memory or close a real operating-system handle. You can inspect the failure deterministically.

Fix the ownership model, not the symptom. Suppressing the second release may hide a mistaken copy contract. For the noncopyable version, make the second object a borrower or remove the copy; reserve explicit transfer for the move exercise.

**Sources:** [cppreference — Rule of Three/Five/Zero](https://en.cppreference.com/w/cpp/language/rule_of_three.html) · [Core Guidelines — owning and non-owning pointers](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rr-ptr)

### quiz:mcq: A fake registry reports two release attempts for one handle after two copied guards leave scope. What should you investigate first?
@id: duplicate-release-diagnosis

- [ ] Whether the integer handle should use a larger integer type
- [ ] Whether to ignore all repeated releases globally
- [x] Whether the wrappers duplicated ownership instead of borrowing or transferring it

> The failure points to two cleanup responsibilities for one resource. Fix that contract before changing release behavior.

### section: Cleanup has boundaries

A destructor should not let exceptions escape. If cleanup needs to report a recoverable error, offer an explicit operation the caller can check while keeping destruction nonthrowing. `noexcept` does not catch exceptions; an exception escaping a nonthrowing function calls `std::terminate`.

An exception escaping a destructor during stack unwinding also causes termination. With an uncaught exception, do not assume all local objects will unwind before termination. Calling `std::exit` does not destroy automatic objects in the calling scopes. These cases are different from a normal return or unwinding to a handler.

**Sources:** [cppreference — stack unwinding and termination](https://en.cppreference.com/w/cpp/language/throw.html#Stack_unwinding) · [cppreference — std::exit and automatic objects](https://en.cppreference.com/w/cpp/utility/program/exit.html)

### quiz:mcq: A destructor is declared noexcept. Its release function throws and the destructor does not catch it. What happens?
@id: noexcept-not-catch

- [x] std::terminate is called; noexcept is not an exception handler
- [ ] The exception is silently discarded and execution continues
- [ ] The nearest caller's catch always handles the exception

> noexcept is a nonthrowing contract. Letting an exception escape violates that contract and terminates the program.

### quiz:scenario: Which paths justify expecting the live local guard's destructor to run? Select every applicable path, assuming cleanup itself does not throw.
@id: cleanup-boundaries

- [x] Returning normally from its function
- [x] Unwinding its scope to a matching exception handler outside that scope
- [ ] Calling std::exit from inside its scope
- [ ] Abruptly terminating the process from outside the program

> Ordinary return and unwinding to a handler destroy the local guard. Process termination is not a general cleanup guarantee.

## L4

### section: Move ownership deliberately

**Your task at this level:** implement ownership transfer and defend the guarantees of a larger operation. Complete L2/L3 first. The move exercise introduces `std::move` and `std::exchange`; the copy/move lesson provides additional vocabulary.

`std::move` makes an expression eligible for move operations; it does not transfer a handle by itself. Your move constructor must take the handle and leave the source in the empty state defined by your type. Its destructor must tolerate that state. Do not generalize this exact state to every moved-from C++ type.

Move assignment has another obligation: the destination may already own a resource. Release or otherwise correctly dispose of that old ownership before adopting the incoming handle. Define self-move behavior and test it. In this exercise, self-move preserves ownership.

**Sources:** [cppreference — move constructor](https://en.cppreference.com/w/cpp/language/move_constructor.html) · [cppreference — unique_ptr ownership model](https://en.cppreference.com/w/cpp/memory/unique_ptr.html)

### quiz:mcq: Your guard contract says a moved-from guard owns nothing. Which move-constructor implementation strategy fits that contract?
@id: transfer-and-empty

- [ ] Copy the handle and leave the source unchanged
- [x] Take the source handle and replace its stored handle with the empty sentinel
- [ ] Release the source resource and copy its former handle

> Transfer responsibility without releasing the incoming resource. Emptying the source prevents its destructor from releasing that resource again.

### quiz:mcq: Destination owns handle A; source owns handle B. After move assignment, destination should own B and source should be empty. What must also happen?
@id: move-assignment-old-owner

- [x] A's ownership must be disposed of correctly, without leaking or releasing B twice
- [ ] A must remain live without an owner
- [ ] Both wrappers must now release B at destruction

> Move assignment replaces an existing state. Handle the destination's old resource as well as the source's transferred resource.

### section: Resource safety is not a transaction

Suppose a service holds a lock while it appends a record and updates a lookup table. If the second update throws, the lock guard still releases the lock. That alone does not undo the first update.

The **basic exception guarantee** preserves invariants and prevents leaks, while allowing changed state. The **strong guarantee** makes a failed operation leave the relevant state unchanged. A **nonthrowing guarantee** means no exception escapes the operation. These are contracts to establish, not consequences of adding a destructor.

For a strong guarantee, one possible design is to prepare a candidate state independently, then commit through an operation proven not to throw. Copy cost, memory use, synchronization, and external side effects may make this unsuitable. State the boundary of the guarantee before proposing rollback.

**Sources:** [cppreference — exception safety guarantees](https://en.cppreference.com/w/cpp/language/exceptions.html#Exception_safety) · [Core Guidelines — error handling](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-errors)

### quiz:mcq: A function releases its lock after failure, but leaves a record without the lookup entry required by its invariant. Which claim is supported?
@id: cleanup-is-not-invariant

- [ ] RAII proves the strong exception guarantee
- [ ] Releasing the lock proves the basic exception guarantee
- [x] Lock cleanup succeeded, but the broken invariant prevents claiming even the basic guarantee

> Leak prevention alone is insufficient. The basic guarantee also requires preserved invariants; the strong guarantee additionally requires unchanged state on failure.

### quiz:scenario: You propose preparing a replacement state and then swapping it into place for the strong guarantee. Which assumptions need verification? Select all that apply.
@id: transactional-assumptions

- [x] Preparation cannot mutate the original state before success
- [x] The commit operation cannot throw
- [x] External effects and concurrent observers are covered by the stated contract
- [ ] Every swap in every C++ type is automatically nonthrowing

> The guarantee depends on isolation before commit and a safe commit boundary. External effects and observers can invalidate an otherwise plausible design.

### section: Interview exercise — defend the design

A service updates a record list and an index under a mutex. Index insertion can throw. The invariant requires every record to have an index entry. Explain what a lock guard solves, why the naive two-step update is insufficient, and propose a failure-safe strategy.

**Self-assessment rubric:** name the invariant and ownership; trace the exception path; define the promised guarantee; identify each potentially throwing operation; justify rollback or prepare/commit; discuss copying cost and concurrent visibility. An answer that says only “use RAII” misses the state-consistency problem. The practice section includes a worked discussion to compare after you try.

Prefer standard owners in ordinary application types. A `std::vector` member already owns its storage; a `std::unique_ptr` with a suitable deleter may adapt a C resource. A custom guard is appropriate when its narrow contract provides something those owners do not. Explain the reason rather than assuming custom code is more senior.

**Sources:** [cppreference — unique_ptr custom deleters](https://en.cppreference.com/w/cpp/memory/unique_ptr.html) · [Core Guidelines — Rule of Zero](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-zero)
