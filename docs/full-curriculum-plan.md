# C++ and object-oriented design: full curriculum plan

Status: approved planning direction, not a claim of implemented coverage. Revised 2026-09-09.

## Goal and scope

Build a thorough, gradual C++20 learning path that enables a learner to explain unfamiliar
code, implement useful programs, diagnose failures, and defend design choices. The original
1,050-row request expressed a desire for depth and completeness. It is not a production quota.
Do not pad narrow subjects or compress broad subjects to reach a count.

The audience knows basic arithmetic, comparisons, boolean logic, simple if/else, function-call
syntax, return, and the ternary operator. Provide a short optional refresher for that background.
Everything else must be introduced before it is required. Prior programming confidence is not
assumed. Interview preparation is a later application of understanding, not the organizing
principle for every beginner lesson.

Keep the product small and local-first: readable lessons, quizzes, downloadable local C++
practice, and manual localStorage checkmarks. This plan does not authorize accounts, a backend,
an online compiler, analytics, gamification, or a progress-schema migration.

## Authority and implementation status

- `AGENTS.md` defines repository constraints and points to this plan.
- This document owns curriculum goals, sequence, concept homes, and acceptance outcomes.
- `docs/curriculum-authoring-sop.md` owns the authoring and verification workflow.
- `archive/IMPROVEMENT_PLAN.md` remains engineering context; its historical scope and sequence yield here.
- `.hermes/plans/`, the archived 1,050-row plan, and old implementation reports are historical evidence,
  not instructions to restore old counts, ordering, or claims of completeness.
- The primer and RAII have substantial existing implementations and dedicated gates. Other topics
  have existing introductory material. Inventory actual files and test results before describing
  coverage publicly; this proposal does not certify any existing lesson as correct or migrated.

The twenty numbered modules below are target curriculum positions, not existing route IDs or filenames.
Preserve existing slugs and progress IDs until a separately verified migration requires changes.

## Learning structure and depth

Every module uses understand → read/trace → diagnose → reason/defend, with practice interleaved
from the first usable concept. The four levels describe cognitive work, not mandatory ten-row
buckets. A module can contain several ordered short lessons within a level. Definitions precede
use even within a lesson; diagnose and defend do not license unexplained advanced syntax.

The unit ranges below are planning estimates for learning units, excluding practice and projects.
They are neither minimum gates nor maximum limits. Split a unit when it has independent learning
objectives; combine units that only repeat the same recognition task. Increase coverage when a
specific misconception or distinct skill needs it. Record the reason in the coverage ledger.

Each objective needs an introduction, application, diagnostic check, and retrieval opportunity.
One exercise may assess several already-taught objectives. Retrieval revisits a concept through
a new context and links to its home; it does not re-teach the concept under a new name.

| Path | Modules | Completion outcome |
| --- | --- | --- |
| Core proficiency | 01–19, projects A–E | Build and maintain a modest multi-file C++ application with values, containers, ownership, failure handling, and justified abstractions |
| Concurrency extension | 20, project F | Reason about shared state, lifetimes, synchronization, and deterministic concurrent work |
| Optional follow-ups | A–D, selected by need | Investigate deeper generic programming, ownership, interfaces, and concurrency with explicit prerequisites |
| Interview practice | After relevant core modules | Explain unseen examples, distinguish guarantees from observations, and defend alternatives without new prerequisite concepts |

Core completeness is required for the course's core claim. Optional follow-ups are a bounded backlog, not additional required topics or a promise to cover all C++. No total-hours or interview-readiness promise without evidence.

## Twenty main topics

Read all core modules in order. Each module explicitly depends on the preceding core module
(and therefore its transitive prerequisites); module 01 has none beyond the stated background.
Optional follow-ups list their own dependencies. A listed topic is a concept home only to the stated depth:
using `vector<int>` and authoring a class template are different objectives.

### 01 — Read, build, and debug a tiny program (`reading-primer`)

