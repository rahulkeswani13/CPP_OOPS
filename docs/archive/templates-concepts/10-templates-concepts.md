---
id: templates-concepts
title: Templates and Concepts
order: 10
objectives:
  - Explain templates as one recipe with blanks for any type
  - Explain concepts as house rules the blanks must satisfy
---

## L1

### section: A recipe with blanks

Imagine a cookie recipe that says "add 2 cups of ___" — flour, sugar, oats, whatever fits. A template is a function recipe with blanks where types go. You write `bigger` once, and it works for `int`, `double`, or text, because the compiler fills in the blank separately for each use.

The blank is called a type parameter (usually named `T`). Each filled-in copy is prepared automatically — you never hand-write one per type.

```cpp
template <typename T>
T bigger(T a, T b) { return (a > b) ? a : b; }
auto m = bigger(3, 7); // the blank T becomes int
```

**Sources:** [cppreference — templates](https://en.cppreference.com/w/cpp/language/templates) · [LearnCpp — function templates](https://www.learncpp.com/cpp-tutorial/function-templates/)

### section: House rules for the blanks

A recipe blank still has limits: you cannot bake soup in a cookie cutter. A concept is a house rule for the blank — for example, "this type must support `>`". If someone tries a type that breaks the rule, they get a clear, friendly error pointing at the rule instead of pages of gibberish.

Templates save you from copy-paste; concepts save you from confusing errors. Together they let one recipe serve many types safely.

```cpp
template <typename T>
concept Comparable = requires(T a, T b) { a > b; };
```

**Sources:** [cppreference — constraints and concepts](https://en.cppreference.com/w/cpp/language/constraints) · [cppreference — function templates](https://en.cppreference.com/w/cpp/language/function_template)

### quiz:mcq: What happens with bigger(2.5, 9.1) from the recipe above?

- [ ] It fails, since the recipe was written for int
- [ ] It truncates both to int and returns 9
- [x] It works, with the blank T becoming double
- [ ] It compares them as text

> The compiler fills the blank per use, so one recipe serves every fitting type.

### quiz:matching: Match each word to its job

- template => one recipe with blanks for types
- type parameter => the blank itself, usually named T
- instantiation => the filled-in copy the compiler prepares
- concept => the rule a blank must satisfy

> Templates remove copy-paste. Concepts keep the blanks honest.

### quiz:mcq: Why add a concept like Comparable to a template?

- [ ] Concepts make the program run faster
- [x] Rule-breakers get a clear error at the rule
- [ ] Concepts remove the need for tests
- [ ] Templates cannot compile without one

> A concept points at the broken rule instead of pages of gibberish.

### quiz:mcq: You call bigger with ints, then doubles, then text. What happens?

- [ ] Only the first call compiles
- [ ] All three share one int copy
- [x] The compiler prepares a copy per type
- [ ] You must hand-write each copy

> One recipe, many fillings: each use gets its own prepared copy.

### quiz:fillblank: The filled-in copy the compiler prepares is called an ____.

- [x] instantiation

> Each instantiation is one blank filled with one real type.

### quiz:fillblank: A concept is a house ____ the blank must satisfy.

- [x] rule

> If a type breaks the rule, the error points straight at it.

### quiz:predict: What is m?

```cpp
template <typename T>
T bigger(T a, T b) { return (a > b) ? a : b; }
auto m = bigger(3, 7); // m is:
```

- [ ] 3
- [x] 7
- [ ] It fails, the recipe is only for doubles

> T becomes int here, and 7 beats 3.

### quiz:predict: What is c?

```cpp
template <typename T>
T bigger(T a, T b) { return (a > b) ? a : b; }
auto c = bigger('a', 'z'); // c is:
```

- [x] 'z', since z sorts after a
- [ ] 'a', the first argument wins
- [ ] It fails, letters are not allowed

> The blank becomes char, and z tops a.

### quiz:ordering: Put one recipe serving many types in order

1. Write the recipe once with a blank T
2. Each use fills the blank with a real type
3. The compiler prepares one copy per type

> Write once, fill per use, compile per type.

### quiz:matching: Match each recipe word to its job

- bigger(3, 7) => a use where the blank T becomes int
- house rule => a type must support >, or a clear error
- copy-paste => the chore templates save you from

> Templates remove repetition, concepts keep blanks honest.
