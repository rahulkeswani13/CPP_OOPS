---
id: constructors
title: "Construction, destruction, and local lifetime"
order: 6
revision: curriculum-v1
layout: interleaved
quiz_policy: objective-coverage
caps: extended
objectives:
  - Build constructors with initializer lists, overloads, delegation, and explicit markings.
  - Trace construction and destruction order across members, scopes, and early returns.
  - Diagnose uninitialized members, misleading init order, implicit conversions, and dangling references.
  - Defend valid-at-construction designs with a documented normalization policy.
  - Compare aggregate and guarded-class creation with deterministic lifetime prints.
---

## L1

### section: Members can carry their own starting values

A default member initializer is a brace value written at the member declaration, so every constructed object starts from it unless a constructor says otherwise. It is the cheapest way to honor the invariant, the validity condition every public operation must leave intact, because no constructor path can forget it.

```cpp
#include <iostream>
#include <string>
class Parcel {
public:
    int weight{0};
    std::string tag{"S"};
};
int main() {
    Parcel a{};
    std::cout << a.weight << ' ' << a.tag << '\n';
}
```

`Parcel a{};` builds one live object with its own member state, printing `0 S`. The braces mean "build it"; the initializers supply the values. Prefer this over assigning inside the constructor body: assignment first default-builds the member, then overwrites it, which const members and reference members refuse.

