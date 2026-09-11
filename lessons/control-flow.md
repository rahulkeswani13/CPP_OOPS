---
id: control-flow
title: "Control flow and bounded iteration"
order: 2
revision: curriculum-v1
layout: interleaved
quiz_policy: objective-coverage
caps: extended
objectives:
  - Pick else-if, switch, and enum class values for numeric decisions.
  - Write while, do-while, and counted for loops that always finish.
  - Trace branches, nested loops, accumulators, and termination by hand.
  - Diagnose off-by-one, stray semicolons, fallthrough, assignment in conditions, and missing progress.
  - Defend loop and guard-clause choices and count actual work honestly.
---

## L1

### section: Else-if picks exactly one path

A branch is one road a program can take at a decision point. `if` and `else` choose between two roads. An `else if` chain tests several conditions top to bottom and runs only the first one that is true; the final `else` catches everything left over. Order matters: once a condition matches, the rest are skipped.

```cpp
int score{82};
if (score >= 90) {
    std::cout << "A\n";
} else if (score >= 70) {
    std::cout << "B\n";
} else {
    std::cout << "C\n";
}
```

82 fails the first test and passes the second, so this prints `B`. With 95 it would print `A`; with 60 it would print `C`. Predict before you run: cover the value, guess, then check.

**Sources:** [cppreference — if statement](https://en.cppreference.com/w/cpp/language/if) · [LearnCpp — if statements](https://www.learncpp.com/cpp-tutorial/if-statements/)

### quiz:mcq: With `score{82}`, what does the chain above print?
@id: l1-else-if-picks-path
- [ ] A, because 82 is closer to 90 than to 70
- [x] B, because 82 fails the first test and passes the second
- [ ] C, because every chain ends at the final else
> explanation: Conditions are tested top to bottom; only the first true branch runs.

### section: Switch jumps to the matching label

A `switch` statement is a multi-way branch on a single value: it jumps straight to the `case` label that equals the value. `break` leaves the `switch` at once. Without `break`, execution slides into the next case, so end every case with `break` in this topic. `default` catches values with no matching label.

```cpp
int choice{2};
switch (choice) {
    case 1:
        std::cout << "one\n";
        break;
    case 2:
        std::cout << "two\n";
        break;
    default:
        std::cout << "other\n";
        break;
}
```

The jump lands on `case 2`, prints `two`, and `break` leaves. With `choice{9}` it would print `other`. Change one condition and predict again: with `choice{1}`, it prints `one`.

**Sources:** [cppreference — switch statement](https://en.cppreference.com/w/cpp/language/switch) · [LearnCpp — switch fallthrough and scoping](https://www.learncpp.com/cpp-tutorial/switch-fallthrough-and-scoping/)

### quiz:predict: What does the switch above print?
@id: l1-switch-break
```cpp
int choice{2};
switch (choice) {
    case 1:
        std::cout << "one\n";
        break;
    case 2:
        std::cout << "two\n";
        break;
    default:
        std::cout << "other\n";
        break;
}
```
- [ ] one, because the switch starts at the first case
- [x] two, because the switch jumps to the label equal to choice
- [ ] other, because choice matches no enumerator
> explanation: The switch jumps to the label equal to choice, then break leaves.

### section: Enum class names the choices

An `enum class` is a new type whose only values are the names you list; each listed name is called an enumerator. Use it when a decision has a fixed set of named choices instead of magic numbers, so the compiler rejects a misspelled or out-of-range choice. Name a value with its type: `Traffic::Red`.

```cpp
enum class Traffic { Red, Yellow, Green };
Traffic light{Traffic::Yellow};
switch (light) {
    case Traffic::Red:
        std::cout << "stop\n";
        break;
    case Traffic::Yellow:
        std::cout << "slow\n";
        break;
    case Traffic::Green:
        std::cout << "go\n";
        break;
}
```

Every enumerator gets its own case, so no `default` is needed. With `Traffic::Red` it would print `stop`.

**Sources:** [cppreference — enumeration declaration](https://en.cppreference.com/w/cpp/language/enum) · [LearnCpp — scoped enumerations (enum classes)](https://www.learncpp.com/cpp-tutorial/scoped-enumerations-enum-classes/)

### quiz:matching: Match each enumerator to the action the switch above takes
@id: l1-enum-class-choices
- `Traffic::Red` => prints stop
- `Traffic::Yellow` => prints slow
- `Traffic::Green` => prints go
> explanation: Each enumerator is one fixed choice, and its case runs the matching action.

### section: While repeats until the condition fails

A loop repeats its body. One pass through the body is called an iteration. A `while` statement checks its condition first: the body runs only while the condition stays true, so it may run zero times. Every loop needs progress, a step inside the body that moves the condition toward false, or it repeats forever.

```cpp
int n{3};
while (n > 0) {
    std::cout << n << '\n';
    n = n - 1;
}
```

This prints 3, 2, 1, then `n > 0` fails and the loop ends. The last line is the progress: without it, `n` would stay 3 forever.

**Sources:** [cppreference — while loop](https://en.cppreference.com/w/cpp/language/while) · [LearnCpp — introduction to loops and while statements](https://www.learncpp.com/cpp-tutorial/introduction-to-loops-and-while-statements/)

### quiz:predict: What does the countdown above print?
@id: l1-while-finishes
```cpp
int n{3};
while (n > 0) {
    std::cout << n << '\n';
    n = n - 1;
}
```
- [ ] 3 2 1 0, because the loop prints once more after n reaches zero
- [x] 3 2 1, because the loop stops as soon as n > 0 fails
- [ ] 3, because while checks its condition only once
> explanation: Each iteration prints n, then steps it down; the loop exits when the condition fails.

### section: Do-while always runs once

A `do-while` statement checks its condition after the body, so the body always runs at least once, even when the condition starts false. Prefer `while` when zero runs must be possible; reach for `do-while` when the first run has to happen regardless. Note the closing semicolon: it belongs to the statement.

```cpp
int n{0};
do {
    std::cout << n << '\n';
    n = n + 1;
} while (n < 0);
```

This prints 0 exactly once: the body runs, then `1 < 0` fails and the loop ends. A `while` version of the same test would print nothing.

**Sources:** [cppreference — do-while loop](https://en.cppreference.com/w/cpp/language/do) · [LearnCpp — do while statements](https://www.learncpp.com/cpp-tutorial/do-while-statements/)

### quiz:predict: What does the do-while above print?
@id: l1-do-while-runs-once
```cpp
int n{0};
do {
    std::cout << n << '\n';
    n = n + 1;
} while (n < 0);
```
- [x] 0, because the body runs before the first condition check
- [ ] Nothing, because the condition is false from the start
- [ ] 0 1 2 without end, because the condition never holds
> explanation: Do-while checks after the body, so one iteration is guaranteed.

### section: Counted for loops bundle the whole plan

A counted `for` statement bundles a loop's whole plan in its header: `for (init; condition; progress)`. The init runs once, then each iteration checks the condition, runs the body, and applies the progress step. `++` adds one to a variable; `--` subtracts one. `break` exits the loop at once; `continue` skips to the next iteration. A loop invariant is a claim that stays true after every iteration: for a running total, "total holds the sum of the values processed so far."

```cpp
int total{0};
for (int i{1}; i <= 4; ++i) {
    if (i == 3) {
        continue;
    }
    total = total + i;
}
std::cout << total << '\n';
```

The loop skips 3 and adds 1, 2, 4, so this prints 7. The invariant holds on every row: total is always the sum of the processed values so far.

**Sources:** [cppreference — for loop](https://en.cppreference.com/w/cpp/language/for) · [LearnCpp — for statements](https://www.learncpp.com/cpp-tutorial/for-statements/) · [cppreference — increment/decrement operators](https://en.cppreference.com/w/cpp/language/operator_incdec) · [LearnCpp — break and continue](https://www.learncpp.com/cpp-tutorial/break-and-continue/)

### quiz:predict: What does the for loop above print?
@id: l1-counted-for-continue
```cpp
int total{0};
for (int i{1}; i <= 4; ++i) {
    if (i == 3) {
        continue;
    }
    total = total + i;
}
std::cout << total << '\n';
```
- [ ] 10, because continue adds the skipped value anyway
- [x] 7, because 3 is skipped and 1 + 2 + 4 is 7
- [ ] 6, because the loop stops when it reaches 3
> explanation: Continue skips the rest of that iteration only; the loop still finishes all four.

## L2

### section: Test the boundaries of a chain

Trace a branch by feeding it the exact values where the decision changes: the boundaries. For a chain testing `>= 90` then `>= 70`, the interesting scores are 90, 89, 70, 69, one on each side of every threshold. Reading only the middle never proves the edges.

```cpp
int score{89};
std::string grade{"C"};
if (score >= 90) {
    grade = "A";
} else if (score >= 70) {
    grade = "B";
}
std::cout << grade << '\n';
```

89 fails the first test and passes the second, so this prints `B`. With 90 it would print `A`; with 69 it would keep `C`.

**Sources:** [cppreference — if statement](https://en.cppreference.com/w/cpp/language/if) · [LearnCpp — if statements](https://www.learncpp.com/cpp-tutorial/if-statements/)

### quiz:predict: What does the boundary trace above print?
@id: l2-branch-boundary
```cpp
int score{89};
std::string grade{"C"};
if (score >= 90) {
    grade = "A";
} else if (score >= 70) {
    grade = "B";
}
std::cout << grade << '\n';
```
- [ ] A, because 89 rounds up to the top band
- [x] B, because 89 fails the first test and passes the second
- [ ] C, because 89 is below every threshold
> explanation: One point under the boundary falls to the next true branch.

### section: Grow an accumulator one row at a time

An accumulator is a variable that collects a result across iterations, usually a sum or count starting at zero. Trace it as a table: one row per iteration, writing the loop variable and the accumulator. State the invariant first ("total holds the sum of 1 through i so far"), then check it on every row.

```cpp
int total{0};
for (int i{1}; i <= 5; ++i) {
    total = total + i;
}
std::cout << total << '\n';
```

Row by row: 1, 3, 6, 10, 15. This prints 15, and the invariant held on each row.

**Sources:** [cppreference — for loop](https://en.cppreference.com/w/cpp/language/for) · [LearnCpp — for statements](https://www.learncpp.com/cpp-tutorial/for-statements/)

### quiz:predict: What does the accumulator above print?
@id: l2-accumulator-sum
```cpp
int total{0};
for (int i{1}; i <= 5; ++i) {
    total = total + i;
}
std::cout << total << '\n';
```
- [ ] 5, because the loop counts its laps instead of summing
- [x] 15, because each value of i from 1 to 5 joins the total
- [ ] 10, because the final lap adds nothing new
> explanation: Add every value of i from 1 to 5: the running total ends at 15.

### section: Count nested laps from the inside out

A nested loop is a loop whose body holds another loop. Trace it inside out: for each single outer iteration, run the whole inner loop to completion. The inner-body run count is the cost; only call it a product when every outer lap runs the same inner count.

```cpp
int runs{0};
for (int row{1}; row <= 2; ++row) {
    for (int col{1}; col <= 3; ++col) {
        runs = runs + 1;
    }
}
std::cout << runs << '\n';
```

Each of the 2 outer laps runs all 3 inner laps, so this prints 6. A table with one row per inner run is the honest way to check.

**Sources:** [cppreference — for loop](https://en.cppreference.com/w/cpp/language/for) · [LearnCpp — for statements](https://www.learncpp.com/cpp-tutorial/for-statements/)

### quiz:predict: What does the nested loop above print?
@id: l2-nested-count
```cpp
int runs{0};
for (int row{1}; row <= 2; ++row) {
    for (int col{1}; col <= 3; ++col) {
        runs = runs + 1;
    }
}
std::cout << runs << '\n';
```
- [ ] 2, because only the outer loop's laps count
- [ ] 5, because the laps add instead of nesting
- [x] 6, because each of the 2 outer laps runs all 3 inner laps
> explanation: Trace inside out: 2 outer laps times 3 inner laps is 6 runs.

### section: Argue that a loop finishes

A termination argument is a two-sentence proof: name the quantity that moves toward the exit, and count the remaining laps. "n falls by exactly 1 per iteration and the loop exits at 0, so from 3 it runs exactly 3 laps." Test every loop on three inputs: empty (zero laps), one step, and the boundary.

```cpp
int n{3};
while (n > 0) {
    std::cout << n << '\n';
    n = n - 1;
}
std::cout << "done\n";
```

The invariant: n counts down to 0, one step per iteration. This prints 3, 2, 1, exits, then prints `done`.

**Sources:** [cppreference — while loop](https://en.cppreference.com/w/cpp/language/while) · [LearnCpp — introduction to loops and while statements](https://www.learncpp.com/cpp-tutorial/introduction-to-loops-and-while-statements/)

### quiz:ordering: Put the printed lines in order
@id: l2-termination-order
1. 3
2. 2
3. 1
4. done
> explanation: n drops by 1 per iteration, so the loop prints 3, 2, 1, exits at 0, then prints done.

## L3

### section: Off-by-one: the fencepost error

An off-by-one error runs a loop one lap too many or too few, like counting fenceposts instead of the gaps between them. `for (int i{0}; i <= 5; ++i)` visits 0, 1, 2, 3, 4, 5: six values, six laps. When a count looks wrong, list the values the loop variable actually takes.

```cpp
int laps{0};
for (int i{0}; i <= 5; ++i) {
    laps = laps + 1;
}
std::cout << laps << '\n';
```

This prints 6; the author wanted 5. The repair is `i < 5`: five values, five laps.

**Sources:** [cppreference — for loop](https://en.cppreference.com/w/cpp/language/for) · [LearnCpp — for statements](https://www.learncpp.com/cpp-tutorial/for-statements/)

### quiz:bugspot: The author wanted exactly 5 laps, but the program prints 6. Which statement identifies the defect?
@id: l3-off-by-one-fencepost
```cpp
int laps{0};
for (int i{0}; i <= 5; ++i) {
    laps = laps + 1;
}
std::cout << laps << '\n';
```
- [ ] laps starts at 0, so the count begins one short
- [x] i <= 5 visits 0 through 5, six values; use i < 5 for five laps
- [ ] ++i skips a value, so one extra lap sneaks in
> explanation: List the values i takes: 0, 1, 2, 3, 4, 5. Six values, six laps.

### section: The stray semicolon that ends the decision

A stray semicolon after `if (condition)` ends the statement right there: the `if` guards an empty statement, and the block below always runs. The compiler accepts it, so this is a logic defect, not a refusal, and only tracing catches it.

```cpp
int temp{4};
if (temp > 10);
{
    std::cout << "hot\n";
}
```

This prints `hot` even though 4 is not above 10. The repair is deleting the `;` after the condition.

**Sources:** [cppreference — if statement](https://en.cppreference.com/w/cpp/language/if) · [LearnCpp — if statements](https://www.learncpp.com/cpp-tutorial/if-statements/)

### quiz:bugspot: The block should run only above 10, yet it always runs. Which statement identifies the defect?
@id: l3-stray-semicolon
```cpp
int temp{4};
if (temp > 10);
{
    std::cout << "hot\n";
}
```
- [x] The `;` ends the if, so the block below runs unconditionally; delete it
- [ ] The compiler refuses a condition without a body, so this never builds
- [ ] temp > 10 assigns 10 to temp, forcing the branch on
> explanation: An if followed by `;` guards nothing. The block after it always runs.

### section: Switch fallthrough runs the neighbor too

Without `break`, a `case` does not stop: after running its own lines, execution falls through into the next case's lines. With `choice{1}` below, both `one` and `two` print. The repair is the L1 rule: end every case with `break`.

```cpp
int choice{1};
switch (choice) {
    case 1:
        std::cout << "one\n";
    case 2:
        std::cout << "two\n";
        break;
    default:
        std::cout << "other\n";
        break;
}
```

The jump lands on `case 1`, prints `one`, slides into `case 2`, prints `two`, and only then meets `break`.

**Sources:** [cppreference — switch statement](https://en.cppreference.com/w/cpp/language/switch) · [LearnCpp — switch fallthrough and scoping](https://www.learncpp.com/cpp-tutorial/switch-fallthrough-and-scoping/)

### quiz:bugspot: With choice{1} this prints two lines instead of one. Which statement identifies the defect?
@id: l3-switch-fallthrough
```cpp
int choice{1};
switch (choice) {
    case 1:
        std::cout << "one\n";
    case 2:
        std::cout << "two\n";
        break;
    default:
        std::cout << "other\n";
        break;
}
```
- [ ] case 1 never matches, so the switch starts at the wrong label
- [x] case 1 has no break, so execution falls through and prints two as well
- [ ] default always runs after any matching case
> explanation: A case without break keeps going into its neighbor. Add break to case 1.

### section: Assignment inside a condition

`=` writes; `==` compares. In `if (ready = true)`, the single `=` assigns true to ready, and the assignment itself counts as true, so the branch always runs no matter what ready held before. The compiler warns but still compiles, so tracing is the defense.

```cpp
bool ready{false};
if (ready = true) {
    std::cout << "go\n";
}
```

This prints `go` even though ready started false. The repair is `==`.

**Sources:** [cppreference — if statement](https://en.cppreference.com/w/cpp/language/if) · [LearnCpp — if statements](https://www.learncpp.com/cpp-tutorial/if-statements/)

### quiz:bugspot: The branch should follow ready, yet it always runs. Which statement identifies the defect?
@id: l3-assign-in-condition
```cpp
bool ready{false};
if (ready = true) {
    std::cout << "go\n";
}
```
- [ ] ready starts false, so the branch can never run
- [x] `=` assigns true instead of comparing, so the branch always runs; use `==`
- [ ] Comparing a bool needs braces, so the condition is refused
> explanation: Single `=` writes and counts as true. Double `==` compares.

### section: A loop with no progress never ends

A `while` whose body never moves its condition toward false has no progress: it repeats forever. Never run such a loop to "see what happens". Classify it by reading: find the condition, then search the body for a step that changes it. Below, nothing touches `n`, so `n > 0` can never fail.

```cpp
int n{3};
while (n > 0) {
    std::cout << n << '\n';
}
```

Diagnosis only: do not run this. The repair is `n = n - 1;` inside the body; the fixed loop prints 3, 2, 1 and exits.

**Sources:** [cppreference — while loop](https://en.cppreference.com/w/cpp/language/while) · [LearnCpp — introduction to loops and while statements](https://www.learncpp.com/cpp-tutorial/introduction-to-loops-and-while-statements/)

### quiz:bugspot: Why must this loop never be run as written?
@id: l3-no-progress-loop
```cpp
int n{3};
while (n > 0) {
    std::cout << n << '\n';
}
```
- [ ] It refuses to compile: while demands its progress in the header
- [x] Nothing changes n, so the condition never fails and 3 prints forever
- [ ] n starts too large, so the first check already fails
> explanation: No step moves n toward 0, so the loop cannot exit. Add n = n - 1.

## L4

### section: Guard clauses flatten the nesting

A guard clause handles one simple case up front and leaves, with `continue` in a loop or `return` in a function, so the main logic sits flat instead of nested three deep. Prefer a guard when one condition dismisses the iteration; keep the `if` when both branches carry real work.

```cpp
for (int i{1}; i <= 6; ++i) {
    if (i % 2 == 1) {
        continue;
    }
    std::cout << i << '\n';
}
```

`%` is the remainder operator: `i % 2 == 1` spots odd values. The guard dismisses them in two lines and the real work prints 2, 4, 6 at one level. The nested twin would indent the print inside an `if` inside the loop.

**Sources:** [cppreference — for loop](https://en.cppreference.com/w/cpp/language/for) · [LearnCpp — break and continue](https://www.learncpp.com/cpp-tutorial/break-and-continue/)

### quiz:scenario: A teammate nests the real work three levels deep instead of guarding. Which feedback defends the guard version?
@id: l4-guard-continue
- [x] Hoist the dismissal into a guard continue: one flat level for the real work
- [ ] Nest deeper so every condition stays visible at the point of use
- [ ] Replace the loop with six separate print statements
> explanation: Guards dismiss trivial cases early, leaving the main logic flat and readable.

### section: While or for? Let the count decide

Choose `for` when the lap count is known before the first iteration: init, condition, and progress sit in one header line where a missing step is visible. Choose `while` when the exit depends on work inside the body rather than a counter. Adding 1 through 100 is a `for` task: `for (int i{1}; i <= 100; ++i)` says "exactly 100 laps" at a glance, while the `while` twin needs a separate counter and a progress line a reader must hunt for.

**Sources:** [cppreference — for loop](https://en.cppreference.com/w/cpp/language/for) · [cppreference — while loop](https://en.cppreference.com/w/cpp/language/while)

### quiz:scenario: Adding 1 through 100 with the count known up front. Which choice is defensible, and why?
@id: l4-while-or-for
- [x] A counted for: the header shows all 100 laps and their progress in one line
- [ ] A while whose counter updates only on some paths, for flexibility
- [ ] A do-while, because the sum must print even when the range is empty
> explanation: Known counts belong in for headers; while fits exits the body discovers.

### section: Count the runs, not the nesting

Two nested loops are not automatically "quadratic". Cost is the number of inner-body runs, and only tracing small inputs reveals it. A rectangular 3-by-4 table runs 12; a triangular loop whose inner bound follows the outer runs 1 + 2 + 3 = 6. Count first, label never. (A shorter loop for visiting every element, called range-for, arrives in module 07; nothing here needs it.)

```cpp
int runs{0};
for (int row{1}; row <= 3; ++row) {
    for (int col{1}; col <= row; ++col) {
        runs = runs + 1;
    }
}
std::cout << runs << '\n';
```

The rows run 1, then 2, then 3 inner laps, so this prints 6, not 9.

**Sources:** [cppreference — for loop](https://en.cppreference.com/w/cpp/language/for) · [LearnCpp — for statements](https://www.learncpp.com/cpp-tutorial/for-statements/)

### quiz:predict: What does the triangular loop above print?
@id: l4-count-real-work
```cpp
int runs{0};
for (int row{1}; row <= 3; ++row) {
    for (int col{1}; col <= row; ++col) {
        runs = runs + 1;
    }
}
std::cout << runs << '\n';
```
- [ ] 9, because two nested loops always multiply their bounds
- [x] 6, because the rows run 1 + 2 + 3 inner laps
- [ ] 3, because only the outer loop's laps count
> explanation: Inner runs are 1, then 2, then 3. Count them; never judge by nesting depth.

### section: Exit task: prove a small program

Read this unseen fee program end to end. It prices parcels by weight and totals four of them. Deliver four things: (1) the exact printed output; (2) a termination argument naming the progress and lap count of the loop; (3) empty, one-step, and boundary test values with their expected results (empty means zero laps, e.g. a start already past the limit); (4) one defended choice, a loop form or guard you would keep and why. A correct output with no argument earns partial credit only.

```cpp
int fee(int weight) {
    if (weight <= 0) {
        return 0;
    } else if (weight <= 5) {
        return 4;
    } else {
        return 9;
    }
}
int main() {
    int total{0};
    for (int w{0}; w <= 6; w = w + 2) {
        total = total + fee(w);
    }
    std::cout << total << '\n';
    return 0;
}
```

Work it by hand: the weights are 0, 2, 4, 6, priced 0, 4, 4, 9. Boundary weights are 0, 5, 6; a start of 8 would run zero laps.

**Sources:** [cppreference — if statement](https://en.cppreference.com/w/cpp/language/if) · [cppreference — for loop](https://en.cppreference.com/w/cpp/language/for)

### quiz:scenario: Which self-check set proves the fee loop?
@id: l4-exit-task-proof
- [ ] Run it once with the given values and confirm 17
- [x] Confirm 17, then test an empty range, a single lap, and weights 0, 5, and 6
- [ ] Rewrite it with different variable names and confirm 17 again
> explanation: One happy path proves nothing about edges. Empty, single, and boundary inputs do.