Prerequisites: Assumed background only. Planning size: 18–28 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Compile and run with C++20; main, includes and std:: qualification at point of use; int/double/bool/string, braces, assignment, const locals, cout; functions as named work; lexical scope and automatic local lifetime. |
| Read and trace | Follow state and nested function returns; distinguish compiler diagnostics from program output; read source locations. |
| Diagnose | Narrowing, uninitialized reads, scope errors, assignment versus initialization; classify unsafe code without executing it. |
| Reason and defend | Explain each statement using precise terms after a short analogy; predict only guaranteed output. |
| Practice | Write and repair small numeric/text programs; reproduce and explain a compiler error; use a basic debugger breakpoint and step. |

Exit evidence: Independently build, trace, and repair a short program.

### 02 — Control flow and bounded iteration (`control-flow`)

Prerequisites: 01. Planning size: 14–22 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Else-if, switch, enum class choices, while, do-while, counted for, increment, break and continue; loop invariants in plain language. |
| Read and trace | Trace branch selection, nested loops, accumulators, and termination. |
| Diagnose | Off-by-one, stray semicolon, fallthrough, assignment in conditions, missing progress. |
| Reason and defend | Choose clear loops and guard clauses; count actual work without assuming nested loops always imply quadratic cost; defer range-for to 07. |
| Practice | Process a bounded sequence of numeric decisions; repair boundary cases; implement the same task with two loop forms. |

Exit evidence: Explain termination and test empty, one-step, and boundary paths.

### 03 — Functions, references, and borrowing (`functions`)

Prerequisites: 02. Planning size: 24–34 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Declarations/definitions, parameters/arguments, void, value and reference parameters, const references, addresses, pointers, nullptr, dereference, pointer-to-const versus const pointer; overloads and defaults. |
| Read and trace | Track aliases, nested calls, recursion and base cases; introduce call stack, temporary lifetime, and limited lifetime extension. |
| Diagnose | Dangling return references, null dereference, reseating myth, missing returns, ambiguous calls, shadowing, runaway recursion. |
| Reason and defend | Choose value/borrow/optional borrow contracts; references do not reseat; prefer signatures that express mutation and lifetime. |
| Practice | Implement helper functions, repair lifetime mistakes by classification, compare loop and recursion solutions, safely borrow text. |

Exit evidence: Explain who owns each value, which calls can mutate it, and how long each borrow remains valid.

### 04 — Files, namespaces, and the build pipeline (`headers`)

Prerequisites: 03. Planning size: 14–22 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Translation units, textual includes, declarations, definitions, header guards, namespaces, compilation and linking; free-function declarations. |
| Read and trace | Follow calls across files and reproduce compiler versus linker errors. |
| Diagnose | Missing declarations, duplicate non-inline function definitions, guard collisions, accidental transitive includes, namespace pollution. |
| Reason and defend | Design self-contained headers; teach the limited ODR rules needed here, with templates/inline exceptions explicitly deferred. |
| Practice | Split project A into headers and sources; compile each source and link; fix an undefined reference. |

Exit evidence: Build and explain a small multi-file project from a clean directory.

### 05 — Values, objects, and encapsulation (`oop-thinking`)

Prerequisites: 04. Planning size: 20–30 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Struct/class, object/member, public/private defaults, member calls, this, per-object state, const member functions, invariants and free versus member functions. |
| Read and trace | Trace independent objects, const callers, validation and state transitions. |
| Diagnose | Public invariant-breaking state, mutating readers, reference leaks, overgrown classes; class is a type, not a live instance. |
| Reason and defend | Choose plain values, a struct, or an invariant-preserving class; introduce composition as a member object; OOP is one design tool. |
| Practice | Build a validated inventory item and cart; compare a value-plus-free-functions design with a class design. |

Exit evidence: Justify the public API and prove invalid updates leave the invariant intact.

### 06 — Construction, destruction, and local lifetime (`constructors`)

Prerequisites: 05. Planning size: 22–32 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Default member initializers, constructors, initializer lists, declaration order, overloads, explicit, delegation, aggregate basics, destructor syntax and scope-exit destruction. |
| Read and trace | Trace construction/destruction of composed members, nested scopes, early returns, and const/reference members. |
| Diagnose | Uninitialized members, misleading initializer order, implicit conversion surprises, dangling reference members. |
| Reason and defend | Establish valid state at construction; use a documented normalization policy for now; defer throwing construction to 10 and resource-owning special members to 12. |
| Practice | Construct validated values, print deterministic lifetime events, compare aggregate and guarded-class creation. |

