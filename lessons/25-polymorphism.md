---
id: polymorphism
title: "Inheritance, polymorphism, and interfaces"
order: 14
revision: curriculum-v1
layout: interleaved
quiz_policy: objective-coverage
caps: extended
objectives:
  - Use public inheritance for substitutable variation with virtual, override, and final.
  - Trace dynamic dispatch, const matching, construction-time calls, and handler ordering by hand.
  - Diagnose hiding, slicing, unsuitable-base deletion, default-argument binding, and reuse-only inheritance.
  - Defend composition-versus-inheritance, small interfaces, and borrow-versus-own choices with ownership and destruction evidence.
  - Add two storage implementations behind one small interface tested by one behavioral contract (Project D).
---

## L1

### section: Public inheritance promises substitution

A base class names what a family shares. A derived class names its base after a colon: `struct ExpressPricer : Pricer` reads as "an ExpressPricer is a Pricer, plus its own behavior". Public inheritance promises substitutability: a derived object is usable wherever a base is expected, or the inheritance is wrong.

```cpp
struct Pricer {
    virtual int quote(int weight) const {
        if (weight <= 0) return 0;
        if (weight <= 5) return 4;
        return 9;
    }
    virtual ~Pricer() = default;
};
struct ExpressPricer : Pricer {
    int quote(int weight) const override {
        return 2 * Pricer::quote(weight);
    }
};
void charge(const Pricer& p) {
    std::cout << p.quote(6) << '\n';
}
```

Calling `charge` with an `ExpressPricer` prints `18`: the express quote doubles the base band-9 fee. The weights 0, 5, and 6 are the fixed probe inputs everywhere in this topic: they sit on the fee-band boundaries.

