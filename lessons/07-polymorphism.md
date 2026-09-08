---
id: polymorphism
title: Polymorphism
order: 7
objectives:
  - Explain "one interface, many behaviors" with a real-world analogy
  - Use virtual and override so the right function runs at runtime
---

## L1

### section: One remote, many TVs

Imagine a universal remote with a single power button. Point it at any TV and the button does the right thing for that TV. Polymorphism is the same idea: one shared action, many behaviors, and the object itself decides which behavior runs.

In C++, a base class (like `Animal`) offers a shared action (like `speak`). Each derived class (`Dog`, `Cat`) provides its own version. When you talk to an animal through a reference or pointer, the program picks the version belonging to the real object — at runtime, while the program runs.

Always go through a reference (`Animal&`) or pointer, so the object stays whole and nothing gets cut off.

```cpp
struct Animal {
    virtual void speak() const { /* generic sound */ }
};
struct Dog : Animal {
    void speak() const override { /* woof */ }
};
void pet(const Animal& a) { a.speak(); } // a Dog woofs
```

**Sources:** [cppreference — virtual functions](https://en.cppreference.com/w/cpp/language/virtual) · [LearnCpp — virtual functions](https://www.learncpp.com/cpp-tutorial/virtual-functions/)

### section: The two magic words

Two small words make this work. `virtual` on the base function means "the choice happens at showtime, not ahead of time." `override` on the derived function means "yes, I am really replacing the base version" — and the compiler double-checks you, catching typos like a misspelled name or a wrong parameter.

Without `virtual`, the call is locked in early and you always get the base version. With it, every new animal you add later (a `Parrot`, a `Cow`) just works through the same `pet` function, with no changes to old code.

```cpp
struct Cat : Animal {
    void speak() const override { /* meow */ }
};
```

**Sources:** [LearnCpp — virtual functions](https://www.learncpp.com/cpp-tutorial/virtual-functions/) · [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

### quiz:mcq: You call speak() on an Animal& that holds a Dog. Which version runs?

- [ ] Always the generic Animal version
- [x] The Dog version, picked at runtime
- [ ] Both versions, one after the other
- [ ] It fails to compile

> The virtual keyword picks the function from the real object, not the reference type.

### quiz:matching: Match each word to its job

- virtual => choice happens at runtime, at showtime
- override => confirms "I really replace the base version"
- base reference => one handle that talks to any animal
- derived class => provides its own version of the action

> These four pieces together let one shared call reach many behaviors.

### quiz:mcq: What does the word override do on a derived function?

- [ ] It makes the program run faster
- [x] It makes the compiler double-check the replacement
- [ ] It stops anyone from inheriting further
- [ ] It copies the base version into the derived class

> override asks the compiler to confirm the match, catching typos early.

### quiz:mcq: Why does pet() take a const Animal& instead of an Animal?

- [ ] References run faster than pointers in every case
- [x] The Dog stays whole, so its own version can run
- [ ] Copies of animals speak more loudly
- [ ] Virtual only works on local variables

> A reference keeps the real object whole. A copy would cut it down to a plain Animal.

### quiz:fillblank: The word ____ on the base function moves the choice to showtime.

- [x] virtual

> virtual means the real object picks the function while the program runs.

### quiz:fillblank: Always call through a ____ or pointer so nothing gets cut off.

- [x] reference

> A reference or pointer keeps the object whole, so the right version runs.

### quiz:predict: What does the marked line run?

```cpp
struct Cat : Animal {
    void speak() const override { /* meow */ }
};
Cat c; Animal& a = c; a.speak(); // runs:
```

- [ ] The generic Animal sound
- [x] The Cat meow, picked at runtime
- [ ] Nothing, it fails to compile

> a holds a real Cat, so the virtual call reaches the Cat version.

### quiz:predict: What happens here, with no virtual in sight?

```cpp
struct Base { void who() const { /* base */ } };
struct Kid : Base { void who() const { /* kid */ } };
Kid k; Base& b = k; b.who(); // runs:
```

- [x] The Base version, locked in early
- [ ] The Kid version, picked at runtime
- [ ] Both versions, base first

> Without virtual the call is fixed early, so you always get the base version.

### quiz:ordering: Put a virtual call in the order it happens

1. Call speak() through an Animal& handle
2. The program checks the real object behind the handle
3. The matching version (Dog woofs, Cat meows) runs

> One call travels from the handle to the real object to its version.

### quiz:matching: Match each idea to what it does

- pet() => one function that handles every animal
- speak() => the shared action each animal does its way
- Parrot => a new animal that works with zero changes to pet()

> One shared action plus new animals, with old code untouched.