Exit evidence: Explain initialization and destruction order without relying on textual initializer-list order.

### 07 — Sequences, text, and standard container use (`containers`)

Prerequisites: 06. Planning size: 24–36 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Using library template syntax (not writing templates), auto deduction for locals, vector, array, string operations, size_t, size/capacity, indexing, range-for, element references; C arrays and decay for recognition. |
| Read and trace | Trace growth, copies, traversal, nested sequences, const access, reserve versus resize. |
| Diagnose | Bounds violations, signed/unsigned boundaries, invalidated references, empty sequences, C-array decay pitfalls. |
| Reason and defend | Choose vector or fixed-size array; prefer standard owners to manually allocated sequences; postpone vector<bool> internals. |
| Practice | Build inventory storage; search with ordinary loops; exercise empty, duplicate, and large inputs. |

Exit evidence: Use a sequence safely and explain when an element reference becomes invalid.

### 08 — Iterators, algorithms, lambdas, and lookup (`algorithms`)

Prerequisites: 07. Planning size: 26–38 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Iterator ranges and end sentinel, iterator operations, sort/find/count, comparator requirements, lambda syntax and capture, map/set/unordered_map, pair access, string_view. |
| Read and trace | Trace algorithm results, capture by value/reference, lookup insertion, iterator erasure, and borrowed text. |
| Diagnose | Invalidation, dangling captures/views, broken comparators, accidental map insertion, hidden copies. |
| Reason and defend | Choose algorithms and containers by semantics and complexity; define big-O and average/worst-case distinctions before use. |
| Practice | Replace hand-written search with algorithms; add keyed lookup; fix erase-while-iterating and view-lifetime defects. |

Exit evidence: Implement a multi-container task and justify ordering, uniqueness, complexity, and borrow lifetimes.

### 09 — Resource ownership and basic RAII (`raii-basics`)

Prerequisites: 08. Planning size: 18–28 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Resources beyond memory; owner versus observer; destructor-bound cleanup; fstream open/read/write/state basics, getline, member-owned resources, Rule of Zero at the usage level. |
| Read and trace | Trace standard owners across scope and early return; distinguish resource release from successful file persistence. |
| Diagnose | Manual-close branches, failed open/read/write, dangling observers, confusing cleanup with rollback. |
| Reason and defend | Prefer standard owners and composed values; explain fallible operations separately from destructors; defer mutex examples until 20. |
| Practice | Persist project B using streams and explicit state checks; write a local guard over a deterministic simulated resource without copying it. |

Exit evidence: Demonstrate cleanup on ordinary exits and report a file-operation failure without claiming a destructor proves success.

### 10 — Error channels, exceptions, and unwinding (`exceptions`)

Prerequisites: 09. Planning size: 22–34 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Return-status contracts, optional for missing values, try/throw/catch, standard exception types, catch by const reference, rethrow, stack unwinding and failed constructors; noexcept and destructor failure rules. |
| Read and trace | Trace exact-type versus catch-all handler selection, member unwinding, and uncaught termination. |
| Diagnose | Swallowed errors, leaks outside owners, partial state mutation; defer inheritance-based catch matching and slicing to 14. |
| Reason and defend | Choose absence/status/exception; distinguish basic, strong and nonthrowing guarantees; cleanup does not undo external effects. |
| Practice | Force deterministic failures; implement prepare-then-commit update; check invariants and released resources; defer custom exception hierarchies to 14. |

Exit evidence: Explain failure behavior, surviving state, and cleanup for each tested path.

### 11 — Dynamic storage and exclusive smart ownership (`smart-pointers`)

