---
id: reading-primer
title: "Reading C++: a tiny primer"
order: 0
objectives:
  - Read a short C++ snippet without fear: functions, types, braces.
  - Use {} initialization, const, and references correctly when reading lessons.
---

## L1

### section: How to read a code snippet

Every snippet in these lessons is read-only: you read it, you never have to write one yet. A snippet is just a small recipe. Start at the function named `main` — that is where the program begins. Above it you will see small labeled boxes (variables) like `int age{21};`, which means "a whole-number box called age holding 21". Functions are named jobs, such as `greet`, that take inputs in parentheses and hand back one output in front:

```cpp
int add(int a, int b) {
    return a + b;
}
int total{ add(2, 3) };
```

Read it top to bottom, like a cooking recipe: find `main`, follow each line, trust the names. You do not need to memorize anything here — just recognize the shapes so later lessons feel familiar.

**Sources:** [LearnCpp — intro to object-oriented programming](https://www.learncpp.com/cpp-tutorial/introduction-to-object-oriented-programming/) · [cppreference — list initialization](https://en.cppreference.com/w/cpp/language/list_initialization)

### section: The five building blocks you will keep seeing

**Types** are labels saying what kind of value a box holds: `int` for whole numbers, `double` for decimals, `bool` for true/false, `std::string` for text. **Braces `{}`** are the safe way to put a first value in a box: `int age{21};` refuses values that do not fit, so mistakes get caught early. **`const`** is a promise the value never changes: `const int days{7};` — if anyone tries to change it, the compiler complains. **References** (`&`) are nicknames: `int& nick{age};` means `nick` is just another name for the same box, not a copy. Think of it like a contact saved twice in your phone — two names, one person:

```cpp
int age{21};
const int retirement{65};
int& nickname{age};
nickname = 22;
```

Now `age` is 22 as well, because a nickname touches the real thing. That is the whole trick behind references.

**Sources:** [cppreference — list initialization](https://en.cppreference.com/w/cpp/language/list_initialization) · [LearnCpp — lvalue references](https://www.learncpp.com/cpp-tutorial/lvalue-references/) · [cppreference — references](https://en.cppreference.com/w/cpp/language/reference)

### quiz:mcq: What does `const int days{7};` mean?

- [ ] `days` starts at 7 but can be changed later.
- [x] `days` is fixed at 7 and the compiler stops any change.
- [ ] `days` is a nickname for another variable holding 7.
- [ ] `days` is a function that returns 7.

> `const` locks the value at creation, so accidental changes become compile errors.

### quiz:mcq: Pick the line where every symbol meaning is correct.

- [x] `int&` = nickname for a box, `{}` = safe starting value, `const` = never changes.
- [ ] `int&` = a copy of a box, `{}` = a function call, `const` = changes often.
- [ ] `int&` = a new empty box, `{}` = a comment, `const` = a nickname.

> References nickname the same box, braces set safe values, const forbids changes.
### quiz:matching: Match each building block to its job

- `int` => a box for whole numbers like 21
- `std::string` => a box for text like Ada
- `bool` => a box for true or false
- `const` => a promise the value never changes

> Types label the box, const locks it shut.

### quiz:fillblank: In `int age{21};` the ____ give the box its safe starting value.

- [x] braces

> Braces set the first value and refuse ones that do not fit.

### quiz:ordering: Put reading a new snippet in order

1. Start at `main`, where the program begins
2. Follow each line top to bottom like a recipe
3. Trust the names to tell you what each box holds

> Find the start, walk the steps, let names guide you.

### quiz:predict: What is `age` after these lines run?

```cpp
int age{21};
int& nick{age};
nick = 22;
```

- [ ] 21, a nickname makes a separate copy
- [x] 22, the nickname touches the real box
- [ ] Empty, the old value is thrown away

> `nick` is another name for `age`, so writing through it changes `age`.

### quiz:mcq: What does `int& nick{age};` create?

- [ ] A fresh separate box copied from `age`
- [x] A nickname for the very same box as `age`
- [ ] A function that returns the value of `age`

> A reference is two names for one box, like one contact saved twice.

### quiz:fillblank: A ____ is a nickname for the same box, not a copy of it.

- [x] reference

> Two names, one box: changing the nickname changes the original.

### quiz:matching: Match each line to what it means

- `int age{21};` => a whole-number box named age starting at 21
- `const int days{7};` => a locked box named days fixed at 7
- `int& nick{age};` => a nickname pointing at the same box as age

> Read the shape: plain box, locked box, nickname for a box.

### quiz:mcq: Where does a C++ program begin reading?

- [ ] At the first line of the file, whatever it is
- [x] At the function named `main`, following each line down
- [ ] At the last function, reading upward

> `main` is the front door: every run starts there and walks forward.
