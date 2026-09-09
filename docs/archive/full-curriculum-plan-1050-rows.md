> HISTORICAL ARCHIVE — superseded by ../full-curriculum-plan.md.
> Preserved for coverage comparison only. Contains known sequencing and technical errors;
> do not use as authoring instructions or copy its claims without rechecking.

# Full C++ + OOPs curriculum plan — 21 topics x 50 units = 1050 rows

Status: PLAN (proposal), except Topic 01 (reading-primer) and Topic 11 (raii),
which mirror built, verified content. All other tables are proposed scopes for
future build waves — titles and concepts, not lesson content. No code changes
when editing this file.

How to read: one table per topic, 50 rows each (L1-1..L1-10 understand,
L2-1..L2-10 read-and-trace, L3-1..L3-10 diagnose, L4-1..L4-10 reason-and-defend,
P-1..P-10 practice exercises). Columns: unit number, few-words title, C++
concept, OOP concept. Overlap between the two concept columns is allowed.
Prerequisite rule (AGENTS.md): a unit may use only concepts from earlier
topics or earlier levels of its own topic. Suggested build order follows
topic order; interview-critical topics (11, 12, 14, 18) land before polish.

---
## Topic 01 — Reading C++: a tiny primer (`reading-primer`) — BUILT

Prerequisites: none. This is the on-ramp.
Sources: built — see `lessons/00-reading-primer.md` (every link verified live by `npm run check:sources`).

| # | Unit (few words) | C++ concept | OOP concept |
|---|---|---|---|
| L1-1 | Start at main | `main` entry, functions as jobs | Programs as named jobs |
| L1-2 | Boxes with labels | `int`/`double`/`bool`/`std::string` types | Data has a kind |
| L1-3 | Safe starting values | `{}` list init, narrowing refusal | Start valid |
| L1-4 | Locked boxes | `const` locals | Promises that never change |
| L1-5 | Nicknames | `int&` lvalue references, aliasing | Two names, one thing |
| L1-6 | Named jobs | Function definitions, `return` | Naming a repeated task |
| L1-7 | Using a job | Call syntax, arguments | Asking for work |
| L1-8 | How to read any snippet | Top-down reading order | Recipe reading |
| L1-9 | Spot the three shapes | Box vs locked box vs nickname | Recognition |
| L1-10 | Read one whole program | Full tiny program trace | Putting it together |
| L2-1 | Trace braces line by line | `{}` init traces | Hand execution |
| L2-2 | Boxes change on assignment | Assignment vs init | State changes |
| L2-3 | Locked boxes hold still | Reading `const` in traces | Locks hold while reading |
| L2-4 | Nicknames share one box | Alias write-through traces | Shared identity |
| L2-5 | Text boxes | `std::string`, `+`, `std::size_t` for sizes | Text as data |
| L2-6 | True-or-false boxes | `bool`, comparisons | Yes/no state |
| L2-7 | Stacked calls inside-out | Nested calls, return values | Inner finishes first |
| L2-8 | A full five-line trace | Multi-line state carry | Sustained tracing |
| L2-9 | Nickname chains | Chained aliases | Following links |
| L2-10 | Predict a whole program | End-to-end prediction | Independence |
| L3-1 | Braces refuse narrowing | Narrowing errors | Checked births |
| L3-2 | Parens allow narrowing | `(…)` init, silent chop, `cout` output | Trust-me births |
| L3-3 | Uninitialized reads | Indeterminate values, UB classification | Never read empty |
| L3-4 | Locked box reassignment | `const` reassignment refused | Locks are compiler-enforced |
| L3-5 | Nickname must bind at birth | Unbound reference refused | No null nicknames |
| L3-6 | The reseat myth | `=` writes through, never rebinds | Bound once |
| L3-7 | Nickname to a dying box | Dangling references, return by value fix | Classify, don't run |
| L3-8 | Borrow must not outlive owner | `&`, `const int*`, `nullptr` (first facts) | Borrows end with the call |
| L3-9 | Copies at the door | By-value parameters | Copy vs borrow at calls |
| L3-10 | Locked box needs locked nickname | `const&` params, binding rules | Read-only welcomes all |
| L4-1 | Value vs reference borrowing | By-value vs `const&` params | Copy small, borrow big |
| L4-2 | Pointers (reseatable borrow) | `*`, `&`, `nullptr`, null checks | Absence and switching |
| L4-3 | const-as-contract | `const&` signatures accept all callers | Promises choose callers |
| L4-4 | const set-once locals | `const` locals, named constants | Decide once |
| L4-5 | Brace versus paren birth | Checked vs trusting init | Default to checked |
| L4-6 | Equals birth | Copy init `=` semantics | "A copy of" style |
| L4-7 | Temporaries | Temporary lifetime, `to_string` | Name what you keep |
| L4-8 | Extension limits | `const&` lifetime extension boundaries | Convenience, not storage |
| L4-9 | Explain-a-snippet rubric | Shapes/boxes/flow/contract method | Interview explanation |
| L4-10 | Integrated borrow-in case | Borrow in, own box out, `?:` | Complete design defense |
| P-1 | Trace a call and return | Nested call values | Order proof by values |
| P-2 | Initialize with braces | `{}` builds, narrowing refused | Exact births |
| P-3 | Lock a box with const | `const` reads, copies | Locked boxes |
| P-4 | Alias with a nickname | Reference write-through | Nickname semantics |
| P-5 | Text and yes-no boxes | `std::string`, `bool` programs | Data kinds in code |
| P-6 | Stack two functions | Composition traces | Chained jobs |
| P-7 | Repair a narrowing bug | Checked `try_narrow`, bool+out report | Reject, don't truncate |
| P-8 | Spot a dangling nickname | Sentinel registry, `bool&` report flag | Never read dead boxes |
| P-9 | Break the reseat myth | Address proof `&nick == &alpha` | Bound once, proven |
| P-10 | Explain a tiny program | End-to-end trace + defense | Full readout |

## Topic 02 — Control Flow (`control-flow`) — PROPOSAL

