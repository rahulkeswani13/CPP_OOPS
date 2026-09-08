---
id: interfaces
title: Interfaces and Abstract Classes
order: 8
objectives:
  - Explain pure virtual functions as a contract every plug must honor
  - Know abstract classes cannot be built directly, only inherited from
---

## L1

### section: The wall socket

Think of a wall socket. It defines a shape every plug must fit — but the socket itself does no toasting or vacuuming. An interface in C++ works the same way: it declares actions (like `area()`) without providing the wiring, and every derived class must supply its own.

You write this with a pure virtual function, marked `= 0`. The `= 0` means "no body here — whoever inherits from me must write this one."

```cpp
struct Shape {
    virtual double area() const = 0; // no wiring yet
};
```

**Sources:** [cppreference — abstract classes](https://en.cppreference.com/w/cpp/language/abstract_class) · [LearnCpp — pure virtual functions and interfaces](https://www.learncpp.com/cpp-tutorial/pure-virtual-functions-abstract-base-classes-and-interface-classes/)

### section: You cannot buy "just a plug"

You cannot create a `Shape` on its own — `Shape s;` is refused, because a blueprint with missing wiring cannot stand alone. Instead you build a concrete class like `Circle` that fills in every `= 0` function. Only then can you create objects.

This is a feature, not a limitation: the compiler guarantees nobody forgets to implement the contract. Add a `Rectangle` tomorrow and it must provide `area()` too, or it also stays unbuildable.

```cpp
struct Circle : Shape {
    double r{};
    double area() const override { return 3.14 * r * r; }
};
```

**Sources:** [LearnCpp — pure virtual functions and interfaces](https://www.learncpp.com/cpp-tutorial/pure-virtual-functions-abstract-base-classes-and-interface-classes/) · [cppreference — abstract classes](https://en.cppreference.com/w/cpp/language/abstract_class)

### quiz:mcq: What happens if you try to create an object of an abstract class?

- [ ] It builds, using empty default behavior
- [ ] It builds but crashes when used
- [x] The compiler refuses it
- [ ] It silently builds the first derived class instead

> Abstract classes are blueprints only. Build a concrete class like Circle instead.

### quiz:matching: Match each word to its job

- pure virtual => a function with no body yet, marked = 0
- abstract class => a blueprint you cannot instantiate
- implement => fill in every missing function
- contract => the promise every derived class keeps

> The contract says what, the derived class says how.

### quiz:mcq: What does the = 0 in virtual double area() const = 0 mean?

- [ ] The area is always zero
- [x] No body here, inheritors must write this one
- [ ] The function runs zero times
- [ ] The class can now be built directly

> = 0 declares the action but leaves the wiring to each derived class.

### quiz:mcq: Circle fills in area(). What can you do now?

- [ ] Build plain Shape objects as well
- [x] Build Circle objects and use them through Shape handles
- [ ] Delete the = 0 from Shape
- [ ] Nothing, Circle stays unbuildable

> A class that fills every = 0 becomes concrete, so its objects can be built.

### quiz:fillblank: A class with a pure virtual function is called an ____ class.

- [x] abstract

> Abstract means blueprint only: inherit from it, never build it directly.

### quiz:fillblank: Before Circle can be built, it must ____ every = 0 function.

- [x] implement

> Implementing fills in the missing wiring the contract demands.

### quiz:predict: What is the value of c.area()?

```cpp
struct Shape { virtual double area() const = 0; };
struct Circle : Shape {
    double r{2};
    double area() const override { return 3 * r * r; }
};
Circle c; // c.area() is:
```

- [ ] 0, since Shape has no body
- [x] 12, from Circle's own wiring
- [ ] It refuses to compile

> Circle implements the contract, so its formula runs: 3 times 2 times 2.

### quiz:predict: What happens on the second line?

```cpp
struct Shape { virtual double area() const = 0; };
Shape s;
```

- [ ] It builds with an empty area()
- [ ] It builds and crashes when used
- [x] The compiler refuses it

> A blueprint with missing wiring cannot stand alone.

### quiz:ordering: Put using an interface in the order it happens

1. Declare the contract with a pure virtual = 0
2. Write a class that fills in every missing function
3. Build objects of that class and use them

> Contract first, wiring second, objects last.

### quiz:matching: Match each shape word to its job

- Shape => the socket: declares area() with no wiring
- Circle => fills in area() so its objects can be built
- Rectangle => another plug that must also provide area()

> The socket says what, each plug says how.