Prerequisites: 10. Planning size: 22–34 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Automatic versus dynamic storage duration; new/delete and array pairs for understanding existing code; unique_ptr, make_unique, get/reset/release, pointer-like access; std::move as an expression enabling transfer (not itself a transfer). |
| Read and trace | Trace unique ownership, factory return, explicit handoff, null states and non-owning access. |
| Diagnose | Leaks, double ownership/delete, use-after-free, mismatched allocation; classify UB, never run it for output. |
| Reason and defend | Prefer values first, unique ownership when dynamic lifetime is needed; separate borrowing a T from taking ownership of T; allocation failure uses exceptions. |
| Practice | Replace a legacy raw-pointer factory with unique_ptr; repair ownership transfer and observer lifetime; verify release exactly once. |

Exit evidence: Identify the owner on every path and choose a value, reference, pointer, or unique_ptr parameter deliberately.

### 12 — Copy, move, and resource-owning value types (`copy-move`)

Prerequisites: 11. Planning size: 28–40 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Copy/move construction versus assignment; implicit/defaulted/deleted special members; value categories to required depth, rvalue references, std::move overload selection, moved-from contracts, Rule of Three/Five/Zero. |
| Read and trace | Trace member-wise copying, ownership transfer, const sources, elision in C++20, return-by-value and self-assignment. |
| Diagnose | Shallow owning copies, lost old resources, accidental copy, use of operations with unmet moved-from preconditions, std::move inhibiting return elision. |
| Reason and defend | Prefer Rule of Zero; define custom owner invariants and self-move policy; valid-but-unspecified does not mean empty; noexcept and container relocation choices. |
| Practice | Implement a simulated-resource owner with move construction/assignment; compare against standard-member composition; test self-assignment, replacement, and failure. |

Exit evidence: Explain selected operations and guarantees without relying on a particular moved-from string value or optional elision.

### 13 — Shared ownership and lifetime-aware observation (`shared-ownership`)

Prerequisites: 12. Planning size: 14–24 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | shared_ptr/make_shared, control blocks, weak_ptr/lock/expired, cycles, unique-to-shared transfer. |
| Read and trace | Trace deterministic counts in single-threaded scopes and lifetime after lock. |
| Diagnose | Separate control blocks for one object, cycles, dangling get results, confusing reference count with a synchronization protocol. |
| Reason and defend | Use sharing only for a real co-ownership requirement; choose weak versus ordinary borrows by lifetime needs; defer thread-safety analysis to 20. |
| Practice | Repair a shared cycle; implement an observer registry with explicit unsubscribe and lifetime policy. |

Exit evidence: Defend why sharing is necessary and demonstrate cleanup after the final owner releases.

### 14 — Inheritance, polymorphism, and interfaces (`polymorphism`)

Prerequisites: 13. Planning size: 30–44 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Public inheritance and substitutability, base initialization/destruction, access/protected, virtual/override/final, base references/pointers, slicing, virtual destructors, abstract classes and pure virtual functions. |
| Read and trace | Trace dynamic dispatch, const override matching, nonvirtual calls, construction-time dispatch; introduce casts needed for a specific hierarchy and custom exception hierarchy, catch-by-value slicing and inheritance-based handler ordering after inheritance. |
| Diagnose | Signature hiding/mismatch, deletion through an unsuitable base, slicing, default arguments versus virtual dispatch, inappropriate inheritance. |
| Reason and defend | Compare composition and public inheritance; use interfaces only for real variation; choose non-owning base references or owning unique_ptr; use templates comparison only after 16. |
| Practice | Add two storage implementations behind a small interface; test both with the same behavioral contract and verify destruction. |

Exit evidence: Explain static versus dynamic type, ownership, and substitution behavior for a previously unseen hierarchy.

### 15 — Operators and coherent value semantics (`operators`)

Prerequisites: 14. Planning size: 16–26 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Operator overloads, member/free placement, friend, stream insertion, compound assignment, equality/order consistency, C++20 comparison facilities to practical depth. |
| Read and trace | Trace chaining, conversions, return values, and const operands. |
| Diagnose | Surprising mutation, dangling returns, asymmetric conversions, inconsistent ordering/equality. |
| Reason and defend | Keep symbols conventional; derive related operations from a coherent core; prefer ordinary named functions when clearer. |
| Practice | Implement and test Money or Quantity arithmetic, comparison and output across boundaries. |