**Sources:** [cppreference — constructors](https://en.cppreference.com/w/cpp/language/constructor.html) · [cppreference — data members](https://en.cppreference.com/w/cpp/language/data_members)

### quiz:fillblank: A ____ at the declaration gives every object a starting value no path can forget.
@id: l1-default-member-init
- [x] default member initializer
> explanation: Declaration-site braces run on every construction path, unlike body assignment.

### section: Constructors build objects ready to use

A constructor is the setup routine that runs automatically when an object is created and should establish a usable state. The initializer list is the constructor's member-initialization site, which runs in member declaration order regardless of textual list order: names after the colon build members directly from the given values.

```cpp
#include <iostream>
class Parcel {
public:
    int weight{0};
    explicit Parcel(int w) : weight{w} {}
};
int main() {
    Parcel a{6};
    std::cout << a.weight << '\n';
}
```

`Parcel a{6};` prints `6`. The member is built as 6, not built as 0 then overwritten. A minimal guarded type follows this exact skeleton: declare the state, acquire or accept it in the constructor, and let destruction need no manual call.

**Sources:** [cppreference — constructors](https://en.cppreference.com/w/cpp/language/constructor.html) · [C++ draft — initialization of bases and members](https://eel.is/c++draft/class.base.init)

### quiz:codeorder: Put these lines in the order that forms a correct minimal guarded parcel.
@id: l1-constructors-destructors
1. struct Parcel {
2. int weight{0};
3. explicit Parcel(int w) : weight{w} {}
4. };
> explanation: Declare the state, then build it directly in the initializer list.

### section: Members initialize in declaration order

Members initialize in declaration order, not the order written in the constructor's init list, and that order is a contract the reader must see in the declarations. When one member's initial value reads another member, the read member must be declared first, or the read runs before its source is built.

```cpp
#include <iostream>
class Priced {
public:
    int weight{0};
    int fee{0};
    explicit Priced(int w) : weight{w}, fee{price(weight)} {}
    static int price(int w) {
        if (w <= 0) { return 0; }
        else if (w <= 5) { return 4; }
        return 9;
    }
};
int main() {
    Priced a{6};
    std::cout << a.weight << ' ' << a.fee << '\n';
}
```

This prints `6 9` because `weight` is declared first and built first, so `price(weight)` reads a finished member. Swap the declarations and the same list silently reads an unbuilt member. Compilers warn when the list disagrees with declaration order, because the list order is cosmetic.

**Sources:** [C++ draft — initialization of bases and members](https://eel.is/c++draft/class.base.init) · [cppreference — constructors](https://en.cppreference.com/w/cpp/language/constructor.html)

### quiz:mcq: Two members are declared `weight` then `fee`, but the list reads `: fee{price(weight)}, weight{w}`. What happens?
@id: l1-declaration-order-builds
- [ ] `fee` builds first because it is listed first
- [x] `weight` still builds first because declarations order construction
- [ ] Neither builds; the program is rejected outright
> explanation: Declaration order builds members. List order changes nothing; heed the warning.

### section: Overloads offer several front doors

Overloaded constructors are several constructors of one class with different parameter lists, so callers pick the setup that fits. Each overload must still establish the invariant on its own: a cheap default plus a fully specified build, both leaving valid state.

```cpp
#include <iostream>
#include <string>
class Parcel {
public:
    int weight{0};
    std::string tag{"S"};
    Parcel() : weight{0}, tag{"S"} {}
    explicit Parcel(int w) : weight{w}, tag{w > 5 ? "L" : "S"} {}
};
int main() {
    Parcel a{};
    Parcel b{6};
    std::cout << a.tag << ' ' << b.tag << '\n';
}
```

This prints `S L`: the empty build takes the defaults, the weighted build derives its tag. Overloads differ only in parameters, never in return type, since constructors state no output type.

**Sources:** [cppreference — constructors](https://en.cppreference.com/w/cpp/language/constructor.html) · [LearnCpp — default constructors and default arguments](https://www.learncpp.com/cpp-tutorial/default-constructors-and-default-arguments/)

### quiz:mcq: A class offers `Parcel()` and `explicit Parcel(int w)`. What does `Parcel b{6}` call?
@id: l1-overload-pick
- [ ] Both constructors, defaults first
- [x] The `int` overload only, chosen by the argument list
- [ ] Neither; braces always mean the default
> explanation: Overload choice follows the arguments. One build runs, and it must validate.

### section: Delegation shares one setup

Delegation is one constructor of a class calling another constructor of the same class to share setup. The delegating constructor names its sibling in its own initializer list and adds nothing else there; the shared target owns validation, so fixes land in one place.

```cpp
#include <iostream>
class Parcel {
public:
    int weight{0};
    Parcel() : Parcel{0} {}
    explicit Parcel(int w) : weight{norm(w)} {}
    static int norm(int w) { return w < 0 ? 0 : w; }
};
int main() {
    Parcel a{};
    Parcel b{-2};
    std::cout << a.weight << ' ' << b.weight << '\n';
}
```

This prints `0 0`: the default delegates to the weighted build, which normalizes. Without delegation, two bodies would duplicate the clamp and drift apart at the next edit.

**Sources:** [cppreference — constructors](https://en.cppreference.com/w/cpp/language/constructor.html) · [LearnCpp — delegating constructors](https://www.learncpp.com/cpp-tutorial/delegating-constructors/)

### quiz:mcq: Where does a delegating constructor name its sibling?
@id: l1-delegation-site
- [ ] In the constructor body, as a nested call
- [x] In its own initializer list, as the single shared setup
- [ ] In the destructor, to mirror construction
> explanation: Delegation is declared at the colon. The target runs first and owns validation.

### section: Explicit forbids silent conversions

Explicit is a constructor marking that forbids silent implicit conversions at call sites. A one-argument constructor without it lets the compiler quietly build a temporary from a bare value wherever the type is expected, so `Parcel` parameters start accepting raw `int`s and fee-band mistakes compile cleanly.

```cpp
#include <iostream>
class Parcel {
public:
    int weight{0};
    explicit Parcel(int w) : weight{w} {}
};
void ship(Parcel p) { std::cout << p.weight << '\n'; }
int main() {
    ship(Parcel{6});
}
```

`ship(Parcel{6})` compiles and prints `6`, while `ship(6)` is refused: the caller must spell the conversion. Mark single-argument constructors `explicit` by default and drop the marking only when conversion is the documented purpose.

**Sources:** [cppreference — explicit specifier](https://en.cppreference.com/w/cpp/language/explicit) · [cppreference — constructors](https://en.cppreference.com/w/cpp/language/constructor.html)

### quiz:mcq: With `explicit Parcel(int w)`, which call compiles?
@id: l1-explicit-call
- [ ] `ship(6)`, by silent conversion
- [x] `ship(Parcel{6})`, by a spelled-out build
- [ ] Neither; explicit bans every construction
> explanation: Explicit blocks the silent path only. Named builds still work.

### section: Aggregates are plain bundles

An aggregate is a plain bundle constructible brace-by-brace with no guarded invariant, contrasted with a validated class. It has no user-declared constructors, no private state, and no validation: whatever braces the caller writes become the members, in order.

```cpp
#include <iostream>
struct Bundle {
    int weight;
    int fee;
};
int main() {
    Bundle b{6, 4};
    std::cout << b.weight << ' ' << b.fee << '\n';
}
```

This prints `6 4`, even though weight 6 should cost 9 under the parcel fee bands. The bundle cannot object; it keeps no invariant. Choose an aggregate for inert data with no validity rule, and a guarded class with constructors the moment some brace combination would be wrong.

**Sources:** [cppreference — aggregate initialization](https://en.cppreference.com/w/cpp/language/aggregate_initialization) · [cppreference — constructors](https://en.cppreference.com/w/cpp/language/constructor.html)

### quiz:mcq: `Bundle b{6, 4}` compiles under fee bands 0/4/9. What does that prove?
@id: l1-aggregate-no-guard
- [ ] Aggregates validate each brace against the bands
- [x] Aggregates keep no invariant, so wrong combinations compile
- [ ] Aggregates reject mismatched braces at runtime
> explanation: No constructor means no check. Guarded classes exist for exactly this gap.

### section: Destructors run at every scope exit

The destructor runs when the object dies and should release what the object owns. Scope-exit destruction means composed members and locals are destroyed in reverse declaration order at every scope exit, including early returns: leaving a scope always tears down what that scope finished building, however it leaves.

```cpp
#include <iostream>
#include <string>
struct Trace {
    std::string name;
    ~Trace() { std::cout << name << " gone\n"; }
};
void demo() {
    Trace outer{"outer"};
    { Trace inner{"inner"}; }
    std::cout << "gap\n";
}
int main() { demo(); }
```

This prints `inner gone`, then `gap`, then `outer gone`: the inner scope ends first, and the function exit destroys the rest. Only fully constructed objects get destroyed, which is why setup belongs in the constructor. (If a constructor cannot establish validity at all, reporting that failure with an exception is module 10's labeled next step, not this topic's tool.)

**Sources:** [cppreference — destructors](https://en.cppreference.com/w/cpp/language/destructor.html) · [C++ draft — declaration statements and scope exit](https://eel.is/c++draft/stmt.dcl)

### quiz:predict: What does the program above print?
@id: l1-destructor-scope-exit
```cpp
Trace outer{"outer"};
{ Trace inner{"inner"}; }
// gap line, then function ends
```
- [ ] `outer gone`, `gap`, `inner gone`
- [x] `inner gone`, `gap`, `outer gone`
- [ ] `gap` only; locals die silently
> explanation: Inner scopes end first. Destruction follows scope exits, not source order.

## L2

### section: Composed members die in reverse

Composition is a member object owned by value inside another object, constructed and destroyed with its owner. Members build in declaration order and destroy in exact reverse: the last one built is the first one torn down, like stacked trays. Predict the letters before compiling.

```cpp
#include <iostream>
struct Trace {
    char name;
    Trace(char n) : name{n} { std::cout << name; }
    ~Trace() { std::cout << static_cast<char>(name + 32); }
};
struct Kit {
    Trace first{'A'};
    Trace second{'B'};
};
int main() { Kit k{}; std::cout << '|'; }
```

Construction prints `AB`, the bar marks the end of building, and destruction prints the lowercase mirrors in reverse. Real guards depend on this when one resource must outlive another: declare the longer-lived member first so dependents die before it.

**Sources:** [C++ draft — initialization of bases and members](https://eel.is/c++draft/class.base.init) · [C++ draft — destructors](https://eel.is/c++draft/class.dtor)

### quiz:predict: What does the complete program above print?
@id: l1-reverse-destruction-order
```cpp
Kit k{};
// enclosing scope ends
```
- [ ] `AB|ab`
- [x] `AB|ba`
- [ ] `BA|ab`
> explanation: Members build A then B and destroy in reverse, so b prints before a.

### section: Scopes end from the inside out

An automatic object is constructed at its definition and destroyed when its scope ends. Braces delimit scopes, so a block inside a function is its own scope, and function parameters and locals die when the function exits. Destruction is tied to scope exit, not to reaching the last line, which is what lets a destructor do reliable cleanup.

```cpp
#include <iostream>
struct Guard {
    const char* name;
    explicit Guard(const char* n) : name{n} { std::cout << name << "+"; }
    ~Guard() { std::cout << name << "-"; }
};
void demo() {
    Guard outer{"o"};
    { Guard inner{"i"}; }
}
int main() { demo(); std::cout << "done\n"; }
```

This prints `o+i+i-o-done`: the inner guard dies at its closing brace, the outer at the function exit. Trace construction and destruction as paired events; every `+` here must meet its `-` before the program moves on.

**Sources:** [C++ draft — declaration statements and scope exit](https://eel.is/c++draft/stmt.dcl) · [cppreference — destructors](https://en.cppreference.com/w/cpp/language/destructor.html)

### quiz:ordering: Order what happens when a function with a nested scope runs and returns normally.
@id: l1-lifetime-and-scope
1. Outer guard is constructed on function entry
2. Inner scope is entered and its guard is constructed
3. Inner guard is destroyed at the inner closing brace
4. Outer guard is destroyed at the function closing brace
> explanation: Inner scopes end first, so inner objects are destroyed before outer ones.

### section: Early returns still destroy locals

A `return` in the middle of a function ends its scope at once, and every finished local is destroyed on the way out. This is the same scope-exit rule, not a special case: the early path and the falling-off-the-end path destroy identically, which is why manual cleanup calls before each `return` are both tedious and easy to forget.

```cpp
#include <iostream>
struct Guard {
    int id;
    explicit Guard(int i) : id{i} { std::cout << id << "+"; }
    ~Guard() { std::cout << id << "-"; }
};
int calc(int w) {
    Guard g{1};
    if (w <= 0) { return 0; }
    Guard h{2};
    return 9;
}
int main() {
    std::cout << calc(0) << '|';
    std::cout << calc(6) << '\n';
}
```

`calc(0)` prints `1+1-` then `0`: guard 1 dies at the early return and guard 2 is never built. `calc(6)` prints `1+2+2-1-` then `9`: both die in reverse. Only fully constructed objects get destroyed, so the never-built guard leaves no trace.

**Sources:** [C++ draft — declaration statements and scope exit](https://eel.is/c++draft/stmt.dcl) · [cppreference — destructors](https://en.cppreference.com/w/cpp/language/destructor.html)

### quiz:predict: What does the program above print?
@id: l2-early-return-destroys
```cpp
calc(0); calc(6);
```
- [ ] `1+0|1+2+9` with no destruction marks
- [x] `1+1-0|1+2+2-1-9` with paired marks on each path
- [ ] `1+1-0|2-9` with only one guard destroyed
> explanation: Each return destroys exactly the finished locals, in reverse build order.

### section: Const and reference members bind once

Const members and reference members must be initialized in the initializer list, never assigned later: the compiler refuses writes to them after construction. A reference member borrows: it is a second name bound once to an existing variable, never empty, never reseated, so the owner must not outlive the variable it names.

```cpp
#include <iostream>
class Priced {
public:
    const int band;
    const int& weight;
    Priced(int b, const int& w) : band{b}, weight{w} {}
};
int main() {
    int w{6};
    Priced p{9, w};
    std::cout << p.band << ' ' << p.weight << '\n';
}
```

This prints `9 6`. Both members bind at the colon; the body could only read them. Because the reference borrows, `w` must stay alive while `p` uses it; destroying the target first leaves the member naming gone storage.

**Sources:** [cppreference — constructors](https://en.cppreference.com/w/cpp/language/constructor.html) · [cppreference — reference declaration](https://en.cppreference.com/w/cpp/language/reference)

### quiz:mcq: Why must `band` and `weight` above use the initializer list?
@id: l2-const-ref-init-list
- [ ] Lists run faster than bodies for all types
- [x] Const and reference members cannot be assigned after construction
- [ ] Bodies cannot see constructor parameters
> explanation: The list builds them once. After that the compiler refuses any write.

## L3

### section: Uninitialized members hold garbage

A member with no default initializer and no list entry is left uninitialized for built-in types: it holds whatever bits the storage had, and reading it is an indeterminate-value defect to classify, not output to trust. Classes do not zero members for you; each constructor path must give every member a value.

```cpp
#include <iostream>
class Parcel {
public:
    int weight;
    explicit Parcel(int w) { weight = w; }
};
```

Here `weight` is default-built with garbage, then assigned. That works for plain `int` only by luck of reaching the assignment on every path; add a second constructor that forgets the body line and one path ships garbage. A default member initializer plus list entries closes every path at once.

**Sources:** [cppreference — constructors](https://en.cppreference.com/w/cpp/language/constructor.html) · [cppreference — default initialization](https://en.cppreference.com/w/cpp/language/default_initialization)

### quiz:bugspot: A teammate adds `Parcel()` beside the constructor above and ships `Parcel a{};`. Which statement identifies the defect?
@id: l3-uninitialized-members
```cpp
class Parcel {
public:
    int weight;
    Parcel() {}
    explicit Parcel(int w) { weight = w; }
};
Parcel a{};
```
- [ ] The default constructor deletes the other overload
- [x] The new path leaves `weight` uninitialized, so reads are indeterminate
- [ ] Empty braces refuse to call any constructor
> explanation: No initializer and no list entry means garbage. Classify the read; never run it for output.

### section: The list order lies; declarations rule

Members initialize in declaration order, not the order written in the constructor's init list, and base subobjects initialize before any member. Destruction runs the mirror image: members in reverse order of completed construction, then bases. Compilers warn when the init list disagrees with declaration order, because the list order is cosmetic.

```cpp
#include <iostream>
struct Paired {
    int log;
    int link;
    Paired() : link{1}, log{link + 1} {}
};
int main() {
    Paired p{};
    std::cout << p.log << ' ' << p.link << '\n';
}
```

`log` is declared first, so it reads `link` before `link` is built: `log` copies garbage while `link` becomes 1. Reordering the list text changes nothing; only reordering the declarations, or removing the cross-read, repairs it. Order is a design tool: declare the longer-lived resource first so dependents die before it.

**Sources:** [C++ draft — initialization of bases and members](https://eel.is/c++draft/class.base.init) · [cppreference — constructors](https://en.cppreference.com/w/cpp/language/constructor.html)

### quiz:matching: Match each lifetime rule with what it orders.
@id: l3-member-init-cleanup-order
- Member initialization => declaration order, not init-list order
- Base subobjects => before any member
- Member destruction => reverse of completed construction
- Members finished before a throw => destroyed during unwinding
> explanation: Declaration order builds, reverse order tears down, and bases bracket members on both ends.

### section: Silent conversions smuggle wrong values in

A non-explicit one-argument constructor is a standing invitation for the compiler to convert silently at call sites: arithmetic mixes with parcels, overloads resolve to surprising winners, and fee-band inputs cross type boundaries without a visible build. The symptom is code that compiles but means something the reader never wrote.

```cpp
#include <iostream>
class Parcel {
public:
    int weight{0};
    Parcel(int w) : weight{w} {}
};
void ship(Parcel p) { std::cout << p.weight << '\n'; }
int main() { ship(6); }
```

`ship(6)` compiles and prints `6`, hiding the parcel build inside an integer call. Mark the constructor `explicit` and the same line is refused at compile time, pointing at the exact call site to repair with `Parcel{6}`. Link-stage assertions only: the defect is that it compiles when it should not, never the wording of any diagnostic.

**Sources:** [cppreference — explicit specifier](https://en.cppreference.com/w/cpp/language/explicit) · [cppreference — implicit conversion](https://en.cppreference.com/w/cpp/language/implicit_conversion)

### quiz:bugspot: `ship(6)` compiles but the team policy says every parcel build must be visible. Which statement identifies the defect?
@id: l3-implicit-conversion
```cpp
class Parcel {
public:
    int weight{0};
    Parcel(int w) : weight{w} {}
};
void ship(Parcel p) { std::cout << p.weight << '\n'; }
int main() { ship(6); }
```
- [ ] The call needs a cast because `int` and `Parcel` are unrelated
- [x] The missing `explicit` lets the compiler convert `6` silently
- [ ] Overload resolution picked the wrong `ship` overload
> explanation: One-argument constructors convert unless marked. Explicit makes the build visible.

### section: Reference members can outlive their target

A reference member borrows its target, so the class must document who keeps the target alive and for how long. When the target is a local that dies first, or a temporary that ends with the full expression, the member dangles: any later use is a use-outside-lifetime defect to classify, never to run. Prefer owning the value or borrowing through parameters with short, visible lifetimes.

```cpp
#include <iostream>
class Label {
public:
    const int& weight;
    explicit Label(const int& w) : weight{w} {}
};
```

Binding a member to a local that then goes out of scope leaves `weight` naming destroyed storage. The construction itself compiles; the defect is the lifetime mismatch, caught by reading scopes, not by running output. State the owner of every reference member in one sentence at its declaration.

**Sources:** [cppreference — reference declaration](https://en.cppreference.com/w/cpp/language/reference) · [cppreference — lifetime](https://en.cppreference.com/w/cpp/language/lifetime)

### quiz:bugspot: A `Label` member binds a loop-local weight, and the label is used after the loop. Which statement identifies the defect?
@id: l3-dangling-reference-member
```cpp
class Label {
public:
    const int& weight;
    explicit Label(const int& w) : weight{w} {}
};
Label* saved{nullptr};
for (int w{1}; w <= 2; ++w) { Label tmp{w}; saved = &tmp; }
```
- [ ] References reseat to the next loop value automatically
- [x] The member outlives its target, so later uses are use-outside-lifetime
- [ ] Const references always extend the target's lifetime here
> explanation: Member binding does not extend a local's life. Classify the use; never execute it.

## L4

### section: Establish valid state at construction

Valid state at construction means no object exists in a half-built or unchecked condition: every constructor path ends with the invariant holding, and there is no separate `init()` the caller must remember. This is the constructor's side of the Core Guidelines rule that a constructor should create a fully initialized object; creation and correct setup become one inseparable step.

```cpp
#include <iostream>
class Parcel {
public:
    int weight{0};
    Parcel() : Parcel{0} {}
    explicit Parcel(int w) : weight{w < 0 ? 0 : w} {}
};
int main() {
    Parcel a{};
    Parcel b{-2};
    std::cout << a.weight << ' ' << b.weight << '\n';
}
```

Both paths print valid weights, `0 0`, with no caller-side check. Delegation keeps the two paths in agreement: the default reuses the validating build, so a later policy change edits one function. (Copy and move operations for resource-owning types are module 12's labeled next step; this topic composes standard members only.)

**Sources:** [cppreference — constructors](https://en.cppreference.com/w/cpp/language/constructor.html) · [Core Guidelines — constructors](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#c41-a-constructor-should-create-a-fully-initialized-object)

### quiz:scenario: A reviewer asks why `Parcel` has no `init()` method. Which defense holds?
@id: l4-valid-at-construction
- [ ] Init methods are banned by the compiler in validated classes
- [x] Every constructor path already establishes the invariant, so no second step exists to forget
- [ ] Destructors refuse to run for objects built without `init()`
> explanation: One-step construction removes the forgotten-setup trap. The type is usable at birth.

### section: Document the normalization policy

A normalization policy is the documented constructor rule that maps messy input to one valid state, short of throwing. Write it in one sentence where the class is declared, apply it on every path, and test the boundaries: for parcels, negative weights become 0, and the fee bands price 0 for non-positive weights, 4 up to and including 5, and 9 above, with `express_fee` doubling the price.

```cpp
#include <iostream>
class Parcel {
public:
    int weight{0};
    Parcel() : Parcel{0} {}
    explicit Parcel(int w) : weight{w < 0 ? 0 : w} {}
    int fee() const {
        if (weight <= 0) { return 0; }
        else if (weight <= 5) { return 4; }
        return 9;
    }
    int express_fee() const { return fee() * 2; }
};
```

Policy, stated once: "Negative weights normalize to 0; fees follow the 0/4/9 bands." Weights 0, 5, and 6 then price 0, 4, and 9 by construction, and every future constructor must route through the same rule. A policy that lives only in one reviewer's head is a second `init()` trap.

**Sources:** [cppreference — constructors](https://en.cppreference.com/w/cpp/language/constructor.html) · [LearnCpp — constructors](https://www.learncpp.com/cpp-tutorial/constructors/)

### quiz:scenario: A teammate's constructor clamps negatives but leaves the rule in a chat message. Which feedback defends the policy?
@id: l4-normalization-policy
- [ ] Clamping is wrong; constructors must accept input unchanged
- [x] State the rule at the declaration and route every path through it, then test 0, 5, and 6
- [ ] Move the clamp into the destructor so it applies at both ends
> explanation: Documented rules survive team changes. Boundary tests pin the bands in place.

### section: Exit task: explain order without the list

Explain initialization and destruction order for an unseen composed type without relying on textual initializer-list order: name the declaration order that builds members, the reverse order that destroys them, and where scope exits (including early returns) cut in. Cite only declarations and braces, never list text. Then justify the type's public API in two sentences: which constructors exist, what invariant they establish, and what the normalization policy maps.

```cpp
#include <iostream>
struct Trace {
    char name;
    explicit Trace(char n) : name{n} { std::cout << name; }
    ~Trace() { std::cout << static_cast<char>(name + 32); }
};
struct Kit {
    Trace first{'A'};
    Trace second{'B'};
    Kit() : second{'B'}, first{'A'} { std::cout << '|'; }
};
int main() { Kit k{}; std::cout << '|'; }
```

Work it by hand: the misleading list changes nothing, construction prints `AB`, the constructor body prints `|`, destruction prints `ba`, and the final bar closes the run. A correct trace with no justification earns partial credit only: name the rule behind each letter.

**Sources:** [C++ draft — initialization of bases and members](https://eel.is/c++draft/class.base.init) · [C++ draft — destructors](https://eel.is/c++draft/class.dtor)

### quiz:scenario: Which answer proves the exit program above?
@id: l4-exit-order-proof
- [ ] It prints `BA||ab` because the list builds `second` first
- [x] It prints `AB||ba` because declarations build and reverse order destroys, whatever the list says
- [ ] It prints `AB||ab` because destruction repeats construction order
> explanation: Declarations order construction; reverse order destroys. List text is cosmetic.
