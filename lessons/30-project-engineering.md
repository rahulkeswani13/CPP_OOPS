---
id: project-engineering
title: "Build, test, diagnose, and maintain a complete program"
order: 19
revision: curriculum-v1
layout: interleaved
quiz_policy: objective-coverage
caps: extended
objectives:
  - Set up a minimal CMake build with warnings on and rebuild it cleanly.
  - Trace multi-file failures to their compile or link stage and compare expected versus actual behavior.
  - Diagnose configuration mismatch, weak assertions, implementation-duplicating tests, and accidental API regression.
  - Separate language guarantees from observed runs and measured timings; keep diagnostics reproducible.
  - Complete project E with build instructions, failure tests, a clean rebuild, and a requirement change without a rewrite.
---

## L1

### section: A minimal CMake build names the project and its program

CMake is a build describer: you write a short `CMakeLists.txt` listing the sources, and CMake produces the compile and link commands for your platform. A minimal file needs four statements: the lowest CMake version you accept, the project name, the C++ standard, and one program built from its sources. An `add_executable` line names the program first, then every `.cpp` file that belongs in it.

```cmake
cmake_minimum_required(VERSION 3.28)
project(catalog LANGUAGES CXX)
set(CMAKE_CXX_STANDARD 20)
add_executable(catalog-app catalog.cpp report.cpp)
```

Configure once (`cmake -S . -B build`), then build (`cmake --build build`). A new reader repeats exactly these two commands on a clean checkout and gets the same program. That repeatability is the whole point: the build lives in the file, not in anyone's memory.