Exit evidence: Show that operations preserve invariants and behave consistently with client algorithms.

### 16 — Authoring templates and concepts (`templates-concepts`)

Prerequisites: 15. Planning size: 24–36 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Function/class templates, deduction, explicit arguments, type/non-type parameters, instantiation, definitions in headers, dependent typename, requires clauses/expressions, standard concepts, constexpr functions, static_assert and if constexpr. |
| Read and trace | Trace successful and rejected substitutions, mixed-type deduction, constrained overload choices and discarded branches. |
| Diagnose | Missing visible definitions, inappropriate constraints, assuming concepts prove semantic laws, accidental copies. |
| Reason and defend | Choose generic code versus concrete functions or runtime interfaces; constrain the operations actually required; separate compile-time evaluation from const. |
| Practice | Extract a useful generic algorithm from project D; test accepted/rejected types and semantic behavior. |

Exit evidence: Explain both compiler-enforced requirements and semantic obligations that tests/reasoning must establish.

### 17 — Const, views, and API contracts in depth (`const-safety`)

Prerequisites: 16. Planning size: 12–22 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Logical versus physical const, mutable caches, const/nonconst overloads, shallow const of owning handles, as_const, ref-qualified members, const return pitfalls; consteval compared with constexpr. |
| Read and trace | Trace overload selection and view lifetimes; revisit const blocking some moves. |
| Diagnose | Mutable used to hide meaningful state changes, escaping mutable references, const_cast writes to truly const objects, temporary-backed views. |
| Reason and defend | Design deep-read-only access where required; const alone is not a synchronization guarantee; teach caches without threads here. |
| Practice | Audit an API for mutation and lifetime; implement safe overloads and reject temporary-backed borrowing where appropriate. |

Exit evidence: State mutation and lifetime guarantees precisely instead of treating const as universal immutability.

### 18 — Design composition, patterns, and testable boundaries (`solid-patterns`)

Prerequisites: 17. Planning size: 20–30 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Responsibility and cohesion, dependency injection, substitution contracts, interface segregation, open/closed and dependency inversion as contextual heuristics; strategy, factory, observer names after concrete needs. |
| Read and trace | Trace injected implementations, creation choices and subscription lifetime. |
| Diagnose | God classes, speculative abstractions, global singleton coupling, behavioral substitution failures. |
| Reason and defend | Compare functions, values, templates, and virtual interfaces; a switch or free function is not inherently a design defect; avoid inheritance solely for code reuse. |
| Practice | Refactor project D under a new requirement; compare two designs; add a test double and remove an unnecessary abstraction. |

Exit evidence: Defend the simplest adequate design with concrete change and testing costs.

### 19 — Build, test, diagnose, and maintain a complete program (`project-engineering`)

Prerequisites: 18. Planning size: 16–26 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | A minimal CMake build, compiler warnings, repeatable local tests, meaningful assertions/test checks, debugger inspection, sanitizer purpose and limits, reproducible bug reports. |
| Read and trace | Follow multi-file failures, inspect lifetimes and compare expected versus actual behavior. |
| Diagnose | Configuration mismatch, weak assertions, tests that duplicate implementation, accidental API regression. |
| Reason and defend | Separate language guarantees from implementation evidence; make diagnostics reproducible; measure before optimizing. |
| Practice | Complete project E with build instructions, failure tests, a clean rebuild, and a requirement change implemented without a rewrite. |

Exit evidence: A new reader can build, run, diagnose, and extend the project using its documented contracts.

### 20 — Threads and synchronization (`threads`)

Prerequisites: 19. Planning size: 24–36 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Concurrency versus parallelism; jthread first, joining and lifetime, disjoint work, data race definition, mutex/lock_guard/unique_lock/scoped_lock, reference passing, protected invariants; thread for legacy/manual-join analysis. |
| Read and trace | Reason about happens-before at join and lock boundaries; distinguish possible interleavings from guaranteed output. |
| Diagnose | Data races, dangling thread arguments, deadlock, partial locking, unwinding past a joinable thread, detached lifetime failures. |
| Reason and defend | Choose whether parallelism is worthwhile; lock granularity, shared_ptr control block versus pointee synchronization, const versus thread safety. |
| Practice | Project F: partitioned report with joined results, locked aggregation, deterministic checks and a written ordering proof. |

