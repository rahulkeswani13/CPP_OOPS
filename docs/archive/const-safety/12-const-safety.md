---
id: const-safety
title: Const Safety
order: 12
objectives:
  - Explain const as a compiler-enforced promise not to change
  - Mark read-only methods const so const objects can use them
---

## L1

### section: Museum glass

`const` is museum glass: you can look all you like, but the exhibit cannot be touched. Marking a value `const` is a promise — "this will not change" — and the compiler stands guard, refusing any code that breaks it.

Passing a read-only view (a `const` reference) is the everyday win: big objects are borrowed, not copied, and the glass guarantees the borrower cannot alter them.

```cpp
#include <string>
void print(const std::string& name) { /* read-only view */ }
```

**Sources:** [cppreference — cv qualifiers](https://en.cppreference.com/w/cpp/language/cv) · [LearnCpp — const and symbolic constants](https://www.learncpp.com/cpp-tutorial/const-constexpr-and-symbolic-constants/)

### section: Promises on methods

Methods can make the promise too. A member function marked `const` pledges "calling me changes nothing about this object." That pledge is what lets `const` objects call it — without the mark, even harmless read-only methods are locked out.

The habit is simple: if a method only reads, label it `const`. Readers instantly see what is safe, and the compiler backs the label up.

```cpp
struct Jar {
    int cookies{};
    int count() const { return cookies; } // changes nothing
};
```

**Sources:** [LearnCpp — const class objects and member functions](https://www.learncpp.com/cpp-tutorial/const-class-objects-and-member-functions/) · [cppreference — cv qualifiers](https://en.cppreference.com/w/cpp/language/cv)

### quiz:mcq: What may a const member function do?

- [ ] Change any member freely
- [x] Read members without modifying the object
- [ ] Delete the object when done
- [ ] Only run on non-const objects

> The const mark pledges read-only. The compiler rejects any change inside.

### quiz:matching: Match each word to its job

- const => a promise that this will not change
- const reference => borrow without copying or changing
- const method => reads the object, changes nothing
- breaking the promise => refused by the compiler

> Label what is read-only, and the compiler guards it for you.

### quiz:mcq: You try to change a const value. What happens?

- [ ] It changes, const is only advice
- [ ] It changes with a warning you can ignore
- [x] The compiler refuses the code
- [ ] The program asks the user first

> const is a guarded promise, not a suggestion.

### quiz:mcq: A const Jar calls j.count(). Why is that allowed?

- [ ] Const objects may call anything
- [x] count() is marked const, pledging read-only
- [ ] The compiler makes an exception for Jars
- [ ] count() secretly copies the Jar

> The const mark is the entry ticket const objects check.

### quiz:fillblank: A ____ reference borrows big objects without copying them.

- [x] const

> Read-only glass: borrow freely, change nothing.

### quiz:fillblank: Calling a non-const method on a const object is ____ by the compiler.

- [x] refused

> Without the read-only pledge, even harmless methods stay locked out.

### quiz:predict: What does j.count() return?

```cpp
struct Jar { int cookies{5}; int count() const { return cookies; } };
const Jar j; // j.count() is:
```

- [ ] It refuses to compile
- [x] 5, reading is always allowed
- [ ] 0, const objects read zeros

> count() pledges read-only, so a const Jar may call it.

### quiz:predict: What happens at the call?

```cpp
void print(const std::string& name) { /* reads only */ }
print("Ada"); // this call:
```

- [x] Works, borrowing the text unchanged
- [ ] Refused, only copies are accepted
- [ ] Deletes the original string

> The glass lets print look without touching.

### quiz:ordering: Put the const habit in the order you use it

1. Spot a value or method that only reads
2. Label it const
3. Let the compiler guard the promise

> Notice reading, label it, get it guarded.

### quiz:matching: Match each safety word to its job

- museum glass => look all you like, touch nothing
- Jar::count => a read-only method const objects can call
- print(name) => borrows text without copying it

> Label what is read-only and the guard never sleeps.
