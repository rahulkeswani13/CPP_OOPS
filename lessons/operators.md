---
id: operators
title: "Operators and coherent value semantics"
order: 15
revision: curriculum-v1
layout: interleaved
quiz_policy: objective-coverage
caps: extended
objectives:
  - Overload operators with member/free placement, narrowed friend, and stream insertion.
  - Trace chaining, conversions, return values, and const operands through operator calls.
  - Diagnose surprising mutation, dangling returns, asymmetric conversions, and inconsistent ordering.
  - Defend conventional symbols, one coherent core, and named functions where clearer.
---

## L1

### section: An overload is a function with a symbol for a name

When the compiler sees `wallet + tip` and both sides are `Money`, it calls a function you wrote whose name is `operator+`. Overloading teaches an existing symbol new work on your own type. It never invents a fresh symbol, and a few symbols refuse the job entirely (`::`, `.`, `.*`, and `?:` cannot be overloaded). A call `a + b` means `operator+(a, b)` whenever that overload fits the operands best.

```cpp
Money operator+(Money left, const Money& right) {
    left += right;
    return left;
}
// client code:
Money total = wallet + tip;  // calls operator+(wallet, tip)
```

The parameters borrow exactly like ordinary function parameters: big operands arrive as a const reference borrow, which borrows read-only with no copy while plain, const, and temporary callers all bind.