Exit evidence: Explain race freedom and lifetime safety; passing tests alone is not proof of all schedules.

## Optional follow-up backlog (outside the twenty-topic course)

Build these only when a learner need or project justifies them. They do not block main-topic completion.

### Follow-up A — Generic programming extensions (`advanced-generics`)

Prerequisites: 16, 19. Planning size: 18–30 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Function-pointer callbacks compared with lambdas; forwarding references, reference collapsing, forward, variadic templates and folds, traits, specialization, SFINAE for reading legacy code, constrained customization, ranges/views. |
| Read and trace | Trace forwarding and overload selection with value categories already taught. |
| Diagnose | Over-forwarding, surprising specialization, dangling lazy views, template diagnostics. |
| Reason and defend | Evaluate CRTP, type erasure, compile-time cost and code size using measured examples. |
| Practice | Compare a runtime interface and a constrained generic solution to the same requirement. |

Exit evidence: Explain benefits, limitations, and build/runtime costs without universal speed claims.

### Follow-up B — Ownership and failure extensions (`advanced-ownership`)

Prerequisites: 17, 19. Planning size: 14–24 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Custom deleters, aliasing shared_ptr, enable_shared_from_this, make_shared retention, unique_ptr arrays, function-try-blocks, external C resource adaptation. |
| Read and trace | Trace ownership separate from stored pointer and partial-construction failure. |
| Diagnose | Duplicate control blocks, invalid shared_from_this timing, failing explicit close, rollback across external effects. |
| Reason and defend | Choose explicit close protocols, deleter design and retention tradeoffs; distinguish strong in-memory guarantees from transactions. |
| Practice | Wrap a simulated C-style handle using C++ headers and safe deterministic checks; design a fallible close contract. |

Exit evidence: Specify each failure guarantee and prove exactly-once cleanup for supported paths.

### Follow-up C — Interface and object-model extensions (`advanced-interfaces`)

Prerequisites: 18, 19, follow-up B. Planning size: 16–28 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Pimpl with complete/incomplete types, ABI concepts, hidden friends/ADL, multiple/virtual inheritance, diamonds, RTTI/downcasts, pure virtual definitions. |
| Read and trace | Trace base subobjects, access versus dispatch and qualified calls. |
| Diagnose | Incomplete-type cleanup errors, ambiguous members, unsafe casts, binary compatibility assumptions. |
| Reason and defend | Justify whether these mechanisms are necessary; compare simpler designs and platform-specific ABI evidence. |
| Practice | Implement a small Pimpl boundary and diagnose a multiple-inheritance example; document compiler/platform assumptions. |

Exit evidence: Explain object-model behavior without presenting implementation layout as a language guarantee.

### Follow-up D — Concurrency and performance extensions (`advanced-concurrency`)

Prerequisites: 20. Planning size: 20–34 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Atomics and memory-order foundations, condition variables and predicates, cancellation/stop tokens, task/message passing, false sharing, contention and benchmarking. |
| Read and trace | Reason about synchronization, wakeup predicates and cancellation lifetimes. |
| Diagnose | Lost notifications, missing predicate loops, unsafe publication, misleading timings. |
| Reason and defend | An atomic operation need not be lock-free; separate correctness, lock freedom and measured speed; avoid promising exhaustive concurrency coverage. |
| Practice | Implement a bounded work queue with shutdown; document ordering and cancellation, test deterministic boundaries, measure only defined programs. |

Exit evidence: Support concurrency and performance claims with reasoning, reproducible measurements and explicit scope limits.

## Cumulative projects and retrieval

Projects are required evidence of application, not extra topic counts. Supply incremental
starters and independent briefs so learners can choose a fresh implementation. No project stage
may require vocabulary from its later stages. Automated helpers are learner-visible content too.

