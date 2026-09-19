---
id: headers
title: "Headers, namespaces, and the build"
order: 4
revision: curriculum-v1
layout: interleaved
quiz_policy: objective-coverage
caps: extended
objectives:
  - Explain translation units, textual includes, and header guards.
  - Declare free functions in headers and define them once in a source file.
  - Group names in namespaces and qualify uses with Name::f.
  - Tell a missing-declaration compile error from an undefined-reference link error.
  - Design self-contained headers under the one-definition rule and build multi-file programs.
---

## L1

### section: A translation unit is one source file, includes expanded

A translation unit is a single `.cpp` file plus everything its `#include` lines paste in. That expanded text is exactly what the compiler reads. A project with `calc.cpp` and `app.cpp` has two translation units, and the compiler reads each one separately, knowing nothing about the other. The first line below is a declaration, an announcement of a function with no body; the body lives in the other unit.

```cpp
int fee(int weight);  // pasted in from parcels.hpp
int main() {
    std::cout << fee(6) << '\n';  // prints 9
}
```

This unit compiles on the announcement alone. The definition it promises is checked later, when the units join up.

**Sources:** [cppreference — phases of translation](https://en.cppreference.com/w/cpp/language/translation_phases) · [LearnCpp — introduction to the compiler, linker, and libraries](https://www.learncpp.com/cpp-tutorial/introduction-to-the-compiler-linker-and-libraries/)

### quiz:mcq: app.cpp and calc.cpp each include parcels.hpp. How many translation units does the project have?
@id: l1-translation-unit
- [ ] One, because both files share the same header
- [x] Two, because each .cpp file expands to its own unit
- [ ] Three, counting the shared header as its own unit
> explanation: Headers are pasted, never compiled alone. Each .cpp plus its pasted text is one unit.

### section: #include pastes text before compiling

`#include` is handled by the preprocessor, the step that edits the source text before compiling begins. It replaces the `#include` line with the entire contents of the named file. Quoted form (`#include "parcels.hpp"`) pastes one of your own headers; angle form (`#include <iostream>`) pastes a standard header. Nothing is compiled or linked at this step: it is pure text editing.

```cpp
// parcels.hpp holds one line: int fee(int weight);
// app.cpp, after the preprocessor pastes it in:
int fee(int weight);
int main() {
    std::cout << fee(5) << '\n';  // prints 4
}
```

Read every `#include` as "copy the file here, then compile what results". If the pasted text would not compile on its own spot, the unit will not compile either.

**Sources:** [cppreference — #include](https://en.cppreference.com/w/cpp/preprocessor/include) · [LearnCpp — header files](https://www.learncpp.com/cpp-tutorial/header-files/)

### quiz:mcq: What does the preprocessor do with the line #include "parcels.hpp"?
@id: l1-include-pastes
- [x] Replaces the line with the whole contents of parcels.hpp, then compiling begins
- [ ] Compiles parcels.hpp separately and remembers its functions
- [ ] Links a ready-made parcels object into the final program
> explanation: Including is textual pasting. Compiling and linking happen afterwards, on the expanded unit.

### section: Headers declare, one source file defines

A declaration announces a free function, a function defined outside any group: return type, name, and parameter types ending in a semicolon, with no body. A definition is the same announcement plus the body in braces. The working split: the header (`.hpp`) holds the declaration so every unit can announce the function, and exactly one `.cpp` file holds the definition that does the work.

```cpp
int fee(int weight);  // declaration in parcels.hpp: the promise
int fee(int weight) {  // definition in calc.cpp: the promise kept
    if (weight <= 0) { return 0; }
    if (weight <= 5) { return 4; }
    return 9;
}
```

Callers include the header and compile against the promise. The single definition is found later, when the units join. Two definitions of one function is a defect you will diagnose in L3.

**Sources:** [cppreference — definitions and ODR](https://en.cppreference.com/w/cpp/language/definition) · [LearnCpp — header files](https://www.learncpp.com/cpp-tutorial/header-files/)

### quiz:mcq: Where do the declaration and the definition of fee belong?
@id: l1-declare-in-header
- [x] Declaration in the header for all callers; definition in exactly one .cpp file
- [ ] Both in the header, so every unit carries its own copy of the body
- [ ] Both in every .cpp file, so no unit needs to include anything
> explanation: Announce everywhere through the header; define once. Copies of the body collide at link time.

### section: Guards keep a header to one copy per unit

A header is pasted wherever it is included, so without protection it can be pasted twice into one unit and define its contents twice. A header guard is a preprocessor wrapper that keeps the body to a single copy: the first inclusion defines a guard macro, a preprocessor name marking "already pasted", and any later inclusion in the same unit sees the mark and skips the body.

```cpp
#ifndef PARCELS_HPP
#define PARCELS_HPP
int fee(int weight);
#endif
```

Every header in this topic opens with this wrapper and a unique macro. A missing guard compiles fine until the day two include paths paste the header twice; a shared macro fails worse, as L3 shows.

**Sources:** [cppreference — #include](https://en.cppreference.com/w/cpp/preprocessor/include) · [LearnCpp — header guards](https://www.learncpp.com/cpp-tutorial/header-guards/)

### quiz:mcq: parcels.hpp is included twice in one translation unit. With its guard in place, how many copies of its body does the compiler see?
@id: l1-guard-keeps-once
- [x] One, because the second inclusion sees the guard macro and skips the body
- [ ] Two, because each #include line always pastes a fresh copy
- [ ] Zero, because the guard cancels every inclusion including the first
> explanation: The first paste defines the mark; later pastes in the same unit find it and stay empty.

### section: Namespaces group names; :: qualifies

A namespace is a named group that labels the functions inside it, so identical names in different groups never collide. `namespace parcels { ... }` opens the group; calling a member from outside spells the group, then the scope resolution operator `::`, then the name: `parcels::fee(6)` names the fee inside parcels and no other fee. `std::cout` is the same idea: `cout` inside the standard group.

```cpp
namespace parcels {
int fee(int weight);
}
int main() {
    std::cout << parcels::fee(6) << '\n';  // prints 9
}
```

Declare the group members in the header, define them qualified (`int parcels::fee(int weight) { ... }`) in the single `.cpp`, and qualify every call. An unqualified call reaches only names outside every group.

**Sources:** [cppreference — namespaces](https://en.cppreference.com/w/cpp/language/namespace) · [LearnCpp — user-defined namespaces and the scope resolution operator](https://www.learncpp.com/cpp-tutorial/user-defined-namespaces-and-the-scope-resolution-operator/)

### quiz:matching: Match each spelling to its role
@id: l1-namespace-qualifies
- `namespace parcels` => opens a group labelling the functions inside it
- `::` => the scope resolution operator joining a group to a name
- `parcels::fee` => names the fee inside parcels, and no other fee
> explanation: The group labels, the operator joins, and the qualified name picks exactly one function.

### section: Compile each unit, then link the objects

The compiler translates one translation unit into one object file (`.o`), machine code with some promises still open: every declared-but-not-defined function is noted as "found later". The linker is the step that joins all object files into one program, matching each open promise to its single definition. Build in that order, and name each stage as you run it:

`c++ -std=c++20 -Wall -Wextra -Wpedantic -c calc.cpp` compiles one unit to `calc.o`. The same line for `app.cpp` yields `app.o`. Then `c++ calc.o app.o -o /tmp/parcels-app` links both objects into a program, and `/tmp/parcels-app` runs it.

A compile error points at one unit and one line; a link error names the whole join. L2 teaches telling them apart.

**Sources:** [cppreference — phases of translation](https://en.cppreference.com/w/cpp/language/translation_phases) · [LearnCpp — introduction to the compiler, linker, and libraries](https://www.learncpp.com/cpp-tutorial/introduction-to-the-compiler-linker-and-libraries/)

### quiz:ordering: Put the build of calc.cpp plus app.cpp in order
@id: l1-compile-then-link
1. Compile calc.cpp to calc.o with -c
2. Compile app.cpp to app.o with -c
3. Link calc.o and app.o into parcels-app
4. Run parcels-app and check its output
> explanation: Each unit compiles alone first; the linker joins the objects; only then is there a program to run.

## L2

### section: "was not declared" means the compiler never saw it

The compiler reads one translation unit at a time. If a name is used with no declaration above it in that unit, because the `#include` is missing or the declaration was never written, compilation of that unit stops with "was not declared". No program exists yet, so nothing runs: the repair is a declaration above the use, normally by including the header.

```cpp
int main() {
    std::cout << fee(5) << '\n';  // refused: no declaration of fee above
}
```

The call above must never be "fixed" by linking harder. Includes answer compiler errors; object files answer linker errors. Name the stage before touching any command.

**Sources:** [cppreference — definitions and ODR](https://en.cppreference.com/w/cpp/language/definition) · [LearnCpp — header files](https://www.learncpp.com/cpp-tutorial/header-files/)

### quiz:mcq: Compiling app.cpp stops with "fee was not declared in this scope", yet parcels.hpp declares fee. Which repair fits?
@id: l2-not-declared
- [x] Add #include "parcels.hpp" above main so the declaration is pasted in
- [ ] Add calc.o to the link line so the linker can find the body
- [ ] Delete the call, because undeclared names can never be used
> explanation: The compiler stopped inside one unit. Paste the announcement in; the linker is not involved yet.

### section: "undefined reference" means the linker found no definition

When every unit compiles, the linker matches each used declaration to exactly one definition across all linked objects. A declaration with no definition anywhere, or a definition sitting in a `.o` file left off the link line, stops the link with "undefined reference to fee". The units were all fine; the join is incomplete. The repair is completing the join: write the single definition, or add its object to the link command.

`c++ -std=c++20 -Wall -Wextra -Wpedantic -c app.cpp` compiles cleanly here: the declaration suffices. Then `c++ app.o -o /tmp/parcels-app` links without `calc.o` and fails. Same program, different stage, different repair than the L2 unit above.

**Sources:** [cppreference — definitions and ODR](https://en.cppreference.com/w/cpp/language/definition) · [LearnCpp — introduction to the compiler, linker, and libraries](https://www.learncpp.com/cpp-tutorial/introduction-to-the-compiler-linker-and-libraries/)

### quiz:mcq: app.cpp compiled cleanly, but linking reports "undefined reference to fee". fee is declared in parcels.hpp and defined in calc.cpp. Which repair fits?
@id: l2-undefined-reference
- [ ] Include parcels.hpp a second time so the declaration arrives twice
- [x] Compile calc.cpp and add its object to the link line
- [ ] Rename the call, because the linker rejects qualified names
> explanation: The promise compiled; the body missed the join. Never judge linker output by its wording, only by its stage.

### section: One program, two stages, two repairs

Keep both diagnoses side by side for the same two files. `app.cpp` includes `parcels.hpp` and calls `fee`; `calc.cpp` defines `fee`. Remove the `#include` and the compiler stops inside `app.cpp` before any object exists. Restore the include but link `app.o` alone and the linker stops after both objects compiled. Stage first, repair second: includes fix the compiler, objects fix the linker.

**Sources:** [cppreference — phases of translation](https://en.cppreference.com/w/cpp/language/translation_phases) · [LearnCpp — header guards](https://www.learncpp.com/cpp-tutorial/header-guards/)

### quiz:matching: Match each build outcome to its stage and cause
@id: l2-error-stages
- `"fee was not declared"` => the compiler stopped: no declaration sits above the use in that unit
- `"undefined reference to fee"` => the linker stopped: no definition sits among the linked objects
- `clean compile plus clean link` => every name was declared where used and defined exactly once
> explanation: Compiler errors blame one unit and its includes; linker errors blame the join and its objects.

## L3

### section: A body in a shared header defines fee twice

A non-inline function body written directly in a header is pasted into every unit that includes it, so two including units compile two definitions into two objects. Each compile succeeds; then the linker finds the same function defined twice and stops. Diagnose by stage: compiles clean plus a link failure after a header edit means the body is travelling with the announcement.

```cpp
// parcels.hpp carries the body, not just the promise:
int fee(int weight) {
    if (weight <= 5) { return 4; }
    return 9;
}
```

The repair restores the L1 split: the header keeps the lone declaration, exactly one `.cpp` keeps the body, and the link sees one definition. From here on this topic says variable, the word later topics use, for any named value a function reads or writes.

**Sources:** [cppreference — definitions and ODR](https://en.cppreference.com/w/cpp/language/definition) · [LearnCpp — header files](https://www.learncpp.com/cpp-tutorial/header-files/)

### quiz:bugspot: This body sits in parcels.hpp, included by both calc.cpp and app.cpp. Both units compile; the link fails. Which statement identifies the defect?
@id: l3-duplicate-definition
```cpp
int fee(int weight) {
    if (weight <= 5) { return 4; }
    return 9;
}
```
- [ ] The header lost its guard, so one unit pasted the body twice
- [x] The definition now lives in two objects; move the body to one .cpp and leave the declaration
- [ ] Headers cannot hold function text, so the compiler rejects the paste
> explanation: Each compile was honest. Two definitions reach the join; the rule allows exactly one.

### section: Two headers sharing one guard empties the second

Guard macros must be unique per header. When `rates.hpp` reuses the macro of `parcels.hpp`, including `parcels.hpp` first defines the shared mark, and the whole body of `rates.hpp` is then skipped as "already pasted". The second header arrives silently empty: its variables and functions simply do not exist in that unit, and the compiler stops at their first use with "was not declared".

```cpp
// rates.hpp reuses parcels.hpp's guard macro:
#ifndef PARCELS_HPP  // already defined: this whole body is skipped
#define PARCELS_HPP
int express_fee(int weight);  // the compiler never sees this line
#endif
```

The repair gives each header its own macro, named after its own file. Suspect a collision whenever a declared name is "not declared" although its header is clearly included.

**Sources:** [cppreference — #include](https://en.cppreference.com/w/cpp/preprocessor/include) · [LearnCpp — header guards](https://www.learncpp.com/cpp-tutorial/header-guards/)

### quiz:bugspot: Both headers share one guard macro, so rates.hpp arrives empty. The compiler stops at the second call. Which statement identifies the defect?
@id: l3-guard-collision
```cpp
#include "parcels.hpp"
#include "rates.hpp"
int main() {
    std::cout << fee(5) << '\n';
    std::cout << express_fee(5) << '\n';
}
```
- [ ] Headers refuse to share a unit, so the second include is always refused
- [ ] express_fee needs its own main before any call can compile
- [x] The shared guard empties the second header; give each header its own macro
> explanation: The include ran but pasted nothing. Unique macros keep each header's body alive.

### section: Include what you use; never lean on transitives

A header that uses `std::string` without including `<string>` compiles only while every includer happens to include `<string>` first: the name arrives transitively, through someone else's include. Reorder the includes, or include the header first in a new file, and the header breaks, although nobody edited it. The repair is the include-what-you-use rule: every file includes the headers for the names it spells.

```cpp
// tag.hpp uses std::string but includes nothing:
std::string tag_for(int weight);  // valid only if <string> arrived first
```

Headers are the worst place for this loan, because every includer inherits the hidden order requirement. Self-containment, the L4 rule, turns this repair into a habit.

**Sources:** [cppreference — #include](https://en.cppreference.com/w/cpp/preprocessor/include) · [LearnCpp — header files](https://www.learncpp.com/cpp-tutorial/header-files/)

### quiz:bugspot: This compiles today, but including tag.hpp first would break it. Which statement identifies the defect?
@id: l3-transitive-include
```cpp
#include <string>
#include "tag.hpp"  // tag.hpp uses std::string but includes nothing
int main() {
    std::cout << tag_for(6) << '\n';
}
```
- [ ] <string> must always precede every project header by convention
- [x] tag.hpp leans on <string> arriving through the includer; include <string> inside tag.hpp
- [ ] tag_for must be defined in main, because headers cannot declare it
> explanation: Working by include order is luck, not structure. Each file pastes what its own names need.

### section: No using-directives in headers

A using-directive is a line importing a whole namespace's names into the surrounding scope. Written in a `.cpp` file it affects one unit; written in a header it is forced on every includer, a pollution they never asked for: their own identical names now collide with the imported ones, far from the line that caused it. The repair qualifies names at their use sites (`parcels::fee`) and keeps directives out of headers entirely.

```cpp
// parcels.hpp ends with this line: delete it.
using namespace parcels;  // forced on every includer: qualify instead
```

Review headers for this line the way you review them for guards. A name that collides "by itself" in a file that never imported anything was imported by its header.

**Sources:** [cppreference — namespaces](https://en.cppreference.com/w/cpp/language/namespace) · [LearnCpp — naming collisions and an introduction to namespaces](https://www.learncpp.com/cpp-tutorial/naming-collisions-and-an-introduction-to-namespaces/)

### quiz:bugspot: The header drags "using namespace parcels" into every includer, and this file's own fee now collides. Which repair fits?
@id: l3-using-in-header
```cpp
#include "parcels.hpp"  // header ends with: using namespace parcels;
int fee(int weight) { return 0; }  // collides with parcels::fee
int main() {
    std::cout << fee(6) << '\n';
}
```
- [ ] Rename this file's fee, because headers own every name they mention
- [x] Delete the directive from the header; qualify header-side uses as parcels::fee
- [ ] Wrap main in a guard so the imported names cannot reach it
> explanation: The collision was imported, not written. Headers announce names; they never spend the includer's scope.

## L4

### section: Headers must stand alone, included first

A header is self-contained when any source file can include it before everything else and still compile. Test each header through its own `.cpp` file, the source file sharing its name, with the project header on the very first line: `#include "parcels.hpp"` above even `<iostream>`. This one habit catches a missing `<string>` (L3) the day it is written instead of the day a stranger includes the header first.

```cpp
#include "parcels.hpp"  // first: proves the header stands alone
#include <iostream>
int fee(int weight) {
    if (weight <= 0) { return 0; }
    if (weight <= 5) { return 4; }
    return 9;
}
```

If the header needs a name, the header includes its source. Audit every new header this way before reviewing anything else about it.

**Sources:** [LearnCpp — header files](https://www.learncpp.com/cpp-tutorial/header-files/) · [LearnCpp — header guards](https://www.learncpp.com/cpp-tutorial/header-guards/)

### quiz:scenario: You inherit tag.hpp, which returns std::string values. Which checks prove it self-contained? Select all that apply.
@id: l4-self-contained-header
- [x] A .cpp file including tag.hpp on its first line still compiles
- [x] tag.hpp includes <string> itself for the std::string it spells
- [ ] Every program using tag.hpp includes <string> before including tag.hpp
> explanation: Self-containment is proved first-line-first, not by coaching every includer's order.

### section: One definition for the whole program

The one-definition rule says a non-inline function has exactly one definition in the entire program: declare it in as many units as you like, define it in exactly one. This is the whole of the rule this topic teaches. Two later topics get one naming each here and nothing more: `inline` functions and templates follow looser rules you will meet where they belong; never reach for them to dodge a duplicate definition.

```cpp
// file: parcels.hpp
#ifndef PARCELS_HPP
#define PARCELS_HPP
namespace parcels {
int fee(int weight);
}
#endif

// file: calc.cpp
#include "parcels.hpp"
namespace parcels {
int fee(int weight) {
    if (weight <= 0) { return 0; }
    if (weight <= 5) { return 4; }
    return 9;
}
}

// file: app.cpp
#include "parcels.hpp"
#include <iostream>
namespace parcels {
int fee(int weight) {
    if (weight <= 0) { return 0; }
    if (weight <= 5) { return 4; }
    return 9;
}
}
int main() {
    std::cout << parcels::fee(6) << '\n';
}
```

Count definitions at link time the way you count returns at authoring time: list every body of the name across all units and confirm the list has length one.

**Sources:** [cppreference — definitions and ODR](https://en.cppreference.com/w/cpp/language/definition) · [cppreference — phases of translation](https://en.cppreference.com/w/cpp/language/translation_phases)

### quiz:scenario: Three files share fee: parcels.hpp plus calc.cpp and app.cpp. Which arrangements respect the one-definition rule? Select all that apply.
@id: l4-one-definition
- [x] parcels.hpp declares fee; calc.cpp alone defines it; app.cpp includes the header and links both objects
- [ ] parcels.hpp defines the body; both .cpp files include it so each carries the body
- [ ] calc.cpp and app.cpp each define their own body so neither depends on the other
> explanation: Announcements scale freely; bodies do not. One body per non-inline function, program-wide.

### section: Exit task: build project A from a clean directory

Project A is the parcels fee calculator split across two files. `parcels.hpp` declares the fee bands you traced in topic 02 inside `namespace parcels`; `app.cpp` includes it first, totals three parcels of weights 0, 5, and 6, and prints the total. Build it from an empty directory in three moves: compile each translation unit with `-c`, link both objects, run the program and predict 13 before it prints.

```cpp
#include "parcels.hpp"  // first: this file proves the header stands alone
#include <iostream>
int main() {
    int total{0};
    total = total + parcels::fee(0);
    total = total + parcels::fee(5);
    total = total + parcels::fee(6);
    std::cout << total << '\n';  // predicts 13: 0 + 4 + 9
}
```

Defend the build aloud: which command is a compile and which is the link, what "was not declared" would blame, what "undefined reference" would blame, and why the header needed no edit when the third call was added.

**Sources:** [LearnCpp — introduction to the compiler, linker, and libraries](https://www.learncpp.com/cpp-tutorial/introduction-to-the-compiler-linker-and-libraries/) · [LearnCpp — header files](https://www.learncpp.com/cpp-tutorial/header-files/)

### quiz:scenario: You build project A from a clean directory. Which command sequences produce a running program that prints 13? Select all that apply.
@id: l4-exit-build-project
- [x] Compile parcels.cpp and app.cpp each with -c, link both objects, run the program
- [ ] Compile app.cpp straight to a program without the parcels object, then run it
- [ ] Link both sources first, then compile the linked result with -c
> explanation: Units compile alone, objects join at the link, and only the linked program runs.