**Sources:** [Kitware — CMake tutorial](https://cmake.org/cmake/help/latest/guide/tutorial/index.html) · [Kitware — add_executable](https://cmake.org/cmake/help/latest/command/add_executable.html)

### quiz:mcq: catalog-app is built from catalog.cpp plus report.cpp. Which CMakeLists.txt builds it?
@id: l1-cmake-build
- [x] project(catalog) with add_executable(catalog-app catalog.cpp report.cpp)
- [ ] project(catalog) with add_executable(catalog.cpp report.cpp) and no program name
- [ ] project(catalog) with add_executable(catalog-app catalog.cpp) and report.cpp left out
> explanation: The program name comes first, then every source. A missing source fails later at the link.

### section: Warnings are diagnostics you build with, not noise

Warning flags ask the compiler to list its doubts before any run: `-Wall -Wextra -Wpedantic` turn on the standard doubt set about suspicious but legal code. A warning-clean build compiles with these flags and zero warnings, so every new warning after an edit points at the edit. Disabling warnings to "make it build" hides the diagnosis without fixing anything.

```cpp
int fee(int weight) {
    if (weight <= 0) { return 0; }
    if (weight <= 5) { return 4; }
    return 9;
}
```

The function above compiles warning-clean: every path returns, every comparison is signed against signed. Treat a new warning like a failing check: read it, repair the code, rebuild until the build is silent again.

**Sources:** [GCC — warning options](https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html) · [Clang — diagnostics reference](https://clang.llvm.org/docs/DiagnosticsReference.html)

### quiz:mcq: A rebuild after your edit prints a new -Wextra warning but still produces a program. What fits?
@id: l1-warnings
- [x] Read the warning, repair the flagged code, rebuild until the build is silent
- [ ] Ship the program, because a build with warnings is a passing build
- [ ] Remove -Wextra from the flags so the build output stays clean
> explanation: Warnings are the compiler's doubts about your edit. Silencing the flag keeps the doubt.

### section: Repeatable tests fix inputs and spell expectations

A repeatable local test hardcodes its inputs, states each expected value beside the call, and prints one line per failure plus a pass marker on success. Inputs are fixed: the boundary weights are always 0, 5, and 6, and `express_fee` always doubles the price. No test reads `cin` or `argv`, so anyone rerunning it tests the same thing you tested.

```cpp
void require(bool condition, const char* what) {
    if (!condition) { std::cout << "FAIL: " << what << '\n'; std::exit(1); }
}
int main() {
    require(parcels::fee(0) == 0, "weight 0 costs 0");
    require(parcels::fee(5) == 4, "weight 5 costs 4");
    require(parcels::fee(6) == 9, "weight 6 costs 9");
    std::cout << "PASS: boundary-fees\n";
}
```

`require` is a check, a test helper that fails loudly: it names the broken expectation and stops with a nonzero exit. A test that cannot fail is decoration; this one fails the moment a price moves.

**Sources:** [cppreference — assert](https://en.cppreference.com/w/cpp/error/assert) · [LearnCpp — introduction to the compiler, linker, and libraries](https://www.learncpp.com/cpp-tutorial/introduction-to-the-compiler-linker-and-libraries/)

### quiz:mcq: This test runs and prints PASS: boundary-fees. Someone changes the 5-band price to 5. What happens?
@id: l1-repeatable-tests
```cpp
require(parcels::fee(0) == 0, "weight 0 costs 0");
require(parcels::fee(5) == 4, "weight 5 costs 4");
require(parcels::fee(6) == 9, "weight 6 costs 9");
```
- [x] It prints FAIL: weight 5 costs 4 and exits nonzero before the pass marker
- [ ] It still prints PASS, because tests check the shape of the code, not prices
- [ ] It refuses to compile, because expected values must match the new price
> explanation: Fixed expectations meet changed code and fail loudly. That failure is the test working.

### section: Checks fail loudly; assertions guard impossibilities

A check and an assertion are different tools. A check (`require` above) verifies an expectation about behavior and reports failure as data: which expectation, which values, nonzero exit. An assertion (`assert` from `<cassert>`) states a condition the program's own logic makes impossible to violate, and violating one aborts the program during development. Never Ship a test suite where checks duplicate the implementation line-for-line: a test computing its expected fee by calling the same expression it tests passes vacuously and catches nothing.

```cpp
int total = parcels::fee(0) + parcels::fee(5) + parcels::fee(6);
require(total == 13, "three parcels total 13");  // 0 + 4 + 9
```

The expectation `13` is written from the fee bands, not recomputed by the code under test. Independent expectations are what make a passing test mean something.

**Sources:** [cppreference — assert](https://en.cppreference.com/w/cpp/error/assert) · [Kitware — CMake tutorial](https://cmake.org/cmake/help/latest/guide/tutorial/index.html)

### quiz:mcq: Which test expectation is written independently of the implementation?
@id: l1-assertion-check
- [x] require(total == 13) beside fee bands 0, 4, 9 documented in the brief
- [ ] require(total == parcels::fee(0) + parcels::fee(5) + parcels::fee(6))
- [ ] require(true) after calling total once so the test always passes
> explanation: The middle option re-runs the code it tests, so it agrees with any price. Independence is the test.

### section: The debugger inspects the live program

A debugger is a tool that pauses your program mid-run so you can read its live state: set a breakpoint on a suspicious line, run to it, print each variable, step one line at a time, and compare every value against the expected column of your table. Use it when a total is wrong and reading the code has not found why: the live values show which line's belief about the state is false. A debugger investigation ends in a record, input plus expected versus actual values per line, never in "I poked it until it passed".

```cpp
int express_fee(int weight) { return 2 * parcels::fee(weight); }
int total{0};
total = total + parcels::fee(6);          // expect 9
total = total + express_fee(6);           // expect 18, running total 27
std::cout << total << '\n';               // predicts 27
```

Breaking on the second addition shows `total` is 9 arriving and 27 leaving. If the program prints anything else, the printed live value names the lying line.

**Sources:** [LearnCpp — using an integrated debugger: stepping](https://www.learncpp.com/cpp-tutorial/using-an-integrated-debugger-stepping/) · [GDB documentation](https://sourceware.org/gdb/current/onlinedocs/gdb.html)

### quiz:ordering: Put a debugger investigation of a wrong total in order
@id: l1-debug-steps
1. Reproduce the wrong total with the fixed test input
2. Break on the suspicious line and print each live value
3. Compare every live value against the expected column
4. Repair the line whose live value contradicts its expectation
5. Rerun the full test and confirm the pass marker
> explanation: Reproduce, inspect live state, compare against expectations, then repair. Guessing edits first skips the evidence.

### section: Sanitizers observe defect classes on the tested configuration

A sanitizer is a compiler mode that watches the running program for one class of defects and reports the first hit with the offending line: AddressSanitizer watches memory mistakes, UndefinedBehaviorSanitizer watches operations the language leaves undefined. Build with `-fsanitize=address,undefined`, run your fixed tests, read any report as one observed fact about that input on that machine. A green sanitizer run is evidence about the tested configuration, never proof about all inputs or schedules: state its purpose and its limits in the same breath, every time.

```cpp
// Built with -fsanitize=address,undefined, this defined program runs
// green: one observed fact about weights 0, 5, 6 on this machine.
int main() {
    require(parcels::fee(0) == 0, "weight 0 costs 0");
    require(parcels::fee(6) == 9, "weight 6 costs 9");
    std::cout << "PASS: sanitizer-sweep\n";
}
```

Sanitizers cannot see wrong prices: a fee band returning 5 instead of 4 is defined behavior with a wrong value, and no sanitizer flags it. Only independent checks catch that class; only sanitizers catch theirs. Claim each tool's result for exactly what the tool observes.

**Sources:** [AddressSanitizer wiki](https://github.com/google/sanitizers/wiki/AddressSanitizer) · [UndefinedBehaviorSanitizer wiki](https://github.com/google/sanitizers/wiki/UndefinedBehaviorSanitizer)

### quiz:mcq: The catalog program runs green under both sanitizers on all fixed tests. Which claim fits?
@id: l1-sanitizer-limits
- [x] No memory or undefined-behavior defect fired on these inputs; prices still rest on the checks
- [ ] The program is proven free of every defect class on all inputs and schedules
- [ ] The sanitizers verified the fee bands, so the price checks can be deleted
> explanation: Green runs observe the tested configuration only. Prices are a check claim, not a sanitizer claim.

### section: A bug report another reader can re-run

A reproducible bug report carries four items: the exact input, the exact configuration (compiler, flags, commit or file versions), the expected behavior beside the actual behavior, and the smallest case that still shows the defect. "Totals look wrong on my machine" re-diagnoses nothing; "weights {0, 5, 6}, Apple clang 21 with -Wall -Wextra -Wpedantic, expected 13 got 12, single-file case attached" lets a stranger reproduce before breakfast. Write the report so the fix can be verified against it: the same case that fails today must pass tomorrow.

**Sources:** [LearnCpp — using an integrated debugger: stepping](https://www.learncpp.com/cpp-tutorial/using-an-integrated-debugger-stepping/) · [GCC — warning options](https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html)

### quiz:scenario: Which reports can another reader re-diagnose? Select all that apply.
@id: l1-bug-report
- [x] Weights {0, 5, 6}, flags listed, expected 13 beside actual 12, minimal case attached
- [x] Sanitizer report quoted with the input and build flags that produced it
- [ ] Totals look wrong on my machine; please advise
> explanation: Inputs, configuration, expected beside actual, and a minimal case: that is the reproducible set.

## L2

### section: Follow a multi-file failure to its stage

Project E spans three translation units, one `.cpp` file plus its pasted includes each: `catalog.cpp` defines the fees, `report.cpp` holds `main`, and each compiles alone before the objects join at the link. A missing `#include` stops one compile with "was not declared"; a missing object on the link line stops the join with "undefined reference". Name the stage before touching any command: includes answer the compiler, objects answer the linker. Never judge by exact diagnostic wording, which varies by compiler; judge by which step stopped.

**Sources:** [cppreference — phases of translation](https://en.cppreference.com/w/cpp/language/translation_phases) · [LearnCpp — introduction to the compiler, linker, and libraries](https://www.learncpp.com/cpp-tutorial/introduction-to-the-compiler-linker-and-libraries/)

### quiz:matching: Match each build outcome to its stage and cause
@id: l2-error-stages
- `"fee was not declared" after removing an #include` => the compiler stopped: no declaration sits above the use in that unit
- `"undefined reference to fee" with catalog.o off the link line` => the linker stopped: no definition sits among the linked objects
- `both units compile and the joined program prints 13` => both stages passed: declared where used, defined exactly once
> explanation: Stage first, repair second. Includes fix the compiler; objects fix the linker.

### section: Compare expected against actual, value by value

Reading a failure means building the two-column table: each line's expected value from the brief beside the actual value from the run or the debugger. Lifetimes matter here too: a value read after its owner's scope ended, or a total accumulated in the wrong order, shows up as the first row where actual departs from expected. That row is the defect's address; everything above it is alibi, everything below it is fallout.

```cpp
int total{0};
total = total + parcels::fee(0);   // expect 0, running 0
total = total + parcels::fee(5);   // expect 4, running 4
total = total + parcels::fee(6);   // expect 9, running 13
std::cout << total << '\n';        // predicts 13: 0 + 4 + 9
```

Trace the running column by hand before running: 0, then 4, then 13. A run printing 12 convicts exactly one addition row; re-read only that row's operands.

**Sources:** [cppreference — phases of translation](https://en.cppreference.com/w/cpp/language/translation_phases) · [LearnCpp — using an integrated debugger: stepping](https://www.learncpp.com/cpp-tutorial/using-an-integrated-debugger-stepping/)

### quiz:mcq: This report program prints 22. The brief says weights {0, 5, 6} total 13 plus an express column doubling each fee. Which row is convicted?
@id: l2-expected-actual
```cpp
int total{0};
total = total + parcels::fee(0);  // expect 0
total = total + parcels::fee(5);  // expect 4
total = total + parcels::fee(6);  // expect 9, running 13
std::cout << total << '\n';       // prints 22, brief says 13
```
- [x] The last row: running 13 arrived but 22 printed, so main added something extra
- [ ] The middle row: fee(5) must have returned 9 to reach 22
- [ ] No row: 22 proves the fee bands changed, so the brief is void
> explanation: Expected running total is 13; 22 printed. The departure sits in the final row, not the bands.

## L3

### section: The build you ran is not the build you read

Configuration mismatch means the failing program was built from different sources, flags, or objects than the ones under review: a stale `catalog.o` left in `build/` after `catalog.cpp` changed, a hand-typed compile missing `-Wpedantic` while CMakeLists lists it, or sources gathered by glob so a new file silently joins the build. Suspect it whenever the failure contradicts the code on screen. The repair is a clean rebuild from the documented commands: wipe the build directory, reconfigure, rebuild, rerun. If the failure vanishes, the configuration was the defect; if it survives, the code is.

**Sources:** [Kitware — CMake tutorial](https://cmake.org/cmake/help/latest/guide/tutorial/index.html) · [GCC — warning options](https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html)

### quiz:bugspot: catalog.cpp was edited, but build/ still holds yesterday's catalog.o and the report prints the old total. Which statement identifies the defect?
@id: l3-config-mismatch
```cpp
// catalog.cpp on screen returns 9 for weight 6;
// the built program still totals with the old price of 5.
```
- [x] The program linked a stale object; wipe build/, reconfigure, rebuild, rerun
- [ ] The fee bands in the brief changed, so the expectations must be rewritten
- [ ] The compiler cached the old price inside the source file itself
> explanation: The screen and the binary disagree, so the binary is not built from the screen. Rebuild clean.

### section: Weak tests pass vacuously; mirrored tests prove nothing

A weak assertion checks too little to fail: `require(true)` after a call, or checking only weight 3 while the boundaries 0, 5, and 6 carry every band edge. A mirrored test checks the implementation against itself, recomputing the expected fee with the same expression the code uses, so any wrong price agrees with itself and passes. Both are green decorations. The repair writes boundary expectations from the brief: fixed inputs 0, 5, 6 with independently written values 0, 4, 9, each failure naming its band.

```cpp
// Weak: passes no matter what fee returns.
require(true, "fee ran");  // decoration, not a test
// Mirrored: agrees with ANY price, right or wrong.
require(total == parcels::fee(0) + parcels::fee(5) + parcels::fee(6), "total");
```

Delete both shapes on sight. A suite whose checks cannot fail cannot protect a requirement change either, which is exactly when protection matters.

**Sources:** [cppreference — assert](https://en.cppreference.com/w/cpp/error/assert) · [LearnCpp — introduction to the compiler, linker, and libraries](https://www.learncpp.com/cpp-tutorial/introduction-to-the-compiler-linker-and-libraries/)

### quiz:bugspot: All tests pass, yet weight 6 is priced 5 and nobody noticed. Which statement identifies the defect?
@id: l3-duplicate-test
```cpp
require(total == parcels::fee(0) + parcels::fee(5) + parcels::fee(6), "total");
```
- [x] The expectation mirrors the code, so any price agrees with itself; write 0, 4, 9 from the brief
- [ ] The test needs more weights, because three boundary inputs cannot cover two bands
- [ ] require cannot catch wrong prices; only the debugger can
> explanation: Self-agreement passes vacuously. Independent expectations from the brief are the repair.

### section: Accidental API regression: the change rewrote the contract

A requirement change extends a program; an accidental regression rewrites its promises. Adding an express column to the report must leave every existing signature, price, and check untouched: `fee` keeps its bands, `express_fee` doubles them, old tests pass unmodified, new tests cover only the new column. Suspect regression whenever a "small addition" edits existing expectations to make them pass. The repair reverts the contract edits and implements the addition beside the old behavior, proving it with the old suite green plus new checks.

```cpp
int express_fee(int weight) { return 2 * parcels::fee(weight); }
// express_fee(0)==0, express_fee(5)==8, express_fee(6)==18: new
// fee(0)==0, fee(5)==4, fee(6)==9: unchanged, old suite still green
```

From here on this topic says variable, the word later topics use, for any named value a function reads or writes.

**Sources:** [Kitware — add_executable](https://cmake.org/cmake/help/latest/command/add_executable.html) · [Clang — diagnostics reference](https://clang.llvm.org/docs/DiagnosticsReference.html)

### quiz:bugspot: The express column works, but fee(5) now returns 8 and two old checks were edited to match. Which statement identifies the defect?
@id: l3-api-regression
```cpp
int fee(int weight) {
    if (weight <= 0) { return 0; }
    if (weight <= 5) { return 8; }  // edited to match the new column
    return 9;
}
```
- [x] The change rewrote the fee contract; restore band 4 and add express_fee beside it
- [ ] The old checks were stale, so editing them to 8 was the correct update
- [ ] fee and express_fee must share one body, so 8 is right for both
> explanation: Edited expectations hide a rewritten promise. Additions sit beside old behavior; old suites stay green.

## L4

### section: Guarantees, runs, and timings are three different claims

A language guarantee is a rule from the standard: every declared function is defined exactly once, locals die at scope exit. Implementation evidence is an observed fact: this build, these flags, these inputs printed 13 and ran sanitizer-green. A measurement is a timed fact about one machine under one load. Cite each claim for what it is: quote the rule for guarantees, the configuration plus output for runs, the machine plus load plus numbers for timings. A passing run never proves a guarantee, and a fast timing never proves correctness. Measure before optimizing: no timing, no performance claim, no change justified by speed.

**Sources:** [cppreference — phases of translation](https://en.cppreference.com/w/cpp/language/translation_phases) · [UndefinedBehaviorSanitizer wiki](https://github.com/google/sanitizers/wiki/UndefinedBehaviorSanitizer)

### quiz:scenario: The report prints 13 fast and sanitizer-green. Which claims are justified? Select all that apply.
@id: l4-guarantee-evidence
- [x] On this build, flags, and inputs, the program totals 13 with no sanitizer finding
- [x] Nothing here justifies a speedup change; no timing was taken
- [ ] The program is therefore correct and fast on every input and machine
> explanation: Runs evidence runs, timings evidence speed, rules evidence guarantees. Never trade one citation for another.

### section: Reproduce first, measure before optimizing

Every diagnosis follows one order: reproduce the failure with fixed inputs, record expected versus actual, repair, rerun the full suite, then rebuild clean to exclude configuration mismatch. Optimization follows the same discipline one step later: time the current build on the real workload, record machine and load, change one thing, time again. A change justified by "it feels slow" is a guess with a diff attached; a change justified by two timings is engineering. Keep both records in the report so the next reader can re-run either.

**Sources:** [AddressSanitizer wiki](https://github.com/google/sanitizers/wiki/AddressSanitizer) · [GDB documentation](https://sourceware.org/gdb/current/onlinedocs/gdb.html)

### quiz:scenario: The report feels slow on a big catalog. Which plans are engineering? Select all that apply.
@id: l4-measure-first
- [x] Time the current build on the real catalog, record machine and load, then change one thing and time again
- [ ] Rewrite the report immediately; a rewrite is always faster than diagnosis
- [x] Reproduce any wrong totals first with fixed inputs before touching performance
> explanation: Correctness reproductions first, then paired timings. Guesses with diffs are not measurements.

### section: Exit task: complete project E and change it without a rewrite

Project E is a small catalog report application across three files. `catalog.hpp` declares the parcels fees inside `namespace parcels`; `catalog.cpp` defines them once; `report.cpp` holds `main`, totals the fixed catalog of weights 0, 5, and 6, prints each fee beside its doubled express fee, and prints the totals line. Ship four things: the sources plus `CMakeLists.txt`, build instructions a stranger can follow, failure and boundary tests with loud checks, and a debugger note recording one expected-versus-actual investigation. Then take the unseen change, an express-total column, and implement it without a rewrite: old checks green unmodified, new checks beside them, clean rebuild from an emptied `build/`.

```cpp
#include "catalog.hpp"
#include <iostream>
int main() {
    int total{0};
    total = total + parcels::fee(0);
    total = total + parcels::fee(5);
    total = total + parcels::fee(6);
    std::cout << total << '\n';  // predicts 13: 0 + 4 + 9
}
```

Defend the delivery aloud: which command configures and which builds, what "was not declared" would blame, what "undefined reference" would blame, which claim each green result justifies, and why the change needed no rewrite. Project F, the labeled next step in topic 20, will partition this report's independent per-item work across joined threads; nothing here assumes how.

**Sources:** [Kitware — CMake tutorial](https://cmake.org/cmake/help/latest/guide/tutorial/index.html) · [Kitware — add_executable](https://cmake.org/cmake/help/latest/command/add_executable.html)

### quiz:scenario: Which work plans complete project E? Select all that apply.
@id: l4-exit-project-e
- [x] Configure and build from an emptied build/ with the written instructions, run all tests, add the express column with old checks green
- [x] Record a debugger investigation as expected-versus-actual rows plus a sanitizer run stated with its limits
- [ ] Rewrite the three files as one, silence warnings by dropping -Wextra, and edit old checks to match
> explanation: Clean rebuild, loud boundary tests, limits-stated sanitizers, change without rewrite. The rest is regression.
