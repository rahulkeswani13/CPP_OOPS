---
id: reading-primer
title: "Reading C++: a tiny primer"
order: 0
revision: curriculum-v1
layout: interleaved
quiz_policy: objective-coverage
caps: extended
objectives:
  - Read a short C++ snippet without fear: functions, types, braces.
  - Use {} initialization, const, and references correctly when reading lessons.
  - Trace tiny programs by hand and predict their values before running them.
  - Diagnose beginner breaks: narrowing, unbound references, const misuse, dangling borrows.
  - Compare value, reference, and pointer borrowing and defend the choice in an interview.
---

## L1

### section: Start at main, the front door

Every program starts in the function named `main`. A function is a named job: its name says what it does, and the steps sit between its braces. Read a snippet like a recipe: find `main` first, then follow each line down.

```cpp
int main() {      // the program starts here
    int age{21};  // a box named age holding 21
    return 0;
}
```

**Sources:** [cppreference — main function](https://en.cppreference.com/w/cpp/language/main_function) · [LearnCpp — introduction to functions](https://www.learncpp.com/cpp-tutorial/introduction-to-functions/)

### quiz:mcq: Where does a C++ program begin running?
@id: l1-main-entry
- [ ] At the first line of the file, whatever it is
- [x] At the function named `main`, following each line down
- [ ] At the last function, reading upward
> explanation: main is the front door: every run starts there and walks forward.

### section: Boxes with labels (types)

A variable is a labeled box holding one value. The type is the label saying what fits inside: `int` for whole numbers, `double` for decimals, `bool` for true or false, `std::string` for text. The label stays put; only the value inside can change.

```cpp
int score{10};            // whole numbers
double price{4.99};       // decimals
bool ready{true};         // true or false
std::string name{"Ada"};  // text
```

**Sources:** [cppreference — types](https://en.cppreference.com/w/cpp/language/types) · [LearnCpp — variables](https://www.learncpp.com/cpp-tutorial/introduction-to-variables/)

### quiz:matching: Match each label to what fits in its box
@id: l1-boxes-and-types
- `int` => a box for whole numbers like 21
- `double` => a box for decimals like 4.99
- `bool` => a box for true or false
- `std::string` => a box for text like Ada
> explanation: The type label decides what kind of value a box may hold.

### section: Safe starting values with braces

Braces `{}` put the first value in a box and refuse values that do not fit, like a lid that only closes on the right shape. `int age{21};` starts age at 21, and `int empty{};` starts at 0, the safe default. A bad fit stops at compile time instead of guessing.

```cpp
int age{21};    // starts at 21
int empty{};    // starts at 0, the safe default
```

**Sources:** [cppreference — list initialization](https://en.cppreference.com/w/cpp/language/list_initialization) · [LearnCpp — variable assignment and initialization](https://www.learncpp.com/cpp-tutorial/variable-assignment-and-initialization/)

### quiz:fillblank: In `int age{21};` the ____ give the box its safe starting value.
@id: l1-braces-starting-values
- [x] braces
> explanation: Braces set the first value and refuse ones that do not fit.

### section: Locked boxes (const)

`const` is a promise the value never changes: a box with a lock. `const int days{7};` means days is 7 forever, and any later try to change it is a compile error. Lock values that should stay fixed so typos get caught early.

```cpp
const int days{7};  // locked at 7
```

**Sources:** [cppreference — cv qualifiers](https://en.cppreference.com/w/cpp/language/cv) · [LearnCpp — const, constexpr, and symbolic constants](https://www.learncpp.com/cpp-tutorial/const-constexpr-and-symbolic-constants/)

### quiz:mcq: What does `const int days{7};` mean?
@id: l1-locked-box-const
- [ ] `days` starts at 7 but can be changed later
- [x] `days` is fixed at 7 and the compiler stops any change
- [ ] `days` is a nickname for another variable holding 7
- [ ] `days` is a function that returns 7
> explanation: const locks the value at creation, so accidental changes become compile errors.

### section: Nicknames (references)

A reference (`&`) is a nickname: a second name for the same box, not a copy. `int& nick{age};` means `nick` IS `age` under another name. Writing through the nickname changes the real box, like one contact saved twice in your phone.

```cpp
int age{21};
int& nick{age};  // nickname for the same box
nick = 22;       // age is now 22 too
```

**Sources:** [cppreference — references](https://en.cppreference.com/w/cpp/language/reference) · [LearnCpp — lvalue references](https://www.learncpp.com/cpp-tutorial/lvalue-references/)

### quiz:predict: What is `age` after these lines run?
@id: l1-nickname-reference
```cpp
int age{21};
int& nick{age};
nick = 22;
```
- [ ] 21, a nickname makes a separate copy
- [x] 22, the nickname touches the real box
- [ ] Empty, the old value is thrown away
> explanation: nick is another name for age, so writing through it changes age.

### section: Named jobs (functions)

A function is a named job: inputs go in parentheses, and one output comes back in front. `int add(int a, int b)` is a job named `add` taking two whole numbers and handing back one whole number. `return` sends the answer back to the caller.

```cpp
int add(int a, int b) {  // two inputs, one int answer
    return a + b;        // hand the answer back
}
```

**Sources:** [cppreference — functions](https://en.cppreference.com/w/cpp/language/function) · [LearnCpp — function parameters and arguments](https://www.learncpp.com/cpp-tutorial/function-parameters-and-arguments/)

### quiz:matching: Match each part of `int add(int a, int b)` to its job
@id: l1-functions-are-jobs
- `add` => the job's name, saying what it does
- `(int a, int b)` => the two whole-number inputs it takes
- `int` in front => the one whole-number answer it hands back
- `return` => the step that sends the answer back
> explanation: Name the job, list its inputs, label its answer, return it.

### section: Using a job (calling)

Calling a function runs its steps with your values and swaps in the answer. `int total{add(2, 3)};` runs `add` with 2 and 3, then `total` starts at 5. Like ordering food: you hand over the order, the kitchen works, a plate comes back.

```cpp
int add(int a, int b) {
    return a + b;
}
int total{add(2, 3)};  // total starts at 5
```

**Sources:** [cppreference — functions](https://en.cppreference.com/w/cpp/language/function) · [LearnCpp — function return values](https://www.learncpp.com/cpp-tutorial/function-return-values-value-returning-functions/)

### quiz:mcq: What is `total` in `int total{add(2, 3)};`?
@id: l1-calling-a-function
- [ ] Unknown until the program is run twice
- [x] 5, the answer `add` hands back for 2 and 3
- [ ] Two boxes holding 2 and 3
> explanation: Calling runs add with 2 and 3, and the returned 5 starts total.

### section: How to read any snippet

Use the same four steps every time. First find `main`, the front door. Then read top to bottom like a recipe. Trust the names to tell you what each box holds. Last, check each shape: plain box you may change, locked box fixed, nickname pointing at a real box.

```cpp
int age{21};       // plain box
const int days{7}; // locked box
int& nick{age};    // nickname for age
```

**Sources:** [cppreference — statements](https://en.cppreference.com/w/cpp/language/statements) · [LearnCpp — introduction to functions](https://www.learncpp.com/cpp-tutorial/introduction-to-functions/)

### quiz:ordering: Put reading a new snippet in order
@id: l1-reading-order
1. Start at `main`, where the program begins
2. Follow each line top to bottom like a recipe
3. Trust the names to tell you what each box holds
4. Check each shape: plain box, locked box, nickname
> explanation: Find the start, walk the steps, let names and shapes guide you.

### section: Spot the three shapes

Three shapes cover every box you will meet here. A plain box like `int cups{2};` may change. A locked box like `const int seats{4};` stays fixed. A nickname like `int& extra{cups};` is a second name for a real box. See `&` and think nickname; see `const` and think locked.

```cpp
int cups{2};        // plain box: may change
const int seats{4}; // locked box: fixed
int& extra{cups};   // nickname: same box as cups
```

**Sources:** [cppreference — references](https://en.cppreference.com/w/cpp/language/reference) · [LearnCpp — variables](https://www.learncpp.com/cpp-tutorial/introduction-to-variables/)

### quiz:matching: Match each line to what it means
@id: l1-three-shapes
- `int cups{2};` => a plain box named cups starting at 2
- `const int seats{4};` => a locked box named seats fixed at 4
- `int& extra{cups};` => a nickname pointing at the same box as cups
> explanation: Read the shape: plain box, locked box, nickname for a box.

### section: Read one whole program

Now everything works together. `fee` is locked, `subtotal` starts from a job's answer, `bill` is a nickname for `subtotal`, and the last write goes through the nickname. Trace it line by line: `add(3, 4)` gives 7, then the nickname adds the fee of 2.

```cpp
int add(int a, int b) {
    return a + b;
}
int main() {
    const int fee{2};        // locked box
    int subtotal{add(3, 4)}; // plain box starting at 7
    int& bill{subtotal};     // nickname
    bill = bill + fee;       // subtotal is now 9
    return 0;
}
```

**Sources:** [cppreference — statements](https://en.cppreference.com/w/cpp/language/statements) · [LearnCpp — variable assignment and initialization](https://www.learncpp.com/cpp-tutorial/variable-assignment-and-initialization/)

### quiz:mcq: In the program above, what is `subtotal` at the end?
@id: l1-tiny-program
- [ ] 7, the nickname write goes to a separate copy
- [x] 9, the nickname adds the fee of 2 to 7
- [ ] 2, the fee replaces the whole subtotal
> explanation: add(3, 4) gives 7; writing through bill adds the fee, so 9.
## L2

### section: Trace braces line by line

Tracing means writing down each box's value after each line. Braces set the exact start: `int b{a + 2};` reads `a` to compute 5 but leaves `a` alone, and `int c{};` starts at 0. After all three lines: `a` is 3, `b` is 5, `c` is 0.

```cpp
int a{3};
int b{a + 2};  // 5: reads a, does not change it
int c{};       // 0
```

**Sources:** [cppreference — list initialization](https://en.cppreference.com/w/cpp/language/list_initialization) · [LearnCpp — variable assignment and initialization](https://www.learncpp.com/cpp-tutorial/variable-assignment-and-initialization/)

### quiz:predict: Trace all three lines. What are `a`, `b`, `c` at the end?
@id: l2-trace-braces
```cpp
int a{3};
int b{a + 2};
int c{};
```
- [x] a is 3, b is 5, c is 0
- [ ] a is 5, b is 5, c is empty
- [ ] a is 3, b is 3, c is 3
> explanation: b reads a without changing it; c{} starts at zero.

### section: Boxes change on assignment

`=` replaces what is inside a plain box; the old value is gone. Each line below overwrites `score`: it starts at 10, becomes 12, then `score + 1` reads 12 and stores 13. Trace every write and the final value is 13.

```cpp
int score{10};
score = 12;         // now 12, the 10 is gone
score = score + 1;  // now 13
```

**Sources:** [cppreference — assignment operators](https://en.cppreference.com/w/cpp/language/operator_assignment) · [LearnCpp — variables](https://www.learncpp.com/cpp-tutorial/introduction-to-variables/)

### quiz:predict: What is `score` after all three lines run?
@id: l2-trace-reassignment
```cpp
int score{10};
score = 12;
score = score + 1;
```
- [ ] 10, the first value sticks
- [ ] 12, the last line only reads
- [x] 13, each line overwrites the old value
> explanation: 10 becomes 12, then 12 + 1 is stored back as 13.

### section: Locked boxes hold still

A locked (`const`) box never changes after creation, so tracing skips it after line one. Below, `limit` is read to compute `count + limit` but stays 5; only `count` moves, from 1 to 6. Any line trying to write to `limit` would fail to compile.

```cpp
const int limit{5};
int count{1};
count = count + limit;  // 6: limit only read, never changed
```

**Sources:** [cppreference — cv qualifiers](https://en.cppreference.com/w/cpp/language/cv) · [LearnCpp — const, constexpr, and symbolic constants](https://www.learncpp.com/cpp-tutorial/const-constexpr-and-symbolic-constants/)

### quiz:predict: What is `count` at the end, and what is `limit`?
@id: l2-trace-const
```cpp
const int limit{5};
int count{1};
count = count + limit;
```
- [ ] count is 1, limit is 6
- [x] count is 6, limit is still 5
- [ ] count is 5, limit is 1
> explanation: limit is only read, so count becomes 1 + 5 while limit holds still.

### section: Nicknames share one box

Every write through a nickname lands in the real box, and every read sees the latest value. Below, `nick + 2` reads the current 21, adds 2, and stores 23 back into `age`. There is still only one box with two names.

```cpp
int age{21};
int& nick{age};
nick = nick + 2;  // age is 23 now
```

**Sources:** [cppreference — references](https://en.cppreference.com/w/cpp/language/reference) · [LearnCpp — lvalue references](https://www.learncpp.com/cpp-tutorial/lvalue-references/)

### quiz:predict: What is `age` after the nickname line runs?
@id: l2-trace-nickname
```cpp
int age{21};
int& nick{age};
nick = nick + 2;
```
- [ ] 21, reading through a nickname leaves the box alone
- [ ] 22, the + 2 counts only once per name
- [x] 23, the read and the write both touch the same box
> explanation: nick + 2 reads 21, and storing back through nick sets age to 23.

### section: Text boxes (string)

A `std::string` box holds text, and `+` joins two texts into a new one. `hi + "!"` builds `"Ada!"` for `msg` while `hi` itself stays `"Ada"`: reading a box to build a new value never changes the box that was read. (`std::size_t` is the box label for sizes and counts — you will read it, never write it.)

```cpp
#include <string>
std::string hi{"Ada"};
std::string msg{hi + "!"};  // "Ada!": hi unchanged
```

**Sources:** [cppreference — basic_string](https://en.cppreference.com/w/cpp/string/basic_string) · [LearnCpp — introduction to stdstring](https://www.learncpp.com/cpp-tutorial/introduction-to-stdstring/)

### quiz:predict: What are `hi` and `msg` at the end?
@id: l2-trace-string
```cpp
#include <string>
std::string hi{"Ada"};
std::string msg{hi + "!"};
```
- [ ] hi is "Ada!", msg is "Ada"
- [x] hi is "Ada", msg is "Ada!"
- [ ] hi is "Ada", msg is "!"
> explanation: Joining builds a new text for msg; the hi box keeps "Ada".

### section: True-or-false boxes (bool)

A `bool` box holds `true` or `false`. `!` flips the value, and comparing with `==` answers true only when both sides match. Below, `go` flips `true` to `false`, and `true == false` is `false`, so `same` is `false`.

```cpp
bool ready{true};
bool go{!ready};         // false
bool same{ready == go};  // false: true == false
```

**Sources:** [cppreference — types](https://en.cppreference.com/w/cpp/language/types) · [LearnCpp — boolean values](https://www.learncpp.com/cpp-tutorial/boolean-values/)

### quiz:predict: What are `go` and `same` at the end?
@id: l2-trace-bool
```cpp
bool ready{true};
bool go{!ready};
bool same{ready == go};
```
- [ ] go is true, same is true
- [x] go is false, same is false
- [ ] go is false, same is true
> explanation: go flips to false, and true == false answers false.

### section: Stacked calls run inside-out

When calls stack inside each other, the innermost call runs first and its answer feeds the outer call. `add(1, 2)` returns 3 first; then `add(3, 4)` returns 7. Trace from the inside out and `total` starts at 7.

```cpp
int add(int a, int b) {
    return a + b;
}
int total{add(add(1, 2), 4)};  // inner 3, outer 7
```

**Sources:** [cppreference — functions](https://en.cppreference.com/w/cpp/language/function) · [LearnCpp — function return values](https://www.learncpp.com/cpp-tutorial/function-return-values-value-returning-functions/)

### quiz:predict: What is `total` after the stacked call?
@id: l2-trace-stacked-calls
```cpp
int total{add(add(1, 2), 4)};
```
- [ ] 6, the calls run left to right as 1 + 2 + 4 reads
- [x] 7, the inner call returns 3, then the outer adds 4
- [ ] 10, each add counts both of its inputs twice
> explanation: Inner add(1, 2) returns 3 first; outer add(3, 4) returns 7.

### section: A full five-line trace

A longer trace is just short traces back to back: update one box per line and carry the values forward. `y` reads the early `x` (2) to become 5; then `x` becomes 4; then `y` becomes 8; then `z` adds the fresh pair to get 12.

```cpp
int x{2};
int y{x + 3};  // 5
x = y - 1;     // 4
y = x + x;     // 8
int z{x + y};  // 12
```

**Sources:** [cppreference — statements](https://en.cppreference.com/w/cpp/language/statements) · [LearnCpp — variables](https://www.learncpp.com/cpp-tutorial/introduction-to-variables/)

### quiz:ordering: Put the five-line trace steps in order
@id: l2-five-line-trace
1. x starts at 2, then y reads x to become 5
2. x becomes y - 1, so x is 4
3. y becomes x + x, so y is 8
4. z adds the fresh pair, so z is 12
> explanation: Carry each new value forward; later lines always read the latest.

### section: Nickname chains

Two writes through the same nickname both land in the one real box, and the last write wins. `extra = 2` sets `cups` to 2; `extra = 5` overwrites it to 5. The nickname never switches boxes: it always means `cups`.

```cpp
int cups{1};
int& extra{cups};
extra = 2;  // cups is 2
extra = 5;  // cups is 5
```

**Sources:** [cppreference — assignment operators](https://en.cppreference.com/w/cpp/language/operator_assignment) · [LearnCpp — lvalue references](https://www.learncpp.com/cpp-tutorial/lvalue-references/)

### quiz:predict: What is `cups` at the end?
@id: l2-nickname-chain
```cpp
int cups{1};
int& extra{cups};
extra = 2;
extra = 5;
```
- [ ] 1, nickname writes go to a copy
- [ ] 2, the first write sticks
- [x] 5, both writes hit the same box and the last wins
> explanation: extra always means cups, so 2 is overwritten by 5.

### section: Predict a whole program

Combine every L2 skill on one program: a job's answer, a locked box, a nickname write, and a `bool` check. Trace it: `add(2, 5)` gives 7, the nickname adds the bonus of 3 to reach 10, and `10 == 10` sets `pass` to `true`.

```cpp
int add(int a, int b) {
    return a + b;
}
int main() {
    const int bonus{3};     // locked
    int score{add(2, 5)};   // 7
    int& alias{score};      // nickname
    alias = score + bonus;  // 10
    bool pass{score == 10}; // true
    return 0;
}
```

**Sources:** [cppreference — types](https://en.cppreference.com/w/cpp/language/types) · [LearnCpp — boolean values](https://www.learncpp.com/cpp-tutorial/boolean-values/)

### quiz:matching: Match each name to its final value in the program above
@id: l2-full-program
- `bonus` => 3, locked from the start
- `score` => 10, after the nickname adds the bonus
- `alias` => 10, the same box as score
- `pass` => true, since score == 10
> explanation: 7 plus the bonus of 3 makes 10, so the check passes.
## L3

### section: Braces refuse narrowing

A narrowing conversion squeezes a value into a box that cannot hold it exactly — a decimal with a fraction into a whole-number box is the classic case. Brace birth (`{}`) checks for that squeeze at compile time and refuses to build the box rather than silently dropping the `.99`. The compiler error is the lesson working: it caught a lossy squeeze before the program ever ran.

```cpp
int main() {
    double price{19.99};
    int whole{price};  // refused: would drop .99
}
```

Read the error as good news, then decide what you meant: keep the fraction with a `double` box, or convert on purpose with an explicit cast after rounding. Never "fix" it by switching to parens just to silence the check — that hides the loss instead of deciding it.

**Sources:** [cppreference — list initialization, narrowing conversions](https://en.cppreference.com/w/cpp/language/list_initialization.html#Narrowing_conversions) · [LearnCpp — narrowing conversions and list initialization](https://www.learncpp.com/cpp-tutorial/narrowing-conversions-list-initialization-and-constexpr-initializers/)

### quiz:bugspot: This helper sizes a group from a ratio, but it does not compile. Which statement identifies the defect?
@id: l3-brace-narrowing-refusal
```cpp
int seats(double ratio, int total) {
    int count{ratio * total};  // ratio * total is a double
    return count;
}
```
- [ ] `ratio * total` overflows because the result box is too small
- [x] `{}` refuses the narrowing double-to-int squeeze; convert explicitly or change the box type
- [ ] The function returns a nickname to a local that dies at the brace
> explanation: Braces reject lossy squeezes at compile time. Name the conversion you want instead of letting it happen quietly.

### section: Parens allow narrowing silently

Parentheses (`(...)`) are the older direct way to start a box, and they permit narrowing without complaint: `int chopped(3.99)` quietly chops to 3. Parens mean "trust me, chop it." When you read older code full of parens, assume every decimal-to-whole birth may have lost its fraction. To show a value, these lessons print with `std::cout << value << '\n';` from `<iostream>` — read `<<` as "send to the screen."

```cpp
#include <iostream>
int main() {
    int chopped(3.99);  // compiles: quietly becomes 3
    std::cout << chopped << '\n';
}
```

This is why these lessons default to braces: the same squeeze that braces refuse, parens wave through. When tracing paren-initialized boxes fed with decimals, drop the fraction toward zero in your head — 3.99 becomes 3.

**Sources:** [cppreference — implicit conversions, numeric conversions](https://en.cppreference.com/w/cpp/language/implicit_conversion.html#Numeric_conversions) · [LearnCpp — narrowing conversions and list initialization](https://www.learncpp.com/cpp-tutorial/narrowing-conversions-list-initialization-and-constexpr-initializers/)

### quiz:predict: What does this print?
@id: l3-paren-narrowing-silence
```cpp
double ratio{0.75};
int pct(ratio * 100);
std::cout << pct << '\n';
```
- [ ] 75.0, because parens keep the fraction
- [x] 75, because parens quietly chop 75.0 to 75
- [ ] It refuses to compile, the way braces would
> explanation: Parens permit the narrowing, so the fraction is dropped and 75 prints. Braces would have refused instead.

### section: Uninitialized reads are meaningless

A box born without a starting value — `int score;` — holds an indeterminate value: not zero, not usable garbage, just bits that mean nothing. Reading it before writing to it is undefined behavior, which means the language promises nothing at all — not even the same garbage twice. "Uninitialized" means born empty; "indeterminate" means its bits mean nothing until you write.

```cpp
int main() {
    int score;             // no starting value: indeterminate
    score = 10;            // write first, then it is safe to read
    return score - 10;
}
```

The safe habit is one line: give every box a value at birth (`int score{0};`), or at minimum write before you read. Compilers sometimes warn about unreadable births, but no warning is promised — treat every bare `int x;` as guilty until proven written.

**Sources:** [cppreference — default initialization, indeterminate values](https://en.cppreference.com/w/cpp/language/default_initialization.html#Indeterminate_and_erroneous_values) · [LearnCpp — uninitialized variables and undefined behavior](https://www.learncpp.com/cpp-tutorial/uninitialized-variables-and-undefined-behavior/)

### quiz:predict: How should you classify this function? Do not predict its output.
@id: l3-uninitialized-read-classify
```cpp
int f() {
    int x;      // never given a value
    return x;   // read while indeterminate
}
```
- [ ] Safe: x starts at 0
- [ ] Safe but unpredictable: it returns garbage you may still use
- [x] Invalid: reading an indeterminate value is undefined behavior — classify it, never run or predict it
> explanation: An uninitialized read has no defined result. Label it undefined behavior and fix it by initializing.

### section: A locked box refuses reassignment

`const` turns a box into a locked box: set once at birth, never changed. Any later assignment — `days = 8` — is refused at compile time, with the error pointing at the locked box. The lock is the feature: it converts "I hope nobody changes this" into "nobody can."

```cpp
int main() {
    const int days{7};
    days = 8;  // refused: a locked box never changes
}
```

When you meet the "cannot assign to const" error, do not remove the `const` to please the compiler — that shoots the proofreader. Either the box was wrongly locked (unlock it deliberately) or the write is the bug (move it into an unlocked box).

**Sources:** [cppreference — cv qualifiers, const objects](https://en.cppreference.com/w/cpp/language/cv.html#const_and_volatile_objects) · [LearnCpp — constant variables and named constants](https://www.learncpp.com/cpp-tutorial/constant-variables-named-constants/)

### quiz:bugspot: This helper wants a bigger limit but never compiles. Which statement identifies the defect?
@id: l3-const-reassignment-refused
```cpp
void extend(const int limit) {
    limit = limit + 1;  // tries to change a locked box
}
```
- [x] limit is a locked (const) box, so the assignment is refused; copy it into a plain local first
- [ ] limit is a nickname that must be rebound before use
- [ ] The function forgets to return the new limit, so the value is lost
> explanation: A const parameter cannot be reassigned. Work on a local copy instead, such as `int next{limit + 1};`.

### section: A nickname must name a box at birth

A reference (`int&`) is a nickname, not a box — and a nickname with nobody to name is meaningless, so `int& nick;` never compiles. Unlike a plain box, a nickname cannot be born empty and introduced later: the very next line, `nick = age`, would write through to nobody.

```cpp
int main() {
    int age{21};
    int& nick;   // refused: a nickname must name a box at birth
    nick = age;
}
```

The rule is one sentence: bind every nickname at birth (`int& nick{age};`), because every later `=` writes through instead of attaching. If the target is not known yet — an if/else choice — bind once from a conditional expression instead of declaring first.

**Sources:** [cppreference — references, lvalue references](https://en.cppreference.com/w/cpp/language/reference.html#Lvalue_references) · [LearnCpp — lvalue references](https://www.learncpp.com/cpp-tutorial/lvalue-references/)

### quiz:bugspot: This chooser wants to nickname one of two boxes, but it never compiles. Which statement identifies the defect?
@id: l3-unbound-reference-refused
```cpp
int& pick(bool first, int& a, int& b) {
    int& choice;  // which box? must decide now
    if (first) choice = a; else choice = b;
    return choice;
}
```
- [ ] The if/else writes through before binding, corrupting both boxes
- [x] choice names no box at birth, and `=` can only write through, never attach — bind once with `int& choice = first ? a : b;`
- [ ] References can never be returned from functions, so the return type is illegal
> explanation: Assignment never attaches a nickname. When the target depends on a condition, pick it in the initializer.

### section: The reseat myth: `=` writes through

Once bound, a nickname can never be re-pointed at another box — this surprises everyone exactly once. `nick = b` does not make nick b's nickname; it copies b's value into a's box through the nickname. Think contact-saved-twice: texting the second name still reaches the same person.

```cpp
#include <iostream>
int main() {
    int a{1}, b{2};
    int& nick{a};  // nickname for a's box
    nick = b;      // writes b's value INTO a; still a's nickname
    std::cout << a << ' ' << b << '\n';  // prints 2 2
}
```

So after `nick = b`, a changed and b did not. When tracing, read every `nickname = value` as "store into the original box." If you truly need to switch targets, nicknames cannot do it — the address-card tool in L4 exists for exactly that case.

**Sources:** [cppreference — references, lvalue references](https://en.cppreference.com/w/cpp/language/reference.html#Lvalue_references) · [LearnCpp — pass by lvalue reference](https://www.learncpp.com/cpp-tutorial/pass-by-lvalue-reference/)

### quiz:predict: What does this print?
@id: l3-reseat-myth-writes-through
```cpp
int a{1}, b{9};
int& nick{a};
nick = b;
std::cout << a << ' ' << b << '\n';
```
- [ ] 1 9, because the nickname makes a separate copy
- [x] 9 9, because the assignment stores b's value into a through the nickname
- [ ] 9 1, because the nickname switches from a to b
> explanation: nick stays a's nickname, so the assignment writes 9 into a. b itself is untouched.

### section: Returning a nickname to a dying box

A box dies at its closing brace, but a nickname handed out of the function lives on in the caller — a dangling reference. `return box` where box is local compiles (perhaps with a warning) and then means nothing: the caller's nickname names a destroyed box, and any use is undefined behavior.

```cpp
int& stale() {
    int box{42};  // dies at the closing brace
    return box;   // dangling: nickname outlives its box
}
```

Never run or probe dangling code to "see what happens" — classify it as invalid on sight. The repair is ownership: return the value itself (`int stale()`), so the caller gets its own box holding a copy. (In the quiz below, `std::to_string(n)` simply builds text from a whole number.)

**Sources:** [cppreference — references, dangling references](https://en.cppreference.com/w/cpp/language/reference.html#Dangling_references) · [LearnCpp — return by reference and return by address](https://www.learncpp.com/cpp-tutorial/return-by-reference-and-return-by-address/)

### quiz:bugspot: This label-maker compiles. How should you classify calling it? Do not predict its output.
@id: l3-returned-reference-dangles
```cpp
const std::string& label(int n) {
    std::string s{std::string("id-") + std::to_string(n)};
    return s;  // s dies here
}
```
- [ ] Safe: the const& return extends s past the function
- [x] Invalid: s dies at the brace, so the returned nickname dangles — return std::string by value instead
- [ ] A compile error: nicknames to locals can never be returned
> explanation: Lifetime extension does not cross a return. Hand back an owning box by value, not a nickname to a dying one.

### section: A borrow must not outlive its owner

A function parameter nickname (`const int& box`) is a short-term borrow: safe while the call runs. Storing its address in a longer-lived slot smuggles the borrow past the call — and if the caller handed a temporary (`borrow(5)`), that box dies at the semicolon, leaving the stored address dangling.

Three address facts for this unit: `&box` takes a box's address, a pointer (`const int*`) holds an address, and `nullptr` means "no box". L4 compares address cards with nicknames fully; here only the lifetime rule matters.

```cpp
const int* kept = nullptr;
void borrow(const int& box) {
    kept = &box;  // stored past the call: may dangle
}
int main() {
    borrow(5);    // temporary 5 dies at the semicolon
    return kept == nullptr ? 1 : 0;
}
```

Draw the two lives as nested boxes: the borrower's life must sit strictly inside the owner's. If the helper must remember something past the call, remember a copy in an owning box (`int kept_copy{box};`), never the address of a borrow.

**Sources:** [cppreference — lifetime, access outside of lifetime](https://en.cppreference.com/w/cpp/language/lifetime.html#Access_outside_of_lifetime) · [LearnCpp — pass by lvalue reference](https://www.learncpp.com/cpp-tutorial/pass-by-lvalue-reference/)

### quiz:bugspot: This cache stores a borrower's address for later. Which statement identifies the defect?
@id: l3-borrow-outlives-owner
```cpp
const int* slot = nullptr;
void keep(const int& box) { slot = &box; }
```
- [ ] Storing an address is illegal; only values may cross function calls
- [x] slot can outlive the borrowed box (worst with temporaries); store an owning copy instead of an address
- [ ] slot starts null, so the first stored address is always lost
> explanation: Borrows end with the call. Anything remembered longer must be an owned copy, never a smuggled address.

### section: Copies at the door: by-value parameters

A job that takes its input by value (`int x`) receives a private copy: writes inside the job decorate the copy, and the caller's box never notices. This is the copy-versus-nickname split from L1, now standing at a job's door. Read a plain `int x` parameter as "works on a copy (fine for reading)"; only `int& x` reaches the caller's real box (needed for writing). A job that means to update but copies is a quiet bug — the program runs, the numbers never move.

```cpp
#include <iostream>
void add_ten(int x) { x += 10; }  // decorates a copy
int main() {
    int score{1};
    add_ten(score);
    std::cout << score << '\n';  // still 1
}
```

Read the parameter as the whole story: plain `int x` means work on a copy, `int& x` means work on the real box.

**Sources:** [cppreference — functions](https://en.cppreference.com/w/cpp/language/function) · [LearnCpp — function parameters and arguments](https://www.learncpp.com/cpp-tutorial/function-parameters-and-arguments/)

### quiz:bugspot: This job means to double the caller's score, but the score never changes. Which statement identifies the defect?
@id: l3-copy-at-the-door
```cpp
void grow(int score) { score *= 2; }  // meant to update the caller
int main() {
    int best{10};
    grow(best);
    std::cout << best << '\n';  // still 10
}
```
- [x] score is a copy, so *= decorates the throwaway; take `int& score` to touch the caller's box
- [ ] *= on an int overflows, so the update is silently skipped
- [ ] best is const, so writes through the parameter are refused
> explanation: By-value parameters die with the call. Only a nickname parameter (`int&`) reaches the caller's box; plain `int` only reads.

### section: A locked box needs a locked nickname

A plain nickname (`int&`) promises "I might write," so the compiler refuses to attach it to a locked box: calling `bump(limit)` with `const int limit` fails, because a writing nickname would punch through the lock. This refusal is the const system defending itself.

```cpp
void bump(int& x) { x += 1; }
int main() {
    const int limit{10};
    bump(limit);  // refused: would unlock a locked box
}
```

The fixes mirror intent: if the job only reads, accept a locked nickname (`const int&`); if it truly writes, hand it an unlocked box. Read every "would lose const qualifier" error as "you offered a read-only box where a writable one was demanded."

**Sources:** [cppreference — cv qualifiers, conversions](https://en.cppreference.com/w/cpp/language/cv.html#Conversions) · [LearnCpp — lvalue references to const](https://www.learncpp.com/cpp-tutorial/lvalue-references-to-const/)

### quiz:scenario: A readout job must accept locked boxes, unlocked boxes, and temporaries, and must never change them. Which signatures keep that promise for every caller? Select all that apply.
@id: l3-const-box-nonconst-nickname
- [x] `int show(const int& x)` — borrows read-only; binds to locked, unlocked, and temporary boxes
- [x] `int show(int x)` — copies; every caller is accepted and the original is safe
- [ ] `void bump(int& x)` — refuses locked boxes and temporaries, and may write
- [ ] `const int& grab(const int& x)` returning the parameter — hands a borrow past the call, which dangles on temporaries
> explanation: Read-only borrowing or a small copy accepts every caller. A writable nickname rejects locked boxes, and returning a borrow risks dangling.
## L4

### section: Value versus reference: when to borrow

Every job input arrives one of two ways. Pass by value (`int x`) hands the job its own copy — safe and simple. Pass by reference (`const std::string& s`) lends the job a nickname for the caller's box — no copy, but the job must respect the borrow. A parameter is the job's input slot; an argument is the value the caller hands in.

```cpp
#include <iostream>
#include <string>
int cheap(int x) { return x + 1; }                        // tiny box: copy it
bool nonempty(const std::string& s) { return !s.empty(); }  // big box: borrow it
int main() {
    std::cout << cheap(41) << ' ' << nonempty("hello") << '\n';  // 42 1 (true prints as 1)
}
```

The working rule: tiny boxes (`int`, `double`, `bool`) travel by value — copying is cheaper than the ceremony. Big boxes (`std::string`) travel by locked nickname (`const&`) when the job only reads. Copy small, borrow big, lock what you borrow.

**Sources:** [cppreference — references, lvalue references](https://en.cppreference.com/w/cpp/language/reference.html#Lvalue_references) · [LearnCpp — pass by lvalue reference](https://www.learncpp.com/cpp-tutorial/pass-by-lvalue-reference/)

### quiz:scenario: Two jobs under team rules — no pointless copies of big boxes, locked-box callers welcome. `tag` reads a username string; `next` bumps a counter int. Which designs fit? Select all that apply.
@id: l4-value-vs-reference-borrow
- [x] `tag` takes `const std::string&` — no copy, read-only, accepts locked boxes and temporaries
- [x] `next` takes `int` by value and returns the new count — a tiny box, and the caller keeps control
- [ ] `tag` takes `std::string` by value — correct output, but copies the big box on every call for no reason
- [ ] `next` takes `int&` and mutates it — refuses temporaries and locked boxes, and hides the write
> explanation: Borrow big boxes read-only and copy tiny ones. A writable nickname rejects locked callers and hides writes from readers.

### section: Pointers: the optional, reseatable borrow

Building on the address cards met in L3: a pointer names a box by where it lives (`&box` takes the address, `*p` visits the box). Unlike a nickname, an address card may be blank — `nullptr` means "no box" — and it can be repointed at a different box later. That freedom has one price: check for blank before visiting.

```cpp
#include <iostream>
int first_or(const int* p, int fallback) {
    if (p == nullptr) return fallback;  // no box: use fallback
    return *p;
}
int main() {
    int box{7};
    std::cout << first_or(&box, 0) << ' ' << first_or(nullptr, 0) << '\n';  // prints 7 0
}
```

Reach for a pointer when absence is normal (an optional seat that may be empty) or the target must switch. Reach for a nickname when a box is guaranteed present for the whole call. Guaranteed present means nickname; possibly absent or must switch means pointer plus a null check.

**Sources:** [cppreference — pointers, null pointers](https://en.cppreference.com/w/cpp/language/pointer.html#Null_pointers) · [LearnCpp — introduction to pointers](https://www.learncpp.com/cpp-tutorial/introduction-to-pointers/)

### quiz:scenario: A squad roster has an optional captain's seat — some rounds it sits empty, and mid-game it can change hands. Which designs fit these constraints? Select all that apply.
@id: l4-pointer-optional-borrow
- [x] Hold `const int* seat`, possibly nullptr, and check `seat == nullptr` before reading
- [x] When the seat changes, repoint the pointer at the new captain's box
- [ ] Hold `int& seat` bound once — it cannot express "empty" and cannot switch boxes
- [ ] Read through the pointer without checking — a blank card visits no box, which is undefined behavior
> explanation: Pointers model absence and switching; nicknames model guaranteed presence. Never visit an address card without checking it first.

### section: const-as-contract in signatures

Read `const` in a job signature as a signed promise. `bool long_enough(const std::string& tag)` promises two things: it will not copy your box, and it will not change it. That promise is why locked boxes, unlocked boxes, and temporaries can all call it — none of them risk anything.

```cpp
#include <iostream>
#include <string>
bool long_enough(const std::string& tag) { return tag.size() >= 2; }
int main() {
    const std::string fixed{"v1"};
    std::string flex{"v2-long"};
    std::cout << long_enough(fixed) << ' ' << long_enough(flex) << '\n';  // 1 1
}
```

The flip side, from L3: a job taking plain `int&` advertises "I might write," so locked boxes and temporaries are turned away. When you choose a signature, you choose your callers — `const&` welcomes everyone read-only, while `&` admits only boxes it may write.

**Sources:** [cppreference — cv qualifiers, const objects](https://en.cppreference.com/w/cpp/language/cv.html#const_and_volatile_objects) · [LearnCpp — lvalue references to const](https://www.learncpp.com/cpp-tutorial/lvalue-references-to-const/)

### quiz:scenario: Three callers — a locked box, an unlocked box, a temporary — phone two jobs, `show(const std::string&)` and `bump(int&)`. Which calls compile? Select all that apply.
@id: l4-const-contract-params
- [x] show with the locked box — a read-only borrow accepts locked boxes
- [x] show with the temporary — a read-only borrow covers the call
- [ ] bump with the locked box — refused: a writable nickname would pierce the lock
- [ ] bump with the temporary — refused: temporaries do not bind to writable nicknames
> explanation: const& binds to everything read-only. A plain & admits only boxes the job is allowed to write.

### section: const set-once locals

`const` is not only for jobs. A `const` local (`const double rate{0.2};`) says "decided once, proofread forever": later code can read it but never accidentally overwrite it. Name your magic numbers — bare numbers whose meaning only you know — as const boxes, and the compiler guards them.

```cpp
#include <iostream>
int main() {
    const double rate{0.2};       // set once, proofread forever
    double price{50.0};
    std::cout << price * (1.0 + rate) << '\n';  // 60
}
```

Defend it in review with one line: if a value should never change after birth, lock it, so tomorrow's edit cannot silently corrupt today's math. The compiler becomes a second reader that never sleeps.

**Sources:** [cppreference — cv qualifiers, const objects](https://en.cppreference.com/w/cpp/language/cv.html#const_and_volatile_objects) · [LearnCpp — constant variables and named constants](https://www.learncpp.com/cpp-tutorial/constant-variables-named-constants/)

### quiz:predict: What does this print?
@id: l4-const-set-once-locals
```cpp
const double half{0.5};
double total{90.0};
std::cout << total * half << '\n';
```
- [ ] 45.0, because math on doubles always prints a decimal point
- [x] 45, because const forbids writes while reads and math work normally
- [ ] It refuses to compile: const boxes cannot appear in arithmetic
> explanation: const locks out writes, not reads. half times total is 45, printed plainly.

### section: Brace versus paren birth

Two birth styles, two attitudes to danger. Braces `{}` check: a lossy squeeze is refused at compile time. Parens `()` trust: the same squeeze compiles and quietly chops. Same boxes, same values — different proofreading.

```cpp
#include <iostream>
int main() {
    int checked{3};     // brace: checked at birth
    int direct(3.99);   // paren: quietly chopped to 3
    std::cout << checked << ' ' << direct << '\n';
}
```

Default to braces for starting boxes; keep parens for calling jobs (`bonus(sales)`) and the rare case where you mean the chop and say so nearby. In review, a paren birth fed with a decimal deserves one pointed question: "did you mean to drop the fraction?"

**Sources:** [cppreference — list initialization, direct list initialization](https://en.cppreference.com/w/cpp/language/list_initialization.html#Direct-list-initialization) · [LearnCpp — narrowing conversions and list initialization](https://www.learncpp.com/cpp-tutorial/narrowing-conversions-list-initialization-and-constexpr-initializers/)

### quiz:predict: What does this print?
@id: l4-brace-vs-paren-init
```cpp
int a{7};
int b(7.99);
std::cout << a << ' ' << b << '\n';
```
- [ ] 7 7.99, because parens keep the fraction
- [x] 7 7, because parens quietly chop 7.99 toward zero
- [ ] It refuses to compile, the way braces would
> explanation: Parens allow the narrowing, so both boxes hold 7. Only braces refuse the squeeze.

### section: Equals birth means "a copy of"

`int a = 3.99;` — copy initialization, where the box starts as a copy of the value after the `=` — behaves like parens here: it chops quietly to 3. For plain boxes with exactly-fitting values, all three styles agree; they differ only when a squeeze is attempted or when types get fancy (later lessons).

```cpp
#include <iostream>
int main() {
    int a = 3.99;   // equals: also chops quietly, like parens
    int b{3};       // braces: would have refused a fraction
    std::cout << a << ' ' << b << '\n';
}
```

Style defense: braces by default (checked), `=` when the line reads best as "a copy of" and the value fits exactly, parens for job calls. Consistency within a file beats personal taste — pick the house style and follow it.

**Sources:** [cppreference — copy initialization, explanation](https://en.cppreference.com/w/cpp/language/copy_initialization.html#Explanation) · [LearnCpp — variable assignment and initialization](https://www.learncpp.com/cpp-tutorial/variable-assignment-and-initialization/)

### quiz:matching: Match each birth style with its checking.
@id: l4-equals-init-meaning
- `int b{3};` => braces: refuse a lossy squeeze at compile time
- `int b(3.99);` => parens: compile, quietly chopping toward zero
- `int b = 3.99;` => equals: compiles, quietly chopping like parens
- `bonus(sales)` => parens calling a job, not starting a box
> explanation: Braces check births; parens and equals trust them. Job calls always wear parens.

### section: Temporaries: name what you keep

A temporary is an unnamed box born mid-expression — `std::string("id-") + std::to_string(7)` exists only to serve its line, then dies at the semicolon. Using it inside its own line is perfectly safe; the danger is only in keeping a nickname or view past that semicolon. (Binding a temporary straight to a local locked nickname stretches its life to the brace — the next section maps the limits — but that stretch never crosses a job's return.)

```cpp
#include <iostream>
#include <string>
int main() {
    std::string name{std::string("id-") + std::to_string(7)};  // give it a name
    std::cout << name << '\n';  // safe: the box outlives the use
}
```

The one-rule version: use temporaries inline, or give them a name before studying them. A named box lives to its closing brace; an unnamed one lives to its semicolon. Name what you keep.

**Sources:** [cppreference — lifetime, temporary object lifetime](https://en.cppreference.com/w/cpp/language/lifetime.html#Temporary_object_lifetime) · [LearnCpp — lvalue references to const](https://www.learncpp.com/cpp-tutorial/lvalue-references-to-const/)

### quiz:bugspot: This forwarder hands the caller's box back out. With `grab(5)`, how should you classify the kept nickname? Do not predict output.
@id: l4-temporary-lifetime-naming
```cpp
const int& grab(const int& x) { return x; }
const int& kept = grab(5);  // 5 dies at the semicolon
```
- [ ] Safe: the const& parameter extends 5 past the call
- [x] Invalid: 5 dies at the semicolon, so kept dangles — return by value instead
- [ ] A compile error: temporaries never bind to const&
> explanation: Extension covers the parameter's own call, not a nickname smuggled out of it. To hand values out, return an owning box by value.

### section: Extension is a convenience, not storage

Binding a temporary directly to a local locked nickname extends its life: `const std::string& kept = std::string("temp");` keeps the box alive to the closing brace. But the extension is fragile — it applies to that direct binding only, not to nicknames of nicknames, members, or anything a job returns.

```cpp
#include <iostream>
#include <string>
int main() {
    const std::string& kept = std::string("temp");  // extended to the brace
    std::cout << kept.size() << '\n';  // 4
}
```

Treat extension as a convenience for one screen of reading, not a storage strategy. If the value must survive the scope, cross functions, or outlive the box that holds it, give it a named owning box. Direct bind-and-read is fine; store-and-keep means name it.

**Sources:** [cppreference — references, dangling references](https://en.cppreference.com/w/cpp/language/reference.html#Dangling_references) · [LearnCpp — lvalue references to const](https://www.learncpp.com/cpp-tutorial/lvalue-references-to-const/)

### quiz:scenario: A job hands you the temporary `std::string("temp")`. Which handlings are safe for reading its characters? Select all that apply.
@id: l4-const-ref-extension-limits
- [x] Bind directly — `const std::string& k = std::string("temp");` — then read before the brace
- [x] Name it first — `std::string k{std::string("temp")};` — then read freely
- [ ] Return a const& to it from your function for the caller to read later
- [ ] Keep a view of it past the semicolon that built it
> explanation: Direct const& binding extends to the brace, and naming owns outright. Anything carried past the temporary's life dangles.

### section: The explain-a-snippet rubric

Later lessons will ask you to explain a snippet aloud, as in an interview. Use this four-step rubric on any 12-line snippet: 1. Shapes — name each job, box, nickname, and lock. 2. Boxes — state each box's type and current value. 3. Flow — start at main, walk top-down, follow each job call with its arguments. 4. Contract — name the promises: what const forbids, what braces checked, what outlives what.

```cpp
#include <iostream>
int bonus(int sales) { return sales / 10; }  // job: 10% bonus
int main() {
    int sales{250};          // box: 250
    const int cap{30};       // locked box: 30
    int& nick{sales};        // nickname for sales
    nick += 50;              // sales is now 300
    int pay{bonus(sales)};   // job call: 30
    if (pay > cap) pay = cap;
    std::cout << pay << '\n';  // 30
}
```

The rubric is also a bug detector: step 2 catches uninitialized boxes, step 3 catches copy-vs-nickname slips, step 4 catches dangling returns. Explain in rubric order and the defects announce themselves.

**Sources:** [cppreference — functions, function definition](https://en.cppreference.com/w/cpp/language/function.html#Function_definition) · [LearnCpp — introduction to functions](https://www.learncpp.com/cpp-tutorial/introduction-to-functions/)

### quiz:ordering: Order the rubric steps for explaining a new snippet.
@id: l4-explain-snippet-rubric
1. Name the shapes: jobs, boxes, nicknames, locks
2. State each box's type and current value
3. Walk the flow from main, following each job call
4. Name the contracts: const, checking, lifetimes
> explanation: Shapes, then values, then flow, then promises — each step feeds the next one.

### section: Integrated case: borrow in, own box out

Put it together on `badge`: it borrows a big box read-only (`const std::string& name`), takes a tiny box by value (`int level`), and returns an owning box by value so the caller keeps the result past the call. The locked box `ada` can call it precisely because the borrow promises no writes; `level > 1 ? ...` builds the answer inside the job, where temporaries are safe.

```cpp
#include <iostream>
#include <string>
std::string badge(const std::string& name, int level) {
    return level > 1 ? name + "+" : name;  // borrow in, own box out
}
int main() {
    const std::string ada{"ada"};   // locked box
    std::string tag{badge(ada, 2)};
    std::cout << tag << '\n';  // ada+
}
```

Trace it: `badge(ada, 2)` borrows "ada", level 2 picks `name + "+"` (a temporary, returned by value into its own box), and `tag` prints `ada+`. Every lifetime sits inside its owner, and every promise is checkable by the compiler.

**Sources:** [cppreference — basic_string, operations](https://en.cppreference.com/w/cpp/string/basic_string.html#Operations) · [LearnCpp — introduction to std::string](https://www.learncpp.com/cpp-tutorial/introduction-to-stdstring/)

### quiz:scenario: Defend badge's three signature choices under these constraints — no pointless copies of big boxes, locked-box callers welcome, the result must outlive the call. Which defenses hold? Select all that apply.
@id: l4-badge-trace-defend-case
- [x] `const std::string& name` — borrows the big box read-only: no copy, locked callers welcome
- [x] `int level` by value — a tiny box: copying is cheaper than borrowing ceremony
- [x] Returns `std::string` by value — the caller owns the answer past the call
- [ ] Should return `const std::string&` to the local `name + "+"` instead — that temporary dies at the return, so the nickname would dangle
> explanation: Borrow big inputs read-only, copy tiny ones, return owning boxes. Never hand out nicknames to locals or temporaries.
