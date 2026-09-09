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
  - Diagnose beginner breaks: narrowing, scope slips, const misuse, initialization-versus-assignment slips.
  - Compare initialization styles and defend plain-value designs in an interview.
---

## L1

### section: Start at main, the front door

Every program starts in the function named `main`. A function is a named job: its name says what it does, and the steps sit between its braces. Read a snippet like a recipe: find `main` first, then follow each line down. To run it, save the snippet as `prog.cpp`, compile it with `c++ -std=c++20 prog.cpp`, then run the built program (`./a.out` on macOS and Linux).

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

A variable is a labeled box holding one value. The type is the label saying what fits inside: `int` for whole numbers, `double` for decimals, `bool` for true or false, `std::string` for text. The label stays put; only the value inside can change. The `std::` in `std::string` marks a name borrowed from the C++ standard library; full programs pull it in with `#include <string>` at the top.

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
- [ ] `days` is 7 but the lock wears off after the first read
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

Now everything works together. `fee` is locked, `subtotal` starts from a job's answer, `bill` is a nickname for `subtotal`, and the last write goes through the nickname. Trace it line by line: `add(3, 4)` gives 7, then the nickname adds the fee of 2. The final line prints the answer: `std::cout` sends a value to the screen, `<<` points it there, and `'\n'` ends the line. Every box here lives inside `main`'s braces — that span is its scope — and each box dies when `main` ends.

```cpp
#include <iostream>
int add(int a, int b) {
    return a + b;
}
int main() {
    const int fee{2};        // locked box
    int subtotal{add(3, 4)}; // plain box starting at 7
    int& bill{subtotal};     // nickname
    bill = bill + fee;       // subtotal is now 9
    std::cout << subtotal << '\n';  // prints 9
    return 0;
}
```

