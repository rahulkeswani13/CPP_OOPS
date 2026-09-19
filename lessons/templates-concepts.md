---
id: templates-concepts
title: "Authoring templates and concepts"
order: 16
revision: curriculum-v1
layout: interleaved
quiz_policy: objective-coverage
caps: extended
objectives:
  - Write function and class templates with deduced and explicit arguments.
  - Constrain blanks with requires clauses, requires expressions, and standard concepts.
  - Evaluate at compile time with constexpr functions, static_assert, and if constexpr.
  - Trace substitution, constrained overload choice, and discarded branches.
  - Diagnose missing definitions, wrong-sized constraints, and quiet copies.
  - Defend generic code versus concrete overloads versus runtime interfaces.
---

## L1

### section: One recipe with blanks, filled per use

A function template is one recipe with blanks where types go. Each blank is called a type parameter, usually named `T`. The compiler fills the blanks from the call arguments; this filling step is called deduction. Each filled-in copy the compiler builds is called an instantiation, and one specialization is the copy for one particular combination of arguments.

```cpp
template <typename T>
T bigger(T a, T b) { return (a > b) ? a : b; }
std::cout << bigger(3, 7) << '\n';
std::cout << bigger(2.5, 9.1) << '\n';
```

The first call deduces `T` as `int` and prints `7`; the second deduces `double` and prints `9.1`. Mixed arguments such as `bigger(3, 2.5)` are rejected, because one blank cannot become `int` and `double` at once. Say the argument out loud with explicit arguments: `bigger<double>(3, 2.5)` converts both to `double` and prints `3`.

