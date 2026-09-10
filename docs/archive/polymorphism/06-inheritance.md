---
id: inheritance
title: "Inheritance: reuse by family"
order: 6
objectives:
  - Explain inheritance: a new class reuses and extends a base class.
  - Read a simple base/derived pair and name what the derived reuses.
---

## L1

### section: "A car is a kind of vehicle"

Car makers do not reinvent the wheel, engine, and seats for every model — each new car reuses the common vehicle design and adds its own extras, like a sunroof. **Inheritance** is that reuse for classes: you write one **base** class with everything the family shares, then each **derived** class automatically gets all of it and adds only what is new. A `Dog` reuses everything an `Animal` can do (eat, sleep) and adds barking; a `SavingsAccount` reuses the plain account and adds interest. One shared design, many specialized children — fix a bug in the base, and every child benefits.

**Sources:** [LearnCpp — basic inheritance in C++](https://www.learncpp.com/cpp-tutorial/basic-inheritance-in-c/) · [cppreference — derived class](https://en.cppreference.com/w/cpp/language/derived_class)

### section: Base and derived in C++

In C++ the child names its parent with a small `: public` note, then simply uses everything it inherited as if it were its own:

```cpp
class Animal {
public:
    void eat() { /* shared */ }
};
class Dog : public Animal {
public:
    void bark() { /* new */ }
};
Dog rex{};
rex.eat();
rex.bark();
```

`Dog` never rewrote `eat` — it inherited it from `Animal` and added `bark`. Read `: public Animal` as "a Dog is a kind of Animal, plus extras". That single sentence — what is shared, what is new — is all you need to read any small family tree.

**Sources:** [cppreference — derived class](https://en.cppreference.com/w/cpp/language/derived_class) · [LearnCpp — intro to object-oriented programming](https://www.learncpp.com/cpp-tutorial/introduction-to-object-oriented-programming/)

### quiz:mcq: What does `class Dog : public Animal` mean?

- [ ] Dog and Animal are unrelated classes that share a name.
- [x] Dog reuses everything from Animal and can add its own extras.
- [ ] Animal reuses everything from Dog and becomes the child.
- [ ] Dog deletes Animal and replaces it completely.

> The derived class inherits the base's members, then extends with its own.

### quiz:mcq: Pick the line where every word meaning is correct.

- [x] Base = shared parent design, Derived = child plus extras, Inherits = reuses as its own.
- [ ] Base = child with extras, Derived = shared parent, Inherits = deletes the parent.
- [ ] Base = unrelated copy, Derived = nickname, Inherits = hides everything forever.

> Parent holds what is shared; each child adds only what is new.
### quiz:matching: Match each family word to its job

- base => the shared parent design holding common parts
- derived => the child that adds only what is new
- inherits => reuses the parent's pieces as its own

> Parent holds what is shared; each child adds extras.

### quiz:fillblank: Write everything the family shares once in the ____ class.

- [x] base

> One shared design serves many specialized children.

### quiz:ordering: Put growing a class family in order

1. Write the base with everything the family shares
2. Derive each child, adding only what is new
3. Fix the base once and every child benefits

> Share once, extend small, fix centrally.

### quiz:predict: What can `rex` do after these lines?

```cpp
Dog rex{};
rex.eat();
rex.bark();
```

- [ ] Only bark, eat stayed locked in the parent
- [x] Both eat and bark, inherited plus its own
- [ ] Neither, children start out empty

> `Dog` inherited `eat` and added `bark`, so both work on `rex`.

### quiz:mcq: Why fix a shared bug in the base class?

- [ ] So only the base changes and children stay broken
- [x] One fix flows to every child that reuses it
- [ ] So each child must rewrite the same fix

> Shared design means shared repairs, like one engine recall.

### quiz:fillblank: In `class Dog : public Animal`, a Dog is a kind of ____ plus extras.

- [x] Animal

> Read the `: public` note as is-a-kind-of with more added.

### quiz:matching: Match each Animal piece to its role

- Animal => the parent holding shared actions like eat
- Dog => the child adding something new like bark
- `: public Animal` => the note saying Dog is a kind of Animal

> Shared stays up top; new tricks live in the child.

### quiz:mcq: How much of `eat` did `Dog` have to rewrite?

- [ ] All of it, children always start from zero
- [x] None of it, `Dog` inherited `eat` as its own
- [ ] Half of it, the name only

> Inheritance reuses: write once in the base, use everywhere below.
