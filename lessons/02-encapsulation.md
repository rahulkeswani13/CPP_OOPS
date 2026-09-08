---
id: encapsulation
title: "Encapsulation: a box that protects itself"
order: 2
objectives:
  - Explain encapsulation: bundle data with methods, hide internals.
  - Read public and private in a C++ class and say who can touch what.
---

## L1

### section: A bank account that protects itself

Imagine a bank account as a piggy bank with two buttons: deposit and withdraw. You can press the buttons, but you cannot reach inside and rewrite the balance with a pen — the box guards its own rules, like refusing a withdrawal bigger than the balance. That is **encapsulation**: the data (balance) and the actions (deposit, withdraw) are bundled into one class, and the internals stay hidden so nobody can break the rules by accident:

```cpp
class BankAccount {
public:
    void deposit(int amount) { balance += amount; }
    int total() { return balance; }
private:
    int balance{0};
};
```

Users of this class only touch the buttons on top. The `balance` sits safely underneath, changeable only through the class's own actions, so the account can never be left in a nonsense state.

**Sources:** [LearnCpp — classes and class members](https://www.learncpp.com/cpp-tutorial/classes-and-class-members/) · [cppreference — classes](https://en.cppreference.com/w/cpp/language/classes)

### section: Public and private: who can touch what

Every member of a class wears one of two badges. **`public`** means open to everyone — these are the buttons and displays the outside world may use. **`private`** means staff-only — helper details and raw data that only the class's own actions may touch. Reading a class is easy: everything after `public:` is the safe control panel; everything after `private:` is locked inside. A well-designed class shows a small, clear panel and keeps everything else private, so users cannot misuse what they cannot reach. When you see `class` versus `struct` later, remember only this for now: a class simply starts locked (private) until you open parts up.

**Sources:** [LearnCpp — intro to object-oriented programming](https://www.learncpp.com/cpp-tutorial/introduction-to-object-oriented-programming/) · [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

### quiz:mcq: Why is `balance` marked private in BankAccount?

- [ ] So the program runs faster and uses less memory.
- [ ] So nobody can ever read the balance again.
- [x] So it can only change through the class actions that enforce the rules.
- [ ] So other classes can change it without asking.

> Private data plus public actions keeps every change checked by the class itself.

### quiz:mcq: Pick the line where every word meaning is correct.

- [x] Encapsulation = bundle plus hide, public = usable by all, private = class-only.
- [ ] Encapsulation = split data apart, public = class-only, private = usable by all.
- [ ] Encapsulation = delete the data, public = hidden part, private = the buttons.

> Bundle data with actions, show a small panel, lock the rest inside.
### quiz:matching: Match each badge to what it allows

- public => buttons and displays everyone may use
- private => staff-only details the class alone may touch
- encapsulation => bundle data with actions and hide the insides

> Show a small panel, lock the rest inside the box.

### quiz:fillblank: Mark the balance ____ so only the class actions can touch it.

- [x] private

> Private locks the raw data; public buttons enforce the rules.

### quiz:ordering: Put a safe deposit in the order it happens

1. You press a public button like deposit
2. The class checks its own rules first
3. The hidden balance updates only if the rules pass

> Button first, rules second, safe change last.

### quiz:predict: What does `total()` hand back here?

```cpp
BankAccount jar{};
jar.deposit(10);
jar.total();
```

- [ ] 0, deposits cannot reach private data
- [x] 10, the public button updated the hidden balance
- [ ] It refuses to compile

> `deposit` is the allowed path in, so the guarded balance grew to 10.

### quiz:mcq: What may outside code touch directly?

- [ ] Everything, badges are only decoration
- [x] Only the public members, the safe control panel
- [ ] Only the private members, the hidden machinery

> Public is the counter you may use; private stays behind the glass.

### quiz:fillblank: The small safe control panel a class shows the world is its ____ part.

- [x] public

> A tiny clear panel beats a hundred exposed wires.

### quiz:matching: Match each BankAccount piece to its role

- deposit => a public button that adds safely
- total => a public display that reads the balance
- balance => hidden data only class actions may change

> Buttons change, displays read, hidden data stays guarded.

### quiz:mcq: A guarded account is asked to withdraw more than it holds. What happens?

- [ ] The balance goes negative without a word
- [x] The class refuses, keeping the account in a sane state
- [ ] The private balance deletes itself

> Guarded boxes enforce their rules so nonsense states never happen.