Prerequisites: `reading-primer` (tracing, boxes, comparisons).
Coverage (researched 2026-09-08): LearnCpp control-flow chapter (if/else chains, switch, loops, break/continue); GFG orders conditionals and loops right after basics; cppreference if/switch/for/while pages.
Sources: [LearnCpp — control flow intro](https://www.learncpp.com/cpp-tutorial/control-flow-introduction/) · [LearnCpp — break and continue](https://www.learncpp.com/cpp-tutorial/break-and-continue/) · [LearnCpp — switch fallthrough](https://www.learncpp.com/cpp-tutorial/switch-fallthrough-and-scoping/) · [cppreference — if](https://en.cppreference.com/w/cpp/language/if) · [cppreference — for](https://en.cppreference.com/w/cpp/language/for) · [cppreference — while](https://en.cppreference.com/w/cpp/language/while) · [GFG — loops](https://www.geeksforgeeks.org/cpp/loops-in-c/)

| # | Unit (few words) | C++ concept | OOP concept |
|---|---|---|---|
| L1-1 | Decisions with if/else | `if`/`else` shape | Code that chooses |
| L1-2 | Conditions are questions | Comparisons as conditions | Asking yes/no |
| L1-3 | Chained choices | `else if` ladders | Ordering the questions |
| L1-4 | Switch for many branches | `switch`, `case`, `break` | One question, many answers |
| L1-5 | Repeat with while | `while` loops | Doing it again |
| L1-6 | Count with for | `for` header (start, test, step) | Counted repetition |
| L1-7 | Stop early, skip ahead | `break`, `continue` | Exits and skips |
| L1-8 | Nested choices | Nested `if` blocks | Decisions inside decisions |
| L1-9 | Truthiness of boxes | Zero vs nonzero, `bool` conditions | What counts as yes |
| L1-10 | Read any flow aloud | Full flow narration | Explaining control |
| L2-1 | Trace an if/else chain | Branch tracing by hand | Following one path |
| L2-2 | Trace a counting loop | Iteration counting | Watching values march |
| L2-3 | Trace nested loops | Inner/outer stepping | Two-dimensional walking |
| L2-4 | Trace a switch | Case matching, fallthrough reads | Matching hops |
| L2-5 | Trace break and continue | Early exits in traces | Jumps on paper |
| L2-6 | Loop with accumulator | Running totals | Building answers bit by bit |
| L2-7 | Trace while-to-end | Condition-driven exit | Reading until done |
| L2-8 | Spot the off-by-one | `<` vs `<=` boundary reads | Edges matter |
| L2-9 | Recognize infinite loops | Never-false conditions | Loops that never land |
| L2-10 | Predict a looped program | End-to-end loop prediction | Independence |
| L3-1 | Assignment in conditions | `=` vs `==` in `if` | The classic typo |
| L3-2 | Dangling else | `else` binds nearest `if` | Ambiguous nesting |
| L3-3 | Switch fallthrough | Missing `break` runs on | Silent slide-through |
| L3-4 | Off-by-one errors | Fencepost mistakes | Counting edges |
| L3-5 | Infinite loops | Exit that never comes | Programs that hang |
| L3-6 | Break breaks one level | Nested-loop exit scope | One level only |
| L3-7 | Float loop counters | Fraction drift in tests | Never count with decimals |
| L3-8 | Uninitialized loop state | Garbage first iteration | Start before you loop |
| L3-9 | Empty loop bodies | Stray `;` after headers | The invisible loop |
| L3-10 | Dead branches | Unreachable code | Writing code that never runs |
| L4-1 | Switch vs if-chain choice | Jump tables vs comparisons | Picking the shape |
| L4-2 | Guard clauses | Early returns flatten nesting | Flat reads better |
| L4-3 | Loop choice in reviews | `for` vs `while` vs range-for | Idiom judgment |
| L4-4 | Explain flow in interviews | Narrating branches live | Thinking aloud |
| L4-5 | Complexity at a glance | Nested loops cost more | Feeling the cost |
| L4-6 | Enum choices in switches | `enum class` options | Named choices |
| L4-7 | Defensive conditions | Yoda order, explicit tests | Writing unbreakable tests |
| L4-8 | Refactor deep nesting | Flattening strategies | Taming arrow code |
| L4-9 | Trace hostile snippets | Adversarial flow reading | Reading under pressure |
| L4-10 | Integrated flow case | Branching + looping design | Full flow defense |
| P-1 | Trace three programs | Hand traces vs runs | Prediction discipline |
| P-2 | Convert if-chain to switch | Equivalent rewrites | Same logic, new shape |
| P-3 | Fix the fallthrough | Missing-`break` repair | Hearing silence |
| P-4 | Count without off-by-one | Boundary-exact loops | Edge precision |
| P-5 | Break out correctly | Nested exits | Escaping cleanly |
| P-6 | Accumulate a total | Loop-built answers | Building by repetition |
| P-7 | Kill an infinite loop | Exit-condition repair | Giving loops landings |
| P-8 | Guard-clause refactor | Flatten nesting | Flat is readable |
| P-9 | Switch on enums | Named-choice branches | Readable options |
| P-10 | Explain a flow program | Full narration + output | Teaching flow |

## Topic 03 — Thinking in Objects (`oop-thinking`) — PROPOSAL

Prerequisites: `reading-primer`. Existing L1 units: toolbox bundling (bank balance with deposit/withdraw, cart with checkout), Lamp blueprint (`class Lamp`, `desk`/`floor`, `flip`, class/object/member vocabulary).

Coverage (from lesson files 2026-09-08): bundling data with actions (garage toolbox, bank, cart); class as blueprint versus object as real thing (`Lamp desk{}`, `Lamp floor{}`, `desk.flip()`); member vocabulary; independent per-object state.

Sources: https://www.learncpp.com/cpp-tutorial/introduction-to-object-oriented-programming/ · https://www.learncpp.com/cpp-tutorial/classes-and-class-members/ · https://en.cppreference.com/w/cpp/language/classes · https://www.geeksforgeeks.org/cpp/object-oriented-programming-in-cpp/

| number | Unit few-words title | C++ concept | OOP concept |
|---|---|---|---|
| L1-1 | Scattered tools mess | loose variables everywhere | one idea scatters |
| L1-2 | Toolbox habit | bundling data plus actions | one box per idea |
| L1-3 | Balance with buttons | data lives with actions | bank bundles its rules |
| L1-4 | Cart with checkout | actions beside their data | cart keeps its jobs |
| L1-5 | Blueprint versus houses | class versus object | describe once, build many |
| L1-6 | Lamp blueprint | class describes data, actions | blueprint names the kind |
| L1-7 | Desk and floor | two objects, one class | many things, one plan |
| L1-8 | Member meaning | member vocabulary | data or action inside |
| L1-9 | Flip leaves other | independent object state | each keeps own values |
| L1-10 | Know where to look | one box per idea | broken box is known |
| L2-1 | Trace desk.flip() | member call with dot | action on one object |
| L2-2 | Read floor.on | untouched object state | predict the survivor |
| L2-3 | Trace two flips | repeated member calls | state follows the calls |
| L2-4 | Read desk and floor | two objects side by side | separate lives |
| L2-5 | Trace deposit add | int member update | balance follows buttons |
| L2-6 | Read cart total | member reads its data | display reflects adds |
| L2-7 | Trace bool toggle | negation inside flip | on becomes off |
| L2-8 | Read fresh lamp | default starting state | fresh object starts off |
| L2-9 | Trace three lamps | third object unaffected | many from one plan |
| L2-10 | Read member roster | data plus actions list | what lives in the box |
| L3-1 | Flips-all myth | shared-state assumption fault | one-switch fallacy |
| L3-2 | Action on blueprint | member call on class name | blueprint cannot run |
| L3-3 | Member without object | dangling member use | action needs a thing |
| L3-4 | Retrofit myth | plan edit fixes built fault | built things keep values |
| L3-5 | Giant junk drawer | unrelated data in one class | box without an idea |
| L3-6 | Scattered idea | loose variables fault | idea outside any box |
| L3-7 | Stray free chore | action outside its class | job far from its data |
| L3-8 | Blueprint object swap | class object vocabulary mix | words point the wrong way |
| L3-9 | Twin lamps diverge | same start, separate state | same plan, own lives |
| L3-10 | Mystery member | unknown word in a class | name the belonging |
| L4-1 | Box or scatter | class versus loose variables | cohesion price |
| L4-2 | Box sizing | god box versus splinters | one idea, one box |
| L4-3 | Blueprint reuse | one plan, many objects | duplication avoided |
| L4-4 | Naming the box | class names as vocabulary | shared design words |
| L4-5 | Action placement | member versus free chore | jobs near their data |
| L4-6 | One level first | single-class designs | simplicity before machinery |
| L4-7 | Stable plans | blueprint change ripples | plan edits rebuild all |
| L4-8 | Discoverable boxes | finding the right object | broken box is known |
| L4-9 | Test one box | object in isolation | small box, clear check |
| L4-10 | When no box | plain values suffice | boxes earn their keep |
| P-1 | Lamp pair | Write one file with class Lamp holding bool on and flip, build desk and floor, flip desk once, print both states | blueprint builds two |
| P-2 | Third lamp witness | Write one file building three Lamp objects, flipping the middle one twice, printing all three states | separate object lives |
| P-3 | Coin pouch | Write one file with class Pouch holding int coins with add and count, adding 4 then 6, printing the count | data with its actions |
| P-4 | Cart checkout | Write one file with class Cart holding int total with add and checkout, adding two amounts, printing the total | one box, one idea |
| P-5 | Toggle chain | Write one file flipping one Lamp three times printing after each flip, keeping a second lamp untouched as witness | state follows the calls |
| P-6 | Greeter box | Write one file with class Greeter holding a string name with greet printing hello to the name, greeting two objects | many things, one plan |
| P-7 | Balance steps | Write one file with class Jar holding int coins with drop and count, dropping 10 then 5, printing after each drop | actions beside their data |
| P-8 | Dog roster | Write one file with class Dog holding a string name and bool loud with speak printing the name, building two dogs and printing both | data plus actions roster |
| P-9 | Fix the blueprint call | Repair one file that calls flip on the class name so it builds an object and calls flip on the object, printing the state | actions need a thing |
| P-10 | Split the drawer | Rewrite one file that keeps score and cart total in one class as two classes Score and Cart, printing both | one idea, one box |

## Topic 04 — Functions, Properly (`functions`) — PROPOSAL

Prerequisites: `reading-primer`, `control-flow` (branches and loops in traces).
Coverage (researched 2026-09-08): LearnCpp functions chapters (params/args, return values, void jobs, overloading, recursion, function pointers); GFG orders functions with modular code after flow; cppreference function page.
Sources: [LearnCpp — intro to functions](https://www.learncpp.com/cpp-tutorial/introduction-to-functions/) · [LearnCpp — return values](https://www.learncpp.com/cpp-tutorial/function-return-values-value-returning-functions/) · [LearnCpp — params and args](https://www.learncpp.com/cpp-tutorial/function-parameters-and-arguments/) · [LearnCpp — recursion](https://www.learncpp.com/cpp-tutorial/recursion/) · [LearnCpp — function pointers](https://www.learncpp.com/cpp-tutorial/function-pointers/) · [cppreference — functions](https://en.cppreference.com/w/cpp/language/function)

| # | Unit (few words) | C++ concept | OOP concept |
|---|---|---|---|
| L1-1 | Parameters vs arguments | Slots vs handed values | Inputs have two sides |
| L1-2 | Return values | `return` hands one value back | Jobs deliver |
| L1-3 | Void jobs | No-return functions | Doing vs delivering |
| L1-4 | Declaration vs definition | Promises vs bodies | Announce then build |
| L1-5 | Default arguments | Fallback inputs | Sensible defaults |
| L1-6 | Same name, many jobs | Overload basics | One name, many shapes |
| L1-7 | Recursion idea | Self-calling jobs | Problems inside problems |
| L1-8 | Base cases | Where recursion stops | Every descent lands |
| L1-9 | Scope of parameters | Params live per call | Each call gets fresh boxes |
| L1-10 | Read any signature | Full signature narration | Contracts at a glance |
| L2-1 | Trace nested returns | Value threading | Following the handoffs |
| L2-2 | Trace recursion | Call-stack unwinding on paper | Down and back up |
| L2-3 | Trace overload picks | Best-match reading | Which job runs |
| L2-4 | Trace defaulted calls | Filled-in arguments | Invisible inputs |
| L2-5 | Trace void chains | Sequenced side effects | Order of doings |
| L2-6 | Predict recursive output | Factorial-style traces | Trust the stack |
| L2-7 | Trace mutual calls | A-calls-B-calls-A | Bouncing traces |
| L2-8 | Read function pointers | `int(*f)(int)` shape | Jobs as values (preview) |
| L2-9 | Trace early returns | Guard exits in jobs | Short-circuit jobs |
| L2-10 | Predict a jobbed program | End-to-end with helpers | Independence |
| L3-1 | Missing return | Flowing off a value job | Promised but never delivered |
| L3-2 | Recursion without base | Infinite self-calls | Descents that never land |
| L3-3 | Overload ambiguity | Two equally-good matches | Compiler confusion |
| L3-4 | Shadowed parameters | Local hides outer box | Same name, wrong box |
| L3-5 | Default-arg surprises | Defaults bind at call site | Frozen defaults |
| L3-6 | Ignored return values | Dropped answers | Listening to jobs |
| L3-7 | Recursion depth blowup | Stack exhaustion idea | Too deep to stand |
| L3-8 | Param order mixups | Swapped same-type args | Silent swaps |
| L3-9 | Void used as value | Using nothing as something | Jobs that give nothing |
| L3-10 | Declaration mismatches | Promise vs body disagree | Broken contracts |
| L4-1 | Recursion vs loop choice | When self-calls win | Paradigm judgment |
| L4-2 | Overload set design | Coherent job families | Naming with intent |
| L4-3 | Callbacks via pointers | Jobs handed to jobs | Inversion preview |
| L4-4 | When to split jobs | Single-duty splitting | Small jobs compose |
| L4-5 | Interview: trace aloud | Live call narration | Thinking in calls |
| L4-6 | Tail recursion idea | Reuse the same frame | Elegant descents |
| L4-7 | Overload resolution rules | Ranking matches | Compiler reasoning |
| L4-8 | Defaults vs overloads | Two ways to flex | API taste |
| L4-9 | Hostile signature reading | Adversarial declarations | Reading under pressure |
| L4-10 | Integrated jobs case | Multi-job program defense | Full call defense |
| P-1 | Trace five call chains | Hand vs run comparison | Prediction discipline |
| P-2 | Write recursive countdown | Base + step | Descent with landing |
| P-3 | Fix missing return | Deliver the promise | Complete the contract |
| P-4 | Add an overload | Coherent second shape | Extending families |
| P-5 | Flatten with guards | Early-return refactor | Flat jobs |
| P-6 | Default args done right | Safe fallback design | Kind defaults |
| P-7 | Callback with pointer | Job as argument | Higher-order taste |
| P-8 | Recursion to loop | Paradigm swap | Two roads |
| P-9 | Diagnose swapped args | Same-type swap bug | Careful ordering |
| P-10 | Explain a jobbed program | Full narration + output | Teaching calls |

## Topic 05 — Headers, Namespaces & Building (`headers`) — PROPOSAL

Prerequisites: `reading-primer`, `control-flow`, `functions` (multi-job programs).
Coverage (researched 2026-09-08): LearnCpp files chapter (headers, guards, namespaces); cppreference include/namespace pages; GFG-style build ordering (declare once, define once).
Sources: [LearnCpp — header guards](https://www.learncpp.com/cpp-tutorial/header-guards/) · [cppreference — include](https://en.cppreference.com/w/cpp/preprocessor/include) · [cppreference — namespaces](https://en.cppreference.com/w/cpp/language/namespace)

| # | Unit (few words) | C++ concept | OOP concept |
|---|---|---|---|
| L1-1 | Why split files | One program, many files | Big work needs rooms |
| L1-2 | Declaration vs definition | Promise vs body, again | Say it once, build it once |
| L1-3 | What `#include` does | Textual pasting | Borrowing code |
| L1-4 | Header guards | `#ifndef` shields | Open once |
| L1-5 | Why namespaces exist | Name collisions | Surnames for jobs |
| L1-6 | `std::` qualification | Naming the toolbox | Explicit origins |
| L1-7 | Headers vs sources | `.hpp` promises, `.cpp` bodies | Two kinds of files |
| L1-8 | One definition idea | Defined exactly once | No doubles |
| L1-9 | Reading multi-file code | Following includes | Map reading |
| L1-10 | Build in one line | Compile + link sketch | From text to program |
| L2-1 | Trace across two files | Cross-file call following | Reading the map |
| L2-2 | Read a guarded header | Guard flow narration | Shields in action |
| L2-3 | Trace qualified calls | `a::job` vs `b::job` | Surnames disambiguate |
| L2-4 | Read a split program | Header + source pair | Two-file fluency |
| L2-5 | Spot the definition site | Where bodies live | Finding the work |
| L2-6 | Trace include order | Paste-order effects | Order matters |
| L2-7 | Read namespace blocks | Scope of surnames | Bounded naming |
| L2-8 | Predict a two-file build | Link success reading | Will it link |
| L2-9 | Read error file paths | Which file complained | Blame the right file |
| L2-10 | Predict a built program | End-to-end multi-file | Independence |
| L3-1 | Missing header guard | Double-definition errors | Unshielded headers |
| L3-2 | `using namespace` in headers | Pollution diagnosis | Manners in shared files |
| L3-3 | Circular includes | A needs B needs A | Knots |
| L3-4 | Defined in header | Duplicate-symbol link errors | Bodies belong in sources |
| L3-5 | Missing include | Undeclared identifier | Forgotten borrowing |
| L3-6 | Stale declarations | Promise/body drift | Lying headers |
| L3-7 | Wrong include order | Order-dependent breakage | Fragile pasting |
| L3-8 | Anonymous confusion | Same name, two files | Colliding promises |
| L3-9 | Guard-name collisions | Copy-pasted guards | Unique shields |
| L3-10 | Linker vs compiler errors | Who complained about what | Two judges |
| L4-1 | Header design taste | What belongs in headers | Minimal promises |
| L4-2 | Forward declarations | Promising without pasting | Light borrowing |
| L4-3 | Namespace design | Nesting and aliases | Organized surnames |
| L4-4 | Include hygiene | What-you-use discipline | Clean borrowing |
| L4-5 | Interview: map a codebase | Narrating file layout | Architecture reading |
| L4-6 | ODR in one minute | One definition, explained | The single-truth rule |
| L4-7 | When to split files | Cohesion per file | File-sized ideas |
| L4-8 | Build systems preview | Beyond one-liners (labeled) | Growing up (preview) |
| L4-9 | Hostile layout reading | Adversarial file maps | Reading under pressure |
| L4-10 | Integrated project case | Multi-file program defense | Full map defense |
| P-1 | Split one program in two | Header + source split | First project |
| P-2 | Add a missing guard | Guard repair | Shielding |
| P-3 | Fix a circular include | Break the knot | Untangling |
| P-4 | Move bodies to sources | Link-error repair | Bodies home |
| P-5 | Namespace a toolbox | Wrap and qualify | Surnames everywhere |
| P-6 | Clean `using` pollution | Scope the using | Good manners |
| P-7 | Forward-declare a job | Promise without paste | Light promises |
| P-8 | Read a three-file map | Bigger map reading | Larger maps |
| P-9 | Diagnose a link error | Undefined reference fix | Meeting the linker |
| P-10 | Explain a file layout | Full map narration | Teaching structure |

## Topic 06 — Encapsulation (`encapsulation`) — PROPOSAL

Prerequisites: `reading-primer`, `oop-thinking` (L1-level use: class versus object, member, Lamp objects). Existing L1 units: piggy-bank `BankAccount` (`deposit`/`total`), public panel versus private `balance`.

Coverage (from lesson files 2026-09-08): encapsulation as bundle plus hide (piggy bank with buttons); `public` panel versus `private` internals; small-panel habit; class starts locked; guards keep sane state (refused over-withdrawal).

Sources: https://www.learncpp.com/cpp-tutorial/classes-and-class-members/ · https://www.learncpp.com/cpp-tutorial/introduction-to-object-oriented-programming/ · https://en.cppreference.com/w/cpp/language/classes · https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines · https://www.geeksforgeeks.org/cpp/object-oriented-programming-in-cpp/

| number | Unit few-words title | C++ concept | OOP concept |
|---|---|---|---|
| L1-1 | Piggy-bank buttons | bundle plus hide idea | box protects itself |
| L1-2 | Balance underneath | hidden data member | internals stay inside |
| L1-3 | Deposit button | public action deposit | allowed path in |
| L1-4 | Total display | public read total | display without keys |
| L1-5 | Public badge | public means everyone | safe control panel |
| L1-6 | Private badge | private means class-only | staff-only machinery |
| L1-7 | Read the panel | public section reading | panel at first glance |
| L1-8 | Small panel habit | minimal public surface | tiny clear counter |
| L1-9 | Locked by default | class starts private | open parts deliberately |
| L1-10 | Refused withdrawal | guard keeps sane state | rules beat requests |
| L2-1 | Trace deposit ten | deposit then total | guarded balance grows |
| L2-2 | Trace two deposits | repeated guarded adds | rules checked each time |
| L2-3 | Read the refusal | over-withdraw guard path | sane state kept |
| L2-4 | Trace the order | button rules update | check before change |
| L2-5 | Read panel first | public before private | counter before vault |
| L2-6 | Touching balance refused | private access error | glass blocks hands |
| L2-7 | Trace the display | total without change | reading leaves intact |
| L2-8 | Read two buttons | deposit and withdraw roles | each button one job |
| L2-9 | Trace zero start | balance begins at zero | sane from birth |
| L2-10 | Read locked class | default private reading | shut until opened |
| L3-1 | Reached inside | direct private write fault | guarded rules broken |
| L3-2 | Balance left public | exposed data fault | panel shows the vault |
| L3-3 | Button skips check | unguarded new action | hole beside the door |
| L3-4 | Two doors disagree | inconsistent button rules | one rule, every path |
| L3-5 | Negative escape | missing withdraw guard | nonsense state leaks |
| L3-6 | Callers clutch insides | dependence on internals | vault moved, callers break |
| L3-7 | Display that edits | read path mutates | displays only look |
| L3-8 | Giant panel | everything public fault | hundred exposed wires |
| L3-9 | Hidden rule surprise | undocumented refusal | guards must be visible |
| L3-10 | Rework breaks callers | leaked internals fault | hide to change freely |
| L4-1 | Panel sizing | narrow versus wide panel | freedom to rework |
| L4-2 | Strict or lenient | guard strictness choice | rules shape callers |
| L4-3 | One invariant | choosing the sane state | promise the box keeps |
| L4-4 | Guard every path | each button checks | no hole beside the door |
| L4-5 | Displays versus keys | readers over exposure | look without touching |
| L4-6 | Helpers inside | private helper actions | machinery behind panel |
| L4-7 | Stable panel | public change cost | callers lean on panel |
| L4-8 | Convenience pressure | expose versus protect | short cut, long pain |
| L4-9 | Documented refusals | visible guard behavior | no surprise refusals |
| L4-10 | Change without fear | internals rework freedom | panel shields callers |
| P-1 | Guarded jar | Write one file with class BankAccount hiding int balance with deposit and total, depositing 10, printing total | allowed path in |
| P-2 | Refusing till | Write one file with withdraw refusing overdrafts with a printed refusal, attempting too much, printing the balance | rules beat requests |
| P-3 | Locked balance | Write one file with private balance and public total, keeping a direct balance write as a comment, printing total | glass blocks hands |
| P-4 | Two-button till | Write one file with deposit and withdraw each refusing non-positive amounts, printing after each attempt | one rule, every path |
| P-5 | Small panel | Rewrite one file exposing balance publicly into private balance with deposit and total, printing total | tiny clear counter |
| P-6 | Close the hole | Repair one file whose extra addQuiet button skips validation so it checks like deposit, printing before and after | no hole beside the door |
| P-7 | Named till | Write one file with class Account holding a private string owner and int balance with greet printing the owner, depositing, printing both | displays only look |
| P-8 | Zero start | Write one file printing a fresh account total of zero before any deposit, then depositing 7 and printing again | sane from birth |
| P-9 | Order proof | Write one file printing pressed, checked, updated from inside deposit to show button rules update order, then printing total | check before change |
| P-10 | Panel audit | Mark the data private and the buttons public in one given small class file so it compiles and prints | counter before vault |

## Topic 07 — Constructors (`constructors`) — PROPOSAL

Prerequisites: `reading-primer`, `oop-thinking`, `encapsulation`. Existing L1 units: phone-ready setup, setup-function shape (`Player hero{}`).

Coverage (researched 2026-09-08): LearnCpp constructor ramp (purpose, declaration shape, parameters, overloading, initializer lists, default arguments, delegation); GFG orders constructors with classes right after OOP basics; cppreference constructor and member-function pages; Guidelines constructor-related rules for invariants.

Sources: https://www.learncpp.com/cpp-tutorial/const-class-objects-and-const-member-functions · https://en.cppreference.com/w/cpp/language/member_functions · https://www.geeksforgeeks.org/cpp/object-oriented-programming-in-cpp/

| number | Unit few-words title | C++ concept | OOP concept |
|---|---|---|---|
| L1-1 | Ready from birth | constructor purpose | setup-at-birth promise |
| L1-2 | Phone arrives ready | uninitialized garbage risk | half-built trap |
| L1-3 | Same name, no return | constructor declaration shape | builder identity |
| L1-4 | Braces build one | brace construction syntax | build order |
| L1-5 | Members live inside | data members recap | parts of the whole |
| L1-6 | Fill at birth | member initialization idea | ready parts |
| L1-7 | Default setup | default constructor | sensible starting values |
| L1-8 | Starting values in | parameterized constructor | custom birth state |
| L1-9 | One name, many ways | constructor overloading idea | flexible creation |
| L1-10 | Creation equals setup | construction guarantee | no manual setup call |
| L2-1 | Trace hero build | default construction trace | ready on arrival |
| L2-2 | Trace given scores | parameterized call trace | values travel inward |
| L2-3 | Read the overload pick | overload resolution reading | matching build order |
| L2-4 | Read brace values | brace argument mapping | each value finds a part |
| L2-5 | Trace defaulted lives | default argument trace | fallback starting value |
| L2-6 | Read member order | initialization order rule | parts fill in declaration order |
| L2-7 | Trace two builds | independent object state | siblings do not share |
| L2-8 | Read const build | const object construction | frozen after setup |
| L2-9 | Trace member readback | post-construction state | setup then use |
| L2-10 | Read setter after birth | construction versus later change | birth versus update |
| L3-1 | Garbage scores | uninitialized member fault | forgotten setup |
| L3-2 | Setup call forgotten | manual init anti-pattern | birth without promise |
| L3-3 | Wrong overload built | overload mismatch diagnosis | surprising starting state |
| L3-4 | Narrowed lives | narrowing conversion fault | values that do not fit |
| L3-5 | Silent conversion in | implicit single-argument conversion | unexpected build path |
| L3-6 | Order lied | init order versus written order | declaration order wins |
| L3-7 | Body re-fill waste | assignment in body versus init | double setup work |
| L3-8 | Const part unfilled | const member init fault | frozen part needs birth value |
| L3-9 | Reference left hanging | reference member init fault | borrowed part needs target |
| L3-10 | Hidden starting value | stale default argument | surprise fallback state |
| L4-1 | Ask or provide | implicit versus explicit conversion | strict build orders |
| L4-2 | How many ways in | overload count tradeoff | flexible versus confusing |
| L4-3 | Defaults versus overloads | default args versus overloads | one door versus many |
| L4-4 | Braces fill parts | in-class initializers versus ctor | shared defaults placement |
| L4-5 | One setup calls another | delegating constructor use | single source of setup |
| L4-6 | Guard at the gate | validation in constructor | never a broken birth |
| L4-7 | Setter or birth value | construction versus mutation | ready versus changeable |
| L4-8 | Plain bundle or guard | aggregate versus ctor class | open box versus ready object |
| L4-9 | Copying named later | rule-of-zero next step (labeled) | later duplicating topic |
| L4-10 | Small builders win | minimal constructor surface | clear creation contract |
| P-1 | Default hero | Write one file with class Player default-building score 0 lives 3, build one with braces, print both | ready from birth |
| P-2 | Named scores | Write one file with a two-parameter Player constructor, build with two values, print both | custom birth state |
| P-3 | Two doors | Write one file with default plus two-parameter Player overloads, build one each way, print both states | flexible creation |
| P-4 | Fallback lives | Write one file with a constructor default argument for lives, build with and without it, print both | sensible defaults |
| P-5 | Declaration order proof | Write one file whose init list is written out of order, printing members to prove declaration-order fill | ordered setup |
| P-6 | Guarded birth | Write one file clamping a negative starting score to zero in the constructor, print the fixed value | never broken birth |
| P-7 | One setup reuses | Write one file with a delegating constructor where default forwards to parameterized, print both builds | single setup source |
| P-8 | Frozen member | Write one file with a const member filled at birth, build and print it, keeping the later-assignment attempt as a comment | fixed from birth |
| P-9 | Borrowed tag | Write one file holding a reference member bound at birth to a long-lived variable, print through the object | bound at birth |
| P-10 | Explicit gate | Write one file marking a single-argument constructor explicit, building explicitly, keeping the implicit line as a comment | strict build orders |

## Topic 08 — STL Essentials (`containers`) — PROPOSAL

Prerequisites: `reading-primer` through `constructors` (loops, jobs, boxes, string basics).
Coverage (researched 2026-09-08): LearnCpp vector/algorithms chapters (growth, passing, range-for, iterators); GFG orders vectors/iterators/algorithms as the STL core; cppreference vector page.
Sources: [LearnCpp — passing vector](https://www.learncpp.com/cpp-tutorial/passing-stdvector/) · [LearnCpp — range-for](https://www.learncpp.com/cpp-tutorial/range-based-for-loops-for-each/) · [LearnCpp — lambda captures](https://www.learncpp.com/cpp-tutorial/lambda-captures/) · [cppreference — vector](https://en.cppreference.com/w/cpp/container/vector) · [GFG — vector in STL](https://www.geeksforgeeks.org/cpp/vector-in-cpp-stl/)

| # | Unit (few words) | C++ concept | OOP concept |
|---|---|---|---|
| L1-1 | Why containers exist | Fixed pain, growing boxes | Rows of things |
| L1-2 | Vector basics | `push_back`, `size`, `[]` | The growing row |
| L1-3 | Strings are containers-ish | String ops, traversal | Text as a row |
| L1-4 | Loops meet vectors | Index loops, range-for | Visiting every box |
| L1-5 | Iterators idea | `begin`/`end` positions | Fingers pointing |
| L1-6 | Algorithms exist | `sort`, `find` from `<algorithm>` | Borrowed cleverness |
| L1-7 | Lambdas idea | Inline tiny jobs | Jobs on the spot |
| L1-8 | Map and set idea | Key lookup, uniqueness | Labeled drawers |
| L1-9 | string_view idea | Read-only text views | Looking without owning |
| L1-10 | Read STL-flavored code | Full container snippet | Modern reading |
| L2-1 | Trace vector growth | `push_back` sequence states | Watching rows grow |
| L2-2 | Trace index loops | Bounds-respecting walks | Staying inside |
| L2-3 | Trace range-for | Copy vs nickname elements | Visiting vs touching |
| L2-4 | Trace iterators | `it != end` walks | Finger walking |
| L2-5 | Trace sort and find | Algorithm before/after | Borrowed work traces |
| L2-6 | Trace lambdas in calls | Capture snapshots | Frozen surroundings |
| L2-7 | Trace map lookups | Key hits and misses | Drawer discipline |
| L2-8 | Trace string building | Appends and joins | Text assembly |
| L2-9 | Trace nested containers | Vectors of vectors | Rows of rows |
| L2-10 | Predict a container program | End-to-end STL trace | Independence |
| L3-1 | Iterator invalidation | Growth moves storage | Fingers go stale |
| L3-2 | Out-of-range `[]` | Unchecked access | No guardrails |
| L3-3 | Erase while iterating | Skipped elements | Pulling rugs |
| L3-4 | Copying big vectors | Accidental whole copies | Heavy luggage |
| L3-5 | vector<bool> quirk | Bit-packed surprise | Not quite a row |
| L3-6 | Dangling string_view | View outlives text | Looks without owners |
| L3-7 | Lambda capture traps | Stale `&` captures | Frozen vs live |
| L3-8 | C-array decay | Arrays become pointers | Old rows misbehave |
| L3-9 | Map `[]` inserts | Accidental key creation | Touching creates |
| L3-10 | Algorithm misuse | Wrong comparator chaos | Borrowed bugs |
| L4-1 | Choosing containers | Vector vs map vs set | Right drawer |
| L4-2 | Complexity at a glance | Linear vs log vs instant | Feeling the cost |
| L4-3 | Views vs owners | When views suffice | Borrowing text |
| L4-4 | Algorithm-first thinking | Compose, don't hand-roll | Standing on STL |
| L4-5 | Interview: read STL code | Live container narration | Thinking in rows |
| L4-6 | Invalidation rules table | Which ops break fingers | Knowing the edges |
| L4-7 | Lambda design taste | Captures with intent | Small honest jobs |
| L4-8 | const containers | Read-only rows | Locked rows |
| L4-9 | Hostile snippet reading | Adversarial STL code | Reading under pressure |
| L4-10 | Integrated containers case | Multi-container design | Full row defense |
| P-1 | Grow and print a vector | Build-and-show | First row |
| P-2 | Find with algorithms | `find` + `sort` use | Borrowing cleverness |
| P-3 | Fix iterator invalidation | Reserve-or-index repair | Fresh fingers |
| P-4 | Range-for correctly | Copy vs nickname choice | Touching right |
| P-5 | Map word counts | Key accumulation | Drawer program |
| P-6 | Lambda sort custom | Comparator lambda | Custom order |
| P-7 | string_view safely | View within lifetime | Safe looks |
| P-8 | Erase-remove idiom | Correct removal | Idiomatic cleanup |
| P-9 | Diagnose a vector bug | Out-of-range repair | Bounds discipline |
| P-10 | Explain an STL program | Full narration + output | Teaching rows |

## Topic 09 — Exceptions (`exceptions`) — PROPOSAL

Prerequisites: `reading-primer` through `encapsulation` (jobs, boxes, classes).
Coverage (researched 2026-09-08): LearnCpp exceptions-adjacent chapters (function try blocks, error paths); GFG lists exception handling as core; cppreference throw/try/exception pages.
Sources: [LearnCpp — function try blocks](https://www.learncpp.com/cpp-tutorial/function-try-blocks/) · [cppreference — throw](https://en.cppreference.com/w/cpp/language/throw) · [cppreference — try/catch](https://en.cppreference.com/w/cpp/language/try) · [cppreference — exception](https://en.cppreference.com/w/cpp/error/exception)

| # | Unit (few words) | C++ concept | OOP concept |
|---|---|---|---|
| L1-1 | Why error codes hurt | Return-code plumbing pain | Errors need channels |
| L1-2 | try/catch shape | Protected regions | Safety nets |
| L1-3 | Throwing an object | `throw` with standard types | Raising alarms |
| L1-4 | What unwinding does | Stack cleanup on throw | Orderly retreat |
| L1-5 | Caught vs uncaught | Handled vs terminate | Nets catch or programs fall |
| L1-6 | Standard exception types | `runtime_error` basics | Named alarms |
| L1-7 | Errors as values idea | Optional-style returns (preview) | Alternatives exist |
| L1-8 | Where errors surface | Throw low, catch high | Alarms travel up |
| L1-9 | Exception-safe mindset | Invariants survive throws | Always leave sane |
| L1-10 | Read throwing code | Full exceptional snippet | New reading skill |
| L2-1 | Trace try/catch flow | Jump-to-handler traces | Following alarms |
| L2-2 | Trace unwinding order | Destructor call sequence | Retreat in order |
| L2-3 | Trace catch matching | First-match selection | Which net catches |
| L2-4 | Trace rethrow | `throw;` continuation | Passing alarms on |
| L2-5 | Trace nested try | Inner vs outer handlers | Layered nets |
| L2-6 | Predict handler output | End-to-end exceptional | Independence |
| L2-7 | Trace constructor throws | Half-built unwinds | Birth interrupted |
| L2-8 | Trace function-try-blocks | Whole-body protection | Wrapping jobs |
| L2-9 | Read noexcept labels | Non-throwing promises (preview) | Promised calm |
| L2-10 | Predict an exceptional program | Full exceptional trace | Independence |
| L3-1 | Slicing exceptions | Catch-by-value cuts objects | Catch by reference |
| L3-2 | Swallowing with catch-all | `catch(...)` silence | Alarms need ears |
| L3-3 | Throwing from destructors | Terminate risk (RAII owns depth) | Never throw dying |
| L3-4 | Uncaught termination | Missing handler ends all | Nets required |
| L3-5 | Throwing raw types | `throw int` poverty | Throw meaningful types |
| L3-6 | Exception-unsafe mutation | Half-updated state | Broken middles |
| L3-7 | Over-catching | Catching too much | Deaf nets |
| L3-8 | Leaking before catch | Raw resources escape | Own before throwing |
| L3-9 | Misordered catches | Unreachable handlers | Order the nets |
| L3-10 | Silent failures | Ignored error paths | Fail loudly |
| L4-1 | Throw vs return-code choice | When alarms beat values | Channel judgment |
| L4-2 | Guarantee levels preview | Basic/strong ideas (RAII owns) | Promise tiers |
| L4-3 | noexcept as documentation | Intent labels (RAII owns depth) | Promised calm, documented |
| L4-4 | Error taxonomy design | Exception hierarchies | Organized alarms |
| L4-5 | Interview: exceptional trace | Live alarm narration | Thinking in failures |
| L4-6 | Testing throw paths | Forcing failures | Proving the nets |
| L4-7 | Performance folklore | Zero-cost myth vs fact | Honest costs |
| L4-8 | Errors across boundaries | Library error contracts | Alarms at borders |
| L4-9 | Hostile snippet reading | Adversarial throw code | Reading under pressure |
| L4-10 | Integrated errors case | Error-channel design | Full alarm defense |
| P-1 | Throw and catch | First alarm program | Nets up |
| P-2 | Fix slicing catch | Reference repair | Whole alarms |
| P-3 | Reorder catch blocks | Reachable handlers | Ordered nets |
| P-4 | Unwind with owners | RAII-preview cleanup | Retreat in order |
| P-5 | Stop the swallow-all | Specific handling | Listening nets |
| P-6 | Throw meaningful types | Standard type use | Named alarms |
| P-7 | Half-update repair | Invariant restoration | Sane middles |
| P-8 | Rethrow correctly | `throw;` practice | Passing on |
| P-9 | Diagnose termination | Missing-handler fix | Nets everywhere |
| P-10 | Explain exceptional code | Full narration + output | Teaching alarms |

## Topic 10 — Dynamic Memory (`dynamic-memory`) — PROPOSAL

Prerequisites: `reading-primer` through `constructors` (pointers, addresses, class births).
Coverage (researched 2026-09-08): LearnCpp allocation chapters (stack vs heap, new/delete, null pointers); GFG lists new/delete and leaks as core; cppreference new/delete pages.
Sources: [LearnCpp — stack and heap](https://www.learncpp.com/cpp-tutorial/the-stack-and-the-heap/) · [LearnCpp — null pointers](https://www.learncpp.com/cpp-tutorial/null-pointers/) · [cppreference — new](https://en.cppreference.com/w/cpp/language/new) · [cppreference — delete](https://en.cppreference.com/w/cpp/language/delete)

| # | Unit (few words) | C++ concept | OOP concept |
|---|---|---|---|
| L1-1 | Stack vs heap idea | Automatic vs dynamic life | Two neighborhoods |
| L1-2 | `new` makes boxes | Dynamic allocation shape | Asking for space |
| L1-3 | `delete` gives back | Release shape | Returning space |
| L1-4 | Who owns this pointer | Ownership question | Every box needs an owner |
| L1-5 | `new[]` and `delete[]` | Array forms pair up | Matching pairs |
| L1-6 | Null checks | `nullptr` before use | Check for blank |
| L1-7 | Leaks idea | Lost last pointer | Forgotten boxes |
| L1-8 | Lifetimes you choose | Manual duration | Chosen lives |
| L1-9 | Heap in traces | `new` in hand traces | Tracing the heap |
| L1-10 | Read allocating code | Full new/use/delete | New reading skill |
| L2-1 | Trace new/use/delete | Three-step lifecycle | Birth, life, return |
| L2-2 | Trace array forms | Indexed heap use | Rows on the heap |
| L2-3 | Trace null paths | Guarded dereference | Checked visits |
| L2-4 | Trace ownership handoff | Pointer passing traces | Passing responsibility |
| L2-5 | Predict heap output | End-to-end allocation | Independence |
| L2-6 | Trace class births on heap | `new` with constructors | Heap-built objects |
| L2-7 | Trace early-return leaks | Lost pointer paths | Leaks in traces |
| L2-8 | Read factory jobs | Functions returning `new` | Birth services |
| L2-9 | Trace shared reads | Many readers, one box | Shared looking |
| L2-10 | Predict a heap program | Full heap trace | Independence |
| L3-1 | Leaked last pointer | Overwritten owners | Lost boxes |
| L3-2 | Double delete | Two frees, one box | Returning twice |
| L3-3 | new/delete mismatch | `delete` vs `delete[]` | Wrong returns |
| L3-4 | Dangling after delete | Use-after-free classify | Dead boxes |
| L3-5 | Missing null check | Blank-card visits | Unchecked blanks |
| L3-6 | `new` failure throws | Bad-allocation path | Asking can fail |
| L3-7 | Leaks in loops | Per-round losses | Dripping programs |
| L3-8 | Owning raw in classes | Member pointer danger | Members need owners |
| L3-9 | Returned raw pointers | Caller-must-delete contracts | Fuzzy responsibility |
| L3-10 | Arithmetic on pointers | Off-element math | Fragile addresses |
| L4-1 | Ownership design first | Who deletes, decided upfront | Responsibility contracts |
| L4-2 | RAII preview (labeled) | Owners automate (T11 owns) | The way out (preview) |
| L4-3 | Factories that clarify | Documented ownership | Honest birth services |
| L4-4 | Interview: find the leak | Live leak narration | Thinking in lifetimes |
| L4-5 | Cost of manual control | Freedom vs safety | Honest tradeoffs |
| L4-6 | Arrays vs vectors call | Manual rows vs owned rows | Prefer owned rows |
| L4-7 | Null-object alternatives | References, optionals | Safer shapes |
| L4-8 | Reviewing `new` in code | Smell checklist | Nose for leaks |
| L4-9 | Hostile snippet reading | Adversarial heap code | Reading under pressure |
| L4-10 | Integrated heap case | Manual lifecycle defense | Full heap defense |
| P-1 | Allocate and free | First correct lifecycle | Clean round-trip |
| P-2 | Array forms pair | `new[]`/`delete[]` match | Paired returns |
| P-3 | Find the leak | Lost-pointer repair | No lost boxes |
| P-4 | Kill double delete | Single-return fix | Return once |
| P-5 | Null-guard visits | Checked dereference | Checked blanks |
| P-6 | Fix mismatch delete | Correct array return | Matched pairs |
| P-7 | Classify use-after-free | Never execute, classify | Safe diagnosis |
| P-8 | Factory with contract | Documented ownership | Honest births |
| P-9 | Loop-leak repair | Per-round cleanup | Tight loops |
| P-10 | Explain a heap program | Full narration + output | Teaching memory |

## Topic 11 — RAII: ownership, cleanup, and failure (`raii`) — BUILT

Prerequisites: reading-primer (references, tracing), oop-thinking, encapsulation, constructors.
Sources: built — see `lessons/04-raii.md` (every link verified live by `npm run check:sources`).

| # | Unit (few words) | C++ concept | OOP concept |
|---|---|---|---|
| L1-1 | Resources beyond memory | Files, mutexes, sockets as resources | Everything needs giving back |
| L1-2 | Manual cleanup failures | Early returns skip cleanup | Vigilance doesn't scale |
| L1-3 | Object lifetime and scope | Automatic storage, scope exit | Lifetimes as structure |
| L1-4 | Constructors and destructors | ctor/dtor pairing | Birth and death duties |
| L1-5 | Owners versus borrowers | Owning vs borrowing access | Responsibility assignment |
| L1-6 | Reverse destruction order | Members destroy in reverse | Order guarantees |
| L1-7 | Early returns | Returns still destroy locals | Safety on all paths |
| L1-8 | Exception unwinding intro | Stack unwinding basics | Cleanup during failures |
| L1-9 | Standard RAII tools | `lock_guard`, file wrappers, `unique_ptr` | Use standard owners |
| L1-10 | Explain RAII in an interview | One-minute ownership story | Teaching back |
| L2-1 | Ownership invariants, empty states | Valid-or-empty owner design | Invariants first |
| L2-2 | Acquire-or-fail construction | Throwing ctors, no zombie objects | All-or-nothing birth |
| L2-3 | Exactly-once release | Single release paths | No double-free |
| L2-4 | Noncopyable owners | Deleted copy operations | Unique responsibility |
| L2-5 | `unique_ptr`, `make_unique` | Exclusive smart ownership | Standard sole owner |
| L2-6 | Custom deleters for C handles | Deleters adapt C resources | Boundaries with C |
| L2-7 | Containers and Rule of Zero | Composed members manage themselves | Zero custom cleanup |
| L2-8 | `lock_guard` vs `unique_lock` | Scoped vs flexible locking | Choose the smallest tool |
| L2-9 | `shared_ptr`, `weak_ptr`, cycles | Shared ownership, cycle breaking | Shared responsibility |
| L2-10 | Choose an ownership model | Model selection criteria | Judgment |
| L3-1 | Partially constructed objects | Failed ctors, member unwinding | Half-built objects |
| L3-2 | Member init and cleanup order | `init` order = declaration order | Order contracts |
| L3-3 | Leaks during construction | Raw grabs before throws leak | Own before you throw |
| L3-4 | Destructors, `noexcept`, termination | Throwing dtors terminate | Cleanup must not throw |
| L3-5 | Fallible close operations | Close that can fail | Report, don't hide |
| L3-6 | Borrowers and dangling references | Dangling borrows | Borrows need live owners |
| L3-7 | Temporary lifetimes, reference traps | Lifetime extension limits | Short lives |
| L3-8 | Cleanup versus rollback | Resource safety vs state rollback | Cleanup isn't undo |
| L3-9 | Basic, strong, nonthrowing guarantees | Exception guarantee levels | Promise levels |
| L3-10 | RAII boundaries | Termination, external effects | What RAII can't do |
| L4-1 | Move semantics, `std::move` | Rvalue refs, ownership transfer | Passing the torch |
| L4-2 | Move construction | Move ctor contracts | Transfer at birth |
| L4-3 | Move assignment, replacement | Release-old-then-take | Clean before taking |
| L4-4 | Moved-from contracts | Valid-but-unspecified state | Leave it usable |
| L4-5 | Self-move behavior | Self-assignment safety | Defend against yourself |
| L4-6 | Rule of Five vs Zero | Custom vs composed ownership | Prefer zero |
| L4-7 | `noexcept` moves, containers | Move/noexcept container effects | Performance contracts |
| L4-8 | Prepare-and-commit safety | Strong guarantee pattern | Commit points |
| L4-9 | Lock scope, concurrency limits | Ownership across threads | Ownership has edges |
| L4-10 | Interview case (record index) | Integrated ownership design | Full defense |
| P-1 | Trace lifetimes | Destruction order traces | Order proof |
| P-2 | Implement a guard | Scope-bound guard | Your first owner |
| P-3 | Handle acquisition failure | Throwing factories, empty states | No zombies |
| P-4 | Repair partial construction | Two-resource owners | Own before throwing |
| P-5 | Prevent duplicate ownership | Noncopyable, single release | Exactly once |
| P-6 | Wrap a C handle | Custom deleter adapter | C boundaries |
| P-7 | Implement move construction | Transfer + empty source | Move birth |
| P-8 | Implement move assignment | Self-move, old cleanup | Move replace |
| P-9 | Repair shared cycles | `weak_ptr` cycle breaking | Cycles need weak links |
| P-10 | Exception-safe record/index | Strong-guarantee update | Transactional thinking |

## Topic 12 — Copy & Move (`copy-move`) — PROPOSAL

Prerequisites: `reading-primer`, `oop-thinking`, `encapsulation`, `constructors`; RAII ownership ideas enter at L3–L4 only, never L1–L2. Existing L1 units: photocopy versus shared notebook, handing over keys (`std::move`).

Coverage (researched 2026-09-08): LearnCpp class-and-member ramp into copy and move semantics; GFG orders copying after construction as the duplication step; cppreference copy-constructor and move-constructor pages; Guidelines ownership rules applied at L3–L4 only.

Sources: https://www.learncpp.com/cpp-tutorial/introduction-to-smart-pointers-move-semantics/ · https://en.cppreference.com/w/cpp/memory/unique_ptr · https://en.cppreference.com/w/cpp/memory/shared_ptr · https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#r11-avoid-calling-new-and-delete-explicitly · https://www.geeksforgeeks.org/cpp/object-oriented-programming-in-cpp/

| number | Unit few-words title | C++ concept | OOP concept |
|---|---|---|---|
| L1-1 | Photocopy versus house | copy meaning question | what duplication shares |
| L1-2 | Twin pages | independent copy idea | separate pages |
| L1-3 | Two covers, one notebook | shallow sharing trap | secretly shared pages |
| L1-4 | Plain boxes twin fine | member-by-member default | simple boxes copy safely |
| L1-5 | Handing over keys | move purpose | stuff changes hands |
| L1-6 | Empty but harmless | moved-from shell state | old shell sits empty |
| L1-7 | Keep, twin, hand over | copy versus move trio | two complete versus handover |
| L1-8 | Text twins | std::string copy | independent text twins |
| L1-9 | Text hands over | std::move on string | cheap handover |
| L1-10 | Ask before duplicating | copy meaning question | say which you mean |
| L2-1 | Trace text twin | string copy reading | two complete texts |
| L2-2 | Trace handed text | moved string state | emptied donor shell |
| L2-3 | Trace plain box copy | member-wise copy trace | each part twinned |
| L2-4 | Read const source | const copy source | borrowing to twin |
| L2-5 | Trace two twins apart | copy independence | edits do not cross |
| L2-6 | Read handover mark | std::move marker reading | marked for handover |
| L2-7 | Trace build from twin | copy construction call | twin at birth |
| L2-8 | Trace replace by twin | copy assignment call | twin after birth |
| L2-9 | Trace replace by handover | move assignment call | handover after birth |
| L2-10 | Trace returned text | return value handover | cheap trip home |
| L3-1 | Shared pages scribble | shallow copy fault | secretly shared resource |
| L3-2 | Double cleanup crash | double-delete fault | two managers, one resource |
| L3-3 | Original edits copy | aliasing after shallow copy | corrupted twin |
| L3-4 | Used after handover | use-after-move fault | emptied shell reuse |
| L3-5 | Handover never happened | missing std::move diagnosis | accidental twin cost |
| L3-6 | Self twin fault | self-assignment fault | twinning onto itself |
| L3-7 | Donor left full | move leaving donor uncleared | keys never surrendered |
| L3-8 | Const blocks handover | const source forces copy | frozen donor cannot hand over |
| L3-9 | Leaked twin pages | deep copy release fault | forgotten release |
| L3-10 | Implicit twin surprise | implicit copy on pass-by-value | hidden duplication |
| L4-1 | Twin or hand over | copy versus move cost | duplication versus transfer |
| L4-2 | Forbid the twin | deleted copy choice | non-shareable design |
| L4-3 | Forbid the handover | deleted move choice | pinned-down design |
| L4-4 | Take the default twin | defaulted copy and move | compiler-written duplication |
| L4-5 | Three or five together | rule-of-three and five scope | matched special members |
| L4-6 | Zero by design | rule-of-zero idea | later holders take over (labeled next step) |
| L4-7 | Borrow or take | const-ref versus by-value params | borrowing versus receiving |
| L4-8 | Promise the handover | noexcept move idea | handover that cannot fail |
| L4-9 | Donor stays valid | moved-from validity contract | empty but usable shell |
| L4-10 | Share or twin policy | deep versus shared handling | one page set or two |
| P-1 | Twin text | Write one file copying one string into another, printing both to prove independence | independent twins |
| P-2 | Handed text | Write one file moving one string into another with std::move, printing the receiver and the emptied donor size | handover proof |
| P-3 | Plain box twin | Write one file with a plain ScoreBox struct of two ints, copying it, printing both | safe simple twin |
| P-4 | Apart edits | Write one file copying a string then changing the copy, printing both to show edits do not cross | separate pages |
| P-5 | Twin at birth | Write one file with a labeled copy constructor printing twinned, copying once, printing both values | twin at birth |
| P-6 | Handover at birth | Write one file with a labeled move constructor printing handed over, moving once, printing receiver plus donor emptiness | handover at birth |
| P-7 | Twin after birth | Write one file with copy assignment between two live objects, printing before and after | twin after birth |
| P-8 | Handover after birth | Write one file with move assignment between two live objects, printing receiver and emptied donor | handover after birth |
| P-9 | Self twin guard | Repair one file whose copy assignment breaks on self-twin, adding a self check, printing the safe result | careful twinning |
| P-10 | Stale shell fix | Repair one file that reads a moved-from string, ordering the print before the move, printing both states | respecting handover |

## Topic 13 — Inheritance (`inheritance`) — PROPOSAL

Prerequisites: `reading-primer`, `oop-thinking`, `encapsulation`, `constructors`. Existing L1 units: car-is-a-vehicle (base/derived reuse), base-and-derived syntax (`: public`).

Coverage (researched 2026-09-08): LearnCpp basic inheritance plus construction/destruction order of derived classes; GFG orders inheritance after classes/constructors/encapsulation as the first reuse pillar; cppreference derived class; Guidelines C.120–C.129 (class hierarchies).

Sources: https://www.learncpp.com/cpp-tutorial/basic-inheritance-in-c/ · https://www.learncpp.com/cpp-tutorial/introduction-to-object-oriented-programming/ · https://www.learncpp.com/cpp-tutorial/function-parameters-and-arguments/ · https://en.cppreference.com/w/cpp/language/derived_class · https://en.cppreference.com/w/cpp/language/member_functions · https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines

| number | Unit few-words title | C++ concept | OOP concept |
|---|---|---|---|
| L1-1 | Car is a vehicle | base and derived classes | reuse by family |
| L1-2 | Shared design once | base holds common members | write once, reuse many |
| L1-3 | Child adds extras | derived adds new members | specialization |
| L1-4 | Colon public note | public inheritance syntax | is-a relationship |
| L1-5 | Built on constructors | base constructor runs first | family construction order |
| L1-6 | Passing args upward | base-class initializer | parent built with help |
| L1-7 | Encapsulation survives | private stays private in child | boundaries inherited too |
| L1-8 | Protected middle door | protected access level | family-only sharing |
| L1-9 | Fix once, heal all | shared base repair | central maintenance |
| L1-10 | Small family trees | shallow hierarchy reading | kind-of chains |
| L2-1 | Trace rex eats | inherited member call | reused behavior |
| L2-2 | Trace build order | base then derived construction | parents built first |
| L2-3 | Trace teardown order | derived then base destruction | children leave first |
| L2-4 | Read the colon line | inheritance declaration reading | naming the parent |
| L2-5 | Trace arg passing | base initializer arguments | feeding the parent |
| L2-6 | Read protected use | protected member in derived | family-only access |
| L2-7 | Trace default chain | implicit default base construction | automatic parent setup |
| L2-8 | Read member lookup | inherited name resolution | finding shared pieces |
| L2-9 | Trace two children | sibling reuse of one base | one design, two extras |
| L2-10 | Read the is-a test | substitutability reading | child stands in for parent |
| L3-1 | Cut down to Animal | object slicing diagnosis | lost extras on copy |
| L3-2 | Hidden, not replaced | name hiding in derived | accidental shadowing |
| L3-3 | Two grandmas | diamond duplication | repeated grandparent |
| L3-4 | Locked parent room | private member access fault | encapsulation respected |
| L3-5 | Missing parent args | no matching base constructor | unbuilt foundation |
| L3-6 | Private family | private inheritance surprise | implemented-in-terms-of |
| L3-7 | Sliced assignment | base assignment cuts extras | copy keeps only the frame |
| L3-8 | Forgotten initializer | default base silently used | implicit parent setup |
| L3-9 | Protected leak | protected data mutated widely | family trust abused |
| L3-10 | Deep tower wobbles | over-deep hierarchy fault | brittle chains |
| L4-1 | Reuse versus own | inheritance versus composition | has-a versus is-a |
| L4-2 | Shallow wins | hierarchy depth tradeoff | flat over tall |
| L4-3 | Protected versus private | member access design | trust radius choice |
| L4-4 | Fragile parent | fragile base class risk | edits ripple downward |
| L4-5 | Public or private | inheritance access choice | interface versus reuse |
| L4-6 | When to stop deriving | hierarchy size judgment | reuse without tangles |
| L4-7 | Share behavior how | base code versus helpers | where shared logic lives |
| L4-8 | Constructor coupling | base constructor dependence | children tied to parents |
| L4-9 | Diamond strategy | virtual base versus redesign | one grandparent, one copy |
| L4-10 | Family or toolbox | pillars versus utilities | modeling kinds, not steps |
| P-1 | Dog eats and barks | Write one file with Animal eating and Dog barking, call both on a Dog and print | shared plus new |
| P-2 | Savings earns | Write one file with Account balance and SavingsAccount interest, print both values | specialization |
| P-3 | Build order proof | Write one file printing messages from base then derived constructors, run and show the order | parents built first |
| P-4 | Teardown proof | Write one file printing messages from derived then base destructors at scope exit | children leave first |
| P-5 | Feed the parent | Write one file passing a name argument up to the base constructor, print the stored name | parent built with help |
| P-6 | Protected tally | Write one file with a protected count bumped by a derived method, print the result | family-only sharing |
| P-7 | Two siblings | Write one file with two derived classes sharing one base, print each sibling's extra | one design, two extras |
| P-8 | Fix the lockout | Repair one file where the child touches a private base member, using a protected accessor, print the value | respecting boundaries |
| P-9 | Show the slicing | Write one file copying a Dog into an Animal variable and printing what survives, with the lost call kept as a comment | lost extras on copy |
| P-10 | Name the hider | Repair one file where a derived function hides the base overload, restoring both calls with a using-declaration, print both | unshadowing the parent |

## Topic 14 — Polymorphism (`polymorphism`) — PROPOSAL

Prerequisites: all of topic 06 plus `inheritance` (L1-level use: base/derived families). Base references (`const T&`) come from RAII-era parameter passing; virtual dispatch is taught here, never assumed earlier. Existing L1 units: one-remote-many-TVs (one interface, many behaviors), two-magic-words (`virtual`, `override`).

Coverage (researched 2026-09-08): LearnCpp virtual functions plus virtual destructors and the override specifier; GFG orders polymorphism after inheritance as the second pillar; cppreference virtual functions; Guidelines C.128, C.127.

Sources: https://www.learncpp.com/cpp-tutorial/virtual-functions/ · https://www.learncpp.com/cpp-tutorial/function-parameters-and-arguments/ · https://en.cppreference.com/w/cpp/language/virtual · https://en.cppreference.com/w/cpp/language/derived_class · https://en.cppreference.com/w/cpp/language/member_functions · https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines

| number | Unit few-words title | C++ concept | OOP concept |
|---|---|---|---|
| L1-1 | One remote, many TVs | one interface, many behaviors | runtime choice |
| L1-2 | Choice at showtime | virtual function basics | late binding idea |
| L1-3 | Compiler double-check | override specifier | checked replacement |
| L1-4 | Keep the object whole | base reference dispatch | reference preserves kind |
| L1-5 | Pointer path | base pointer dispatch | handle to any kind |
| L1-6 | Locked in early | non-virtual call binding | early choice |
| L1-7 | New kinds just work | open extension via virtuals | add without editing |
| L1-8 | Copy cuts the kind | slicing kills dispatch | copies lose behavior |
| L1-9 | Clean endings | virtual destructor idea | safe teardown by kind |
| L1-10 | Same pet, any animal | single function, many kinds | uniform interface |
| L2-1 | Trace pet the Dog | virtual call through reference | real kind answers |
| L2-2 | Trace pointer call | virtual call through pointer | handle keeps the kind |
| L2-3 | Read the override tag | override match reading | confirmed replacement |
| L2-4 | Trace the early call | non-virtual base call | locked-in behavior |
| L2-5 | Read const matching | const-qualified override | matching the promise |
| L2-6 | Trace the new Parrot | added derived just works | extension without edits |
| L2-7 | Read the destructor mark | virtual destructor reading | teardown by real kind |
| L2-8 | Trace two animals | same call, two behaviors | one door, many rooms |
| L2-9 | Read the base promise | virtual declaration in base | showtime choice offered |
| L2-10 | Trace reference rebind | many kinds through one handle | kind travels with object |
| L3-1 | Copy cut the bark | slicing destroys dispatch | cut-down object |
| L3-2 | Forgot the magic word | missing virtual fault | always the base answer |
| L3-3 | Almost matching | signature mismatch without override | silent new function |
| L3-4 | Hiding, not overriding | name hiding versus override | shadowed action |
| L3-5 | Wrong teardown | non-virtual destructor fault | partial cleanup |
| L3-6 | By value, always base | pass-by-value dispatch loss | copies answer generically |
| L3-7 | Const clash | const mismatch blocks override | promise must match |
| L3-8 | Diamond doubles | duplicated base subobject | two copies of grandma |
| L3-9 | Private virtual puzzle | access versus dispatch | callable only by friends |
| L3-10 | Default arg surprise | static binding of defaults | early choice for defaults |
| L4-1 | Price of showtime | virtual call overhead | flexibility has a cost |
| L4-2 | Values versus kinds | value semantics versus hierarchy | copy or behave |
| L4-3 | Pure promise | pure virtual interface role | must-fill-in contract |
| L4-4 | Sealed kinds | final specifier use | closing the family |
| L4-5 | Template or virtual | static versus dynamic choice | compile time versus run time |
| L4-6 | Hole or whole design | abstract base granularity | contract sizing |
| L4-7 | Who owns the kind | lifetime across handles | keeping objects alive |
| L4-8 | Test many kinds | testing polymorphic code | behavior per kind |
| L4-9 | Call back safely | downcasting judgment | asking for the real kind |
| L4-10 | One door, right room | interface stability | callers untouched by kinds |
| P-1 | Woof through a reference | Write one file with Animal speak and Dog speak override, call through a const reference and print | real kind answers |
| P-2 | Meow joins in | Write one file adding Cat beside Dog, run one pet function on both and print each sound | one door, many rooms |
| P-3 | Prove the showtime | Write one file with virtual and one file variant without, print which version answers in each | late versus early choice |
| P-4 | Pointer evening | Write one file calling speak through a base pointer to a derived object, print the result | handle keeps the kind |
| P-5 | Catch the typo | Repair one file whose override misspells the base name, letting the compiler flag it, then fix and print | checked replacement |
| P-6 | Slicing demo | Write one file passing a Dog by value versus by reference, print both sounds showing the value copy answering generically | copies lose behavior |
| P-7 | Clean teardown | Write one file with a virtual destructor printing per-kind cleanup, delete through a base pointer and show both messages | safe teardown by kind |
| P-8 | Const-correct choir | Write one file with const speak overrides in two derived classes, call through a const reference and print both | matching the promise |
| P-9 | Sealed kind | Write one file marking a derived class final and showing a further derivation refused, keeping the rejected line as a comment | closing the family |
| P-10 | Pure promise | Write one file with a pure virtual voice and two derived voices, call both through references and print | must-fill-in contract |

## Topic 15 — Interfaces (`interfaces`) — PROPOSAL

Prerequisites: `reading-primer`, `oop-thinking`, `encapsulation`, `constructors`, `raii`, `copy-move`, `inheritance`, `polymorphism`. Existing L1 units: wall socket (pure virtual `= 0` contract), unbuildable blueprint (`Shape s;` refused).

Coverage (proposal scope, mirrors lesson 08): LearnCpp pure virtual functions, abstract base classes and interface classes; cppreference abstract classes; GFG orders interfaces after the inheritance and polymorphism pillars; Guidelines I.25.

Sources: https://www.learncpp.com/cpp-tutorial/pure-virtual-functions-abstract-base-classes-and-interface-classes/ · https://en.cppreference.com/w/cpp/language/abstract_class · https://www.geeksforgeeks.org/cpp/object-oriented-programming-in-cpp/ · https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#i25-prefer-empty-abstract-classes-as-interfaces-to-class-hierarchies · https://en.cppreference.com/w/cpp/language/member_functions · https://www.learncpp.com/cpp-tutorial/const-class-objects-and-const-member-functions

| number | Unit few-words title | C++ concept | OOP concept |
|---|---|---|---|
| L1-1 | Wall socket idea | interface as contract | promises before wiring |
| L1-2 | No body here | pure virtual `= 0` | saying what, not how |
| L1-3 | Blueprint only | abstract class defined | socket, not plug |
| L1-4 | Cannot buy plug | abstract instantiation refused | compiler guards the promise |
| L1-5 | Fill every blank | implementing pure virtuals | plugs honor the socket |
| L1-6 | Concrete means complete | concrete class | buildable plug |
| L1-7 | Circle keeps promise | override of area | each plug its own wiring |
| L1-8 | Second plug joins | adding Rectangle | new kinds, same socket |
| L1-9 | Use through socket | base handle to derived | one face, many plugs |
| L1-10 | Socket drawer | interface use cases | design to the sketch |
| L2-1 | Trace area via socket | virtual dispatch through base | promised behavior runs |
| L2-2 | Read the `= 0` line | pure specifier reading | spotting the contract |
| L2-3 | Read override tag | override correctness | wiring matches promise |
| L2-4 | Trace two plugs | two implementations dispatch | same call, own wiring |
| L2-5 | Read abstract chain | intermediate abstract class | unfinished middle floor |
| L2-6 | Trace const promise | const pure virtual | read-only contract |
| L2-7 | Read destructor line | virtual destructor need | safe cleanup by socket |
| L2-8 | Trace handle rebinding | base pointer reseat | one handle, many plugs |
| L2-9 | Read pure with body | pure virtual with definition | default wiring, still abstract |
| L2-10 | Trace who builds | concrete versus abstract objects | buildable check |
| L3-1 | Built the blueprint | instantiating abstract class | compiler refusal reading |
| L3-2 | Forgotten wiring | unimplemented pure virtual | plug missing a pin |
| L3-3 | Signature drift | override mismatch fault | near-miss promise |
| L3-4 | Hidden promise | name hiding in derived | shadowed contract |
| L3-5 | Deleted through socket | non-virtual destructor fault | unsafe teardown |
| L3-6 | Sliced plug | object slicing to base | plug sheared to socket |
| L3-7 | Const drift | const mismatch override fault | ticket mismatch |
| L3-8 | Fat socket | bloated interface fault | socket too many pins |
| L3-9 | Diamond socket | multiple inheritance ambiguity | two sockets, one plug |
| L3-10 | Call in birth | virtual call in constructor | wiring not ready yet |
| L4-1 | Sketch versus recipe | interfaces versus templates | run time versus compile time |
| L4-2 | Thin sockets | interface segregation sizing | sockets fit hands |
| L4-3 | Stable sketch | abstract base change cost | change ripples outward |
| L4-4 | Who owns plug | ownership of polymorphic objects | lifetime across sockets |
| L4-5 | Value or handle | reference semantics choice | plug by wire, not copy |
| L4-6 | Default wiring | pure with body versus empty | shared help, kept promise |
| L4-7 | Test behind socket | mock implementations | doubles honor contracts |
| L4-8 | Deep or flat | hierarchy depth tradeoff | drawer depth |
| L4-9 | Sockets for blanks | compile-time contracts | sketch before running |
| L4-10 | Seams for growth | extension point design | open without edits |
| P-1 | Circle honors | Write one file with abstract Shape declaring pure virtual area and Circle implementing it, build Circle and print the area | contract kept |
| P-2 | Rectangle joins | Write one file adding Rectangle beside Circle under one Shape socket, printing both areas | new plug, same socket |
| P-3 | Refused blueprint | Write one file proving a Shape object refuses to build (kept as a comment) while Circle builds and prints its area | blueprint stays unbuilt |
| P-4 | Two plugs one socket | Write one file using one base handle to a Circle and then a Rectangle, printing each area in turn | one face, many plugs |
| P-5 | Const promise | Write one file with a const pure virtual area called through a const handle, printing the result | read-only contract |
| P-6 | Second contract | Write one file with two pure virtuals area and label, implement both in Circle, print the label and the area | wider promise |
| P-7 | Default wiring | Write one file giving a pure virtual a fallback body that the derived override calls, printing the combined result | shared help, kept promise |
| P-8 | Virtual farewell | Write one file with a virtual destructor printing its line, destroying a Circle through a base pointer, printing the order | safe teardown |
| P-9 | Unfinished middle | Write one file with an intermediate abstract class adding a second pure virtual, a concrete class filling both, printing both results | middle floor unfinished |
| P-10 | Third shape free | Add a Triangle to one Shape hierarchy file without touching existing shapes, printing all three areas | open for extension |

## Topic 16 — Operators (`operators`) — PROPOSAL

Prerequisites: all of topic 08 plus `interfaces` (L1-level use: `area()`-style contracts) and `copy-move` (L1-level use: values that travel), with basic `const` from `reading-primer`. Existing L1 units: nickname `+` (`Money` plus), honest `==`.

Coverage (proposal scope, mirrors lesson 09): LearnCpp overloading arithmetic operators with friend functions; cppreference operators; GFG orders operators with functions inside classes; Guidelines Con.2, Con.3.

Sources: https://en.cppreference.com/w/cpp/language/operators · https://www.learncpp.com/cpp-tutorial/overloading-the-arithmetic-operators-using-friend-functions/ · https://www.geeksforgeeks.org/cpp/object-oriented-programming-in-cpp/ · https://www.learncpp.com/cpp-tutorial/const-class-objects-and-const-member-functions · https://en.cppreference.com/w/cpp/language/member_functions · https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#con2-by-default-make-member-functions-const

| number | Unit few-words title | C++ concept | OOP concept |
|---|---|---|---|
| L1-1 | Nicknames for functions | operator overloading idea | types act like built-ins |
| L1-2 | Wallet plus wallet | free function operator+ | combining values |
| L1-3 | Honest nickname | meaning preservation rule | no surprise symbols |
| L1-4 | Wallet equals wallet | operator== comparison | equality promise |
| L1-5 | Two operands | arity and operands | values operators act on |
| L1-6 | Teaching old tricks | overload versus built-in | new type, known sign |
| L1-7 | Member or free hand | member versus non-member | where wiring lives |
| L1-8 | Borrowing privates | friend access need | trusted outside help |
| L1-9 | Printing wallets | stream insertion `<<` | showing the value |
| L1-10 | Order the prices | operator< ordering | sorting promise |
| L2-1 | Trace wallet plus | operator+ call and return | combined value travels |
| L2-2 | Trace wallet equals | operator== result | equality decides the branch |
| L2-3 | Read the friend line | friend declaration reading | trusted helper badge |
| L2-4 | Trace member top-up | compound += member | wallet updates itself |
| L2-5 | Trace print chain | chained `<<` return | stream passes along |
| L2-6 | Read const operands | const reference parameters | borrow without altering |
| L2-7 | Trace left versus right | member versus free lookup | who answers the sign |
| L2-8 | Trace unequal pair | `!=` in terms of `==` | opposite answers agree |
| L2-9 | Read the return trip | return by value | fresh wallet travels back |
| L2-10 | Trace ordering pick | operator< in a choice | cheaper wallet wins |
| L3-1 | Plus secretly multiplies | dishonest meaning fault | nickname that lies |
| L3-2 | Eaten wallet | operand mutation fault | combining should not consume |
| L3-3 | Member print fails | stream left-operand fault | printer must stand outside |
| L3-4 | Borrowed reference dangles | returning local reference | handing back ashes |
| L3-5 | Unequal agrees wrong | inconsistent `==` and `!=` | promises contradict |
| L3-6 | Copy on every hello | missing const reference | borrowing with photocopies |
| L3-7 | Ambiguous plus | overload ambiguity fault | two hands grab the sign |
| L3-8 | One-sided coins | member blocks swapped order | only right side converts |
| L3-9 | Assignment tangles | self-assignment fault | wallet pays itself |
| L3-10 | Silent conversion chaos | implicit conversion overloads | strangers answer the sign |
| L4-1 | Member or free | operator placement tradeoff | symmetry versus privacy |
| L4-2 | Friend or getter | access design choice | trust versus exposure |
| L4-3 | Hidden helpers | hidden friend idiom | friends only for neighbors |
| L4-4 | Symmetric coins | two-sided conversion | both orders work |
| L4-5 | Canonical pairs | `+` from `+=` reuse | one wiring, two signs |
| L4-6 | Compare bundle | comparison family consistency | equal, ordered, agreed |
| L4-7 | Print outside | stream ops as free functions | showing needs no seat |
| L4-8 | Honest surprises ban | least-astonishment rule | nicknames stay friendly |
| L4-9 | Move through math | value flow in chaining | results travel cheap |
| L4-10 | Few signs only | minimal overload set | small honest vocabulary |
| P-1 | Add wallets | Write one file with a free operator+ combining two Money values, printing the summed amount | combining values |
| P-2 | Compare wallets | Write one file with operator== on Money, printing the true case and the false case | equality promise |
| P-3 | Order prices | Write one file with operator< on Money, printing which of two wallets costs less | sorting promise |
| P-4 | Print wallet | Write one file with a free operator<< printing a Money amount, chaining two prints in one line | showing the value |
| P-5 | Trusted printer | Write one file with a friend operator<< reading a private amount, printing the wallet | trusted outside help |
| P-6 | Top-up in place | Write one file with member operator+= adding into the wallet itself, printing before and after | wallet updates itself |
| P-7 | Honest fix | Repair one file where operator+ secretly multiplies, restoring addition and printing the corrected sum | nickname stays honest |
| P-8 | Chain the change | Write one file computing (a + b) + c across three wallets, printing the running and final totals | results travel on |
| P-9 | Unequal pair | Write one file defining operator!= through operator==, printing both the equal and unequal verdicts | promises agree |
| P-10 | Symmetric coins | Write one file where coin plus wallet and wallet plus coin both compile through one free operator+, printing both sums | both orders work |

## Topic 17 — Templates & Concepts (`templates-concepts`) — PROPOSAL

Prerequisites: `reading-primer`, `oop-thinking`, `encapsulation`, `constructors`, `raii`, `copy-move`, `inheritance`, `polymorphism`, `interfaces`, `operators`. Existing L1 units: recipe-with-blanks (`bigger`), house-rules (`Comparable`).

Coverage (researched 2026-09-08): LearnCpp ch. 11 function templates (11.6) + instantiation (11.7), ch. 13 class templates (13.13); GFG orders templates after the OOP pillars as advanced reuse (class → object → pillars → templates); cppreference language templates / function templates / constraints-and-concepts plus standard concepts library; Guidelines T.1, T.2, T.10, T.11, I.9.

Sources: https://www.learncpp.com/cpp-tutorial/function-templates/ · https://www.learncpp.com/cpp-tutorial/function-template-instantiation/ · https://www.learncpp.com/cpp-tutorial/class-templates · https://en.cppreference.com/w/cpp/language/templates · https://en.cppreference.com/w/cpp/language/constraints · https://en.cppreference.com/w/cpp/concepts · https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#t10-specify-concepts-for-all-template-arguments · https://www.geeksforgeeks.org/cpp/templates-cpp/

| number | Unit few-words title | C++ concept | OOP concept |
|---|---|---|---|
| L1-1 | One recipe, many types | function template basics | reuse without copy-paste |
| L1-2 | The blank named T | type parameter | placeholder for a family |
| L1-3 | A copy per use | implicit instantiation | one recipe serves siblings |
| L1-4 | bigger with ints | template argument deduction | same behavior, many kinds |
| L1-5 | bigger with text | deduction to std::string | objects follow the recipe |
| L1-6 | House rules idea | concept as requirement | contract before use |
| L1-7 | Clear errors early | constrained templates | rules protect callers |
| L1-8 | Class recipe | class template basics | blueprint of blueprints |
| L1-9 | Recipe vs copy-paste | generic versus duplicated code | DRY design habit |
| L1-10 | Where recipes fit | algorithms over many types | one job, many kinds |
| L2-1 | Trace bigger(3, 7) | deduction plus instantiation | predict the behavior |
| L2-2 | Trace the mixed call | deduction conflict reading | same-type rule |
| L2-3 | Read explicit angles | explicit template arguments | spelling out the blank |
| L2-4 | Read a Box of int | class template instantiation | reading a holder shape |
| L2-5 | Trace Box member use | members instantiate on use | pay for what you use |
| L2-6 | Read the default blank | default template arguments | sensible defaults |
| L2-7 | Read the value blank | nontype template parameter | value as blueprint part |
| L2-8 | Trace two blanks | multiple type parameters | pairs that travel together |
| L2-9 | Read a requires line | simple requires-clause | rule written on the recipe |
| L2-10 | Read a standard rule | standard concept std::integral | shared vocabulary rules |
| L3-1 | Pages of gibberish | unconstrained error diagnosis | user-facing failure |
| L3-2 | Mixed call refused | deduction clash int and double | promise spelled too loosely |
| L3-3 | Missing typename | dependent names in templates | hidden coupling |
| L3-4 | Recipe hidden in cpp | separate compilation failure | exposing the recipe |
| L3-5 | Overload or specialize | function overload choice | surprising dispatch |
| L3-6 | Conversion ignored | deduction skips conversions | strict blanks |
| L3-7 | Rule too narrow | over-constraining callers | rejecting valid substitutes |
| L3-8 | Rule too wide | under-constraining, late errors | weak contract |
| L3-9 | Static per copy | statics per instantiation | shared-state surprise |
| L3-10 | Heavy shelf | code bloat diagnosis | one recipe, many copies |
| L4-1 | Concepts versus auto | constrained versus plain generics | contract strictness |
| L4-2 | Recipes versus virtuals | static versus dynamic polymorphism | compile time versus run time |
| L4-3 | Header-only price | compile time and distribution | convenience versus build time |
| L4-4 | Stable walls | template ABI exposure | stable sketch versus fast recipe |
| L4-5 | requires versus SFINAE | modern constraint style | readable rules |
| L4-6 | Specialize or overload | customization point choice | extension without edits |
| L4-7 | Branches at compile time | if constexpr paths | one recipe, typed paths |
| L4-8 | Small rules | minimal concept requirements | small focused contracts |
| L4-9 | Erasure price | type erasure versus templates | uniformity cost |
| L4-10 | CRTP versus virtuals | static interface reuse | reuse without run-time cost |
| P-1 | bigger thrice | Write one file with template bigger, call with int, double, string, print all three results | one recipe, three kinds |
| P-2 | Swap recipe | Write one file with template swap2 exchanging two same-type values, print before and after | symmetric behavior |
| P-3 | Box holder | Write one file with class template Box holding one value with set and get, hold int then string, print both | holder abstraction |
| P-4 | Travelling pair | Write one file with two-parameter template Pair printing both slots, instantiate int with string | paired responsibilities |
| P-5 | Spelled-out double | Write one file calling a template with explicit angle list on an int argument, print the result | explicit contract |
| P-6 | Three-slot tray | Write one file with class template Tray3 holding three same-type slots with set and get, print each slot | fixed-shape holder |
| P-7 | Comparable gate | Write one file with concept Comparable constraining bigger, compile with int and with string | rule-guarded reuse |
| P-8 | Integrals only | Write one file with std::integral-constrained doubling template, call with int and print, keep a rejected string call as a comment | shared standard rules |
| P-9 | Fix the clash | Repair a file whose mixed int and double call fails, once with explicit angles and once with same-type variables, print both | diagnosing deduction |
| P-10 | Countdown rule | Write one file with std::integral-constrained recursive countdown printing 3 to 1 | constrained behavior |

## Topic 18 — Smart Pointers (`smart-pointers`) — PROPOSAL

Prerequisites: all of topic 10 plus `templates-concepts` (L1-level use: one recipe serving many types). Existing L1 units: leash that cleans (`unique_ptr`), sharing nicely (`shared_ptr`, `make_shared`).

Coverage (researched 2026-09-08): LearnCpp ch. 22 smart pointers intro (22.1), `unique_ptr` (22.5), `shared_ptr` (22.6); GFG places smart pointers after pointers and dynamic memory as the safe-ownership step; cppreference `unique_ptr` / `shared_ptr` / `weak_ptr`; Guidelines R.11, R.12, R.30, R.5, F.7.

Sources: https://www.learncpp.com/cpp-tutorial/introduction-to-smart-pointers-move-semantics/ · https://www.learncpp.com/cpp-tutorial/stdunique_ptr/ · https://www.learncpp.com/cpp-tutorial/stdshared_ptr/ · https://en.cppreference.com/w/cpp/memory/unique_ptr · https://en.cppreference.com/w/cpp/memory/shared_ptr · https://en.cppreference.com/w/cpp/memory/weak_ptr · https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#r11-avoid-calling-new-and-delete-explicitly · https://www.geeksforgeeks.org/cpp/smart-pointers-cpp/

| number | Unit few-words title | C++ concept | OOP concept |
|---|---|---|---|
| L1-1 | Leash that cleans | unique_ptr ownership | single owner cleanup |
| L1-2 | One owner rule | exclusive ownership | responsibility without sharing |
| L1-3 | The make_unique way | safe unique creation | construction discipline |
| L1-4 | Used quite normally | pointer-like access | same face, safer hands |
| L1-5 | Lamp roommates | shared_ptr co-ownership | shared responsibility |
| L1-6 | Last one out | reference counting idea | cleanup by counting |
| L1-7 | The make_shared way | safe shared creation | one call builds both |
| L1-8 | Unique first | unique-by-default guideline | simplest safe choice |
| L1-9 | No bare new | owning raw new avoided | discipline over vigilance |
| L1-10 | Borrowed peeks | raw view as observer | using without owning |
| L2-1 | Trace the scope exit | destruction at scope end | lifetime ends, cleanup runs |
| L2-2 | Trace the handoff | unique_ptr move transfer | ownership handoff |
| L2-3 | Read the count | shared use_count tracing | counting roommates |
| L2-4 | Trace the shared copy | shared_ptr copy semantics | sharing the handle |
| L2-5 | Read reset | reset reseats or releases | changing the leash |
| L2-6 | Read the weak peek | weak_ptr lock usage | borrowing without voting |
| L2-7 | Trace the member owner | unique_ptr member cleanup | part dies with whole |
| L2-8 | Read factory return | returning unique_ptr | handing over ownership |
| L2-9 | Read get peek | non-owning raw view | look but do not keep |
| L2-10 | Trace the borrower | pass handle by const reference | borrowing the leash |
| L3-1 | Two leashes, one dog | double ownership fault | broken single-owner rule |
| L3-2 | Copy refused | unique_ptr copy deleted | exclusive means exclusive |
| L3-3 | Cycle never frees | shared_ptr cyclic leak | mutual grip deadlock |
| L3-4 | Kept peek dangles | dangling observer fault | use after cleanup |
| L3-5 | Deleted by hand | manual delete of managed object | double cleanup |
| L3-6 | Reset under borrowers | peek invalidation on reset | pulling the lamp plug |
| L3-7 | This owned twice | one control block rule | single source of truth |
| L3-8 | Scattered news | prefer make functions | single-call creation |
| L3-9 | Escaped peek | observer outliving owner | lifetime shorter than use |
| L3-10 | Mismatched cleanup | new versus new array forms | matched cleanup pairs |
| L4-1 | Cost of sharing | atomic counting overhead | paying only for sharing |
| L4-2 | Weak breaks cycles | weak_ptr design role | observe without owning |
| L4-3 | Longer hold | make_shared memory retention | one call, longer hold |
| L4-4 | Passing handles | smart pointer parameters | borrow versus take over |
| L4-5 | Odd cleanups | custom deleters | cleanup with a twist |
| L4-6 | Owned arrays | unique_ptr array form | sized cleanup |
| L4-7 | Sharing lines | count versus object thread safety | what counting guards |
| L4-8 | Weak versus raw peeks | lifetime-aware observers | safe newsletter lists |
| L4-9 | Aliasing niche | aliasing constructor use | view with kept ownership |
| L4-10 | Pieces of self | shared_from_this design | handing out self safely |
| P-1 | Dog on a leash | Write one file making a unique_ptr Dog that speaks, with the destructor printing proof of automatic cleanup | single-owner lifetime |
| P-2 | Handoff walk | Write one file moving a unique_ptr between two owners, printing which owner holds it via bool conversion | ownership transfer |
| P-3 | Roommate count | Write one file sharing one Dog through copied handles, printing use_count across nested scopes | shared responsibility |
| P-4 | Lamp watcher | Write one file with a weak_ptr peek, printing expired before and after reset, locking once to use it | observing without owning |
| P-5 | Kennel order | Write one file with a struct holding a unique_ptr member, printing messages that prove member cleanup order | composition cleanup |
| P-6 | Dog factory | Write one file with a function returning a unique_ptr Dog, caller prints its name, no delete anywhere | creation discipline |
| P-7 | Announced release | Write one file with a unique_ptr custom deleter printing released, triggered by scope exit | pluggable cleanup |
| P-8 | Borrow, do not take | Write one file with a function taking a const Dog reference printing its name, called on a uniquely owned Dog | borrowing over owning |
| P-9 | Broken ring | Write one file with two structs linked shared one way and weak the other, destructor prints proving full cleanup | cycle-aware design |
| P-10 | Single the leash | Repair one file where two unique_ptr objects own one raw pointer, using move transfer, compiling clean | exclusive ownership |

## Topic 19 — Const Safety (`const-safety`) — PROPOSAL

Prerequisites: all of topic 11 plus `smart-pointers` (L1-level use: owning handles). Basic `const` comes from `reading-primer`; const member functions are taught here, never assumed earlier.

Coverage (researched 2026-09-08): LearnCpp const and symbolic constants plus const class objects and member functions (14.4); GFG orders const with keywords and qualifiers before classes use it; cppreference cv qualifiers and member functions; Guidelines Con.1, Con.2, Con.3, F.16.

Sources: https://www.learncpp.com/cpp-tutorial/const-constexpr-and-symbolic-constants/ · https://www.learncpp.com/cpp-tutorial/const-class-objects-and-const-member-functions · https://en.cppreference.com/w/cpp/language/cv · https://en.cppreference.com/w/cpp/language/member_functions · https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#con2-by-default-make-member-functions-const · https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#con3-by-default-pass-pointers-and-references-to-consts · https://www.geeksforgeeks.org/cpp/const-keyword-in-cpp/

| number | Unit few-words title | C++ concept | OOP concept |
|---|---|---|---|
| L1-1 | Museum glass | const objects | promise not to change |
| L1-2 | Glass for borrowers | const reference parameters | borrow without altering |
| L1-3 | Copies saved | big argument borrowing | efficiency with safety |
| L1-4 | Promises on methods | const member functions | read-only behavior |
| L1-5 | Ticket to const | const objects call const | capability by label |
| L1-6 | Frozen locals | const local variables | decide then freeze |
| L1-7 | Refused, not warned | compile-time enforcement | guard that blocks |
| L1-8 | Glass over text | const string reference reading | safe text handling |
| L1-9 | Label the readers | const-by-default habit | visible safety |
| L1-10 | Sticky promise | const propagation idea | promise travels inward |
| L2-1 | Trace the borrowed text | const reference binding | borrowing text |
| L2-2 | Trace ticket check | const object dispatch | ticket checked at call |
| L2-3 | Read the door pair | const and non-const overloads | two doors, one name |
| L2-4 | Trace frozen early | constexpr values | frozen before running |
| L2-5 | Glass on target | pointer to const reading | guarded destination |
| L2-6 | Glass on arrow | const pointer reading | guarded handle |
| L2-7 | Frozen at birth | const member initialization | fixed from construction |
| L2-8 | Reading through glass | const getter overloads | safe exposure |
| L2-9 | Cheap borrowing | pass by const reference | no copy, no change |
| L2-10 | Memory under glass | mutable members | hidden helper state |
| L3-1 | Forced promise break | const_cast write fault | pledge broken by force |
| L3-2 | Backdoor getter | non-const reference leak | glass with a gap |
| L3-3 | Missing ticket | forgotten const mark | locked-out readers |
| L3-4 | Frozen parts stick | const members versus assignment | immovable internals |
| L3-5 | Wrong door | overload resolution surprise | glass door confusion |
| L3-6 | Frozen too early | constexpr overreach | promise before knowledge |
| L3-7 | Glass over ashes | const reference to dead local | lifetime shorter than view |
| L3-8 | Cheating pledge | mutable for real state | hidden mutation |
| L3-9 | Frozen cannot move | const blocking move | copying what could travel |
| L3-10 | Shallow glass | const handle, mutable target | promise stops at frame |
| L4-1 | Promises clients trust | const as interface contract | contract design |
| L4-2 | Readers share safely | const and concurrency | glass enables sharing |
| L4-3 | Honest hatches | mutable caches and mutexes | helpers behind the pledge |
| L4-4 | When frozen matters | const versus constexpr | run-time versus compile-time |
| L4-5 | Strictest freezing | consteval evaluation | guaranteed early promise |
| L4-6 | Glass through handles | deep const design | pledge across ownership |
| L4-7 | Force with proof | legitimate const_cast uses | interfacing legacy code |
| L4-8 | Pledges on blanks | const in generic code | rules for any kind |
| L4-9 | Glass without copies | std::as_const views | free read-only view |
| L4-10 | Frozen copies | value return const pitfall | help nobody with frost |
| P-1 | Print it frozen | Write one file with a const string borrowed by a print function, compile and run | read-only borrowing |
| P-2 | Counted jar | Write one file with a Jar struct and const count method, call from a const Jar and print | readable behavior |
| P-3 | Two doors | Write one file overloading a name getter const and non-const with printed tags showing which runs | capability by label |
| P-4 | Pointer trio | Write one file reading through pointer to const, const pointer, and both, printing each, with illegal writes kept as comments | guarded directions |
| P-5 | Decided total | Write one file computing a const total from two ints and printing it, with the mutation attempt kept as a comment | decide then freeze |
| P-6 | Square before running | Write one file with a constexpr square function, a static assert, and a printed call | frozen before running |
| P-7 | Honest counter | Write one file with a mutable call counter bumped inside a const method, called twice through a const reference, printing the count | visible pledge, hidden tally |
| P-8 | Sealed leak | Repair one file whose getter leaks a non-const reference into a const-correct overload pair, proving the mutation line now refuses to compile | closing the backdoor |
| P-9 | Donor emptied | Write one file moving a string member out of a non-const source object and printing the emptied donor | travelling state |
| P-10 | Const audit | Mark every read-only method const in one given small struct file so a const object compiles and prints | labelling readers |

## Topic 20 — Threads & Synchronization (`threads`) — PROPOSAL

Prerequisites: `reading-primer` through `smart-pointers` (jobs, RAII locks, shared ownership).
Coverage (researched 2026-09-08): LearnCpp-adjacent concurrency material; GFG multithreading page; cppreference thread/mutex pages. All practice deterministic (joins, disjoint work) — timing races are classified, never tested.
Sources: [cppreference — thread](https://en.cppreference.com/w/cpp/thread/thread) · [cppreference — mutex](https://en.cppreference.com/w/cpp/thread/mutex) · [GFG — multithreading](https://www.geeksforgeeks.org/cpp/multithreading-in-cpp/)

| # | Unit (few words) | C++ concept | OOP concept |
|---|---|---|---|
| L1-1 | Why threads exist | Doing two things at once | Parallel work |
| L1-2 | Launch and join | Thread birth and reunion | Start and wait |
| L1-3 | Shared data danger | Two writers, one box | Sharing is risky |
| L1-4 | Mutex idea | One-at-a-time locks | Taking turns |
| L1-5 | lock_guard recall | RAII locks (from T11) | Old tool, new job |
| L1-6 | Join before exit | Unjoined threads terminate | Always reunite |
| L1-7 | Read threaded snippets | Join-point narration | Deterministic reading |
| L1-8 | Data race idea | Unordered access chaos | Races have no winners |
| L1-9 | Deterministic vs timing | What tests can prove | Know the limits |
| L1-10 | Read any thread sketch | Full thread narration | New reading skill |
| L2-1 | Trace launch-join flow | Join-point ordering | Reunion traces |
| L2-2 | Trace locked sections | Mutex-guarded regions | Turn-taking traces |
| L2-3 | Trace disjoint work | Separate boxes per thread | Safe parallelism |
| L2-4 | Trace shared reads | Concurrent reads | Safe sharing |
| L2-5 | Predict join output | Deterministic endings | Independence |
| L2-6 | Trace guard lifetimes | Lock scope traces | Locks live in scopes |
| L2-7 | Read thread args | Reference vs value passing | What crosses over |
| L2-8 | Trace two-thread sum | Partitioned accumulation | Divided work |
| L2-9 | Read detach with care | Detached lifetimes | Letting go |
| L2-10 | Predict a threaded program | Full deterministic trace | Independence |
| L3-1 | Forgotten join | Terminate on exit | Abandoned threads |
| L3-2 | Data race diagnosis | Classify, never time-test | Races by reasoning |
| L3-3 | Detached surprises | Outliving main | Runaway threads |
| L3-4 | Locking too little | Half-guarded data | Partial turns |
| L3-5 | Deadlock idea | Two locks, opposite order | Polite gridlock |
| L3-6 | Reference args gone wrong | Dangling thread inputs | Inputs must outlive |
| L3-7 | False sharing idea | Neighbors slow down | Crowded cache lines |
| L3-8 | Join in loops | Reunion placement | Waiting right |
| L3-9 | Exception across join | Unwind past reunion | Alarms mid-flight |
| L3-10 | Copying thread objects | Uncopyable handles | Threads don't duplicate |
| L4-1 | Race vs deadlock tradeoffs | Granularity judgment | Turn-taking design |
| L4-2 | When threads help | Parallelizable work shapes | Worth-it analysis |
| L4-3 | Lock granularity | Big vs fine locks | Right-sized turns |
| L4-4 | Message passing preview | Alternatives (labeled) | Other roads (preview) |
| L4-5 | Interview: threaded trace | Live narration | Thinking in parallel |
| L4-6 | `jthread` basics | Self-joining threads | Modern reunion |
| L4-7 | atomics idea (labeled) | Lock-free preview | Beyond locks (preview) |
| L4-8 | Reviewing threaded code | Smell checklist | Nose for races |
| L4-9 | Hostile snippet reading | Adversarial thread code | Reading under pressure |
| L4-10 | Integrated threads case | Deterministic design defense | Full parallel defense |
| P-1 | Launch and join | First reunion program | Hello, threads |
| P-2 | Guard a counter | Mutex-protected increments | Taking turns |
| P-3 | Fix missing join | Reunion repair | Always reunite |
| P-4 | Disjoint slot sums | Race-free parallelism | Divided work |
| P-5 | Diagnose a race | Classify the sharing | Reason, don't time |
| P-6 | Lock scope correctly | Guard lifetime fix | Scoped turns |
| P-7 | Pass args safely | Value vs reference audit | Safe crossovers |
| P-8 | Two-lock ordering | Deadlock-free order | Ordered turns |
| P-9 | `jthread` reunion | Self-joining use | Modern threads |
| P-10 | Explain threaded code | Full narration + output | Teaching parallel |

## Topic 21 — Patterns & SOLID (`solid-patterns`) — PROPOSAL

Prerequisites: all of topic 12 plus `const-safety` (L1-level use: read-only labels). Uses `inheritance`, `polymorphism`, `interfaces` hierarchies and L1-level `templates-concepts` / `smart-pointers` vocabulary only.

Coverage (researched 2026-09-08): no single LearnCpp chapter (patterns sit above the tutorial ramp; GFG orders SOLID and patterns after all OOP pillars); Refactoring.Guru pattern catalog for names; Wikipedia SOLID for the five habits; Guidelines I.25, I.3, I.27, C.121, F.2.

Sources: https://refactoring.guru/design-patterns · https://en.wikipedia.org/wiki/SOLID · https://www.geeksforgeeks.org/cpp/object-oriented-programming-in-cpp/ · https://www.geeksforgeeks.org/system-design/solid-principle-in-programming-understand-with-real-life-examples · https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#i25-prefer-empty-abstract-classes-as-interfaces-to-class-hierarchies · https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#i3-avoid-singletons

| number | Unit few-words title | C++ concept | OOP concept |
|---|---|---|---|
| L1-1 | One job each | Single Responsibility | toaster, not tax office |
| L1-2 | Open, not rewritten | Open Closed idea | extend without editing |
| L1-3 | Swaps that fit | Liskov substitution idea | substitutes keep promises |
| L1-4 | Small plugs | Interface Segregation idea | focused sockets |
| L1-5 | Sketches first | Dependency Inversion idea | depend on abstractions |
| L1-6 | Newsletter name | Observer vocabulary | one word, whole design |
| L1-7 | Vending name | Factory vocabulary | choosing without building |
| L1-8 | One captain | Singleton vocabulary | exactly one in charge |
| L1-9 | Names beat code | patterns as vocabulary | shared design words |
| L1-10 | Greeter and logger | tiny dependency injection | greeting borrows logging |
| L2-1 | Trace the split | SRP save and greet split | one reason to change |
| L2-2 | Read shut code | OCP shape extension | extension point |
| L2-3 | Trace the swap | LSP derived substitution | promise kept in use |
| L2-4 | Read sliced plugs | segregated interfaces | clients take slices |
| L2-5 | Trace injected skill | constructor injection | borrowing skills |
| L2-6 | Read the wiring | subject observer roles | newsletter wiring |
| L2-7 | Trace the pick | factory selection | choosing behind a counter |
| L2-8 | Read swapped tactics | strategy interchange | tactics in a slot |
| L2-9 | Trace late choice | virtual dispatch reading | sketch decides late |
| L2-10 | Read one door | singleton access shape | one door, one room |
| L3-1 | Too many jobs | god class SRP fault | too many reasons to change |
| L3-2 | Edit everywhere | OCP ripple fault | change ripples outward |
| L3-3 | Lying substitute | square rectangle LSP fault | substitute that lies |
| L3-4 | Forced empties | fat interface ISP fault | methods nobody wanted |
| L3-5 | Concrete handcuffs | new inside logic DIP fault | depend on sketches |
| L3-6 | Newsletter to ghosts | observer lifetime fault | subscribers outlive subjects |
| L3-7 | Hidden shared state | singleton testability fault | global captain woes |
| L3-8 | Scattered kinds | switch dispatch fault | kind checks everywhere |
| L3-9 | Sheared tactics | object slicing fault | tactics cut to fit |
| L3-10 | Bricks in sketch | abstraction leak fault | sketch shows bricks |
| L4-1 | Bloodline or borrow | composition versus inheritance | reuse by assembly |
| L4-2 | Early or late | templates versus virtuals for OCP | recipe versus dispatch |
| L4-3 | Newsletter price | observer lifetime and order costs | managed subscriptions |
| L4-4 | Almost never | singleton tradeoff | one room, many keys |
| L4-5 | Counter needs crowd | factory complexity gate | creation behind a counter |
| L4-6 | Tactics delivery | strategy carrier choice | behavior in a slot |
| L4-7 | Walls that stand | Pimpl stable interface | hiding bricks |
| L4-8 | Plugs sized right | interface granularity | sockets fit hands |
| L4-9 | Rules as sketches | SOLID with concepts | contracts for blanks |
| L4-10 | Built for doubles | testable seams | design for substitution |
| P-1 | Split the jobs | Write one file separating Logger and Greeter structs, printing the greeting and the logged line | single responsibility |
| P-2 | Third shape free | Add a Triangle to one Shape hierarchy file without touching existing shapes, printing all areas | open for extension |
| P-3 | Swap and match | Write one file running one client against two substitute shapes, printing identical results | substitutable design |
| P-4 | Slice the plug | Split one fat Worker interface file into print and scan slices, implement one slice, print a page | focused interfaces |
| P-5 | Two loggers | Write one file injecting two different loggers into one Greeter through a reference, printing both runs | depend on sketches |
| P-6 | Morning paper | Write one file with one subject notifying two observers that each print the update | newsletter wiring |
| P-7 | Kind counter | Write one file with a factory returning an owning shape handle by name, printing the chosen kind | choosing without building |
| P-8 | Two manners | Write one file swapping two greeting tactics behind one style interface, printing both greetings | interchangeable behavior |
| P-9 | No more global | Rewrite one file replacing a global counter with an injected counter reference, printing two independent runs | explicit dependencies |
| P-10 | Leave politely | Extend one newsletter file with unsubscribe, printing the roster before and after, with a short tradeoff comment | managed subscriptions |

## Homeless concepts — proposed homes (loops, containers, exceptions)

- Loops: none of topics 10–13 owns loops; no unit above iterates, by design. One-line reasoning: iteration is a primer-level control-flow tool every later topic assumes, so its single home should be `reading-primer` (or a new pre-OOP basics topic), not a late specialty.
- Containers (e.g. `std::vector` as a taught type): none of topics 10–13 owns containers; templates merely constrains and traverses them. One-line reasoning: a container needs a home before templates uses it as the motivating example, so it belongs in a future STL-containers topic (or the primer), not inside templates itself.
- Exceptions (throw, catch, unwind semantics): none of topics 10–13 owns exceptions; smart-pointer L3 touches exception-adjacent safety only through single-call creation. One-line reasoning: throw and catch semantics must be taught once, ahead of RAII L3, as their own home — scattering them across late topics would break the one-home rule.

## Concept homes — resolved (loops, containers, exceptions)

- Loops (all forms, switch, break/continue): Topic 02 Control Flow (with `enum class` for switch choices).
- Containers, iterators, algorithms, lambdas, views: Topic 08 STL Essentials.
- Exceptions (`try`/`catch`/`throw`, standard types): Topic 09, ahead of RAII.
- Dynamic memory (`new`/`delete`, stack vs heap): Topic 10, ahead of RAII.
- File I/O basics: Topic 11 RAII (files as the motivating resource).
- Threads and synchronization: Topic 20, after smart pointers.
