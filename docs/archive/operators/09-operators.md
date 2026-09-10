---
id: operators
title: Operator Overloading
order: 9
objectives:
  - Explain operators as nicknames for functions on your own types
  - Overload arithmetic and comparison while keeping meanings honest
---

## L1

### section: Nicknames for functions

You already use `+` to add numbers. Operator overloading lets you teach `+` to work with your own types too — like adding two `Money` piggy banks into one. The operator is just a friendly nickname for a function you write.

Whenever the program sees `wallet1 + wallet2`, it calls your function with the two wallets as inputs and uses whatever it returns.

```cpp
struct Money { double amount{}; };
Money operator+(Money a, Money b) {
    return {a.amount + b.amount};
}
```

**Sources:** [cppreference — operators](https://en.cppreference.com/w/cpp/language/operators) · [LearnCpp — overloading arithmetic operators](https://www.learncpp.com/cpp-tutorial/overloading-the-arithmetic-operators-using-friend-functions/)

### section: Keep the nickname honest

With great nicknames comes one rule: keep the meaning obvious. `+` should combine things, `==` should compare things, `<` should order things. If your `+` secretly multiplied, every reader — including future you — would be misled.

Honest operators make your types feel like built-ins: code reads naturally, and nobody must memorize surprises.

```cpp
bool operator==(Money a, Money b) {
    return a.amount == b.amount;
}
```

**Sources:** [cppreference — operators](https://en.cppreference.com/w/cpp/language/operators) · [LearnCpp — overloading arithmetic operators](https://www.learncpp.com/cpp-tutorial/overloading-the-arithmetic-operators-using-friend-functions/)

### quiz:mcq: You defined operator+ for Money. What does wallet1 + wallet2 do?

- [ ] It adds the struct sizes in memory
- [x] It calls your function and returns the combined Money
- [ ] It converts both wallets to plain numbers
- [ ] It always fails to compile for custom types

> Defining operator+ teaches + a new type. Your function decides the result.

### quiz:matching: Match each word to its job

- operator+ => combines two values into one
- operator== => checks whether two values are equal
- overload => teach an operator a brand-new type
- operand => a value an operator works on

> Operators are nicknames. Operands are what they act upon.

### quiz:mcq: Your teammate reads if (a == b) on Money. What should it mean?

- [x] The two amounts are equal
- [ ] The two structs share one memory address
- [ ] The wallets are added together
- [ ] Anything the author secretly chose

> == should compare things, so readers trust it at a glance.

### quiz:mcq: Why keep operator meanings honest?

- [ ] Honest operators compile faster
- [ ] The compiler rejects creative meanings
- [x] Code reads naturally with zero surprises
- [ ] Honest code needs no tests

> Types that act like built-ins need no memorizing.

### quiz:fillblank: In wallet1 + wallet2, the two wallets are called ____.

- [x] operands

> Operands are the values an operator works on.

### quiz:fillblank: Teaching + to work with Money is called operator ____.

- [x] overloading

> Overloading gives an old operator a brand-new type.

### quiz:predict: What is w3.amount?

```cpp
Money operator+(Money a, Money b) {
    return {a.amount + b.amount};
}
Money w1{5}, w2{7}, w3{w1 + w2}; // w3.amount is:
```

- [ ] 57
- [x] 12
- [ ] It fails to compile for custom types

> Your function ran and handed back the combined Money.

### quiz:predict: What is (w1 == w2)?

```cpp
bool operator==(Money a, Money b) {
    return a.amount == b.amount;
}
Money w1{5}, w2{5}; // (w1 == w2) is:
```

- [x] true, the amounts match
- [ ] false, different wallets never match
- [ ] It fails to compile

> == compares the amounts, and 5 equals 5.

### quiz:ordering: Put wallet1 + wallet2 in the order it happens

1. The program spots + with two Money values
2. It calls your operator+ with both wallets
3. Your returned Money becomes the result

> Spot the types, call your function, keep what it returns.

### quiz:matching: Match each operator word to its job

- operator< => orders two values, like sorting prices
- return value => the combined Money your function hands back
- honest nickname => + combines and == compares, no surprises

> Nicknames stay friendly only when they stay honest.