**Sources:** [cppreference — statements](https://en.cppreference.com/w/cpp/language/statements) · [LearnCpp — variable assignment and initialization](https://www.learncpp.com/cpp-tutorial/variable-assignment-and-initialization/) · [cppreference — std::cout](https://en.cppreference.com/w/cpp/io/cout)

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

### section: References share one box

Every write through a reference — the nickname you met in L1 — lands in the real box, and every read sees the latest value. Below, `nick + 2` reads the current 21, adds 2, and stores 23 back into `age`. There is still only one box with two names.

```cpp
int age{21};
int& nick{age};
nick = nick + 2;  // age is 23 now
```

**Sources:** [cppreference — references](https://en.cppreference.com/w/cpp/language/reference) · [LearnCpp — lvalue references](https://www.learncpp.com/cpp-tutorial/lvalue-references/)

### quiz:predict: What is `age` after these lines run?
@id: l2-trace-nickname
```cpp
int age{21};
int& nick{age};
nick = nick + 2;
```
- [ ] 21, reading through a reference leaves the box alone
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

### section: Reference chains

Two writes through the same reference both land in the one real box, and the last write wins. `extra = 2` sets `cups` to 2; `extra = 5` overwrites it to 5. A reference never switches boxes: it always means `cups`.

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
- [ ] 1, reference writes go to a copy
- [ ] 2, the first write sticks
- [x] 5, both writes hit the same box and the last wins
> explanation: extra always means cups, so 2 is overwritten by 5.

### section: Predict a whole program

Combine every L2 skill on one program: a job's answer, a locked box, a reference write, and a `bool` check. Trace it: `add(2, 5)` gives 7, the reference adds the bonus of 3 to reach 10, and `10 == 10` sets `pass` to `true`.

```cpp
int add(int a, int b) {
    return a + b;
}
int main() {
    const int bonus{3};     // locked
    int score{add(2, 5)};   // 7
    int& alias{score};      // reference
    alias = score + bonus;  // 10
    bool pass{score == 10}; // true
    return 0;
}
```

**Sources:** [cppreference — types](https://en.cppreference.com/w/cpp/language/types) · [LearnCpp — boolean values](https://www.learncpp.com/cpp-tutorial/boolean-values/)

### quiz:matching: Match each name to its final value in the program above
@id: l2-full-program
- `bonus` => 3, locked from the start
- `score` => 10, after the reference adds the bonus
- `alias` => 10, the same box as score
- `pass` => true, since score == 10
> explanation: 7 plus the bonus of 3 makes 10, so the check passes.
## L3

### section: Braces refuse narrowing

A narrowing conversion squeezes a value into a variable that cannot hold it exactly — a decimal with a fraction into a whole-number variable is the classic case. Brace initialization checks for that squeeze at compile time and refuses the declaration rather than silently dropping the `.99`. The compiler error is the lesson working: it caught a lossy squeeze before the program ever ran.

```cpp
int main() {
    double price{19.99};
    int whole{price};  // refused: would drop .99
}
```

Read the error as good news, then decide what you meant: keep the fraction with a `double` variable, or convert on purpose with an explicit cast after rounding. Never "fix" it by switching to parens just to silence the check — that hides the loss instead of deciding it.

**Sources:** [cppreference — list initialization, narrowing conversions](https://en.cppreference.com/w/cpp/language/list_initialization.html#Narrowing_conversions) · [LearnCpp — narrowing conversions and list initialization](https://www.learncpp.com/cpp-tutorial/narrowing-conversions-list-initialization-and-constexpr-initializers/)

### quiz:bugspot: This helper sizes a group from a ratio, but it does not compile. Which statement identifies the defect?
@id: l3-brace-narrowing-refusal
```cpp
int seats(double ratio, int total) {
    int count{ratio * total};  // ratio * total is a double
    return count;
}
```
- [ ] `ratio * total` overflows because the result variable is too small
- [x] `{}` refuses the narrowing double-to-int squeeze; convert explicitly or change the variable type
- [ ] It refuses to compile: decimals can never start a whole-number variable
> explanation: Braces reject lossy squeezes at compile time. Name the conversion you want instead of letting it happen quietly.

### section: Parens allow narrowing silently

Parentheses (`(...)`) are the older direct way to start a variable, and they permit narrowing without complaint: `int chopped(3.99)` quietly chops to 3. Parens mean "trust me, chop it." When you read older code full of parens, assume every decimal-to-whole declaration may have lost its fraction. To show a value, these lessons print with `std::cout << value << '\n';` from `<iostream>` — read `<<` as "send to the screen."

```cpp
#include <iostream>
int main() {
    int chopped(3.99);  // compiles: quietly becomes 3
    std::cout << chopped << '\n';
}
```

This is why these lessons default to braces: the same squeeze that braces refuse, parens wave through. When tracing paren-initialized variables fed with decimals, drop the fraction toward zero in your head — 3.99 becomes 3.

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

A variable with no starting value — `int score;` — holds an indeterminate value: not zero, not usable garbage, just bits that mean nothing. Reading it before writing to it is undefined behavior, which means the language promises nothing at all — not even the same garbage twice. "Uninitialized" means empty at the start; "indeterminate" means its bits mean nothing until you write.

```cpp
int main() {
    int score;             // no starting value: indeterminate
    score = 10;            // write first, then it is safe to read
    return score - 10;
}
```

The safe habit is one line: give every variable a starting value (`int score{0};`), or at minimum write before you read. Compilers sometimes warn about missing starting values, but no warning is promised — treat every bare `int x;` as guilty until proven written.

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

### section: A const variable refuses reassignment

`const` locks a variable: set once, never changed. Any later assignment — `days = 8` — is refused at compile time, with the error pointing at the locked variable. The guarantee is the feature: it converts "I hope nobody changes this" into "nobody can."

```cpp
int main() {
    const int days{7};
    days = 8;  // refused: a locked variable never changes
}
```

When you meet the "cannot assign to const" error, do not remove the `const` to please the compiler — that shoots the proofreader. Either the variable was wrongly locked (unlock it deliberately) or the write is the bug (move it into an unlocked variable).

**Sources:** [cppreference — cv qualifiers, const objects](https://en.cppreference.com/w/cpp/language/cv.html#const_and_volatile_objects) · [LearnCpp — constant variables and named constants](https://www.learncpp.com/cpp-tutorial/constant-variables-named-constants/)

### quiz:bugspot: This helper wants a bigger limit but never compiles. Which statement identifies the defect?
@id: l3-const-reassignment-refused
```cpp
void extend(const int limit) {
    limit = limit + 1;  // tries to change a locked variable
}
```
- [x] limit is a locked (const) variable, so the assignment is refused; copy it into a plain local first
- [ ] `limit + 1` computes 11 first, so the assignment succeeds despite const
- [ ] The function forgets to return the new limit, so the value is lost
> explanation: A const parameter cannot be reassigned. Work on a local copy instead, such as `int next{limit + 1};`.

### section: A variable dies at its closing brace

Braces do more than group steps: every extra pair opens a smaller scope, and a variable declared inside dies at its closing brace. Using the name one line later is refused — the compiler stops before anything runs and points at the offending line. That refusal is the other half of reading: program output tells you what ran, compiler reports tell you what never got to run. Read the first report first — later ones are often echoes — fix, and recompile.

```cpp
int main() {
    int total{0};
    {
        int bonus{5};           // declared inside the inner braces
        total = total + bonus;  // fine: bonus is alive here
    }
    total = total + bonus;  // refused: bonus died at its closing brace
    return 0;
}
```

The repair keeps the rule: use `bonus` inside its braces, or declare it — write its type and name — in the outer scope if later lines need it. Scope first, then code.

**Sources:** [cppreference — scope, block scope](https://en.cppreference.com/w/cpp/language/scope#Block_scope) · [LearnCpp — compound statements](https://www.learncpp.com/cpp-tutorial/compound-statements-blocks/)

### quiz:bugspot: This counter never compiles. Which statement identifies the defect?
@id: l3-scope-outside-braces
```cpp
int main() {
    int total{0};
    {
        int bonus{5};
        total = total + bonus;
    }
    total = total + bonus;  // refused: bonus is gone here
    return 0;
}
```
- [ ] The inner braces are illegal; variables may only be declared directly in main
- [x] bonus dies at its closing brace, so the last line names a variable that no longer exists — use it inside, or declare it outside
- [ ] total is locked, so adding to it after the braces is refused
> explanation: A variable lives only inside its braces. The compiler points at the dead name; move the use inside or the declaration outside.

### section: Initialization is checked; assignment is not

Braces check declarations — but only declarations. A later `=` replaces without checking: `x = 3.99` compiles and quietly chops to 3, the same squeeze braces would have refused at declaration. Read `=` as "throw away the old value, store the new one, no questions asked."

```cpp
int main() {
    int x{0};    // declaration: braces would refuse a fraction here
    x = 3.99;    // later write: compiles, quietly becomes 3
    return 0;
}
```

So braces check declarations, not later writes. When tracing, ask at every line whether the variable is being declared (checked) or rewritten (trusted).

**Sources:** [cppreference — assignment operators](https://en.cppreference.com/w/cpp/language/operator_assignment) · [LearnCpp — variable assignment and initialization](https://www.learncpp.com/cpp-tutorial/variable-assignment-and-initialization/)

### quiz:predict: What is `x` after both lines run?
@id: l3-assign-not-checked
```cpp
int x{0};
x = 3.99;
```
- [ ] Refused: braces reject the squeeze
- [x] 3: the declaration was checked, but the later assignment chops quietly
- [ ] 3.99: the variable now holds a decimal
> explanation: Assignment replaces without checking, so 3.99 chops to 3.

## L4

### section: The explain-a-snippet rubric

Later lessons will ask you to explain a snippet aloud, as in an interview. Use this four-step rubric on any 12-line snippet: 1. Parts — name each function, variable, reference, and lock. 2. Variables — state each variable's type and current value. 3. Flow — start at main, walk top-down, follow each function call with its arguments. 4. Contract — name the promises: what const forbids and what braces checked.

```cpp
#include <iostream>
int bonus(int sales) { return sales / 10; }  // 10% bonus
int main() {
    int sales{250};          // variable: 250
    const int cap{30};       // locked variable: 30
    int& nick{sales};        // reference to sales
    nick += 50;              // sales is now 300
    int pay{bonus(sales)};   // call: 30
    if (pay > cap) pay = cap;
    std::cout << pay << '\n';  // 30
}
```

The rubric is also a bug detector: step 2 catches uninitialized variables, step 3 catches copy-vs-reference slips, step 4 catches broken promises. Explain in rubric order and the defects announce themselves.

**Sources:** [cppreference — functions, function definition](https://en.cppreference.com/w/cpp/language/function.html#Function_definition) · [LearnCpp — introduction to functions](https://www.learncpp.com/cpp-tutorial/introduction-to-functions/)

### quiz:ordering: Order the rubric steps for explaining a new snippet.
@id: l4-explain-snippet-rubric
1. Name the parts: functions, variables, references, locks
2. State each variable's type and current value
3. Walk the flow from main, following each function call
4. Name the contracts: const and checking
> explanation: Parts, then values, then flow, then promises — each step feeds the next one.

### section: const set-once locals

`const` is not only for function parameters. A `const` local (`const double rate{0.2};`) says "decided once, proofread forever": later code can read it but never accidentally overwrite it. Name your magic numbers — bare numbers whose meaning only you know — as const variables, and the compiler guards them.

```cpp
#include <iostream>
int main() {
    const double rate{0.2};       // set once, proofread forever
    double price{50.0};
    std::cout << price * (1.0 + rate) << '\n';  // 60
}
```

Defend it in review with one line: if a value should never change after declaration, lock it, so tomorrow's edit cannot silently corrupt today's math. The compiler becomes a second reader that never sleeps.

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
- [ ] It refuses to compile: const variables cannot appear in arithmetic
> explanation: const locks out writes, not reads. half times total is 45, printed plainly.

### section: Brace versus paren initialization

Two initialization styles, two attitudes to danger. Braces `{}` check: a lossy squeeze is refused at compile time. Parens `()` trust: the same squeeze compiles and quietly chops. Same variables, same values — different proofreading.

```cpp
#include <iostream>
int main() {
    int checked{3};     // brace: checked at declaration
    int direct(3.99);   // paren: quietly chopped to 3
    std::cout << checked << ' ' << direct << '\n';
}
```

Default to braces for declaring variables; keep parens for calling functions (`bonus(sales)`) and the rare case where you mean the chop and say so nearby. In review, a paren-initialized variable fed with a decimal deserves one pointed question: "did you mean to drop the fraction?"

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
> explanation: Parens allow the narrowing, so both variables hold 7. Only braces refuse the squeeze.

### section: `=` means copy initialization

`int a = 3.99;` — copy initialization, where the variable starts as a copy of the value after the `=` — behaves like parens here: it chops quietly to 3. For plain variables with exactly-fitting values, all three styles agree; they differ only when a squeeze is attempted.

```cpp
#include <iostream>
int main() {
    int a = 3.99;   // equals: also chops quietly, like parens
    int b{3};       // braces: would have refused a fraction
    std::cout << a << ' ' << b << '\n';
}
```

Style defense: braces by default (checked), `=` when the line reads best as "a copy of" and the value fits exactly, parens for function calls. Consistency within a file beats personal taste — pick the house style and follow it.

**Sources:** [cppreference — copy initialization, explanation](https://en.cppreference.com/w/cpp/language/copy_initialization.html#Explanation) · [LearnCpp — variable assignment and initialization](https://www.learncpp.com/cpp-tutorial/variable-assignment-and-initialization/)

### quiz:matching: Match each initialization style with its checking.
@id: l4-equals-init-meaning
- `int b{3};` => braces: refuse a lossy squeeze at compile time
- `int b(3.99);` => parens: compile, quietly chopping toward zero
- `int b = 3.99;` => equals: compiles, quietly chopping like parens
- `bonus(sales)` => parens calling a function, not declaring a variable
> explanation: Braces check declarations; parens and equals trust them. Function calls always wear parens.

### section: Integrated case: values in, answer out

Put it together on `badge`: each input arrives by value, meaning the function gets a private copy to work on (`std::string name`, `int level`), and it returns a fresh variable the caller keeps past the call. The locked variable `ada` is safe to hand over — copying a locked variable copies its value, never its lock. `level > 1 ? ...` builds the answer inside the function from plain values.

```cpp
#include <iostream>
#include <string>
std::string badge(std::string name, int level) {
    return level > 1 ? name + "+" : name;  // values in, answer out
}
int main() {
    const std::string ada{"ada"};   // locked variable
    std::string tag{badge(ada, 2)};
    std::cout << tag << '\n';  // ada+
}
```

Trace it: `badge(ada, 2)` copies "ada" into `name`, level 2 picks `name + "+"`, and a fresh variable carries `ada+` back to `tag`, which prints it. Nothing is shared and nothing escapes its scope: each variable belongs to exactly one scope.

**Sources:** [cppreference — basic_string, operations](https://en.cppreference.com/w/cpp/string/basic_string.html#Operations) · [LearnCpp — introduction to std::string](https://www.learncpp.com/cpp-tutorial/introduction-to-stdstring/)

### quiz:scenario: Defend badge's plain-value design under these constraints — the function must not change the caller's variables, const callers welcome, the result must reach the caller. Which defenses hold? Select all that apply.
@id: l4-badge-plain-value-defense
- [x] `std::string name` by value — the function copies the text, so the caller's variable is never touched and const callers are welcome
- [x] `int level` by value — a tiny variable: copying is cheaper and simpler
- [x] Returns `std::string` by value — the caller keeps the answer past the call
- [ ] Should print inside the function instead of returning — printing is not handing back, and the caller could never reuse the answer
> explanation: Plain values in, answer out. Copies protect callers, and returning by value hands the answer to the caller to keep.
