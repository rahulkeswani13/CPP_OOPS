---
id: constructors
title: "Constructors: objects start life ready"
order: 3
objectives:
  - Explain why objects need a proper setup step at creation.
  - Read a basic C++ constructor and member-init braces with confidence.
---

## L1

### section: Objects should start life ready

Picture buying a new phone: it arrives charged, with the time set and an account ready — you never receive a half-built phone you must solder yourself. Objects deserve the same courtesy. A **constructor** is the setup routine that runs automatically the moment an object is born, putting sensible starting values into every member. Without one, objects start life holding garbage — random leftover values — and every user must remember a manual setup call, which someone will eventually forget. Constructors remove that trap: creation and correct setup become one inseparable step.

**Sources:** [LearnCpp — constructors](https://www.learncpp.com/cpp-tutorial/constructors/) · [cppreference — constructor](https://en.cppreference.com/w/cpp/language/constructor)

### section: The setup function in C++

A constructor looks like a small job inside the class that shares the class's name and states no output type — because its job is building, not returning. It usually fills each member with a brace value right at birth:

```cpp
class Player {
public:
    Player() { score = 0; lives = 3; }
    int score{0};
    int lives{3};
};
Player hero{};
```

`Player hero{};` builds a hero that instantly has score 0 and 3 lives — no extra setup call needed, ever. The empty braces mean "build it", and the constructor handles the rest. Later you will meet versions that accept starting values, but the idea never changes: nobody gets a half-built object.

**Sources:** [cppreference — constructor](https://en.cppreference.com/w/cpp/language/constructor) · [LearnCpp — classes and class members](https://www.learncpp.com/cpp-tutorial/classes-and-class-members/)

### quiz:mcq: What is the job of a constructor?

- [ ] To delete an object when the program no longer needs it.
- [x] To set up every member with a valid starting value at creation.
- [ ] To copy an object into a file for safekeeping.
- [ ] To make all members public and reachable.

> Constructors run at birth so no object ever starts with garbage values.

### quiz:mcq: Pick the line where every word meaning is correct.

- [x] Constructor = setup at birth, `Player hero{}` = build one, member = data inside.
- [ ] Constructor = cleanup at death, `Player hero{}` = delete one, member = outside job.
- [ ] Constructor = copy machine, `Player hero{}` = nickname, member = a function call.

> Setup runs automatically at birth; braces build; members live inside the object.
### quiz:matching: Match each setup word to its job

- constructor => the setup routine that runs at birth
- `Player hero{};` => build one hero, ready to play
- member => one data item living inside the object

> Setup runs at birth, braces build, members live inside.

### quiz:fillblank: A ____ runs by itself at birth and fills every member.

- [x] constructor

> Creation plus setup become one step nobody can forget.

### quiz:ordering: Put a ready-from-birth object in order

1. Build the object with empty braces
2. The constructor fills each member at once
3. Use the object right away, no setup call needed

> Build, auto-fill, play: never a half-built object.

### quiz:predict: What are `hero`'s values after this line?

```cpp
Player hero{};
```

- [x] score 0 with 3 lives, set up at birth
- [ ] Empty garbage, setup comes later by hand
- [ ] score 3 with 0 lives, flipped by mistake

> The constructor filled both members the moment `hero` was born.

### quiz:mcq: Why run setup automatically instead of asking users to call it?

- [ ] Automatic setup makes objects run faster
- [x] A manual step will one day be forgotten, leaving garbage
- [ ] Manual setup is refused by the compiler

> Gluing setup to birth removes the trap of half-built objects.

### quiz:fillblank: Without a constructor, new objects start holding ____ leftover values.

- [x] garbage

> Random leftovers cause strange bugs; constructors replace them with sense.

### quiz:matching: Match each Player piece to its role

- `Player()` => the setup job sharing the class name
- `Player hero{};` => one build order for a ready hero
- `lives{3}` => a brace starting value given at birth

> Name matches the class, braces build, braces fill each part.

### quiz:mcq: How do you spot a constructor in a class?

- [x] Same name as the class, with no output type stated
- [ ] A different name with a question mark at the end
- [ ] Any function that deletes the object

> Its job is building, not returning, so it names the class itself.
