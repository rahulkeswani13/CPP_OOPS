---
id: solid-patterns
title: SOLID and Design Patterns
order: 13
objectives:
  - State the one-job idea behind Single Responsibility and SOLID
  - Recognize common patterns as shared names for proven recipes
---

## L1

### section: Five tidy-code habits

SOLID is five habits that keep code tidy as it grows. The first — Single Responsibility — says each class should have one job: a toaster toasts; it should not also do your taxes. When each piece has one reason to change, fixes stop rippling everywhere.

The other four push the same direction: stay open to new behavior without rewriting old code, keep substitutes interchangeable, favor small focused interfaces, and depend on sketches (abstractions) rather than concrete details.

```cpp
#include <string>
struct Logger { void save(const std::string& m); };
struct Greeter {
    Logger& log;
    void hello() { log.save("hi"); } // greeting only
};
```

**Sources:** [SOLID principles](https://en.wikipedia.org/wiki/SOLID) · [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

### section: Recipes experts reuse

Design patterns are simply famous recipes with shared names. The Observer is a newsletter: one publisher, many subscribers, everyone updated automatically. The Factory is a vending machine: you pick what you want, it builds it. The Singleton is the one ship captain: exactly one in charge.

Learn the names first, not the code. Patterns are shared vocabulary — saying "let us use an Observer here" conveys a whole design in one word.

**Sources:** [Refactoring.Guru — design patterns](https://refactoring.guru/design-patterns) · [SOLID principles](https://en.wikipedia.org/wiki/SOLID)

### quiz:mcq: What does Single Responsibility ask of a class?

- [ ] It should do everything in one place
- [x] It should have exactly one job
- [ ] It should never talk to other classes
- [ ] It should have only one method

> One job means one reason to change, so fixes stop rippling everywhere.

### quiz:matching: Match each name to its idea

- Single Responsibility => one job per class
- Observer => newsletter-style automatic updates
- Factory => a vending machine that builds objects
- Pattern => a named, reusable design recipe

> Patterns name proven designs so teams can discuss them in one word.

### quiz:mcq: Greeter holds a Logger& instead of making its own logger. Which habit is that?

- [ ] Do everything in one class
- [x] Depend on sketches, not concrete details
- [ ] Never talk to other classes
- [ ] Copy the logger into every greeter

> Greeter leans on a sketch of logging, keeping greeting its only job.

### quiz:mcq: A teammate says let us use an Observer here. What did those words convey?

- [ ] An order to write more code
- [x] A whole newsletter-style design in one word
- [ ] A ban on all other patterns
- [ ] Nothing until the code is shown

> Pattern names are shared vocabulary for proven designs.

### quiz:fillblank: A toaster toasts; it should not also do your ____.

- [x] taxes

> One job means one reason to change.

### quiz:fillblank: The Factory is a ____ machine: pick what you want, it builds it.

- [x] vending

> You choose, it builds, no wiring exposed.

### quiz:predict: What does hello() do?

```cpp
struct Logger { void save(const std::string& m); };
struct Greeter {
    Logger& log;
    void hello() { log.save("hi"); } // hello() does:
};
```

- [ ] Toasts bread and files taxes
- [x] Greeting only, saving "hi" through its logger
- [ ] Nothing, it fails to compile

> hello() has one job and borrows help for the rest.

### quiz:predict: If how saving works changes, which struct must change?

```cpp
struct Logger { void save(const std::string& m); };
struct Greeter {
    Logger& log;
    void hello() { log.save("hi"); }
};
// Saving changes touch:
```

- [x] Logger only, greeting stays untouched
- [ ] Greeter only, logging stays untouched
- [ ] Both, every change ripples everywhere

> One job per class keeps fixes from rippling.

### quiz:ordering: Put using a pattern name in the order it happens

1. Spot a newsletter-style update problem
2. Say let us use an Observer here
3. The team pictures the whole design at once

> Name the recipe and everyone sees the dish.

### quiz:matching: Match each design name to its idea

- Singleton => the one ship captain, exactly one in charge
- SOLID => five habits that keep code tidy as it grows
- substitutes => new pieces that swap in interchangeably

> Five habits plus famous recipes keep big code friendly.
