---
id: functions
title: "Functions, references, and borrowing"
order: 3
revision: curriculum-v1
layout: interleaved
quiz_policy: objective-coverage
caps: extended
objectives:
  - Declare and define functions; tell parameters from arguments, including void.
  - Pass small values by copy and borrow inputs with const references.
  - Trace nested calls, aliasing, recursion, and temporary lifetimes by hand.
  - Diagnose dangling returns, reseat slips, missing returns, shadowing, and runaway recursion.
  - Choose value, borrow, or optional-borrow contracts and defend who owns what.
---

## L1

### section: A declaration announces, a definition delivers

A declaration is a function's announcement: its return type, name, and parameter types, ending in a semicolon, with no body. A definition is the same announcement plus the body in braces, which does the actual work. A caller needs only the announcement above it to compile; the definition may sit below. The signature is the function's identity for choosing between overloads: its name plus the number and types of its parameters.

```cpp
int fee(int weight);  // declaration: the promise, no body

int fee(int weight) {  // definition: the promise kept
    if (weight <= 0) {
        return 0;
    }
    return 4;
}
```

Calling `fee(3)` with only the first line above it compiles: the announcement is enough. The linker meets the body later.

**Sources:** [cppreference — functions](https://en.cppreference.com/w/cpp/language/function) · [LearnCpp — introduction to functions](https://www.learncpp.com/cpp-tutorial/introduction-to-functions/)

### quiz:mcq: With only the declaration above main, what can a call to fee(3) do?
@id: l1-declaration-vs-definition
- [x] Compile, because the declaration announces everything the call needs
- [ ] Compile only if the body sits above main too
- [ ] Run without any definition existing anywhere
> explanation: The announcement carries the signature; the body only has to exist by link time.

### section: Parameters are slots, arguments are values

A parameter is the input slot named in the definition; an argument is the value the caller hands into that slot at the call. `void` is the empty type: a function returning `void` hands nothing back, and empty parentheses mean it takes nothing in.

```cpp
void greet(std::string name) {  // name is the parameter
    std::cout << "hi " << name << '\n';
}
int main() {
    greet("sam");  // "sam" is the argument
}
```

Read every call as filling slots left to right: the first argument fills the first parameter. A `void` function is called for its effect, never for a value.

**Sources:** [cppreference — functions](https://en.cppreference.com/w/cpp/language/function) · [LearnCpp — function parameters and arguments](https://www.learncpp.com/cpp-tutorial/function-parameters-and-arguments/)

### quiz:matching: Match each label to its role in a call
@id: l1-parameters-arguments-void
- `parameter` => names the input slot in the definition
- `argument` => the value handed in at a call
- `void` => the empty type: a void function hands nothing back
> explanation: Slots belong to the definition; values arrive at the call; void means nothing travels back.

### section: By value means a private copy

A parameter written as a plain type, `int x`, receives its own private copy of the argument. The function may read and rewrite that copy freely; the caller's box never notices. Copying is the default, and for tiny boxes like `int`, `double`, and `bool` it is also the cheapest honest choice.

```cpp
void add_ten(int x) {  // x is a private copy
    x = x + 10;
}
int main() {
    int score{1};
    add_ten(score);
    std::cout << score << '\n';  // still 1
}
```

This prints 1: `add_ten` decorated its copy and the copy died with the call. When a result must travel back, return it; a copy parameter never carries anything out.

**Sources:** [cppreference — functions](https://en.cppreference.com/w/cpp/language/function) · [LearnCpp — function parameters and arguments](https://www.learncpp.com/cpp-tutorial/function-parameters-and-arguments/)

### quiz:predict: What does the program above print?
@id: l1-pass-by-value
```cpp
void add_ten(int x) {
    x = x + 10;
}
int main() {
    int score{1};
    add_ten(score);
    std::cout << score << '\n';
}
```
- [ ] 11, because the function adds ten to score
- [x] 1, because x is a private copy and score is untouched
- [ ] Nothing, because a void function cannot be called this way
> explanation: By-value parameters die with the call. Only the copy changed, so score stays 1.

### section: A reference reaches the caller's box

A reference is a nickname for a box that already exists: a second name bound once at birth, never empty, written with `&` in the parameter. From here on this topic says reference, the word compiler errors and interviews use. A reference parameter borrows the caller's real box, so writes through it land in the caller.

```cpp
void bump(int& x) {  // x is the caller's box itself
    x = x + 1;
}
int main() {
    int count{10};
    bump(count);
    std::cout << count << '\n';  // 11
}
```

This prints 11: no copy was made, and `x = x + 1` wrote straight into `count`. Reach for `&` exactly when the function must mutate the caller's variable.

**Sources:** [cppreference — references](https://en.cppreference.com/w/cpp/language/reference) · [LearnCpp — pass by lvalue reference](https://www.learncpp.com/cpp-tutorial/pass-by-lvalue-reference/)

### quiz:predict: What does the program above print?
@id: l1-pass-by-reference
```cpp
void bump(int& x) {
    x = x + 1;
}
int main() {
    int count{10};
    bump(count);
    std::cout << count << '\n';
}
```
- [ ] 10, because parameters always copy
- [x] 11, because the reference parameter writes into the caller's box
- [ ] Nothing, because & parameters refuse plain variables
> explanation: No copy exists here. The reference names count itself, so the write lands in the caller.

### section: Const references borrow read-only

A `const` reference parameter, `const std::string& tag`, borrows the caller's box read-only: no copy, and the compiler refuses any write through it. That promise is why every caller is welcome: plain boxes, locked (`const`) boxes, and even temporaries all bind to a read-only borrow. Working rule: copy tiny boxes, borrow big ones you only read, and lock what you borrow.

```cpp
bool long_enough(const std::string& tag) {
    return tag.size() >= 2;
}
int main() {
    const std::string fixed{"v1"};
    std::cout << long_enough(fixed) << ' ' << long_enough("v2-long") << '\n';
}
```

Both calls compile and this prints `1 1`: the locked box binds because nothing may change it, and the temporary lives long enough to be read during the call.

**Sources:** [cppreference — cv type qualifiers](https://en.cppreference.com/w/cpp/language/cv) · [LearnCpp — lvalue references to const](https://www.learncpp.com/cpp-tutorial/lvalue-references-to-const/)

### quiz:mcq: A helper takes const std::string& tag and only reads it. Which calls compile?
@id: l1-const-reference
- [x] All three: a plain variable, a const variable, and a temporary
- [ ] Only a plain variable, because references demand writable boxes
- [ ] Only a const variable, because the parameter is const
> explanation: Read-only borrows accept every caller: nothing risks a write, so nothing is turned away.

### section: Addresses in one breath

Four one-sentence tools, used together from L3 on: `&box` takes a box's address; a pointer such as `const int*` holds an address and sees the box read-only; `nullptr` is the empty address, meaning no box; `*p` visits the box an address points at. Full pointer depth, when absence is normal or the target must switch, waits for its own unit in L4.

```cpp
int box{7};
const int* p = &box;  // p holds box's address
std::cout << *p << '\n';  // visits box: prints 7
```

`p` is not the box, it is where the box lives. Checking `p == nullptr` before visiting is the habit that keeps address code honest.

**Sources:** [cppreference — pointers](https://en.cppreference.com/w/cpp/language/pointer) · [LearnCpp — introduction to pointers](https://www.learncpp.com/cpp-tutorial/introduction-to-pointers/)

### quiz:matching: Match each spelling to what it means
@id: l1-address-pointer-nullptr
- `&box` => takes the address of a box
- `const int*` => holds an address with a read-only view
- `nullptr` => the empty address: no box
- `*p` => visits the box an address points at
> explanation: Take an address with &, hold it in a pointer, test for nullptr, visit with *.

### section: Overloads share a name, differ in signature

Two functions may share a name when their signatures differ: different parameter counts or types. Each same-named function is one overload. The compiler picks the overload whose parameters match the argument types; same name, different jobs, chosen at the call.

```cpp
std::string tag(int n) { return "int"; }
std::string tag(double x) { return "double"; }
int main() {
    std::cout << tag(2) << ' ' << tag(2.5) << '\n';
}
```

This prints `int double`: `2` is an `int`, `2.5` is a `double`, and each call wakes its own overload. The return type never decides; only the parameters count.

**Sources:** [cppreference — overload resolution](https://en.cppreference.com/w/cpp/language/overload_resolution) · [LearnCpp — introduction to function overloading](https://www.learncpp.com/cpp-tutorial/introduction-to-function-overloading/)

### quiz:predict: What does the program above print?
@id: l1-overloads
```cpp
std::string tag(int n) { return "int"; }
std::string tag(double x) { return "double"; }
int main() {
    std::cout << tag(2) << ' ' << tag(2.5) << '\n';
}
```
- [ ] double double, because the last overload wins every call
- [ ] int int, because the first overload wins every call
- [x] int double, because each call picks the overload matching its argument type
> explanation: Overload choice follows the arguments. Int goes to int, double goes to double.

### section: Default arguments fill trailing slots

A trailing parameter may carry a default, `int rate = 4`, which the call may omit; omitted slots fill left to right from the defaults. Defaults live in the declaration, never repeat them at the definition, and once one parameter defaults, every parameter after it must too.

```cpp
int fee(int weight, int rate = 4);
int main() {
    std::cout << fee(3) << ' ' << fee(3, 9) << '\n';
}
```

Both calls compile: the first borrows the default rate, the second overrides it. A call that omits a slot with no default is refused.

**Sources:** [cppreference — default arguments](https://en.cppreference.com/w/cpp/language/default_arguments) · [LearnCpp — default arguments](https://www.learncpp.com/cpp-tutorial/default-arguments/)

### quiz:mcq: With int fee(int weight, int rate = 4); which call is refused?
@id: l1-default-arguments
- [ ] fee(3), because the default fills the missing rate
- [ ] fee(3, 9), because an explicit argument overrides the default
- [x] fee(), because weight has no default to fall back on
> explanation: Defaults fill trailing slots only. A slot without one must be handed a value.

## L2

### section: Follow a value through nested calls

Trace nested calls inside out: finish the innermost call first, hand its return value to the next call out, and write each handoff down. Each call owns its parameters privately; nothing leaks sideways between them. A call stack is the pile of half-finished calls waiting on inner results: the innermost finishes first and the pile unwinds outward.

```cpp
int twice(int x) { return x * 2; }
int plus(int a, int b) { return a + b; }
int main() {
    std::cout << plus(twice(3), twice(4)) << '\n';
}
```

`twice(3)` returns 6, `twice(4)` returns 8, and `plus(6, 8)` returns 14. The stack held `plus` waiting while both inner calls ran and vanished.

**Sources:** [cppreference — functions](https://en.cppreference.com/w/cpp/language/function) · [LearnCpp — function return values](https://www.learncpp.com/cpp-tutorial/function-return-values-value-returning-functions/)

### quiz:predict: What does the program above print?
@id: l2-nested-calls
```cpp
int twice(int x) { return x * 2; }
int plus(int a, int b) { return a + b; }
int main() {
    std::cout << plus(twice(3), twice(4)) << '\n';
}
```
- [ ] 24, because the calls multiply instead of adding
- [x] 14, because the inner calls return 6 and 8 before plus runs
- [ ] 7, because only the first inner call counts
> explanation: Finish inner calls first: twice(3) is 6, twice(4) is 8, plus makes 14.

### section: Trace aliasing through reference parameters

A reference parameter is the caller's variable under a second name, so tracing must carry writes back out. Read each `&` parameter as "this name IS the argument": every write to the parameter rewrites the caller's variable at once, in order, before the next line runs.

```cpp
void grow(int& x) { x = x + 5; }
void grow_twice(int& x) {
    grow(x);
    grow(x);
}
int main() {
    int score{1};
    grow_twice(score);
    std::cout << score << '\n';
}
```

This prints 11: `grow_twice` borrows `score`, lends it to `grow` twice, and each visit adds 5. A table with one row per call keeps the aliasing honest.

**Sources:** [cppreference — references](https://en.cppreference.com/w/cpp/language/reference) · [LearnCpp — pass by lvalue reference](https://www.learncpp.com/cpp-tutorial/pass-by-lvalue-reference/)

### quiz:predict: What does the program above print?
@id: l2-aliasing-trace
```cpp
void grow(int& x) { x = x + 5; }
void grow_twice(int& x) {
    grow(x);
    grow(x);
}
int main() {
    int score{1};
    grow_twice(score);
    std::cout << score << '\n';
}
```
- [ ] 6, because the second call reuses the original 1
- [ ] 1, because reference parameters copy like value parameters
- [x] 11, because each nested call adds 5 to the same caller variable
> explanation: Both calls borrow score itself. Two visits, five each: 1 becomes 6, then 11.

### section: Recursion needs a base case, like a loop needs an exit

A recursive function calls itself on a smaller input until it reaches a base case, an input answered directly with no further call. The base case is the loop exit in disguise: without it the calls pile forever. Adding 1 through n reads the same both ways: the loop counts up, the recursion counts down to 1 and unwinds.

```cpp
int sum_to(int n) {
    if (n <= 1) { return n; }  // base case
    return n + sum_to(n - 1);
}
int main() {
    std::cout << sum_to(4) << '\n';
}
```

This prints 10: 4 + 3 + 2 + 1, with the base case answering `sum_to(1)` directly. The topic-02 loop twin, `for (int i{1}; i <= 4; ++i)`, adds the same four values upward.

**Sources:** [cppreference — functions](https://en.cppreference.com/w/cpp/language/function) · [LearnCpp — recursion](https://www.learncpp.com/cpp-tutorial/recursion/)

### quiz:predict: What does sum_to(4) above print?
@id: l2-recursion-base-case
```cpp
int sum_to(int n) {
    if (n <= 1) { return n; }
    return n + sum_to(n - 1);
}
int main() {
    std::cout << sum_to(4) << '\n';
}
```
- [x] 10, because the calls unwind as 4 + 3 + 2 + 1
- [ ] 4, because only the outermost call returns
- [ ] It never finishes, because every call makes another call
> explanation: The base case stops the pile at 1. Unwinding adds 4, 3, 2, 1 to reach 10.

### section: Temporaries die at the semicolon

A temporary is an unnamed value born mid-expression: it exists to serve its line, then dies at the semicolon. Using it inside its own line is perfectly safe; the danger is only in keeping a reference to it past that line. Give a value a name and it lives to its closing brace; leave it unnamed and it lives to its semicolon.

```cpp
std::string tag(int n) { return std::string("id-") + std::to_string(n); }
int main() {
    std::cout << tag(7).size() << '\n';  // safe: read inside its own line
}
```

The temporary string from `tag(7)` is read by `.size()` before the semicolon, so this prints 4. Storing a reference to it for later would outlive it; reading it now does not.

**Sources:** [cppreference — lifetime](https://en.cppreference.com/w/cpp/language/lifetime.html) · [LearnCpp — lvalue references to const](https://www.learncpp.com/cpp-tutorial/lvalue-references-to-const/)

### quiz:mcq: Why is tag(7).size() above safe while keeping a reference to tag(7) is not?
@id: l2-temporaries-die
- [ ] Temporaries never die, so both framings are equally safe
- [x] The read happens inside the temporary's own line, before it dies at the semicolon
- [ ] Size checks extend the temporary past the semicolon on their own
> explanation: Unnamed values live to their semicolon. Read inline and you are inside their life; keep them and you are not.

### section: The narrow stretch: binding a temporary locally

Binding a temporary directly to a local `const` reference stretches its life to the closing brace: `const std::string& kept = std::string("temp");` stays readable until the scope ends. The stretch is narrow: it covers that one direct binding only, never a reference smuggled out of a function, and never a secondhand nickname of a nickname. If the value must cross a function boundary, return an owning value by copy instead.

```cpp
int main() {
    const std::string& kept = std::string("temp");  // stretched to the brace
    std::cout << kept.size() << '\n';  // 4
}
```

This prints 4. Treat the stretch as a reading convenience for one screen, not storage: values that must survive the scope get a named owning variable.

**Sources:** [cppreference — references](https://en.cppreference.com/w/cpp/language/reference) · [LearnCpp — lvalue references to const](https://www.learncpp.com/cpp-tutorial/lvalue-references-to-const/)

### quiz:mcq: Which handling of std::string("temp") stays valid to the closing brace?
@id: l2-extension-narrow
- [x] Bind it directly: const std::string& kept = std::string("temp");
- [ ] Return a const& to it from your function for the caller to read later
- [ ] Keep a reference to it past the semicolon that built it
> explanation: The stretch covers one direct local binding only. Anything carried past the temporary's life dangles.

## L3

### section: An unbound reference is refused

A reference must be bound at birth: `int& choice;` with no initializer never compiles, because a reference with nobody to name is meaningless. The repair is never "bind later": once past the declaration, every `=` writes through instead of attaching. When the target depends on a condition, pick it inside the initializer with the ternary both branches already know.

```cpp
int& pick(bool first, int& a, int& b) {
    int& choice = first ? a : b;  // bound once, at birth
    return choice;
}
```

Read the compiler's refusal as type safety working: it caught a name with no variable before the program ever ran.

**Sources:** [cppreference — references](https://en.cppreference.com/w/cpp/language/reference) · [LearnCpp — lvalue references](https://www.learncpp.com/cpp-tutorial/lvalue-references/)

### quiz:bugspot: This chooser wants to name one of two variables, but it never compiles. Which statement identifies the defect?
@id: l3-unbound-reference-refused
```cpp
int& pick(bool first, int& a, int& b) {
    int& choice;
    if (first) choice = a; else choice = b;
    return choice;
}
```
- [ ] The if and else write through before binding, corrupting both variables
- [x] choice names no variable at birth, and `=` can only write through, never attach
- [ ] References can never be returned from functions, so the return type is illegal
> explanation: A reference with no initializer is refused. Pick the target in the initializer itself.

### section: The reseat myth: `=` writes through

Once bound, a reference can never be re-pointed at another variable; this surprises everyone exactly once. `ref = beta` does not move the reference from `alpha` to `beta`: it copies `beta`'s value into `alpha` through the reference. After the line below, `alpha` changed and `beta` did not.

```cpp
int alpha{1};
int beta{9};
int& ref{alpha};
ref = beta;  // writes 9 INTO alpha; still alpha's reference
```

When tracing, read every `reference = value` as "store into the original variable." If the target must truly switch, references cannot do it; the L4 pointer unit exists for exactly that case.

**Sources:** [cppreference — references](https://en.cppreference.com/w/cpp/language/reference) · [LearnCpp — pass by lvalue reference](https://www.learncpp.com/cpp-tutorial/pass-by-lvalue-reference/)

### quiz:predict: What does this print?
@id: l3-reseat-myth-writes-through
```cpp
int alpha{1}, beta{9};
int& ref{alpha};
ref = beta;
std::cout << alpha << ' ' << beta << '\n';
```
- [ ] 1 9, because the reference makes a separate copy
- [x] 9 9, because the assignment stores beta's value into alpha through the reference
- [ ] 9 1, because the reference switches from alpha to beta
> explanation: ref stays alpha's reference, so 9 lands in alpha. beta itself is untouched.

### section: A returned reference to a local dangles

A variable dies at its closing brace, but a reference handed out of the function lives on in the caller: a dangling reference. `return s` where `s` is local compiles, perhaps with a warning, and then means nothing: the caller's reference names a destroyed variable, and any use is undefined behavior. Never run dangling code to "see what happens"; classify it as invalid on sight.

```cpp
const std::string& label(int n) {
    std::string s{std::string("id-") + std::to_string(n)};
    return s;  // s dies here
}
```

The repair is ownership: return the value itself (`std::string label(...)`), so the caller gets its own variable holding a copy. Lifetime extension never crosses a return.

**Sources:** [cppreference — lifetime](https://en.cppreference.com/w/cpp/language/lifetime.html) · [LearnCpp — return by reference and return by address](https://www.learncpp.com/cpp-tutorial/return-by-reference-and-return-by-address/)

### quiz:bugspot: This label-maker compiles. How should you classify calling it? Do not predict its output.
@id: l3-returned-reference-dangles
```cpp
const std::string& label(int n) {
    std::string s{std::string("id-") + std::to_string(n)};
    return s;
}
```
- [ ] Safe: the const& return extends s past the function
- [x] Invalid: s dies at the brace, so the returned reference dangles
- [ ] A compile error: references to locals can never be returned
> explanation: Extension never crosses a return. Hand back an owning value by copy, not a reference to a dying variable.

### section: A borrow must not outlive its owner

A reference parameter is a short-term borrow: safe while the call runs. Storing its address in a longer-lived slot smuggles the borrow past the call, and if the caller handed a temporary, that value dies at the semicolon and the stored address dangles. Draw the two lives nested: the borrower's life must sit strictly inside the owner's.

```cpp
const int* slot = nullptr;
void keep(const int& v) { slot = &v; }  // stored past the call
```

If the helper must remember something past the call, remember a copy in an owning variable (`int kept_copy{v};`), never the address of a borrow.

**Sources:** [cppreference — lifetime](https://en.cppreference.com/w/cpp/language/lifetime.html) · [LearnCpp — pass by lvalue reference](https://www.learncpp.com/cpp-tutorial/pass-by-lvalue-reference/)

### quiz:bugspot: This cache stores a borrower's address for later. Which statement identifies the defect?
@id: l3-borrow-outlives-owner
```cpp
const int* slot = nullptr;
void keep(const int& v) { slot = &v; }
```
- [ ] Storing an address is illegal; only values may cross function calls
- [x] slot can outlive the borrowed value, worst with temporaries; keep an owning copy
- [ ] slot starts null, so the first stored address is always lost
> explanation: Borrows end with the call. Anything remembered longer must be an owned copy, never a smuggled address.

### section: A copy at the door updates nothing

A function that takes its input by value receives a private copy: writes inside decorate the copy, and the caller's variable never moves. A function that means to update but copies is a quiet defect: the program runs, the numbers never change. Read a plain `int x` parameter as "works on a copy"; only `int& x` reaches the caller's real variable.

```cpp
void grow(int score) { score = score * 2; }  // meant to update the caller
int main() {
    int best{10};
    grow(best);
    std::cout << best << '\n';  // still 10
}
```

The repair matches intent: take `int& score` when the caller must change, keep the copy when it must not.

**Sources:** [cppreference — functions](https://en.cppreference.com/w/cpp/language/function) · [LearnCpp — function parameters and arguments](https://www.learncpp.com/cpp-tutorial/function-parameters-and-arguments/)

### quiz:bugspot: This function means to double the caller's score, but the score never changes. Which statement identifies the defect?
@id: l3-copy-at-the-door
```cpp
void grow(int score) { score = score * 2; }
int main() {
    int best{10};
    grow(best);
    std::cout << best << '\n';
}
```
- [x] score is a copy, so *= decorates the throwaway; take int& score instead
- [ ] *= on an int overflows, so the update is silently skipped
- [ ] best is const, so writes through the parameter are refused
> explanation: By-value parameters die with the call. Only a reference parameter reaches the caller's variable.

### section: A locked variable needs a locked reference

A plain reference (`int&`) promises "I might write," so the compiler refuses to attach it to a locked variable: calling `bump(limit)` with `const int limit` fails, because a writing reference would punch through the lock. This refusal is the const system defending itself. If the function only reads, accept a locked reference (`const int&`); if it truly writes, hand it an unlocked variable.

```cpp
void bump(int& x) { x = x + 1; }
int main() {
    const int limit{10};
    bump(limit);  // refused: would unlock a locked variable
}
```

Read every "would lose const qualifier" error as "you offered a read-only variable where a writable one was demanded."

**Sources:** [cppreference — cv type qualifiers](https://en.cppreference.com/w/cpp/language/cv) · [LearnCpp — lvalue references to const](https://www.learncpp.com/cpp-tutorial/lvalue-references-to-const/)

### quiz:scenario: A readout function must accept locked variables, unlocked variables, and temporaries, and must never change them. Which signatures keep that promise? Select all that apply.
@id: l3-const-box-nonconst-nickname
- [x] `int show(const int& x)` — borrows read-only; binds to every caller kind
- [x] `int show(int x)` — copies; every caller is accepted and the original is safe
- [ ] `void bump(int& x)` — refuses locked variables and temporaries, and may write
- [ ] `const int& grab(const int& x)` returning the parameter — hands a borrow past the call
> explanation: Read-only borrowing or a small copy accepts every caller. A writable reference rejects locked callers.

### section: Visiting nullptr is undefined behavior

A pointer holding `nullptr` points at no variable, so visiting it with `*` reads nothing real: the result is undefined behavior, not a guaranteed crash. Never run a null visit to "see what happens"; classify it invalid on sight. The repair is one check before the visit: `if (p == nullptr) return fallback;`.

```cpp
int first_or(const int* p, int fallback) {
    return *p;  // visits without checking: invalid when p is nullptr
}
int main() {
    std::cout << first_or(nullptr, 0) << '\n';
}
```

The call above must never execute as written. With the guard in place, the same call honestly returns 0.

**Sources:** [cppreference — pointers](https://en.cppreference.com/w/cpp/language/pointer) · [LearnCpp — null pointers](https://www.learncpp.com/cpp-tutorial/null-pointers/)

### quiz:bugspot: How should calling first_or(nullptr, 0) above be classified? Do not predict output.
@id: l3-null-deref-classify
```cpp
int first_or(const int* p, int fallback) {
    return *p;
}
int main() {
    std::cout << first_or(nullptr, 0) << '\n';
}
```
- [ ] Safe: visiting nullptr reads a zero from the empty address
- [ ] A compile error: the compiler refuses every unguarded visit
- [x] Invalid: *p with no variable is undefined; check for nullptr first
> explanation: Null visits have no defined result. Guard with p == nullptr, then use the fallback.

### section: Every path out must return

Flowing off the end of a value-returning function, reaching the closing brace with no `return`, is undefined behavior for the caller that uses the result; only `main` may end without one. The compiler warns but still compiles, so the defense is reading: list every path through the branches and confirm each one returns.

```cpp
int sign(int n) {
    if (n > 0) { return 1; }
    if (n < 0) { return -1; }
}  // n == 0 falls off the end
int main() {
    std::cout << sign(5) << '\n';
}
```

`sign(5)` is fine, but `sign(0)` is invalid, so the function is broken as written. The repair is a final `return 0;` covering the last path.

**Sources:** [cppreference — return statement](https://en.cppreference.com/w/cpp/language/return) · [LearnCpp — function return values](https://www.learncpp.com/cpp-tutorial/function-return-values-value-returning-functions/)

### quiz:bugspot: sign(0) reaches the closing brace with no return. How should that call be classified?
@id: l3-missing-return
```cpp
int sign(int n) {
    if (n > 0) { return 1; }
    if (n < 0) { return -1; }
}
int main() {
    std::cout << sign(5) << '\n';
}
```
- [ ] Safe: a missing return hands back zero by default
- [x] Invalid: falling off a value-returning function is undefined; every path must return
- [ ] A compile error: functions with branches can never compile
> explanation: Only main may end bare. Every other value-returning path needs its own return.

### section: A parameter shadows its global

A variable defined outside every function is global: visible to all functions below it. A parameter with the same name shadows that global inside the function: every use of the name touches the parameter, and the global sits untouched. The program compiles and runs, printing the unchanged global, which is exactly why shadowing survives reviews.

```cpp
int total{0};
void add(int total) { total = total + 5; }  // shadows the global
int main() {
    add(total);
    std::cout << total << '\n';  // still 0
}
```

This prints 0: the addition decorated the parameter and died with the call. The repair is a distinct parameter name (`amount`) so the assignment reaches the global.

**Sources:** [cppreference — functions](https://en.cppreference.com/w/cpp/language/function) · [LearnCpp — function parameters and arguments](https://www.learncpp.com/cpp-tutorial/function-parameters-and-arguments/)

### quiz:bugspot: The global should grow by 5, yet it stays 0. Which statement identifies the defect?
@id: l3-shadowed-parameter
```cpp
int total{0};
void add(int total) { total = total + 5; }
int main() {
    add(total);
    std::cout << total << '\n';
}
```
- [x] The parameter shadows the global, so the write decorates the throwaway copy
- [ ] Globals are const by default, so the write is silently dropped
- [ ] The call passes a copy of the name, not the variable itself
> explanation: One name, two variables: the inner one wins. Rename the parameter so the global is reachable.

### section: Two equal overloads refuse the call

Overloads are chosen by ranking conversions, and when two overloads tie, the compiler refuses the call instead of guessing. A `long` argument ties `int` against `double`: both need a conversion of equal rank, so neither wins. Read the refusal as honesty: the call genuinely names no single function.

```cpp
void show(int n) { std::cout << "int\n"; }
void show(double x) { std::cout << "double\n"; }
int main() {
    long v{1};
    show(v);  // refused: int and double tie
}
```

The repair names the intent: convert at the call (`show(int{v})`) or add the missing `long` overload.

**Sources:** [cppreference — overload resolution](https://en.cppreference.com/w/cpp/language/overload_resolution) · [LearnCpp — introduction to function overloading](https://www.learncpp.com/cpp-tutorial/introduction-to-function-overloading/)

### quiz:bugspot: show(v) with long v refuses to compile, yet show(1) works. Which statement identifies the defect?
@id: l3-ambiguous-call
```cpp
void show(int n) { std::cout << "int\n"; }
void show(double x) { std::cout << "double\n"; }
int main() {
    long v{1};
    show(v);
}
```
- [ ] long has no conversion to either type, so no overload applies
- [x] Both overloads tie for long, so the compiler refuses to guess; convert or add an overload
- [ ] The double overload hides the int one, leaving the call with no target
> explanation: Equal-rank conversions tie. The compiler rejects ties; the author breaks them explicitly.

### section: Runaway recursion bursts the stack, so never run it

Recursion without a reachable base case is the loop with no progress in disguise: every call waits on a smaller call that never bottoms out, and each waiting call holds stack space until the pile bursts. Never call it to "see what happens". Classify by reading: name the quantity that must shrink to the base case, then confirm it actually does.

```cpp
int sum_to(int n) {
    return n + sum_to(n - 1);  // no base case: never call this
}
```

Diagnosis only: do not run this. The repair is the L2 base case, `if (n <= 1) { return n; }`, after which `sum_to(4)` prints 10 and every call is accounted for.

**Sources:** [cppreference — functions](https://en.cppreference.com/w/cpp/language/function) · [LearnCpp — recursion](https://www.learncpp.com/cpp-tutorial/recursion/)

### quiz:bugspot: Why must sum_to above never be called as written?
@id: l3-runaway-recursion
```cpp
int sum_to(int n) {
    return n + sum_to(n - 1);
}
```
- [ ] It refuses to compile: recursion demands its base case in the signature
- [ ] It returns zero for every input, because no call ever answers
- [x] No input stops the calls, so the waiting pile grows until the stack bursts
> explanation: Without a base case the calls never bottom out. Add if (n <= 1) return n first.

## L4

### section: Value or borrow: choose per input

Every input arrives one of two ways. Pass by value (`int x`) hands the function its own copy: safe and simple. Pass by reference (`const std::string& s`) lends the function the caller's variable for the call: no copy, but the function must respect the borrow. The working rule: tiny values (`int`, `double`, `bool`) travel by copy, big values (`std::string`) travel by locked reference when the function only reads.

```cpp
int next(int n) { return n + 1; }  // tiny: copy it
bool nonempty(const std::string& s) { return !s.empty(); }  // big: borrow it
int main() {
    std::cout << next(41) << ' ' << nonempty("hello") << '\n';
}
```

This prints `42 1`: the copy costs nothing, the borrow copies nothing, and the temporary `"hello"` lives exactly long enough to be read.

**Sources:** [cppreference — references](https://en.cppreference.com/w/cpp/language/reference) · [LearnCpp — pass by lvalue reference](https://www.learncpp.com/cpp-tutorial/pass-by-lvalue-reference/)

### quiz:scenario: Team rules: no pointless copies of big values, locked callers welcome. tag reads a username string; next bumps a counter int. Which designs fit? Select all that apply.
@id: l4-value-vs-reference-borrow
- [x] `tag` takes `const std::string&` — no copy, read-only, accepts locked callers and temporaries
- [x] `next` takes `int` by value and returns the new count — tiny value, caller keeps control
- [ ] `tag` takes `std::string` by value — correct output, but copies the big value on every call
- [ ] `next` takes `int&` and mutates it — refuses temporaries and locked callers, and hides the write
> explanation: Borrow big values read-only and copy tiny ones. A writable reference rejects locked callers.

### section: Pointers: the optional, reseatable borrow

Building on the L1 address cards: a pointer names a variable by where it lives, but unlike a reference it may be blank (`nullptr` means "no variable") and it can be repointed at a different variable later. That freedom has one price: check for blank before visiting. Reach for a pointer when absence is normal or the target must switch; reach for a reference when a variable is guaranteed present for the whole call.

```cpp
int first_or(const int* p, int fallback) {
    if (p == nullptr) { return fallback; }
    return *p;
}
int main() {
    int seat{7};
    std::cout << first_or(&seat, 0) << ' ' << first_or(nullptr, 0) << '\n';
}
```

Guaranteed present means reference; possibly absent or must switch means pointer plus a null check. This prints `7 0`.

**Sources:** [cppreference — pointers](https://en.cppreference.com/w/cpp/language/pointer) · [LearnCpp — introduction to pointers](https://www.learncpp.com/cpp-tutorial/introduction-to-pointers/)

### quiz:scenario: A roster has an optional captain's seat: some rounds it sits empty, and mid-game it can change hands. Which designs fit? Select all that apply.
@id: l4-pointer-optional-borrow
- [x] Hold `const int* seat`, possibly nullptr, and check `seat == nullptr` before reading
- [x] When the seat changes, repoint the pointer at the new captain's variable
- [ ] Hold `int& seat` bound once — it cannot express "empty" and cannot switch variables
- [ ] Read through the pointer without checking — a blank card visits no variable
> explanation: Pointers model absence and switching; references model guaranteed presence. Never visit unchecked.

### section: Const in a signature is a signed promise

Read `const` in a signature as a promise the compiler enforces. `bool long_enough(const std::string& tag)` promises two things: it will not copy your variable, and it will not change it. That promise is why locked variables, unlocked variables, and temporaries can all call it: none of them risk anything. A plain `&` advertises "I might write," so locked variables and temporaries are turned away at the door.

```cpp
bool long_enough(const std::string& tag) { return tag.size() >= 2; }
int main() {
    const std::string fixed{"v1"};
    std::string flex{"v2-long"};
    std::cout << long_enough(fixed) << ' ' << long_enough(flex) << '\n';
}
```

This prints `1 1`. When you choose a signature, you choose your callers: `const&` welcomes everyone read-only, while `&` admits only variables it may write.

**Sources:** [cppreference — cv type qualifiers](https://en.cppreference.com/w/cpp/language/cv) · [LearnCpp — lvalue references to const](https://www.learncpp.com/cpp-tutorial/lvalue-references-to-const/)

### quiz:scenario: Three callers, a locked variable, an unlocked variable, a temporary, phone show(const std::string&) and bump(int&). Which calls compile? Select all that apply.
@id: l4-const-contract-params
- [x] show with the locked variable — a read-only borrow accepts locked callers
- [x] show with the temporary — a read-only borrow covers the call
- [ ] bump with the locked variable — refused: a writable reference would pierce the lock
- [ ] bump with the temporary — refused: temporaries never bind to writable references
> explanation: const& binds every caller read-only. Plain & turns away locked variables and temporaries.

### section: Name what you keep, never smuggle it out

Temporaries are safe inline and safe when bound straight to a local locked reference, but a function must never hand one back out: `const int& grab(const int& x) { return x; }` smuggles the borrow past the call, and with `grab(5)` the kept reference dangles at the semicolon. The rule fits in one line: use temporaries inline, or give them a name before studying them; to hand values out, return an owning variable by copy.

```cpp
const int& grab(const int& x) { return x; }  // smuggles the borrow out
int main() {
    const int& kept = grab(5);  // 5 dies at the semicolon: kept dangles
    std::cout << kept << '\n';  // INVALID: never read a dangling reference
}
```

Classify `kept` as invalid without running that last line. Extension covers the parameter's own call, never a reference smuggled out of it.

**Sources:** [cppreference — lifetime](https://en.cppreference.com/w/cpp/language/lifetime.html) · [LearnCpp — lvalue references to const](https://www.learncpp.com/cpp-tutorial/lvalue-references-to-const/)

### quiz:bugspot: This forwarder hands the caller's variable back out. With grab(5), how should you classify the kept reference? Do not predict output.
@id: l4-temporary-lifetime-naming
```cpp
const int& grab(const int& x) { return x; }
const int& kept = grab(5);
```
- [ ] Safe: the const& parameter extends 5 past the call
- [x] Invalid: 5 dies at the semicolon, so kept dangles — return by value instead
- [ ] A compile error: temporaries never bind to const&
> explanation: Extension covers the parameter's own call, not a reference smuggled out of it.

### section: Extension is a convenience, not storage

The local stretch from L2 is fragile: it applies to the direct binding only, never to secondhand references or anything a function returns. Treat it as a convenience for one screen of reading. If the value must survive the scope, cross functions, or outlive the variable that holds it, give it a named owning variable instead.

```cpp
int main() {
    const std::string& kept = std::string("temp");  // stretched to the brace
    std::cout << kept.size() << '\n';  // 4
}
```

Direct bind-and-read is fine; store-and-keep means name it. Anything carried past the temporary's life dangles, and no clever binding saves it.

**Sources:** [cppreference — references](https://en.cppreference.com/w/cpp/language/reference) · [LearnCpp — lvalue references to const](https://www.learncpp.com/cpp-tutorial/lvalue-references-to-const/)

### quiz:scenario: A function hands you the temporary std::string("temp"). Which handlings are safe for reading its characters? Select all that apply.
@id: l4-const-ref-extension-limits
- [x] Bind directly — `const std::string& k = std::string("temp");` — then read before the brace
- [x] Name it first — `std::string k{std::string("temp")};` — then read freely
- [ ] Return a const& to it from your function for the caller to read later
- [ ] Keep a view of it past the semicolon that built it
> explanation: Direct const& binding stretches to the brace, and naming owns outright. Carried references dangle.

### section: Which const locks which half

`const` locks whatever stands to its left, or the variable itself when nothing does; read pointer declarations right to left. `const int* p` is a pointer to locked data: repoint freely, never write through it. `int* const p` is a locked pointer to writable data: write through it, never repoint it. Say both halves aloud before defending a signature: what may move, and what may change.

```cpp
int a{1}, b{2};
const int* reader = &a;  // may repoint, may not write
int* const fixed = &a;  // may write, may not repoint
int main() {
    reader = &b;  // fine: repointing a pointer to const
    *fixed = 9;  // fine: writing through a const pointer
    std::cout << a << ' ' << b << '\n';  // 9 2
}
```

This prints `9 2`. But `*reader = 9;` would be refused (locked data) and `fixed = &b;` would be refused (locked pointer): each `const` guards exactly one half.

**Sources:** [cppreference — cv type qualifiers](https://en.cppreference.com/w/cpp/language/cv) · [LearnCpp — lvalue references to const](https://www.learncpp.com/cpp-tutorial/lvalue-references-to-const/)

### quiz:mcq: In the program above, which extra line would the compiler refuse?
@id: l4-pointer-const-positions
```cpp
int a{1}, b{2};
const int* reader = &a;
int* const fixed = &a;
```
- [ ] reader = &b, because a pointer to const can never move
- [x] *reader = 9, because the data is locked even though the pointer moves
- [ ] *fixed = 9, because a const pointer locks everything it touches
> explanation: const int* locks the data, not the pointer. Writing through reader is refused; repointing it is fine.

### section: Exit task: say who owns what

Read this unseen program end to end and deliver four things: (1) the exact printed output; (2) who owns each value; (3) which calls may mutate what; (4) how long each borrow lives. A correct output with no argument earns partial credit only. (A shorter loop for visiting every element, called range-for, arrives in module 07; nothing here needs it.)

```cpp
int fee(int weight) {
    if (weight <= 0) { return 0; }
    else if (weight <= 5) { return 4; }
    else { return 9; }
}
int add_fee(int& total, int weight) {
    total = total + fee(weight);
    return total;
}
bool long_enough(const std::string& tag) { return tag.size() >= 2; }
int main() {
    int total{0};
    add_fee(total, 6);
    std::cout << total << ' ' << long_enough("v2-long") << '\n';
}
```

Work it by hand: `main` owns `total`; `add_fee` mutates it through `&` while `weight` is a private copy; the temporary `"v2-long"` lives exactly for its call. Output `9 1`, argued, not guessed.

**Sources:** [cppreference — functions](https://en.cppreference.com/w/cpp/language/function) · [LearnCpp — function parameters and arguments](https://www.learncpp.com/cpp-tutorial/function-parameters-and-arguments/)

### quiz:scenario: Which self-check set proves the exit program above?
@id: l4-exit-task-ownership
- [ ] Run it once with the given values and confirm 9 1
- [x] Confirm 9 1, then test weights 0, 5, and 6 plus a locked caller for long_enough
- [ ] Rewrite it with different variable names and confirm 9 1 again
> explanation: One happy path proves nothing about edges. Boundary weights and a locked caller do.
