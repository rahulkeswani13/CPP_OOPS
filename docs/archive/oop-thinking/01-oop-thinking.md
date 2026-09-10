---
id: oop-thinking
title: "Thinking in objects"
order: 1
objectives:
  - Explain what object-oriented programming is and why it exists.
  - Tell a class (blueprint) apart from an object (real thing).
---

## L1

### section: Why bundle data and actions together?

Programs start small: a few variables, a few calculations. Then they grow, and loose variables scattered everywhere become a mess — like tools strewn across a garage floor instead of sorted into toolboxes. Object-oriented programming is simply the habit of packing each thing's data together with the actions that work on it, into one tidy box called an object. A bank balance lives with deposit and withdraw. A shopping cart lives with add-item and checkout. When something breaks, you know exactly which box to open, because everything about one idea lives in one place.

**Sources:** [LearnCpp — intro to object-oriented programming](https://www.learncpp.com/cpp-tutorial/introduction-to-object-oriented-programming/) · [cppreference — classes](https://en.cppreference.com/w/cpp/language/classes)

### section: Blueprints and real things: classes vs objects

Think of a house blueprint versus actual houses. The blueprint describes the layout once; builders can raise fifty real houses from it, each with its own paint color and furniture. A **class** is the blueprint: it describes what data exists and what actions are possible. An **object** is one real thing built from it, with its own values inside:

```cpp
class Lamp {
public:
    bool on{false};
    void flip() { on = !on; }
};
Lamp desk{};
Lamp floor{};
desk.flip();
```

`Lamp` is the blueprint; `desk` and `floor` are two separate objects. Flipping `desk` on leaves `floor` off — each object carries its own state. The words **class**, **object**, and **member** (a data item or action belonging to the class) are the only vocabulary you need for now.

**Sources:** [LearnCpp — classes and class members](https://www.learncpp.com/cpp-tutorial/classes-and-class-members/) · [cppreference — classes](https://en.cppreference.com/w/cpp/language/classes)

### quiz:mcq: What is the difference between a class and an object?

- [ ] They are the same thing with two names.
- [x] A class is the blueprint; an object is one real thing built from it.
- [ ] A class holds values; an object holds only actions.
- [ ] An object is the blueprint; a class is built from objects.

> One blueprint can build many objects, each with its own separate values.

### quiz:mcq: Pick the line where every word meaning is correct.

- [x] Class = blueprint, Object = real thing, Member = data or action inside.
- [ ] Class = real thing, Object = blueprint, Member = a separate program.
- [ ] Class = action only, Object = data only, Member = the blueprint drawer.

> Class describes, object exists, member belongs — that trio unlocks every lesson ahead.
### quiz:matching: Match each OOP word to its job

- class => the blueprint describing data and actions once
- object => one real thing built from the blueprint
- member => one data item or action belonging to the class

> Blueprint describes, object exists, member belongs inside.

### quiz:fillblank: A class is the ____; an object is one real thing built from it.

- [x] blueprint

> One blueprint can raise many houses, each with its own colors.

### quiz:ordering: Put building with a blueprint in order

1. Describe the layout once in a class
2. Build real objects from that class
3. Each object keeps its own separate values

> Describe once, build many, each lives its own life.

### quiz:predict: What is `floor.on` after these lines run?

```cpp
Lamp desk{};
Lamp floor{};
desk.flip();
```

- [ ] true, flipping one lamp flips them all
- [x] false, each object keeps its own state
- [ ] Empty, lamps share one single switch

> `desk` and `floor` are separate objects, so only `desk` changed.

### quiz:mcq: Why pack each thing's data and actions into one object?

- [ ] So the program uses fewer words overall
- [x] So everything about one idea lives in one tidy box
- [ ] So every object shares the same values

> One idea, one box: when something breaks you know where to look.

### quiz:fillblank: Flipping `desk` leaves `floor` alone because each ____ carries its own state.

- [x] object

> Objects from one class still hold separate values inside.

### quiz:matching: Match each everyday example to the OOP idea

- balance with deposit => data bundled with its actions
- cart with checkout => one box holding one idea
- houses from one plan => many objects from one class

> Bundling keeps each idea together; blueprints build many things.

### quiz:mcq: What is a member of a class?

- [x] One data item or action that belongs to the class
- [ ] A separate program stored next to the class
- [ ] The person who wrote the class

> Members are what lives inside the box: its data plus its jobs.