**Sources:** [cppreference — function templates](https://en.cppreference.com/w/cpp/language/function_template) · [LearnCpp — function templates](https://www.learncpp.com/cpp-tutorial/function-templates/)

### quiz:predict: What does the recipe above print?
@id: l1-deduction-fills-blank
```cpp
template <typename T>
T bigger(T a, T b) { return (a > b) ? a : b; }
std::cout << bigger(3, 7) << '\n';
std::cout << bigger(2.5, 9.1) << '\n';
std::cout << bigger<double>(3, 2.5) << '\n';
```
- [ ] 7, 9.1, then a rejection, since one recipe serves one type
- [x] 7, 9.1, 3, each call filling the blank separately
- [ ] 7, 9, 3, because every result is truncated to int
> explanation: Deduction fills T per call; the explicit argument settles the mixed call.

### section: Bundles with blanks, sized by the user

A class template is a struct or class with blanks for member types. A type parameter names the blank type; a non-type parameter names a blank value such as a count, written as a plain value of a concrete type like `int`. Each used combination builds its own specialization with its own members.

```cpp
template <typename T>
struct Box { T held; };
template <int N>
struct LapCounter { static constexpr int laps{N}; int done{0}; };
Box<int> prize{7};
LapCounter<5> race;
std::cout << prize.held << '\n';
std::cout << race.laps << '\n';
```

`Box<int>` and `Box<std::string>` are different specializations, just as `LapCounter<5>` and `LapCounter<3>` are different types with different `laps`. This prints `7` and `5`. Prefer a non-type parameter when the value is fixed at compile time; prefer an ordinary member when it can change per object.

**Sources:** [cppreference — class templates](https://en.cppreference.com/w/cpp/language/class_template) · [LearnCpp — class templates](https://www.learncpp.com/cpp-tutorial/class-templates/)

### quiz:mcq: What does the bundle above print, and why?
@id: l1-class-template-combos
- [ ] 7 and 0, because done starts at zero and laps follows it
- [x] 7 and 5, because each specialization carries its own filled-in values
- [ ] 7 and 7, because all Boxes share one held member
> explanation: Instantiation builds one copy per used combination; members belong to each copy.

### section: Definitions live in headers; typename names dependent types

The compiler builds each instantiation at the point of use, so it must see the full template body there: template definitions live in headers, never hidden in a single `.cpp`. A name that depends on a blank, such as `Box::value_type` inside a template on `Box`, is called a dependent name; the compiler cannot tell whether it names a type or a value, so the author must say so with the `typename` keyword.

```cpp
template <typename Shelf>
void show_first(const Shelf& shelf) {
    typename Shelf::value_type top = shelf.front();
    std::cout << top << '\n';
}
```

Without `typename`, the definition is rejected: the compiler refuses to guess that a dependent name is a type. A call with `T` as `std::vector<int>` then prints the first element. Keep this rule mechanical: inside a template, every dependent type name starts with `typename`.

**Sources:** [cppreference — templates](https://en.cppreference.com/w/cpp/language/templates) · [cppreference — dependent names](https://en.cppreference.com/w/cpp/language/dependent_name)

### quiz:mcq: Why does the definition above need typename?
@id: l1-definitions-in-headers
- [ ] It speeds up deduction by naming the argument type early
- [x] value_type depends on the blank Shelf, so only the author can confirm it is a type
- [ ] It moves the definition into a header automatically
> explanation: Dependent names are ambiguous until filled in; typename resolves the type reading.

### section: House rules for the blanks

A requires clause is a compile-time predicate attached to a template that lists what the blank must support. A requires expression is the `requires (params) { operations; }` check naming sample operations. A concept is a named predicate built from such checks; a standard concept is one the library provides, such as `std::totally_ordered` for types with a coherent ordering.

```cpp
template <typename T>
concept Ordered = requires(T a, T b) { a > b; };
template <Ordered T>
T bigger(T a, T b) { return (a > b) ? a : b; }
```

A type that supports `>` passes the rule and instantiates; anything else is rejected at the rule with a short error instead of pages of body failures. A concept never proves the operation means anything sane; it only proves the operation exists. Meaning stays a testing job.

**Sources:** [cppreference — constraints and concepts](https://en.cppreference.com/w/cpp/language/constraints) · [cppreference — concepts library](https://en.cppreference.com/w/cpp/concepts)

### quiz:matching: Match each house-rule word to its job
@id: l1-requires-concept-jobs
- requires clause => the predicate on the template listing what a blank must support
- requires expression => the requires (params) check naming sample operations
- concept => the named rule a blank must satisfy, such as Ordered
- standard concept => a library-provided rule, such as std::totally_ordered
> explanation: Clauses attach rules, expressions spell checks, concepts name them, the library ships common ones.

### section: constexpr evaluates early; const only forbids reassignment

`const` forbids reassignment; `constexpr` evaluates at compile time. A constexpr function is a function the compiler may run while building, so its result can feed decisions the build must settle. A `static_assert` is a build-time check that stops the build with your message when its condition is false. An `if constexpr` is a branch the compiler prunes: the discarded branch is never compiled for this blank, not merely skipped at run time.

```cpp
constexpr int tri(int n) { return n * (n + 1) / 2; }
static_assert(tri(4) == 10);
std::cout << tri(6) << '\n';
```

The assertion is checked during the build, and the program prints `21`. Use `static_assert` for facts the build can prove, such as boundary totals; use ordinary checks for facts only inputs can settle. Never read `constexpr` as "constant variable": it is about when evaluation happens, not about reassignment.

**Sources:** [cppreference — constexpr](https://en.cppreference.com/w/cpp/language/constexpr) · [cppreference — static_assert](https://en.cppreference.com/w/cpp/language/static_assert)

### quiz:predict: What happens with the block above?
@id: l1-constexpr-evaluates
```cpp
constexpr int tri(int n) { return n * (n + 1) / 2; }
static_assert(tri(4) == 10);
std::cout << tri(6) << '\n';
```
- [ ] It prints 10, because static_assert chooses the asserted value
- [x] It builds only if tri(4) is 10, then prints 21
- [ ] It prints 21 with no build-time check, like const
> explanation: static_assert proves tri(4) at build time; tri(6) evaluates to 21.

## L2

### section: Accepted types build; rejected types stop at the blank

Trace substitution line by line: write the deduced type next to each call, then check the rule. Calls whose arguments agree on one type instantiate and run. Calls with conflicting deductions never reach the body; the compiler reports that the blank cannot be two types at once.

```cpp
template <typename T>
T bigger(T a, T b) { return (a > b) ? a : b; }
std::cout << bigger(3, 7) << '\n';
std::cout << bigger(2.5, 9.1) << '\n';
```

The traces read `T = int` then `T = double`, printing `7` and `9.1`. A third line `bigger(3, 2.5)` would be rejected before any body check: one blank, two candidates. When you trace, stop at the first failure and name it; later lines never run in a rejected program.

**Sources:** [cppreference — function templates](https://en.cppreference.com/w/cpp/language/function_template) · [LearnCpp — function template instantiation](https://www.learncpp.com/cpp-tutorial/function-template-instantiation/)

### quiz:predict: Which trace of the program above is right?
@id: l2-accepted-rejected
```cpp
template <typename T>
T bigger(T a, T b) { return (a > b) ? a : b; }
std::cout << bigger(3, 7) << '\n';
std::cout << bigger(2.5, 9.1) << '\n';
```
- [ ] T is int for both lines, printing 7 and 9
- [x] T is int, then double, printing 7 and 9.1; bigger(3, 2.5) would be rejected at deduction
- [ ] T is double for both lines, printing 7 and 9.1
> explanation: Each call deduces separately; conflicting arguments fail before the body.

### section: The tightest fitting rule wins the call

Constrained overloads are two templates with the same shape but different rules. For each call the compiler keeps the overloads whose rules pass, then prefers the tightest fitting survivor. Trace both filters: first who survives, then who wins.

```cpp
template <typename T>
std::string label(T) { return "plain"; }
template <typename T>
requires std::integral<T>
std::string label(T) { return "whole"; }
std::cout << label(3) << '\n';
std::cout << label(2.5) << '\n';
```

For `3`, both overloads survive and the integral rule wins, printing `whole`. For `2.5`, the constrained overload is discarded by its rule, so `plain` prints. If no overload survives, the call is rejected at the rules with the constraints quoted.

**Sources:** [cppreference — constraints and concepts](https://en.cppreference.com/w/cpp/language/constraints) · [cppreference — concepts library](https://en.cppreference.com/w/cpp/concepts)

### quiz:predict: What does the label program print?
@id: l2-constrained-overload-wins
```cpp
template <typename T>
std::string label(T) { return "plain"; }
template <typename T>
requires std::integral<T>
std::string label(T) { return "whole"; }
std::cout << label(3) << '\n';
std::cout << label(2.5) << '\n';
```
- [ ] whole, whole, because the constrained overload accepts every arithmetic type
- [x] whole, plain, because the rule keeps the tightest survivor per call
- [ ] plain, plain, because constraints never affect overload choice
> explanation: Both survive for int and the tighter rule wins; only plain survives for double.

### section: Discarded arms never compile for this blank

Trace `if constexpr` arm by arm for one concrete blank. Evaluate the condition with the blank filled in; the losing arm is discarded, meaning it is never compiled, so it may name operations this blank lacks. The surviving arm compiles and runs normally.

```cpp
template <typename T>
int deref_or_zero(T v) {
    if constexpr (std::is_pointer_v<T>) {
        return *v;
    } else {
        return 0;
    }
}
int x{4};
int* p{&x};
std::cout << deref_or_zero(p) << '\n';
std::cout << deref_or_zero(x) << '\n';
```

For `int*` the condition is true, the `else` is discarded, and `*v` prints `4`. For `int` the `*v` arm is discarded, which is exactly why the program builds: dereferencing an `int` would never compile if it were kept. This prints `4` and `0`.

**Sources:** [cppreference — if statement](https://en.cppreference.com/w/cpp/language/if) · [cppreference — constexpr](https://en.cppreference.com/w/cpp/language/constexpr)

### quiz:ordering: Put the trace of deref_or_zero(x) in order
@id: l2-discarded-branch-steps
1. Fill the blank: T becomes int for this call
2. Evaluate the condition with int: is_pointer_v is false
3. Discard the *v arm uncompiled and run return 0
> explanation: Fill, evaluate, discard, run: the losing arm never reaches the compiler backend.

## L3

### section: Hidden bodies link; they do not build

A template defined in one `.cpp` and used from another compiles in both units, then the link fails: the user unit never saw a body to instantiate, and the defining unit never met the used arguments. The compiler translates each unit separately and the linker joins them, so a missing visible definition is a link-stage failure, never a compile error. The repair is structural: move the definition into a header every user includes.

```cpp
// file: counter.hpp
#ifndef COUNTER_HPP
#define COUNTER_HPP
template <typename T>
T twice(T value);
#endif

// file: counter.cpp
#include "counter.hpp"
template <typename T>
T twice(T value) {
    return value + value;
}

// file: main.cpp
#include "counter.hpp"
#include <iostream>
int main() {
    std::cout << twice(3) << '\n';
}
```

Suspect this defect whenever each file compiles alone yet the build fails joining them with an unresolved symbol for your template. Declarations promise; only visible definitions instantiate.

**Sources:** [cppreference — templates](https://en.cppreference.com/w/cpp/language/templates) · [LearnCpp — function template instantiation](https://www.learncpp.com/cpp-tutorial/function-template-instantiation/)

### quiz:bugspot: Each file compiles, but the build fails joining them with an unresolved symbol for twice<int>. Which statement identifies the defect?
@id: l3-missing-definition-links
```cpp
// counter.hpp
template <typename T> T twice(T v);
// main.cpp
#include "counter.hpp"
int main() { return twice(3); }
// counter.cpp
template <typename T> T twice(T v) { return v + v; }
```
- [ ] The declaration promises too much, so main.cpp should not compile
- [x] The body is invisible where twice(3) is used, so nothing instantiates; the link then fails
- [ ] The definition in counter.cpp is wrong, so counter.cpp should not compile
> explanation: Instantiation needs the visible body at the point of use; move it into the header.

### section: Rules cut both ways: too tight starves, too loose floods

An inappropriate constraint is a rule of the wrong size. An over-tight rule, such as demanding `std::integral` for a maximum that doubles legitimately serve, rejects valid uses at the rule. An under-loose rule, such as leaving `bigger` unconstrained, accepts nonsense like comparing two addresses, which compiles and orders by memory accident. Size the rule to the operations the body actually uses: require comparability for `bigger`, integrality only where integers are truly needed.

```cpp
template <typename T>
requires std::integral<T>
T bigger(T a, T b) { return (a > b) ? a : b; }
// bigger(2.5, 9.1) is now rejected: a valid use lost to a tight rule.
```

When a good call is rejected, loosen the rule toward the body's real operations. When nonsense compiles, tighten toward them. The rule should mirror the body, nothing more.

**Sources:** [cppreference — constraints and concepts](https://en.cppreference.com/w/cpp/language/constraints) · [cppreference — concepts library](https://en.cppreference.com/w/cpp/concepts)

### quiz:bugspot: Doubles are valid maxima, yet bigger(2.5, 9.1) is rejected. Which statement identifies the defect?
@id: l3-wrong-sized-rule
```cpp
template <typename T>
requires std::integral<T>
T bigger(T a, T b) { return (a > b) ? a : b; }
```
- [ ] The body uses an operation doubles lack, so the rejection is correct
- [ ] Deduction fails on doubles, so the call never reaches the rule
- [x] The rule demands integers while the body only needs >, so valid uses are rejected
> explanation: Constrain the operations actually required: comparability here, not integrality.

### section: Concepts check spelling, never meaning

Assuming concepts prove semantic laws is the defect of trusting the rule past its warrant. A concept proves the operations exist and compile; it cannot prove they mean ordering, that `>` is transitive, or that equal elements behave. Two parcel pricers could both satisfy an `Ordered` rule while ranking weights oppositely, and the compiler would bless both. Semantic obligations need tests and reasoning: boundary weights 0, 5, and 6 through the real operation, checking the answers agree, not just build.

**Sources:** [cppreference — constraints and concepts](https://en.cppreference.com/w/cpp/language/constraints) · [LearnCpp — function templates](https://www.learncpp.com/cpp-tutorial/function-templates/)

### quiz:scenario: A teammate says the Ordered rule on bigger proves every accepted type orders correctly. Which reply is right?
@id: l3-concepts-miss-meaning
- [ ] Agree: a satisfied concept guarantees transitive, sensible ordering
- [x] Object: the rule proves > exists, so boundary tests must still prove it means ordering
- [ ] Rewrite: only standard concepts carry any guarantee at all
> explanation: Compiler rules check syntax; tests and reasoning establish the semantic laws.

### section: Blanks that copy each parcel quietly

An accidental copy is a template that takes its item by value when it only reads it. Every call then duplicates the argument, paying per parcel for nothing. Borrow read-only with a const reference instead: the compiler refuses writes through it, and plain, const, and temporary callers all bind. Reserve by-value parameters for tiny values and for sinks that genuinely keep the item.

```cpp
struct Counted {
    static inline int copies{0};
    Counted() = default;
    Counted(const Counted&) { ++copies; }
};
template <typename T>
void take_value(T item) { (void)item; }
template <typename T>
void take_borrow(const T& item) { (void)item; }
Counted c;
take_value(c);
take_borrow(c);
std::cout << Counted::copies << '\n';
```

The value call copies once, the borrow copies never, so this prints `1`. Count copies in your head at every generic boundary: if the body only reads, the parameter borrows.

**Sources:** [cppreference — function templates](https://en.cppreference.com/w/cpp/language/function_template) · [cppreference — templates](https://en.cppreference.com/w/cpp/language/templates)

### quiz:bugspot: The program above prints 1, yet take_borrow also receives c. Which statement identifies the defect?
@id: l3-quiet-copies
```cpp
struct Counted {
    static inline int copies{0};
    Counted() = default;
    Counted(const Counted&) { ++copies; }
};
template <typename T>
void take_value(T item) { (void)item; }
template <typename T>
void take_borrow(const T& item) { (void)item; }
Counted c;
take_value(c);
take_borrow(c);
```
- [ ] take_borrow secretly copies, so both calls add one each
- [x] take_value copies its by-value parameter while take_borrow only borrows it
- [ ] Counted counts constructions, so the 1 comes from Counted c itself
> explanation: By-value parameters duplicate each argument; read-only work borrows with const T&.

## L4

### section: One recipe, two overloads, or a live hierarchy

Choose generic code when one rule serves many types with the same operations; choose concrete overloads when two types need genuinely different work; choose a runtime interface with substitutability, where a derived object stands in wherever a base is expected, when the set of variants is open and decided at run time. Templates trade binary size and build time for zero-cost sameness; interfaces trade a dispatch for open-ended run-time choice. Project D's two storage implementations behind one small interface stay an interface, because the variant is chosen at run time, not deduced at build time.

**Sources:** [cppreference — templates](https://en.cppreference.com/w/cpp/language/templates) · [cppreference — constraints and concepts](https://en.cppreference.com/w/cpp/language/constraints)

### quiz:scenario: Three parcel pricers share one fee formula over ints, doubles, and a Money value type. Which design is defensible?
@id: l4-generic-vs-concrete-vs-interface
- [ ] A runtime interface with virtual dispatch, since three types are involved
- [x] One constrained template on the operations the formula uses, with tests per type
- [ ] Three unrelated handwritten copies, since sharing invites coupling
> explanation: Same operations over closed known types is the generic-code shape; interfaces serve run-time-open sets.

### section: Demand exactly the operations you use

Constrain the operations actually required, no more. A maximum needs comparability and copyability of its result, not integrality, not arithmetic, not a parcel-specific vocabulary. Every extra demand silently unplugs a type that would have worked; every missing demand lets nonsense reach the body. Read the body, list its operations, and write exactly that list as the rule.

**Sources:** [cppreference — constraints and concepts](https://en.cppreference.com/w/cpp/language/constraints) · [cppreference — concepts library](https://en.cppreference.com/w/cpp/concepts)

### quiz:fillblank: A concept checks the ____ a blank must support, never the meaning behind them.
@id: l4-constrain-needed-ops
- [x] operations
> explanation: Rules prove existence of operations; tests prove their meaning.

### section: Exit task: state both obligations for a generic counter

Separate compile-time evaluation from `const`: `constexpr` runs during the build while `const` only forbids reassignment. Now deliver the exit evidence for a generic parcel counter over the fixed fee bands (0 for non-positive weights, 4 up to and including 5, 9 above): (1) the compiler-enforced requirements, meaning the concept and operations each accepted type must supply; (2) the semantic obligations tests and reasoning must establish, meaning boundary weights 0, 5, and 6 plus empty, duplicate, and large inputs with expected counts; (3) one defended choice of generic code, concrete overloads, or a runtime interface for the counter. A concept list with no boundary evidence earns partial credit only.

```cpp
template <typename It>
int count_matching(It begin, It end);
```

**Sources:** [cppreference — templates](https://en.cppreference.com/w/cpp/language/templates) · [cppreference — if statement](https://en.cppreference.com/w/cpp/language/if)

### quiz:scenario: Which exit submission proves its generic counter?
@id: l4-exit-two-obligations
- [ ] The concept compiles, plus one happy-path count over three parcels
- [x] The concept names each required operation, plus boundary, empty, duplicate, and large counts
- [ ] The counter is rewritten per type, plus matching totals for each copy
> explanation: Compiler rules plus semantic evidence: operations listed, boundaries counted, choices defended.