**Sources:** [cppreference — derived class](https://en.cppreference.com/w/cpp/language/derived_class) · [LearnCpp — basic inheritance in C++](https://www.learncpp.com/cpp-tutorial/basic-inheritance-in-c/)

### quiz:mcq: charge() takes a const Pricer&. Passing an ExpressPricer is sound because
@id: l1-inheritance-substitutes
- [x] public inheritance promises the derived object works wherever the base is expected
- [ ] the derived object converts to a base copy that keeps both behaviors
- [ ] a reference re-checks the contract at runtime before each call
> explanation: Substitutability is the promise: a public derived object honors the base contract through a base handle.

### section: Bases build before the derived body

Construction runs base first, then derived. The base subobject is fully built before the derived constructor body starts, so derived setup may rely on base state. Destruction reverses this order, a mirror this topic returns to in U3.

```cpp
struct Pricer {
    Pricer() { std::cout << "base\n"; }
    virtual ~Pricer() { std::cout << "unbase\n"; }
};
struct ExpressPricer : Pricer {
    ExpressPricer() { std::cout << "derived\n"; }
    ~ExpressPricer() override { std::cout << "underived\n"; }
};
```

Building an `ExpressPricer` prints `base` first, then `derived`. The initializer list (topic 06) selects how members start, but the base-then-derived order itself is fixed by the language.

**Sources:** [cppreference — constructor](https://en.cppreference.com/w/cpp/language/constructor) · [cppreference — derived class](https://en.cppreference.com/w/cpp/language/derived_class)

### quiz:predict: What does building one ExpressPricer print first?
@id: l1-base-builds-first
```cpp
ExpressPricer e;
```
- [ ] derived, because the named type constructs first
- [x] base, because the base subobject constructs before the derived body
- [ ] unbase, because destruction messages come first
> explanation: Construction runs base first, then derived; destruction mirrors it later.

### section: Destruction runs in reverse

Destruction reverses construction: the derived destructor body runs first, then members die in reverse declaration order (topic 06 scope-exit destruction), then the base destructor runs last. Every scope exit follows this order, including early returns.

```cpp
{ ExpressPricer e; }
```

When `e` dies at the closing brace, the program prints `underived` first, then `unbase`. Read any lifetime trace outside-in for construction, inside-out for destruction, and the two orders always agree.

**Sources:** [cppreference — destructor](https://en.cppreference.com/w/cpp/language/destructor) · [cppreference — derived class](https://en.cppreference.com/w/cpp/language/derived_class)

### quiz:predict: What prints when e dies at the closing brace?
@id: l1-derived-dies-first
```cpp
{ ExpressPricer e; }
```
- [x] underived, because destruction reverses construction order
- [ ] base, because construction order repeats at destruction
- [ ] derived, because the named type also dies first
> explanation: Destruction reverses construction: derived body first, base last.

### section: protected shares downward only

`private` closes a member to everyone outside the class. `protected` opens it one step: derived classes may use it, but outside callers still may not. Public inheritance keeps these doors exactly as the base hung them.

```cpp
struct Pricer {
protected:
    int band(int weight) const {
        if (weight <= 0) return 0;
        if (weight <= 5) return 4;
        return 9;
    }
};
struct ExpressPricer : Pricer {
public:
    int quote(int weight) const { return 2 * band(weight); }
};
```

The derived `quote` may call `band`, because a derived member stands inside the family. An outside function calling `band` is refused: protection reaches down the hierarchy, never out to callers.

**Sources:** [cppreference — member access control](https://en.cppreference.com/w/cpp/language/access) · [LearnCpp — inheritance and access specifiers](https://www.learncpp.com/cpp-tutorial/inheritance-and-access-specifiers/)

### quiz:mcq: An outside function calls express.band(6). The compiler
@id: l1-protected-shares-down
- [x] refuses it, because band is protected and the caller is outside the family
- [ ] accepts it, because public inheritance opens every member
- [ ] accepts it, because the object is really an ExpressPricer
> explanation: protected opens the member to derived classes only, never to outside callers.

### section: virtual enables, override checks, final closes

Three words split the dispatch job. `virtual` on the base function enables dynamic dispatch: the choice happens at runtime. `override` on the derived function asks the compiler to check the signature match at compile time. `final` closes a function (or a whole class) against further overriding.

```cpp
struct Pricer {
    virtual int quote(int weight) const;
    virtual ~Pricer() = default;
};
struct ExpressPricer : Pricer {
    int quote(int weight) const override;
};
struct FlatPricer final : Pricer {
    int quote(int weight) const override;
};
```

Without `virtual`, the call locks to the declared type early and every override is silently ignored. With it, a new pricer added next month works through every existing base handle unchanged.

**Sources:** [cppreference — virtual functions](https://en.cppreference.com/w/cpp/language/virtual) · [cppreference — override specifier](https://en.cppreference.com/w/cpp/language/override)

### quiz:matching: Match each word to its job
@id: l1-virtual-override-final
- `virtual` => enables the choice at runtime from the real object
- `override` => asks the compiler to check the signature match
- `final` => closes the function against further overriding
> explanation: The three words split the jobs: enable the dispatch, check the match, close the door.

### section: Borrow the whole object through a base handle

A base reference (`const Pricer&`) or base pointer (`const Pricer*`) borrows the object whole: the dynamic type survives, so virtual calls still reach the derived behavior. Borrowing is always preferred over copying the base part out.

```cpp
ExpressPricer e;
const Pricer& r = e;
const Pricer* p = &e;
```

Both `r.quote(6)` and `p->quote(6)` print `18`: two handles, one whole `ExpressPricer`, no copy taken. This is the topic-03 reference at full strength: a second name bound to the same live object.

**Sources:** [cppreference — virtual functions](https://en.cppreference.com/w/cpp/language/virtual) · [LearnCpp — virtual functions](https://www.learncpp.com/cpp-tutorial/virtual-functions/)

### quiz:predict: What does this print?
@id: l1-borrow-through-base
```cpp
const Pricer& r = e;
const Pricer* p = &e;
std::cout << r.quote(6) << p->quote(6) << '\n';
```
- [x] 1818, because both handles borrow the same whole ExpressPricer
- [ ] 99, because handles see only the declared Pricer part
- [ ] 918, because a pointer dispatches but a reference does not
> explanation: Both handles borrow the same whole object, so both quotes dispatch to it.

### section: The declared type and the runtime object can differ

The static type is the declared type of a handle: it governs every non-virtual call. The dynamic type is the runtime object behind the handle: it governs every virtual call. One handle, two answers, split exactly on virtuality.

```cpp
struct Pricer {
    virtual int quote(int w) const { /* bands */ return 9; }
    std::string tag() const { return "pricer"; }
    virtual ~Pricer() = default;
};
struct ExpressPricer : Pricer {
    int quote(int w) const override { return 2 * Pricer::quote(w); }
    std::string tag() const { return "express"; }
};
```

Through `const Pricer& r` bound to an express object, `r.tag()` returns `"pricer"` (static type decides: `tag` is not virtual) while `r.quote(6)` returns `18` (dynamic type decides: `quote` is virtual).

**Sources:** [cppreference — virtual functions](https://en.cppreference.com/w/cpp/language/virtual) · [cppreference — derived class](https://en.cppreference.com/w/cpp/language/derived_class)

### quiz:predict: r binds an ExpressPricer. What does this print?
@id: l1-static-vs-dynamic
```cpp
const Pricer& r = e;
std::cout << r.tag() << ' ' << r.quote(6) << '\n';
```
- [x] pricer 18, because tag follows the declared type and quote follows the object
- [ ] express 18, because the object is really an ExpressPricer
- [ ] pricer 9, because the declared type governs every call
> explanation: Non-virtual tag follows the declared type; virtual quote follows the runtime object.

### section: Copying through a base value cuts the derived part

Slicing is the cut that copying a derived object through a base value performs: only the base part is copied, and the derived behavior is gone from the copy. Pass base references or base pointers instead of base values, and the object stays whole.

```cpp
void receipt(Pricer p) { std::cout << p.quote(6) << '\n'; }
ExpressPricer e;
receipt(e);
```

This prints `9`, not `18`: the parameter `p` is a plain `Pricer` copy, sliced at the call boundary. The fix is one character class wide: take `const Pricer&` and the same call prints `18`.

**Sources:** [LearnCpp — object slicing](https://www.learncpp.com/cpp-tutorial/object-slicing/) · [cppreference — derived class](https://en.cppreference.com/w/cpp/language/derived_class)

### quiz:predict: What does receipt(e) print?
@id: l1-slicing-cuts-derived
```cpp
void receipt(Pricer p) { std::cout << p.quote(6) << '\n'; }
ExpressPricer e;
receipt(e);
```
- [x] 9, because the by-value copy keeps only the Pricer part
- [ ] 18, because the copy carries the full ExpressPricer
- [ ] It is refused, because abstract-shaped copies cannot compile
> explanation: Copying into a base value slices; borrow with a reference instead.

### section: A base with virtual functions needs a virtual destructor

A virtual destructor makes deletion through a base pointer destroy the whole derived object: derived body first, then the base. Without one, deleting a derived object through a base pointer is undefined behavior — never a mere missing log line, never a leak to measure. Guideline C.127 states the rule: a class with a virtual function needs a virtual or protected destructor.

```cpp
struct Pricer {
    static int live;
    Pricer() { ++live; }
    virtual ~Pricer() { --live; }
};
int Pricer::live = 0;
struct ExpressPricer : Pricer {};
```

After `Pricer* p = new ExpressPricer{}; delete p;`, `live` reads `0`: both destructors ran. Had the destructor been non-virtual, the program would have no meaning to observe — classify it, never run it.

**Sources:** [C++ Core Guidelines — C.127](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c127-a-class-with-a-virtual-function-should-have-a-virtual-or-protected-destructor) · [cppreference — destructor](https://en.cppreference.com/w/cpp/language/destructor)

### quiz:mcq: After delete through the base pointer, live reads
@id: l1-virtual-destructor-cleans
- [x] 0, because the virtual destructor destroys the whole derived object
- [ ] 1, because the derived destructor is skipped but the base runs
- [ ] 2, because both destructors increment instead of releasing
> explanation: A virtual base destructor destroys the whole derived object, then the count returns to zero.

### section: An abstract class names a contract nobody can build yet

A pure virtual function (`= 0`) declares an operation with no implementation: whoever inherits must supply it. A class with at least one pure virtual function is abstract: the compiler refuses to build it directly, which guarantees nobody forgets an implementation. Project D's storage interface in Practice is one abstract class; custom error hierarchies are another shape of the same tool.

```cpp
struct Shape {
    virtual double area() const = 0;
    virtual ~Shape() = default;
};
struct Circle : Shape {
    double r{};
    Circle(double v) : r(v) {}
    double area() const override { return 3.14 * r * r; }
};
```

`Shape s;` is refused, while `Circle c{1.0};` builds and `c.area()` returns `3.14`. A derived class that leaves any `= 0` unimplemented stays abstract too, until the last gap is filled.

**Sources:** [cppreference — abstract classes](https://en.cppreference.com/w/cpp/language/abstract_class) · [LearnCpp — pure virtual functions and interfaces](https://www.learncpp.com/cpp-tutorial/pure-virtual-functions-abstract-base-classes-and-interface-classes/)

### quiz:mcq: Shape s; is
@id: l1-abstract-needs-concrete
- [x] refused, because an abstract type with unimplemented operations cannot be built
- [ ] accepted, because pure virtual functions gain a default body
- [ ] accepted, because only pointers to abstract types are restricted
> explanation: The compiler refuses direct abstract objects; inherit and implement every pure function first.

## L2

### section: Trace dispatch through a reference

Read a dispatch trace in three steps: name the handle's declared type, name the object behind it, then pick virtual from the object and non-virtual from the handle. The boundary weights 0, 5, and 6 keep every trace honest: middle values pass under either band reading.

```cpp
ExpressPricer e;
const Pricer& r = e;
std::cout << r.quote(0) << r.quote(5) << r.quote(6) << '\n';
```

The express quote doubles each band fee: weight 0 costs 0, weight 5 costs 4 doubled to 8, weight 6 costs 9 doubled to 18. Predict `08818` before running: cover the line, guess, then check.

**Sources:** [cppreference — virtual functions](https://en.cppreference.com/w/cpp/language/virtual) · [LearnCpp — virtual functions](https://www.learncpp.com/cpp-tutorial/virtual-functions/)

### quiz:predict: What does the boundary trace print?
@id: l2-dispatch-through-reference
```cpp
ExpressPricer e;
const Pricer& r = e;
std::cout << r.quote(0) << r.quote(5) << r.quote(6) << '\n';
```
- [x] 0818, because each band fee doubles through the derived quote
- [ ] 049, because the handle sees only the base bands
- [ ] 081818, because each call prints twice
> explanation: The reference borrows the whole express object, so every quote doubles its band fee.

### section: An owning pointer still dispatches through borrows

Ownership and borrowing are separate jobs (topic 11): exactly one `unique_ptr` owns each dynamic object, while plain references borrow it for single calls. Dispatch does not care who owns: the borrow still reaches the runtime object.

```cpp
auto owned = std::make_unique<ExpressPricer>();
const Pricer& r = *owned;
std::cout << r.quote(6) << '\n';
```

This prints `18`. The owner holds the lifetime; the reference holds nothing and dispatches everything. Factories in this topic return `unique_ptr` to a base type, and every reader borrows through a base reference.

**Sources:** [cppreference — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr) · [cppreference — virtual functions](https://en.cppreference.com/w/cpp/language/virtual)

### quiz:predict: What does the owned-object trace print?
@id: l2-owned-pointer-dispatches
```cpp
auto owned = std::make_unique<ExpressPricer>();
const Pricer& r = *owned;
std::cout << r.quote(6) << '\n';
```
- [x] 18, because the borrow dispatches to the owned express object
- [ ] 9, because unique ownership hides the derived type
- [ ] It leaks, because no delete appears
> explanation: The owner holds the lifetime and cleans up; the borrow dispatches to the runtime object.

### section: const is part of the signature

`const` on a member function is not decoration: it is part of the signature the compiler matches. A derived function that drops `const` does not override — it hides, adding an unrelated overload while the base version keeps answering base-typed calls. Spelling `const` exactly, plus `override`, turns a silent hide into a compile-time check.

```cpp
struct ExpressPricer : Pricer {
    int quote(int weight) { return 2 * Pricer::quote(weight); }
};
ExpressPricer e;
const Pricer& r = e;
std::cout << r.quote(6) << '\n';
```

This prints `9`: through a const handle only the base `quote` is visible, because the non-const impostor never overrode anything. The repair is two words: restore `const`, add `override`.

**Sources:** [cppreference — override specifier](https://en.cppreference.com/w/cpp/language/override) · [cppreference — virtual functions](https://en.cppreference.com/w/cpp/language/virtual)

### quiz:predict: What does the mismatched trace print?
@id: l2-const-must-match
```cpp
struct ExpressPricer : Pricer {
    int quote(int weight) { return 2 * Pricer::quote(weight); }
};
const Pricer& r = e;
std::cout << r.quote(6) << '\n';
```
- [x] 9, because the non-const member hides instead of overriding
- [ ] 18, because the name matches so the override holds
- [ ] It is refused, because hiding never compiles
> explanation: const differs, so this is a new unrelated function; the base quote answers instead.

### section: Non-virtual calls lock to the declared type

A non-virtual member call is resolved once, from the handle's declared type, and never revisits the decision at runtime. Name hiding does not change this: a derived function with the same name simply shadows the base one for derived-typed callers.

```cpp
const Pricer& r = e;
std::cout << r.tag() << '\n';
```

Through a base handle this prints `pricer`, even though the object is an `ExpressPricer` whose own `tag` would return `"express"`. If a behavior must vary, it must be virtual; a non-virtual function is a promise that one implementation fits all.

**Sources:** [cppreference — virtual functions](https://en.cppreference.com/w/cpp/language/virtual) · [LearnCpp — virtual functions](https://www.learncpp.com/cpp-tutorial/virtual-functions/)

### quiz:predict: What does the non-virtual trace print?
@id: l2-nonvirtual-locks-early
```cpp
ExpressPricer e;
const Pricer& r = e;
std::cout << r.tag() << '\n';
```
- [x] pricer, because a non-virtual call locks to the declared type
- [ ] express, because the object behind the handle decides
- [ ] It is refused, because tag is shadowed
> explanation: Non-virtual tag is resolved from the declared type once; only virtual calls revisit at runtime.

### section: Builders and destroyers dispatch to the static type

While a base constructor runs, the derived part does not exist yet; while a base destructor runs, it is already gone. So virtual calls from constructors and destructors dispatch to the static type under construction — never to a not-yet-built or already-destroyed derived override.

```cpp
struct Pricer {
    Pricer() { std::cout << quote(6) << '\n'; }
    virtual int quote(int w) const { /* bands */ return 9; }
    virtual ~Pricer() = default;
};
```

Building an `ExpressPricer` prints `9`: the base constructor's `quote` reaches the base implementation, not the express doubling. Keep constructors and destructors to fully-built-state work; never lean on overrides from inside them.

**Sources:** [cppreference — virtual functions](https://en.cppreference.com/w/cpp/language/virtual) · [cppreference — constructor](https://en.cppreference.com/w/cpp/language/constructor)

### quiz:predict: Building an ExpressPricer prints what from the base constructor?
@id: l2-construction-uses-static
```cpp
struct Pricer {
    Pricer() { std::cout << quote(6) << '\n'; }
    virtual int quote(int w) const { return 9; }
};
ExpressPricer e;
```
- [x] 9, because construction-time calls use the static type under construction
- [ ] 18, because the object will be an ExpressPricer
- [ ] Nothing, because virtual calls from constructors are refused
> explanation: The derived part does not exist yet, so the call reaches the base implementation.

### section: Probe downward with dynamic_cast

Sometimes a base handle must ask "are you really an ExpressPricer?" — `dynamic_cast` is that probe, and this hierarchy's only cast. It needs a polymorphic base (at least one virtual function, already true here). For pointers, a mismatch reports `nullptr` instead of guessing.

```cpp
Pricer plain;
Pricer* a = &e;
Pricer* b = &plain;
auto* yes = dynamic_cast<ExpressPricer*>(a);
auto* no = dynamic_cast<ExpressPricer*>(b);
std::cout << (yes != nullptr) << (no == nullptr) << '\n';
```

This prints `11`: the first probe succeeds, the second reports a mismatch. A successful probe is permission to use the derived interface — nothing more; reaching for casts where a virtual function fits is a design smell for L4.

**Sources:** [cppreference — dynamic_cast](https://en.cppreference.com/w/cpp/language/dynamic_cast) · [LearnCpp — dynamic casting](https://www.learncpp.com/cpp-tutorial/dynamic-casting/)

### quiz:predict: What does the probe trace print?
@id: l2-dynamic-cast-probes
```cpp
auto* yes = dynamic_cast<ExpressPricer*>(a);
auto* no = dynamic_cast<ExpressPricer*>(b);
std::cout << (yes != nullptr) << (no == nullptr) << '\n';
```
- [x] 11, because only the handle to a real ExpressPricer probes clean
- [ ] 10, because a failed probe throws instead of reporting
- [ ] 00, because casts from a base pointer never succeed
> explanation: The pointer probe returns nullptr on mismatch; success is permission, not a substitute for dispatch.

### section: Errors travel by reference through a hierarchy

Custom error hierarchies live in this topic, not in topic 10: a domain error derives from `std::runtime_error`, and finer errors derive further. Errors travel by thrown object and are caught read-only (topic 10's catch-by-const-reference rule), which also preserves the dynamic type for virtual helpers.

```cpp
struct ParcelError : std::runtime_error {
    ParcelError(const std::string& m) : std::runtime_error(m) {}
    virtual int code() const { return 1; }
    virtual ~ParcelError() = default;
};
struct OverweightError : ParcelError {
    OverweightError(const std::string& m) : ParcelError(m) {}
    int code() const override { return 2; }
};
try {
    throw OverweightError{"too heavy"};
} catch (const ParcelError& e) {
    std::cout << e.what() << ' ' << e.code() << '\n';
}
```

This prints `too heavy 2`: the message survives, and `code` dispatches to the derived override. Catching the same throw by value (`catch (ParcelError e)`) would slice the dynamic type and print `too heavy 1` — the exact slicing cut of U8, now inside error handling.

**Sources:** [cppreference — try/catch](https://en.cppreference.com/w/cpp/language/try_catch) · [cppreference — runtime_error](https://en.cppreference.com/w/cpp/error/runtime_error)

### quiz:predict: What does the const-reference catch print?
@id: l2-errors-travel-by-reference
```cpp
try {
    throw OverweightError{"too heavy"};
} catch (const ParcelError& e) {
    std::cout << e.what() << ' ' << e.code() << '\n';
}
```
- [x] too heavy 2, because the reference keeps the dynamic error type
- [ ] too heavy 1, because the handler names the base type
- [ ] too heavy 0, because thrown objects lose their message
> explanation: Catching by const reference preserves the dynamic type, so code dispatches to the derived override.

### section: Order handlers from most derived to least

The first matching handler wins: a `catch (const ParcelError&)` also matches an `OverweightError`, so a derived handler placed after its base handler is dead on arrival. List handlers most-derived first, most-general last, and never lead with `catch (...)`, which swallows everything including the specific diagnoses below it.

```cpp
try {
    throw OverweightError{"too heavy"};
} catch (const OverweightError& e) {
    std::cout << "over\n";
} catch (const ParcelError& e) {
    std::cout << "parcel\n";
} catch (const std::runtime_error& e) {
    std::cout << "runtime\n";
}
```

This prints `over`: the first match answers and the rest stand down. Swap the first two handlers and the same throw prints `parcel` — the derived diagnosis lost without a single line of logic changing.

**Sources:** [cppreference — try/catch](https://en.cppreference.com/w/cpp/language/try_catch) · [cppreference — throw](https://en.cppreference.com/w/cpp/language/throw)

### quiz:ordering: Put the handlers in working order
@id: l2-order-handlers-derived-first
1. Catch OverweightError before ParcelError
2. Catch ParcelError before std::runtime_error
3. Catch std::runtime_error before catch(...)
> explanation: The first matching handler wins, so the most derived type goes first.

## L3

### section: A dropped const silently hides the base function

This is the most common hierarchy defect in practice: the derived signature differs by one `const`, the compiler sees an unrelated overload, base-typed callers keep running the base version, and everything compiles cleanly. No warning is owed — the code is legal, just wrong.

```cpp
struct ExpressPricer : Pricer {
    int quote(int weight) { return 2 * Pricer::quote(weight); }
};
const Pricer& r = e;
std::cout << r.quote(6) << '\n';
```

The trace prints `9` while the author expected `18`. The repair is mechanical: spell the signature exactly (`const` included) and write `override`, so any future drift fails at compile time instead of at the customer.

**Sources:** [cppreference — override specifier](https://en.cppreference.com/w/cpp/language/override) · [cppreference — virtual functions](https://en.cppreference.com/w/cpp/language/virtual)

### quiz:bugspot: The author expected 18 but sees 9. The defect is
@id: l3-const-mismatch-hides
```cpp
struct ExpressPricer : Pricer {
    int quote(int weight) { return 2 * Pricer::quote(weight); }
};
const Pricer& r = e;
std::cout << r.quote(6) << '\n';
```
- [x] a dropped const, so the member hides instead of overriding the base quote
- [ ] a missing virtual, so the base call cannot reach any derived code
- [ ] slicing, because r binds the object by value
> explanation: const differs, so this is a new function; restore const and add override to lock the match.

### section: A typo without override adds a ghost function

A misspelled member name without `override` is not an error: it is a brand-new virtual function that nobody calls, while the intended base version keeps answering. `override` exists exactly for this moment — with it, the same typo fails at compile time, pointing at the broken line.

```cpp
struct ExpressPricer : Pricer {
    int qoute(int weight) const { return 0; }
};
ExpressPricer e;
const Pricer& r = e;
std::cout << r.quote(6) << '\n';
```

The trace prints `9`: the ghost `qoute` never runs. Adding `override` to the typo'd line converts the silent ghost into a compile error; fixing the spelling to `quote` with `override` prints `18`. Guideline C.128 states the habit: a virtual function should specify exactly one of `virtual`, `override`, or `final`.

**Sources:** [C++ Core Guidelines — C.128](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c128-virtual-functions-should-specify-exactly-one-of-virtual-override-or-final) · [cppreference — override specifier](https://en.cppreference.com/w/cpp/language/override)

### quiz:bugspot: The trace prints 9. The defect is
@id: l3-typo-without-override
```cpp
struct ExpressPricer : Pricer {
    int qoute(int weight) const { return 0; }
};
const Pricer& r = e;
std::cout << r.quote(6) << '\n';
```
- [x] a misspelled name without override, adding a ghost nobody calls
- [ ] a missing const, hiding the base quote from const handles
- [ ] a sliced copy, cutting the derived part at the call
> explanation: Without override the typo compiles as a new function; with override it fails loudly at the broken line.

### section: A new signature hides every base overload of that name

A derived declaration with the same function name but a different parameter list hides all base functions of that name — it does not add an overload beside them. Base-typed callers are unaffected (they never look at the derived scope), but derived-typed callers lose the base spellings silently.

```cpp
struct ExpressPricer : Pricer {
    int quote(double weight) const { return 99; }
};
ExpressPricer e;
std::cout << e.quote(6) << '\n';
```

This prints `99`: `6` converts to `double` and the hiding overload answers. The repair matches the base signature exactly (`int`, `const`, `override`); leaving the hiding overload in place invites every future caller to convert silently.

**Sources:** [cppreference — derived class](https://en.cppreference.com/w/cpp/language/derived_class) · [cppreference — virtual functions](https://en.cppreference.com/w/cpp/language/virtual)

### quiz:bugspot: The trace prints 99. The defect is
@id: l3-new-signature-hides
```cpp
struct ExpressPricer : Pricer {
    int quote(double weight) const { return 99; }
};
ExpressPricer e;
std::cout << e.quote(6) << '\n';
```
- [x] a new parameter type, hiding the base quote behind a converting overload
- [ ] slicing, because e was copied into a base temporary
- [ ] a missing virtual, locking the call to the base bands
> explanation: Same name with different parameters hides; match the base signature exactly to override.

### section: Deleting through an unsuitable base has no meaning

A base class with virtual functions but a non-virtual destructor cannot be deleted through polymorphically: `delete` on a base pointer to a derived object is undefined behavior. The derived part may never be destroyed, resources may leak, or anything else may happen — the program has no meaning to observe, so never run this shape "to see what happens". Classify it under Guideline C.127 and repair it by making the base destructor virtual.

```cpp
struct FlatBase {
    virtual int quote(int w) const { return 9; }
    ~FlatBase() {} // no virtual: unsuitable for deletion
};
FlatBase* p = new FlatBase{};
delete p;
```

Deleting a plain `FlatBase` through its own type is defined; pointing that same pointer type at a derived object and deleting would not be. The one-line habit — `virtual ~Pricer() = default;` on every base — removes the entire defect class.

**Sources:** [C++ Core Guidelines — C.127](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c127-a-class-with-a-virtual-function-should-have-a-virtual-or-protected-destructor) · [cppreference — destructor](https://en.cppreference.com/w/cpp/language/destructor)

### quiz:mcq: A base has virtual functions but a non-virtual destructor. Deleting a derived object through a base pointer is
@id: l3-unsuitable-base-deletes
- [x] undefined behavior: the program has no meaning to observe, so never run this shape
- [ ] a measurable leak equal to the derived part, safe to observe in a test
- [ ] safe whenever the derived class adds no data members of its own
- [ ] safe whenever the program exits immediately after the delete
> explanation: Guideline C.127 covers it: classify the shape, never execute it; make the base destructor virtual.

### section: A by-value parameter slices at the call boundary

Slicing rarely announces itself: the call compiles, the program runs, and every quote quietly returns base numbers. Whenever a base-typed parameter takes over from a derived argument, read the parameter list first — a missing `&` is the whole defect.

```cpp
void receipt(Pricer p) { std::cout << p.quote(6) << '\n'; }
ExpressPricer e;
receipt(e);
```

The trace prints `9`. The repair changes the parameter to `const Pricer&`, and the identical call prints `18`. Note what does NOT repair it: probing with `dynamic_cast` at the call site still receives a sliced copy — casts recover types, never amputated parts.

**Sources:** [LearnCpp — object slicing](https://www.learncpp.com/cpp-tutorial/object-slicing/) · [cppreference — derived class](https://en.cppreference.com/w/cpp/language/derived_class)

### quiz:bugspot: The trace prints 9 but must print 18. The repair is
@id: l3-value-parameter-slices
```cpp
void receipt(Pricer p) { std::cout << p.quote(6) << '\n'; }
ExpressPricer e;
receipt(e);
```
- [x] take const Pricer&, so the call borrows the whole object
- [ ] probe with dynamic_cast inside receipt, recovering the express part
- [ ] mark receipt virtual, dispatching the parameter back to derived
> explanation: The parameter copy slices; borrowing keeps the object whole. Casts cannot regrow a cut part.

### section: Default arguments bind to the declared type

A default argument is filled in from the handle's static type, while the function body is picked from the runtime object. An override that redefines a default therefore splits the call in two: the base default with the derived body. Never redefine an inherited default argument — inherit it unchanged.

```cpp
struct Pricer {
    virtual int quote(int w, bool rush = false) const {
        int f = (w <= 0) ? 0 : (w <= 5) ? 4 : 9;
        return rush ? 2 * f : f;
    }
    virtual ~Pricer() = default;
};
struct ExpressPricer : Pricer {
    int quote(int w, bool rush = true) const override {
        int f = (w <= 0) ? 0 : (w <= 5) ? 4 : 9;
        return rush ? 2 * f : f;
    }
};
const Pricer& r = e;
std::cout << r.quote(6) << '\n';
```

This prints `9`: `rush` defaulted to `false` from the declared `Pricer`, then the derived body doubled nothing. The identical call through an `ExpressPricer` handle would print `18` — same object, different static type, different answer.

**Sources:** [cppreference — default arguments](https://en.cppreference.com/w/cpp/language/default_arguments) · [cppreference — virtual functions](https://en.cppreference.com/w/cpp/language/virtual)

### quiz:predict: r is const Pricer& to an ExpressPricer. The trace prints
@id: l3-defaults-bind-static
```cpp
const Pricer& r = e;
std::cout << r.quote(6) << '\n';
```
- [x] 9, because the default comes from the declared type while the body is derived
- [ ] 18, because the override redefines the default to true
- [ ] It is refused, because redefining a default never compiles
> explanation: Defaults bind statically, bodies dispatch dynamically; never redefine an inherited default.

### section: Reuse alone never justifies public inheritance

Inheritance is a substitutability promise, not a code-sharing shortcut. When a new type merely wants the storage or helpers of an existing one — with no caller needing it to BE that type — inheriting publicly lies to every reader and exposes the whole base interface by accident. Hold the reused piece as a member (topic 05 composition) and add a free function for the new behavior.

```cpp
struct PriceList {
    std::vector<int> weights; // reuse by holding, not by being
};
int manifest_total(const PriceList& list);
```

`PriceList` reuses `vector` without becoming one: no caller can pass it where a vector is expected, and no vector member leaks into its interface. Ask the one deciding question: must a caller use this object AS the base? A "no" ends the inheritance discussion.

**Sources:** [cppreference — derived class](https://en.cppreference.com/w/cpp/language/derived_class) · [LearnCpp — basic inheritance in C++](https://www.learncpp.com/cpp-tutorial/basic-inheritance-in-c/)

### quiz:scenario: A price list needs a manifest total over stored weights. It currently inherits publicly from vector<int>. The sound shape is
@id: l3-reuse-alone-misuses
- [x] hold a vector member and add a free manifest_total function
- [ ] keep the inheritance and mark the new function virtual
- [ ] inherit from vector privately and re-export every member used
> explanation: No caller needs a price list to BE a vector, so reuse alone never justifies the inheritance.

### section: A derived object must honor what the base accepts

Substitution is behavioral, not just syntactic: matching signatures is necessary but not sufficient. A derived override that refuses inputs the base accepts — returning a shrug value, skipping the work, or failing outright — breaks every caller written against the base contract. Fix the behavior to honor the contract; documenting the refusal keeps the lie and moves it.

```cpp
struct CappedPricer : Pricer {
    int quote(int w) const override {
        if (w > 5) return 0; // refuses what the base prices at 9
        return Pricer::quote(w);
    }
};
```

Overnight batch code charging full fees through a `Pricer` handle silently undercharges every heavy parcel. The defect compiles, dispatches, and passes every signature check — only the contract reading catches it, which is why L4 defends contracts explicitly.

**Sources:** [cppreference — virtual functions](https://en.cppreference.com/w/cpp/language/virtual) · [cppreference — derived class](https://en.cppreference.com/w/cpp/language/derived_class)

### quiz:scenario: Batch code charges through a Pricer handle bound to a CappedPricer and undercharges heavy parcels. The repair is
@id: l3-narrowed-promise-breaks
- [x] honor the band contract for every weight the base accepts
- [ ] document the cap so callers learn to avoid heavy weights
- [ ] probe each object with dynamic_cast before charging
> explanation: A derived object that refuses base-accepted input breaks substitution; fix the behavior, not the callers.

## L4

### section: Let the substitution test decide the shape

Two tools build on existing types. Public inheritance says "this IS the base, honoring its contract for every input". Composition says "this USES the base, exposing only what its own callers need". The substitution test decides: can every caller of the base accept your object without behavior change? A yes earns inheritance; anything else — including "mostly" — earns composition.

```cpp
struct AuditLog {
    const Pricer& watched; // wraps behavior instead of replacing type
    int quote(int w) const {
        int fee = watched.quote(w);
        std::cout << "charged " << fee << '\n';
        return fee;
    }
};
```

`AuditLog` holds a base reference and adds logging around it: no hierarchy disturbed, no contract narrowed, both stores wrappable unchanged. Wrapping behavior is composition's home ground; varying behavior behind a shared contract is inheritance's.

**Sources:** [cppreference — derived class](https://en.cppreference.com/w/cpp/language/derived_class) · [LearnCpp — basic inheritance in C++](https://www.learncpp.com/cpp-tutorial/basic-inheritance-in-c/)

### quiz:scenario: Every store call must also append an audit line. Two stores sit behind one interface. The sound shape is
@id: l4-substitution-decides-shape
- [x] a logger holding a store reference, wrapping each call
- [ ] a logger base class inserted above both stores
- [ ] copying the logging lines into each store implementation
> explanation: Logging wraps behavior instead of replacing type; composition passes the substitution test inheritance fails.

### section: Interfaces cover only real, shared variation

An interface earns its keep when two or more implementations genuinely vary behind it and callers genuinely depend only on the shared part. Every operation added to an interface is a tax on all implementations — present and future — so a small interface that fits every implementer beats a roomy one that fits none exactly.

```cpp
struct IParcelStore {
    virtual void put(int id, int weight) = 0;
    virtual std::optional<int> fee_for(int id) const = 0;
    virtual std::size_t size() const = 0;
    virtual ~IParcelStore() = default;
};
```

Three operations plus the virtual destructor: record a parcel, look up its band fee (absence is normal, so `std::optional` reports it per topic 10), count the records. A proposal adding save, load, and statistics — needed by one store only — stays off the interface and lives on that store. Project D builds exactly this shape in Practice.

**Sources:** [cppreference — abstract classes](https://en.cppreference.com/w/cpp/language/abstract_class) · [LearnCpp — pure virtual functions and interfaces](https://www.learncpp.com/cpp-tutorial/pure-virtual-functions-abstract-base-classes-and-interface-classes/)

### quiz:scenario: A proposal adds save, load, and stats to IParcelStore, but only one store needs them. The sound ruling is
@id: l4-small-interfaces-vary
- [x] keep the interface at three operations; the extras live on that store alone
- [ ] widen the interface now so the second store grows into it later
- [ ] split the extras into three more interfaces every store implements
> explanation: Interfaces cover variation shared by all implementations; one-user extras stay concrete.

### section: Transfer ownership once, borrow everywhere else

Functions take what they need and nothing more (topic 11's borrow-a-T versus own-a-T, applied to hierarchies). A factory that creates a store transfers ownership out through `unique_ptr` to the base type. Every reader borrows through a base reference — const when it only reads. An owning pointer as a parameter means "I am taking your object"; a reference means "I am visiting it".

```cpp
std::unique_ptr<IParcelStore> make_store(char kind);
int manifest_fee(const IParcelStore& store, int id);
```

`make_store` moves ownership exactly once to its caller (topic 11 transfer). `manifest_fee` borrows read-only: it cannot extend the store's life, leak it, or delete it early. Any signature departing from this pair owes its callers a written reason.

**Sources:** [cppreference — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr) · [cppreference — references](https://en.cppreference.com/w/cpp/language/reference)

### quiz:scenario: make_store builds a store; print_report reads it. The sound signatures are
@id: l4-borrow-or-own
- [x] make_store returns unique_ptr to base; print_report takes const base reference
- [ ] both functions take unique_ptr by value, sharing the lifetime
- [ ] make_store returns a raw pointer; print_report deletes it when done
> explanation: Ownership transfers once through the owning pointer; readers borrow read-only.

### section: Project D proves destruction through the base handle

Project D's contract test runs one behavioral suite against both stores and then proves the cleanup: after the owning base pointer dies, a live count must read zero. This is the exit-grade habit — substitution claimed in L1, destruction proved here, both through the same base handle.

```cpp
int main() {
    std::unique_ptr<Pricer> p = std::make_unique<ExpressPricer>();
    std::cout << Pricer::live << '\n';
}
```

The trace prints `1` while the owner lives; when `p` dies at the closing brace, the derived object dies whole and the count returns to `0`. A store that survives its owner, or dies partially, fails the contract — no log-reading required.

**Sources:** [cppreference — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr) · [cppreference — destructor](https://en.cppreference.com/w/cpp/language/destructor)

### quiz:predict: The trace prints 1 while p lives. After p dies, live reads
@id: l4-destruction-proof
```cpp
int main() {
    std::unique_ptr<Pricer> p = std::make_unique<ExpressPricer>();
    std::cout << Pricer::live << '\n';
}
```
- [x] 0, because the derived object dies whole through the base owner
- [ ] 1, because the base owner cannot reach the derived destructor
- [ ] 2, because the owner copies the object before dying
> explanation: The owning base pointer destroys the whole derived object, returning the count to zero.

### section: Name the next variation tool, then stay with interfaces

Variation picked while the program runs — a backend chosen by a flag, a pricer chosen by an order type — belongs to virtual interfaces: the decision happens at runtime from the real object. Variation fixed before the program runs belongs to a later tool: compile-time generic code (templates, topic 16). This topic builds runtime variation only; the compile-time kind is named here once and never used.

```cpp
std::unique_ptr<IParcelStore> make_store(char kind) {
    if (kind == 'm') return std::make_unique<MapStore>();
    return std::make_unique<VectorStore>();
}
```

One flag, two implementations, one contract test over both: the factory in Project D. If the choice were knowable before compilation, the interface would be the wrong tool — that judgment call is the whole of R5.

**Sources:** [cppreference — virtual functions](https://en.cppreference.com/w/cpp/language/virtual) · [cppreference — derived class](https://en.cppreference.com/w/cpp/language/derived_class)

### quiz:mcq: The storage backend is picked at runtime from a flag, and both backends share put, fee lookup, and size. The sound tool is
@id: l4-runtime-picks-interface
- [x] one small interface with two implementations behind it
- [ ] two unrelated classes with matching member names
- [ ] one class with a flag member switching inside every function
> explanation: Runtime-picked backends sharing one contract are exactly what a small interface covers.

### section: Exit drill — read an unseen hierarchy cold

A new hierarchy, never used above: `Notifier` offers `virtual void send(const std::string&) const` plus a virtual destructor; `SmsNotifier` overrides `send`. A dispatcher holds a `const Notifier&` to an `SmsNotifier`; a factory returns `unique_ptr<Notifier>`; a logging helper takes `Notifier` by value. Read it cold with the three exit questions: which type decides each call, who owns each object, and does every substitution hold?

```cpp
void dispatch(const Notifier& n) { n.send("ready"); }
```

`dispatch` sends through SMS dispatch: the virtual call follows the runtime object. The factory transfer is sound: ownership moves once through the owning pointer. The by-value logging helper is the defect: it slices, so it must borrow instead. Static type, dynamic type, ownership, substitution — four answers for any hierarchy, seen or unseen.

**Sources:** [cppreference — virtual functions](https://en.cppreference.com/w/cpp/language/virtual) · [cppreference — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr)

### quiz:scenario: For the Notifier hierarchy above, the correct reading is
@id: l4-exit-unseen-hierarchy
- [x] send dispatches to SMS; the factory transfer is sound; the by-value helper slices and must borrow
- [ ] send runs the base version; the factory leaks; the by-value helper is the only sound part
- [ ] send dispatches to SMS; the factory must return a reference; slicing is safe for small objects
> explanation: Dynamic type drives the virtual call; ownership moves once through the pointer; values cut, references keep.