**Sources:** [cppreference — operator overloading](https://en.cppreference.com/w/cpp/language/operators) · [cppreference — arithmetic operators](https://en.cppreference.com/w/cpp/language/operator_arithmetic)

### quiz:mcq: Both `wallet` and `tip` are Money. Which call does `wallet + tip` mean?
@id: l1-plus-is-a-call
- [x] `operator+(wallet, tip)`, the free overload taking two Money operands
- [ ] `wallet.operator+(tip)`, because every operator is a member call
- [ ] `plus(wallet, tip)`, because symbols are aliases for plain names
> explanation: A free overload names the symbol; the expression is that call.

### section: Member or free: let both sides convert

Member vs free placement is the home rule of this topic: operators needing privileged access are members; symmetric conversions and stream insertion are free functions. `+=` mutates its own object, so it is a member reaching the private count. `+` must treat both sides alike, so it is a free function built on `+=`: with a free `+`, a value on either side converts through the same path. Stream insertion is free for a harder reason: its left operand is a stream your class must never claim as its own member.

```cpp
class Money {
public:
    Money& operator+=(const Money& other) {  // member: mutates this object
        cents_ += other.cents_;
        return *this;
    }
private:
    long long cents_{0};
};
```

**Sources:** [cppreference — operator overloading](https://en.cppreference.com/w/cpp/language/operators) · [cppreference — friend declaration](https://en.cppreference.com/w/cpp/language/friend)

### quiz:mcq: Why is `+` a free function while `+=` is a member?
@id: l1-plus-free-placement
- [x] Both `+` operands convert symmetrically; `+=` mutates its own object
- [ ] Members run faster, and `+=` is used more often than `+`
- [ ] Free functions cannot read private state, so `+` stays honest
> explanation: Placement follows conversion symmetry and mutation, not speed.

### section: friend opens exactly one door

A `friend` declaration inside the class names one exact function allowed to touch private state — here, the printer reading the raw cent count. Friendship is narrow: it is granted to that signature only, it is not inherited by derived classes, and it does not spread to other functions in the same file. Reach for it only when no public accessor should exist for the data the function needs.

```cpp
class Money {
public:
    // ... +=, ==, <=> ...
    friend std::ostream& operator<<(std::ostream& out, const Money& money);
private:
    long long cents_{0};
};
```

Money also offers a `cents()` reader for arithmetic clients; the printer stays a friend so formatting reaches the raw count without widening the public API for everyone.

**Sources:** [cppreference — friend declaration](https://en.cppreference.com/w/cpp/language/friend) · [cppreference — operator overloading](https://en.cppreference.com/w/cpp/language/operators)

### quiz:mcq: What does the friend declaration on the printer grant?
@id: l1-friend-one-door
- [x] That one printer signature may read the private cent count
- [ ] Every stream helper in the file may read all privates
- [ ] Derived classes inherit the right to read the cent count
> explanation: Friendship names one function; it never spreads or inherits.

### section: Stream insertion returns the stream

`std::ostream& operator<<(std::ostream& out, const Money& money)` prints and hands the stream back, and that returned stream is what makes `std::cout << a << b` chain left to right. The Money operand is a const reference borrow: printing reads and never mutates. Keep formatting inside the function so every print site agrees.

```cpp
std::ostream& operator<<(std::ostream& out, const Money& money) {
    const long long all{money.cents()};
    out << all / 100 << '.';
    const long long rest{all % 100};
    if (rest < 10) {
        out << '0';
    }
    return out << rest;
}
std::cout << Money{400} << " and " << Money{900} << '\n';
```

The line above prints `4.00 and 9.00`: the first insertion returns the stream, the text follows, then the second amount.

**Sources:** [cppreference — operator<< for strings](https://en.cppreference.com/w/cpp/io/basic_ostream/operator_ltlt) · [cppreference — operator overloading](https://en.cppreference.com/w/cpp/language/operators)

### quiz:predict: What does the last line above print?
@id: l1-stream-chain
```cpp
std::cout << Money{400} << " and " << Money{900} << '\n';
```
- [x] 4.00 and 9.00, because each insertion returns the stream for the next
- [ ] 400 and 900, because the printer shows the raw cent count
- [ ] 4.00, because the second insertion overwrites the first
> explanation: Chaining threads one stream through both insertions in order.

### section: Grow the compound core, derive the plain one

Compound assignment core is the second home term: `+=`-style operations are the mutating core from which plain `+` is derived, keeping chaining, conversions, and const operands coherent. `operator+=` is a member returning `Money&` — the mutated object itself, which is why `a += b += c` chains. `operator+` copies its left operand, applies `+=` to the copy, and returns the copy, so neither operand moves.

```cpp
Money a{400};
Money b{900};
Money c = a + b;
std::cout << c.cents() << '\n' << a.cents() << '\n';
```

The sum is fresh: `c` holds 1300 while `a` still holds 400. One mutating core plus one deriving wrapper is the whole arithmetic engine.

**Sources:** [cppreference — arithmetic operators](https://en.cppreference.com/w/cpp/language/operator_arithmetic) · [cppreference — copy assignment](https://en.cppreference.com/w/cpp/language/copy_assignment)

### quiz:predict: What does the program above print?
@id: l1-compound-core
```cpp
Money a{400};
Money b{900};
Money c = a + b;
std::cout << c.cents() << '\n' << a.cents() << '\n';
```
- [ ] 400 then 1300, because the sum folds back into the left operand
- [x] 1300 then 400, because the copy carries the sum and `a` is untouched
- [ ] 1300 then 1300, because `+` shares state with its left operand
> explanation: `+` adds into a copy; the operands keep their values.

## L2

### section: Trace a chain right to left

Compound assignment groups right to left, so `till += fee += tip` evaluates the right `+=` first: `fee` grows by `tip`, then `till` grows by the updated `fee`. Each `+=` returns its own mutated object by reference, and the outer call reads that fresh value. Trace the returns, not just the symbols: the value each `+=` yields is the next call's input.

```cpp
Money till{0};
Money fee{400};
Money tip{900};
till += fee += tip;
std::cout << fee.cents() << '\n' << till.cents() << '\n';
```

First `fee` becomes 1300, then `till` becomes 1300. If the grouping ran left to right instead, `till` would hold 400 — grouping is observable.

**Sources:** [cppreference — arithmetic operators](https://en.cppreference.com/w/cpp/language/operator_arithmetic) · [cppreference — operator overloading](https://en.cppreference.com/w/cpp/language/operators)

### quiz:predict: What does the program above print?
@id: l2-chain-order
```cpp
Money till{0};
Money fee{400};
Money tip{900};
till += fee += tip;
std::cout << fee.cents() << '\n' << till.cents() << '\n';
```
- [x] 1300 then 1300, because the right `+=` runs first and feeds the left
- [ ] 400 then 400, because `+=` returns the pre-add value
- [ ] 1300 then 400, because the outer call runs before the inner one
> explanation: Right grouping plus return-by-reference feeds 1300 into `till`.

### section: Conversions happen at both sides of a free operator

Money's constructor is marked `explicit`, which forbids silent implicit conversions at call sites: `Money c = 200;` is rejected because copy-initialization will not take the explicit hop. Braces still work (`Money{200}` says the conversion aloud), and a free `+` then treats a spelled-out value on either side identically. A member `+` could never promise that: even with implicit conversions allowed, its left side is already fixed as Money.

```cpp
Money m{400};
Money a = m + Money{50};      // fine: same free function
Money b = Money{200} + m;     // fine: same free function, other side
```

Both additions reach one free `operator+`. Symmetry lives in the free placement, while `explicit` keeps every conversion visible at the call site.

**Sources:** [cppreference — explicit specifier](https://en.cppreference.com/w/cpp/language/explicit) · [cppreference — operator overloading](https://en.cppreference.com/w/cpp/language/operators)

### quiz:mcq: With an explicit constructor and a free `+`, which line is rejected?
@id: l2-explicit-reject
```cpp
Money m{400};
Money a = m + Money{50};
Money b = Money{200} + m;
Money c = 200;
```
- [ ] `Money a = m + Money{50};`, because the right side needs braces
- [ ] `Money b = Money{200} + m;`, because only the right side converts
- [x] `Money c = 200;`, because copy-init refuses the explicit hop
> explanation: Explicit blocks silent hops; both spelled-out additions are symmetric.

### section: Const objects can add but cannot accumulate

`operator+` borrows both operands through const references and returns a fresh object, so it runs happily on const Money: nothing mutates, nothing needs ownership. `operator+=` is different — it mutates its own object, so the compiler refuses it on a const left side. Read the const on each parameter as the contract: borrow means callable on const, mutation means a non-const object is required.

```cpp
const Money rate{400};
const Money tip{900};
Money total = rate + tip;   // fine: both sides only borrowed
```

`total` holds 1300 while `rate` and `tip` are unchanged and still const. If the next line tried `rate += tip`, the compiler would stop it: accumulation needs a mutable owner.

**Sources:** [cppreference — operator overloading](https://en.cppreference.com/w/cpp/language/operators) · [cppreference — arithmetic operators](https://en.cppreference.com/w/cpp/language/operator_arithmetic)

### quiz:mcq: With `const Money rate{400}, tip{900};` above, which holds?
@id: l2-const-adds
- [x] `rate + tip` compiles, yields 1300, and changes neither operand
- [ ] `rate += tip` compiles, because `+=` returns the object it mutated
- [ ] Neither compiles, because const objects cannot name operators
> explanation: Borrowing `+` accepts const; mutating `+=` needs a mutable object.

## L3

### section: A `+` that mutates its left operand lies

Surprising mutation is the first diagnose target: a plain `+` that changes its left operand breaks every caller's mental model and every algorithm that adds speculatively. The defect below compiles because a non-const member `+` may legally mutate — legally is not honestly. The repair moves the work into `+=` and derives a copying `+` from it.

```cpp
class Money {
public:
    Money operator+(const Money& other) {  // member, non-const
        cents_ += other.cents_;
        return *this;
    }
};
Money a{400};
Money b = a + Money{900};
```

After the last line the client finds `a` holding 1300 instead of 400. Any later use of `a` — a second sum, a printed receipt — silently double-counts.

**Sources:** [cppreference — arithmetic operators](https://en.cppreference.com/w/cpp/language/operator_arithmetic) · [cppreference — operator overloading](https://en.cppreference.com/w/cpp/language/operators)

### quiz:bugspot: The client finds `a` changed after `a + Money{900}`. Which identifies the defect?
@id: l3-mutating-plus
```cpp
Money operator+(const Money& other) {
    cents_ += other.cents_;
    return *this;
}
```
- [ ] The return type copies, so large amounts lose their value
- [x] `operator+` mutates its left operand; plain `+` must leave both unchanged
- [ ] The parameter borrows, so the right operand cannot be trusted
> explanation: Mutation belongs in `+=`; `+` adds into a copy and returns it.

### section: A reference to a local dangles at return

Dangling returns are the second diagnose target. Below, `total` is destroyed when the function exits, so the returned reference points at an object that no longer exists — every later use is undefined behavior. This program is classified by reading and never executed: C++ Core Guidelines F.43 forbids returning a pointer or reference to a local object, directly or indirectly. The repair returns by value (`Money faster_add(...)`), letting the compiler build the result in place.

```cpp
const Money& faster_add(const Money& a, const Money& b) {
    Money total = a + b;
    return total;  // total dies here; the reference dangles
}
Money pay = faster_add(rate, tip);
```

Speed never justifies a dangling result: a reference that outlives its object is not an optimization, it is a defect. Prefer returning the value; elision already avoids the copy being feared.

**Sources:** [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines) · [cppreference — operator overloading](https://en.cppreference.com/w/cpp/language/operators)

### quiz:bugspot: Why must `faster_add` never be called, however fast it looks?
@id: l3-dangling-return
```cpp
const Money& faster_add(const Money& a, const Money& b) {
    Money total = a + b;
    return total;
}
```
- [ ] It copies both operands, so large tables run slowly
- [ ] It borrows its parameters, so temporaries cannot call it
- [x] It returns a reference to `total`, which is destroyed at return
> explanation: The local dies at return (F.43); every use of the result dangles.

### section: A member-only `+` converts one side only

Asymmetric conversions are the third diagnose target: with `+` as a member, the left operand is fixed as Money and never converts, while the right side still may. Callers discover that `m + Money{50}` works but an amount written on the left is rejected, and the error points at their call rather than at the placement choice. The repair is the free `+` derived from `+=`, which converts both sides through one path.

```cpp
class Money {
public:
    explicit Money(long long cents = 0);
    Money operator+(const Money& other) const;  // member only
};
Money m{400};
Money a = m + Money{50};   // compiles
Money b = Money{200} + m;  // compiles
Money c = 200 + m;         // rejected: no conversion for a member's left side
```

The last line fails to compile: a member operator never converts its left operand. Trace the receiver before blaming the argument.

**Sources:** [cppreference — explicit specifier](https://en.cppreference.com/w/cpp/language/explicit) · [cppreference — operator overloading](https://en.cppreference.com/w/cpp/language/operators)

### quiz:bugspot: Which expression is rejected, and why?
@id: l3-asymmetric-plus
```cpp
Money m{400};
Money a = m + Money{50};
Money b = Money{200} + m;
Money c = 200 + m;
```
- [ ] `m + Money{50}`, because the right side must convert implicitly
- [x] `200 + m`, because a member `+` never converts its left operand
- [ ] `Money{200} + m`, because two Money values cannot both convert
> explanation: Member placement fixes the left side; only a free `+` is symmetric.

### section: Ordering must agree with equality

Inconsistent ordering/equality is the fourth diagnose target. Equality/order consistency is the third home term: `==` and ordering must agree with each other and with client algorithms, and C++20 comparison facilities are used to practical depth to guarantee it. Below, `==` is defaulted (equal counts compare equal) but a hand-written `<` also reports equal values as ordered — so a sorted fee table scrambles equals and `std::sort`/`std::find` disagree about what "same" means.

```cpp
bool operator<(const Money& a, const Money& b) {
    return a.cents() <= b.cents();  // claims equals are ordered
}
```

With `Money{400} == Money{400}` true and `Money{400} < Money{400}` also true, no ordering client can behave. The repair defaults both together (`==` and `<=>`), so one member declaration keeps every comparison consistent.

**Sources:** [cppreference — three-way comparison](https://en.cppreference.com/w/cpp/language/operator_comparison) · [cppreference — defaulted comparisons](https://en.cppreference.com/w/cpp/language/default_comparisons)

### quiz:bugspot: Equal fees scramble under sort. Which identifies the defect?
@id: l3-inconsistent-order
```cpp
bool operator<(const Money& a, const Money& b) {
    return a.cents() <= b.cents();
}
```
- [ ] The parameters borrow, so equal values cannot be compared
- [x] `<` reports equal values as ordered while `==` calls them equal
- [ ] The return type should be Money, so chains keep their type
> explanation: Ordering and equality must agree; default `==` and `<=>` together.

## L4

### section: Keep every symbol conventional

Symbols carry reader expectations: `+` adds, `==` tests sameness, `<<` prints. A teammate proposing `operator*` to "join" two carts, or `operator^` for an express upgrade, spends that trust for novelty — the next reader, and every generic algorithm, will misread the expression. When no conventional symbol fits, that is information: the operation wants an ordinary named function whose name says what it does.

```cpp
Money express(Money price) {       // a name, not a symbol
    return price + price;          // doubling is visible in the body
}
```

`express(price)` reads as a decision; `price ^ price` reads as a puzzle. Convention is a shared contract with every future reader.

**Sources:** [cppreference — operator overloading](https://en.cppreference.com/w/cpp/language/operators) · [LearnCpp — overloading arithmetic operators](https://www.learncpp.com/cpp-tutorial/overloading-the-arithmetic-operators-using-friend-functions/)

### quiz:scenario: A teammate proposes `cart ^ cart` for the express upgrade. Which feedback holds?
@id: l4-conventional-symbols
- [ ] Take it: short symbols keep pricing code compact
- [x] Keep symbols conventional: doubling is `express(price)`, a named function
- [ ] Take it, but document the symbol in a comment at each call site
> explanation: Novel symbols mislead readers and algorithms; names say the deed.

### section: Derive every related operation from one core

One coherent core beats five matching handwritten operations. Implement `+=` once as the mutating member, derive `+` from it, and default `==` with `<=>` together so the compiler rewrites the rest consistently (`!=`, `<`, `>`, and friends all follow the declared pair). Each family then has exactly one place to fix: change the core and every derived operation follows, with chaining, conversions, and const operands coherent by construction.

```cpp
class Money {
public:
    Money& operator+=(const Money& other);          // the single mutating core
    bool operator==(const Money&) const = default;  // equality, defaulted
    auto operator<=>(const Money&) const = default; // ordering, defaulted
};
Money operator+(Money left, const Money& right) {   // derived, free
    left += right;
    return left;
}
```

Count the handwritten logic: one body. Everything else is derivation or defaulting.

**Sources:** [cppreference — arithmetic operators](https://en.cppreference.com/w/cpp/language/operator_arithmetic) · [cppreference — defaulted comparisons](https://en.cppreference.com/w/cpp/language/default_comparisons)

### quiz:scenario: A review finds hand-written `+`, `+=`, `==`, `!=`, and `<`. Which redesign defends best?
@id: l4-coherent-core
- [x] One `+=` core, derive `+` from it, default `==` with `<=>` together
- [ ] Keep all five handwritten so each can be tuned independently
- [ ] Delete `+=` and implement everything in terms of `+`
> explanation: One core plus derivation keeps every related operation consistent.

### section: When the symbol lies, write a name

Prefer ordinary named functions when clearer is the closing home rule. `add_fee(price, weight)` says which fee schedule applies; `price + weight` hides the schedule inside an overload the reader must go find. Names also carry units and policies the symbol cannot: `from_dollars(4)` cannot be confused with `Money{400}`, while `Money{4}` begs the question. Use symbols for value-like arithmetic with settled meaning; use names for domain decisions.

```cpp
Money add_fee(Money total, int weight) {       // schedule is in the name
    return total + Money{parcels::fee(weight) * 100};
}
```

`parcels::fee` is the shared Project A schedule: 0 for non-positive weights, 4 up to and including 5, 9 above. The name `add_fee` points at it; `+` alone never could.

**Sources:** [cppreference — operator overloading](https://en.cppreference.com/w/cpp/language/operators) · [cppreference — output streams](https://en.cppreference.com/w/cpp/io/basic_ostream/operator_ltlt)

### quiz:scenario: Pricing needs the parcel schedule added to a running total. Which spelling defends best?
@id: l4-named-function
- [ ] `total + weight`, with the schedule hidden inside an overload
- [x] `add_fee(total, weight)`, naming the schedule the call applies
- [ ] `total ^ weight`, a fresh symbol no reader will misread
> explanation: Domain decisions want names; symbols serve settled arithmetic.

### section: Exit task: prove a Money table

Read this unseen program end to end. It totals four parcel fees as Money and prints the table total. Deliver four things: (1) the exact printed output; (2) an invariant argument showing the non-negative-cents rule survives every operation (each fee is 0 or more, `+=` adds non-negatives, `+` copies); (3) boundary weights 0, 5, and 6 with their expected fees (0, 4, and 9); (4) a sort-consistency check: sort a small fee table and show equal values stay `==` and adjacent. A correct output with no argument earns partial credit only.

```cpp
Money total{0};
for (int w{0}; w <= 6; w = w + 2) {
    total += Money{parcels::fee(w) * 100};
}
std::cout << total << '\n';
```

Work it by hand: the weights are 0, 2, 4, 6, priced 0, 4, 4, 9 dollars — 1700 cents in all, printed as `17.00`. Boundary weights are 0, 5, 6; an express double is `express_fee`, twice the price, still Money arithmetic.

**Sources:** [cppreference — three-way comparison](https://en.cppreference.com/w/cpp/language/operator_comparison) · [LearnCpp — overloading comparison operators](https://www.learncpp.com/cpp-tutorial/overloading-the-comparison-operators/)

### quiz:scenario: Which self-check set proves the Money table?
@id: l4-exit-proof
- [ ] Run it once with the given weights and confirm 17.00
- [x] Confirm 17.00, test weights 0, 5, 6, sort a fee table for == consistency
- [ ] Rewrite it with different variable names and confirm 17.00 again
> explanation: One happy path proves nothing. Boundaries plus ordering agreement do.