| Project | Placement | Deliverable and change request | Acceptance evidence |
| --- | --- | --- | --- |
| A: Small report tool | After 04 | Functions process supplied numeric inputs with branching/loops; split into files; later change a boundary rule | Clean compile/link, boundary checks, trace and explanation; no containers/classes required |
| B: Inventory and cart | After 08, extend after 09 | Validated item values, container lookup and totals; add stream persistence only after 09 | Empty/missing/duplicate inputs, invalid updates, deterministic ordering policy, file failures after extension |
| C: Ownership under failure | After 13 | Extend B with a dynamically owned service and injected deterministic acquisition/update failures; compare unique/shared designs | Exactly-once cleanup, surviving invariants, documented borrow lifetime, strong guarantee only where implemented |
| D: A changing application | After 18 | Add a genuine alternate implementation, a value type, and one useful generic operation; then introduce a new requirement | Contract tests for substitutes, value laws, rejected generic inputs, before/after design explanation; remove abstractions that do not help |
| E: Independent capstone | After 19 | Build or substantially extend a small library/catalog/report application from a brief, across multiple files | Reproducible build, tests of success/failure/boundaries, debugger investigation, maintainable API and an unseen requirement change |
| F: Concurrent report | After 20 | Parallelize independent work in E, join results and compare with sequential output | Deterministic result, written synchronization/lifetime argument, safe failure paths; no timing-based correctness assertion |

Each milestone includes an unseen reading task, a bug diagnosis, and teach-back of at least one
earlier concept in the new context. Give a rubric and explain solutions after an independent
attempt. Track completion only; do not infer mastery from checkmarks or introduce grades/storage.
A learner who struggles gets targeted practice linked to the missing objective, not a repeated
entire topic. Validate pacing with real learner feedback before promising durations.

## Concept homes and deliberate boundaries

| Concept | First home | Later application/depth |
| --- | --- | --- |
| Basic syntax, local const, scope | 01 | Used throughout; no repeat primer in each topic |
| Loops and enum choices | 02 | Range-for in 07 after a sequence exists |
| Reference/pointer borrowing and temporary lifetime | 03 | Member/view lifetime in 06, 08, 17 |
| Const member functions and composition | 05 | Deep const in 17; synchronization in 20 |
| Construction and destruction order | 06 | Resource cleanup in 09; unwinding in 10 |
| Standard template types as a user | 07 | Authoring templates in 16; no CRTP prerequisite for vector or unique_ptr |
| Algorithms, lambda captures and lookup | 08 | Generic algorithm authoring in 16; ranges only in follow-up A |
| File resources and basic Rule of Zero | 09 | Failure guarantees in 10; special-member rationale in 12 |
| Exceptions and guarantees | 10 | Custom hierarchies after inheritance in 14; advanced handlers in follow-up B |
| Dynamic allocation and unique ownership | 11 | Custom resource-owner implementation in 12 |
| std::move for unique transfer | 11 | General overload/value-category and moved-from rules in 12 |
| Shared ownership and weak observation | 13 | Synchronization distinction in 20; aliasing ownership in follow-up B |
| Inheritance, virtual dispatch and abstract interfaces | 14 | Design tradeoffs in 18; advanced object model in follow-up C |
| constexpr/static_assert/if constexpr | 16 | consteval in 17 |
| Threads, locks and data races | 20 | Atomics/condition variables only in follow-up D |

The main path intentionally excludes exhaustive standard-library coverage, platform APIs, GUI or
network programming, advanced metaprogramming, modules/coroutines, allocator internals, and a full
algorithms/data-structures or lock-free-programming course. Name a next step when useful; do not
smuggle its syntax into a quiz, helper, or required project.

## Coverage migration from the former twenty-one-topic plan

| Former topic(s) | Destination and treatment |
| --- | --- |
| 01 primer | 01 and 03; retain usable units, split reading basics from borrowing depth |
| 02 control flow | 02; move range-for to 07 and remove premature optimization folklore |
| 03 thinking in objects, 06 encapsulation | 05; consolidate redundant recognition, add const members and composition |
| 04 functions, 05 headers | 03 and 04; function-pointer callbacks are optional follow-up material after function/lambda basics |
| 07 constructors | 06; destruction gets a home before exceptions |
| 08 STL essentials | 07 and 08; separate sequence fluency from algorithms, captures and lookup |
| 09 exceptions | 10; advanced function-try-blocks to follow-up B, custom hierarchies to 14 |
| 10 dynamic memory | 11; teach raw allocation alongside its safer replacement |
| 11 RAII | 06, 09–13 and 20; distribute by actual prerequisites, advanced C handles to follow-up B |
| 12 copy/move | 12; correct moved-from claims and distinguish elision from moving |
| 13 inheritance, 14 polymorphism, 15 interfaces | 14; reduce repeated dispatch examples, keep substantive contracts and failure modes |
| 16 operators | 15; advanced ADL/hidden friends to follow-up C |
| 17 templates/concepts | 16; SFINAE, forwarding, CRTP and erasure to follow-up A |
| 18 smart pointers | 11 and 13; specialist ownership to follow-up B |
| 19 const safety | 05 and 17; concurrent const reasoning after 20 |
| 20 threads | 20; atomics, false sharing and advanced coordination to follow-up D |
| 21 SOLID/patterns | 18; Pimpl to follow-up C; emphasize concrete design needs |
| Previously underrepresented | Projects A–F, early debugging, module 19 engineering practice |

The archive at `docs/archive/full-curriculum-plan-1050-rows.md` preserves the old rows for comparison,
including known errors. Retention in that archive is not approval to ship the content.

## Authoring backlog and completion gates

1. Inventory current lessons, units, practice registries, verification cases, routes, and progress keys.
   Build `docs/curriculum-coverage.md` during the first content migration using the SOP schema.
   Map every existing unit to retain/rewrite/move/merge/defer/remove, with a reason. Do not delete
   working advanced material merely because its prerequisite destination has not been built yet.
2. Expand one complete main topic at a time in the target order. Preserve useful existing units;
   do not generate all introductory levels first or all remaining lessons in a single unreviewed batch.
3. Migrate the broad existing RAII lesson only when its destination topics and links exist. Until then,
   label prerequisite limitations accurately. This planning change does not mean existing RAII is
   already compliant with the new sequence.
4. Maintain objective-level source and verification evidence; add projects at their milestone.
5. Update navigation and displayed coverage only from delivered content. Keep old links functional
   where feasible and preserve stable completion identity for unchanged units. Semantically replaced
   questions need new IDs; never map old checkmarks onto different assessments.
6. A topic is ready when every required objective has teaching, practice, diagnosis, exact-source
   evidence, relevant executable checks, a prerequisite audit, and an independent exit task.
   Automated validity checks do not certify pedagogical completeness.
7. The twenty-topic course is complete only when all main topics and projects A–F meet these gates.
   Optional follow-ups do not block this claim. Core proficiency through 19 can be reported separately.

## Technical correction checklist for migration

- A moved-from standard string is valid but unspecified; do not assert it becomes empty. Reading
  size or printing it is not inherently invalid. For custom owners, state the chosen postcondition.
- std::move enables overload selection; it does not itself move resources. const can lead to copying.
- References do not reseat. Use a pointer when the same handle must refer to another object.
- Nonvirtual deletion through an unsuitable base is an undefined-behavior issue, not merely a missing log.
- A const method/handle is not a universal deep-immutability or thread-safety guarantee.
- switch is not guaranteed to become a jump table; nested loops are not automatically quadratic;
  atomics are not automatically lock-free. Teach guarantees separately from measured behavior.
- Free functions, switches, and composition are legitimate designs. SOLID/patterns guide judgment.
- Compile/run evidence establishes observations for the tested compiler/configuration. It cannot
  prove a portable language guarantee, the absence of UB, or correctness under all thread schedules.

Use exact sources while authoring; this scope plan is not a substitute for verified citations.
For moved-from wording, the reference checked during review was
[std::move and valid-but-unspecified state](https://en.cppreference.com/cpp/utility/move).
