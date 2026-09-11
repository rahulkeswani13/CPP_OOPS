# Fan-out build contract — 15 parallel topic builders

Status: frozen 2026-09-10. This document is law for the overnight wave.
Authority chain: `docs/full-curriculum-plan.md` owns scope; `docs/curriculum-coverage.md`
owns migration rows; `AGENTS.md` owns repo rules. This contract invents nothing except
where explicitly marked CONTRACT CHOICE — it extracts, freezes, and tables.

Wave shape: max 10 concurrent builders, dispatched 10 + 5.
Sheet order below is curriculum order 05→20, so a partial contract still covers wave 1.
All 15 sheets are present.

Global builder constraints (see §6 for standing orders):
`docs/fanout-contract.md` is the ONLY contract file. No builder edits shared wiring
(`src/curriculum/registry.ts`, `src/progress.ts`, screens, `package.json`,
`src/curriculum/topic.ts`, `src/curriculum/validate-topic.ts`) — topic wiring into the
registry, screens, and `package.json` scripts is morning-closeout assembly, not builder work.
No commits at any point. Never touch `RAG_game`.

---

## §1 — Per-topic spec sheets (verbatim from `docs/full-curriculum-plan.md`)

No paraphrase of required coverage. Slug, order, prerequisites, planning size, and the
five stage rows are copied verbatim. Module 09 (`raii-basics`) is built and green and is
therefore not a sheet; its donor rows are governed by §4/§5.

### Sheet 05 — Values, objects, and encapsulation (`oop-thinking`)

Prerequisites: 04. Planning size: 20–30 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Struct/class, object/member, public/private defaults, member calls, this, per-object state, const member functions, invariants and free versus member functions. |
| Read and trace | Trace independent objects, const callers, validation and state transitions. |
| Diagnose | Public invariant-breaking state, mutating readers, reference leaks, overgrown classes; class is a type, not a live instance. |
| Reason and defend | Choose plain values, a struct, or an invariant-preserving class; introduce composition as a member object; OOP is one design tool. |
| Practice | Build a validated inventory item and cart; compare a value-plus-free-functions design with a class design. |

Exit evidence: Justify the public API and prove invalid updates leave the invariant intact.

### Sheet 06 — Construction, destruction, and local lifetime (`constructors`)

Prerequisites: 05. Planning size: 22–32 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Default member initializers, constructors, initializer lists, declaration order, overloads, explicit, delegation, aggregate basics, destructor syntax and scope-exit destruction. |
| Read and trace | Trace construction/destruction of composed members, nested scopes, early returns, and const/reference members. |
| Diagnose | Uninitialized members, misleading initializer order, implicit conversion surprises, dangling reference members. |
| Reason and defend | Establish valid state at construction; use a documented normalization policy for now; defer throwing construction to 10 and resource-owning special members to 12. |
| Practice | Construct validated values, print deterministic lifetime events, compare aggregate and guarded-class creation. |

Exit evidence: Explain initialization and destruction order without relying on textual initializer-list order.

### Sheet 07 — Sequences, text, and standard container use (`containers`)

Prerequisites: 06. Planning size: 24–36 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Using library template syntax (not writing templates), auto deduction for locals, vector, array, string operations, size_t, size/capacity, indexing, range-for, element references; C arrays and decay for recognition. |
| Read and trace | Trace growth, copies, traversal, nested sequences, const access, reserve versus resize. |
| Diagnose | Bounds violations, signed/unsigned boundaries, invalidated references, empty sequences, C-array decay pitfalls. |
| Reason and defend | Choose vector or fixed-size array; prefer standard owners to manually allocated sequences; postpone vector<bool> internals. |
| Practice | Build inventory storage; search with ordinary loops; exercise empty, duplicate, and large inputs. |

Exit evidence: Use a sequence safely and explain when an element reference becomes invalid.

### Sheet 08 — Iterators, algorithms, lambdas, and lookup (`algorithms`)

Prerequisites: 07. Planning size: 26–38 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Iterator ranges and end sentinel, iterator operations, sort/find/count, comparator requirements, lambda syntax and capture, map/set/unordered_map, pair access, string_view. |
| Read and trace | Trace algorithm results, capture by value/reference, lookup insertion, iterator erasure, and borrowed text. |
| Diagnose | Invalidation, dangling captures/views, broken comparators, accidental map insertion, hidden copies. |
| Reason and defend | Choose algorithms and containers by semantics and complexity; define big-O and average/worst-case distinctions before use. |
| Practice | Replace hand-written search with algorithms; add keyed lookup; fix erase-while-iterating and view-lifetime defects. |

Exit evidence: Implement a multi-container task and justify ordering, uniqueness, complexity, and borrow lifetimes.

### Sheet 10 — Error channels, exceptions, and unwinding (`exceptions`)

Prerequisites: 09. Planning size: 22–34 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Return-status contracts, optional for missing values, try/throw/catch, standard exception types, catch by const reference, rethrow, stack unwinding and failed constructors; noexcept and destructor failure rules. |
| Read and trace | Trace exact-type versus catch-all handler selection, member unwinding, and uncaught termination. |
| Diagnose | Swallowed errors, leaks outside owners, partial state mutation; defer inheritance-based catch matching and slicing to 14. |
| Reason and defend | Choose absence/status/exception; distinguish basic, strong and nonthrowing guarantees; cleanup does not undo external effects. |
| Practice | Force deterministic failures; implement prepare-then-commit update; check invariants and released resources; defer custom exception hierarchies to 14. |

Exit evidence: Explain failure behavior, surviving state, and cleanup for each tested path.

### Sheet 11 — Dynamic storage and exclusive smart ownership (`smart-pointers`)

Prerequisites: 10. Planning size: 22–34 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Automatic versus dynamic storage duration; new/delete and array pairs for understanding existing code; unique_ptr, make_unique, get/reset/release, pointer-like access; std::move as an expression enabling transfer (not itself a transfer). |
| Read and trace | Trace unique ownership, factory return, explicit handoff, null states and non-owning access. |
| Diagnose | Leaks, double ownership/delete, use-after-free, mismatched allocation; classify UB, never run it for output. |
| Reason and defend | Prefer values first, unique ownership when dynamic lifetime is needed; separate borrowing a T from taking ownership of T; allocation failure uses exceptions. |
| Practice | Replace a legacy raw-pointer factory with unique_ptr; repair ownership transfer and observer lifetime; verify release exactly once. |

Exit evidence: Identify the owner on every path and choose a value, reference, pointer, or unique_ptr parameter deliberately.

### Sheet 12 — Copy, move, and resource-owning value types (`copy-move`)

Prerequisites: 11. Planning size: 28–40 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Copy/move construction versus assignment; implicit/defaulted/deleted special members; value categories to required depth, rvalue references, std::move overload selection, moved-from contracts, Rule of Three/Five/Zero. |
| Read and trace | Trace member-wise copying, ownership transfer, const sources, elision in C++20, return-by-value and self-assignment. |
| Diagnose | Shallow owning copies, lost old resources, accidental copy, use of operations with unmet moved-from preconditions, std::move inhibiting return elision. |
| Reason and defend | Prefer Rule of Zero; define custom owner invariants and self-move policy; valid-but-unspecified does not mean empty; noexcept and container relocation choices. |
| Practice | Implement a simulated-resource owner with move construction/assignment; compare against standard-member composition; test self-assignment, replacement, and failure. |

Exit evidence: Explain selected operations and guarantees without relying on a particular moved-from string value or optional elision.

### Sheet 13 — Shared ownership and lifetime-aware observation (`shared-ownership`)

Prerequisites: 12. Planning size: 14–24 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | shared_ptr/make_shared, control blocks, weak_ptr/lock/expired, cycles, unique-to-shared transfer. |
| Read and trace | Trace deterministic counts in single-threaded scopes and lifetime after lock. |
| Diagnose | Separate control blocks for one object, cycles, dangling get results, confusing reference count with a synchronization protocol. |
| Reason and defend | Use sharing only for a real co-ownership requirement; choose weak versus ordinary borrows by lifetime needs; defer thread-safety analysis to 20. |
| Practice | Repair a shared cycle; implement an observer registry with explicit unsubscribe and lifetime policy. |

Exit evidence: Defend why sharing is necessary and demonstrate cleanup after the final owner releases.

### Sheet 14 — Inheritance, polymorphism, and interfaces (`polymorphism`)

Prerequisites: 13. Planning size: 30–44 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Public inheritance and substitutability, base initialization/destruction, access/protected, virtual/override/final, base references/pointers, slicing, virtual destructors, abstract classes and pure virtual functions. |
| Read and trace | Trace dynamic dispatch, const override matching, nonvirtual calls, construction-time dispatch; introduce casts needed for a specific hierarchy and custom exception hierarchy, catch-by-value slicing and inheritance-based handler ordering after inheritance. |
| Diagnose | Signature hiding/mismatch, deletion through an unsuitable base, slicing, default arguments versus virtual dispatch, inappropriate inheritance. |
| Reason and defend | Compare composition and public inheritance; use interfaces only for real variation; choose non-owning base references or owning unique_ptr; use templates comparison only after 16. |
| Practice | Add two storage implementations behind a small interface; test both with the same behavioral contract and verify destruction. |

Exit evidence: Explain static versus dynamic type, ownership, and substitution behavior for a previously unseen hierarchy.

### Sheet 15 — Operators and coherent value semantics (`operators`)

Prerequisites: 14. Planning size: 16–26 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Operator overloads, member/free placement, friend, stream insertion, compound assignment, equality/order consistency, C++20 comparison facilities to practical depth. |
| Read and trace | Trace chaining, conversions, return values, and const operands. |
| Diagnose | Surprising mutation, dangling returns, asymmetric conversions, inconsistent ordering/equality. |
| Reason and defend | Keep symbols conventional; derive related operations from a coherent core; prefer ordinary named functions when clearer. |
| Practice | Implement and test Money or Quantity arithmetic, comparison and output across boundaries. |

Exit evidence: Show that operations preserve invariants and behave consistently with client algorithms.

### Sheet 16 — Authoring templates and concepts (`templates-concepts`)

Prerequisites: 15. Planning size: 24–36 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Function/class templates, deduction, explicit arguments, type/non-type parameters, instantiation, definitions in headers, dependent typename, requires clauses/expressions, standard concepts, constexpr functions, static_assert and if constexpr. |
| Read and trace | Trace successful and rejected substitutions, mixed-type deduction, constrained overload choices and discarded branches. |
| Diagnose | Missing visible definitions, inappropriate constraints, assuming concepts prove semantic laws, accidental copies. |
| Reason and defend | Choose generic code versus concrete functions or runtime interfaces; constrain the operations actually required; separate compile-time evaluation from const. |
| Practice | Extract a useful generic algorithm from project D; test accepted/rejected types and semantic behavior. |

Exit evidence: Explain both compiler-enforced requirements and semantic obligations that tests/reasoning must establish.

### Sheet 17 — Const, views, and API contracts in depth (`const-safety`)

Prerequisites: 16. Planning size: 12–22 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Logical versus physical const, mutable caches, const/nonconst overloads, shallow const of owning handles, as_const, ref-qualified members, const return pitfalls; consteval compared with constexpr. |
| Read and trace | Trace overload selection and view lifetimes; revisit const blocking some moves. |
| Diagnose | Mutable used to hide meaningful state changes, escaping mutable references, const_cast writes to truly const objects, temporary-backed views. |
| Reason and defend | Design deep-read-only access where required; const alone is not a synchronization guarantee; teach caches without threads here. |
| Practice | Audit an API for mutation and lifetime; implement safe overloads and reject temporary-backed borrowing where appropriate. |

Exit evidence: State mutation and lifetime guarantees precisely instead of treating const as universal immutability.

### Sheet 18 — Design composition, patterns, and testable boundaries (`solid-patterns`)

Prerequisites: 17. Planning size: 20–30 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Responsibility and cohesion, dependency injection, substitution contracts, interface segregation, open/closed and dependency inversion as contextual heuristics; strategy, factory, observer names after concrete needs. |
| Read and trace | Trace injected implementations, creation choices and subscription lifetime. |
| Diagnose | God classes, speculative abstractions, global singleton coupling, behavioral substitution failures. |
| Reason and defend | Compare functions, values, templates, and virtual interfaces; a switch or free function is not inherently a design defect; avoid inheritance solely for code reuse. |
| Practice | Refactor project D under a new requirement; compare two designs; add a test double and remove an unnecessary abstraction. |

Exit evidence: Defend the simplest adequate design with concrete change and testing costs.

### Sheet 19 — Build, test, diagnose, and maintain a complete program (`project-engineering`)

Prerequisites: 18. Planning size: 16–26 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | A minimal CMake build, compiler warnings, repeatable local tests, meaningful assertions/test checks, debugger inspection, sanitizer purpose and limits, reproducible bug reports. |
| Read and trace | Follow multi-file failures, inspect lifetimes and compare expected versus actual behavior. |
| Diagnose | Configuration mismatch, weak assertions, tests that duplicate implementation, accidental API regression. |
| Reason and defend | Separate language guarantees from implementation evidence; make diagnostics reproducible; measure before optimizing. |
| Practice | Complete project E with build instructions, failure tests, a clean rebuild, and a requirement change implemented without a rewrite. |

Exit evidence: A new reader can build, run, diagnose, and extend the project using its documented contracts.

### Sheet 20 — Threads and synchronization (`threads`)

Prerequisites: 19. Planning size: 24–36 learning units, adjusted by evidence.

| Stage | Required coverage |
| --- | --- |
| Understand | Concurrency versus parallelism; jthread first, joining and lifetime, disjoint work, data race definition, mutex/lock_guard/unique_lock/scoped_lock, reference passing, protected invariants; thread for legacy/manual-join analysis. |
| Read and trace | Reason about happens-before at join and lock boundaries; distinguish possible interleavings from guaranteed output. |
| Diagnose | Data races, dangling thread arguments, deadlock, partial locking, unwinding past a joinable thread, detached lifetime failures. |
| Reason and defend | Choose whether parallelism is worthwhile; lock granularity, shared_ptr control block versus pointee synchronization, const versus thread safety. |
| Practice | Project F: partitioned report with joined results, locked aggregation, deterministic checks and a written ordering proof. |

Exit evidence: Explain race freedom and lifetime safety; passing tests alone is not proof of all schedules.

---

## §2 — Frozen term sheet

Every term has exactly one home topic. The home topic teaches it; every later topic
links back and never re-teaches or renames it. No term is defined twice.
Spelling is harvested from the frozen topic-03/04 lessons (`lessons/15-functions.md`,
`lessons/16-headers.md`) and the plan spec. Per `AGENTS.md`: shadowing analogies are
defined once at first use, paired with the precise term within the home level, and only
the precise term is used afterward; established scaffolding fades (`variable`, not
`box`, from L3 on — all wave topics are post-fade, so builders use precise nouns).

### Frozen 03/04 vocabulary (reuse exactly, never redefine)

- reference [home 03]: a second name bound once to an existing variable, never empty, never reseated; the nickname→reference pairing is made once in 03-L1 and only `reference` is used afterward.
- const reference borrow [home 03]: borrows read-only with no copy; the compiler refuses writes through it; plain, const, and temporary callers all bind.
- address / pointer / nullptr / dereference [home 03]: `&v` takes a variable's address; a pointer holds an address; `nullptr` is the empty address meaning no variable; `*p` visits the pointed-at variable; check against `nullptr` before visiting.
- value / borrow / optional-borrow contracts [home 03]: copy tiny values, borrow big ones read-only, pass a pointer only when absence is normal or the target must switch.
- translation unit [home 04]: one `.cpp` file plus everything its `#include` lines paste in; the compiler reads each unit separately.
- header guard [home 04]: a preprocessor wrapper keeping the header body to a single copy per unit; each header gets its own unique guard macro.
- namespace + scope resolution [home 04]: `namespace parcels { ... }` labels the functions inside; outside callers spell `parcels::fee(6)`.
- declaration vs definition [home 04]: a declaration announces a function with no body; the single definition lives in exactly one `.cpp`.
- compiler vs linker errors [home 04]: the compiler translates one unit to one object file; the linker joins object files, matching each declared promise to its single definition; missing-declaration fails at compile, missing-definition fails at link.
- self-contained header [home 04]: a header that includes what its own declarations need; limited ODR here — duplicate non-inline function definitions across units are rejected, with template/inline exceptions named only as deferred.

### New terms by home topic (one sentence each; later topics link back)

- 05: object — one live instance of a class type with its own per-object member state; a class is the type, never a live instance.
- 05: member — a variable or function declared inside a class and accessed through one object.
- 05: invariant — the validity condition on member state that every public operation must leave intact.
- 05: const member function — a member call the compiler checks for no mutation, callable on const objects; any mutating reader breaks this contract.
- 05: composition — a member object owned by value inside another object, constructed and destroyed with its owner.
- 05: this — the current object's own address, naming per-object state inside member calls.
- 05: free versus member function — prefer a free function when the work needs no privileged access or invariant control; a member function is for guarded state.
- 06: initializer list — the constructor's member-initialization site, which runs in member declaration order regardless of textual list order.
- 06: delegation — one constructor of a class calling another constructor of the same class to share setup.
- 06: explicit — a constructor marking that forbids silent implicit conversions at call sites.
- 06: aggregate — a plain bundle constructible brace-by-brace with no guarded invariant, contrasted with a validated class.
- 06: scope-exit destruction — composed members and locals are destroyed in reverse declaration order at every scope exit, including early returns.
- 06: normalization policy — the documented constructor rule that maps messy input to one valid state, short of throwing (deferred to 10).
- 07: size vs capacity — size is how many elements exist; capacity is how many fit before the next growth.
- 07: reserve vs resize — reserve grows capacity without adding elements; resize changes size and element count.
- 07: range-for — the deferred-from-02 loop over a whole sequence, usable now that a sequence exists.
- 07: invalidation — after growth-class operations, existing element references may dangle; re-acquire after any possibly-growing call.
- 07: size_t — the unsigned element-count/index type; mixing it with signed values needs boundary care.
- 07: C-array decay (recognition only) — a C array passed by value degrades to a pointer, losing its length; recognize, never author.
- 08: iterator range + end sentinel — algorithms walk `[begin, end)` pairs where `end` marks one past the last element and is never dereferenced.
- 08: comparator — the strict ordering predicate an ordering algorithm requires; a broken comparator breaks the algorithm's guarantees.
- 08: capture — a lambda's list naming which surrounding variables enter the lambda body, by value (copy) or by reference (borrow with lifetime risk).
- 08: lookup insertion — accessing a missing map key inserts it; probe without insertion when presence is the question.
- 08: string_view borrow — a non-owning text view over a string that must not outlive its owner.
- 08: big-O with average/worst-case — counted work as input scales, always naming which case the bound describes.
- 10: return-status contract — a fallible function reporting failure through its return value, checked at every call site and never swallowed.
- 10: optional absence — `std::optional` for missing values, chosen over sentinel values and over exceptions for mere absence.
- 10: try/throw/catch with catch by const reference — errors travel by thrown object and are caught read-only without slicing or copying.
- 10: rethrow — re-signalling the caught exception unchanged to a further handler, not wrapping it in a new error.
- 10: unwinding — constructed members and locals are destroyed in reverse order while an exception travels; a failed constructor leaves no object, only cleaned-up members.
- 10: noexcept + destructor failure rule — destructors do not throw; a throwing destructor during unwinding terminates the program.
- 10: basic / strong / nonthrowing guarantees — basic keeps invariants with changed state, strong restores the prior state, nonthrowing cannot fail; cleanup releases resources but never undoes external effects.
- 10: prepare-then-commit — build the new state aside, then swap it in, so failure leaves the old state whole.
- 11: automatic vs dynamic storage duration — locals die at scope exit while dynamic objects live until explicitly released, which is why they need an owner.
- 11: unique ownership — exactly one `unique_ptr` owns each dynamic object (`make_unique` at creation); `get` borrows non-owning, `reset`/`release` end or hand off ownership.
- 11: transfer — `std::move` is an expression enabling transfer by selecting the moving overload; it does not itself move resources.
- 11: borrow-a-T vs own-a-T — function parameters take references to borrow and smart pointers to take or share ownership, never confused.
- 12: copy vs move construction/assignment — copying duplicates state while moving transfers it and leaves the source in a source-defined postcondition.
- 12: moved-from valid-but-unspecified — a moved-from standard object is valid but unspecified: never assert it is empty, never read it except under its documented contract.
- 12: Rule of Three/Five/Zero — a custom owner defines (or deletes) its copy/move/destructor set deliberately; classes with only standard members define none.
- 12: elision — the compiler building a return value in place, which `std::move` on a returned local can inhibit.
- 12: self-assignment / self-move policy — assignment must stay correct when source and destination are the same object, under the type's documented policy.
- 13: control block — the shared bookkeeping holding the reference count beside the managed object.
- 13: weak observation — `weak_ptr` watches without owning; `lock` yields temporary shared ownership and `expired` reports release.
- 13: cycle — co-owners holding each other alive forever; broken by weakening one link.
- 13: co-ownership requirement — sharing is used only when no single owner exists; otherwise unique ownership or plain borrows win.
- 14: substitutability — public inheritance promises a derived object usable wherever a base is expected, or the inheritance is wrong.
- 14: virtual / override / final — virtual enables dynamic dispatch, override checks the signature match at compile time, final closes further overriding.
- 14: slicing — copying a derived object through a base value cuts off the derived part; pass base references or pointers instead.
- 14: virtual destructor — the base destructor that makes deletion through a base pointer destroy the whole derived object; deletion through an unsuitable non-virtual base is undefined behavior, never a mere missing log.
- 14: abstract class / pure virtual — an interface with at least one unimplemented function, unbuildable directly and inherited to vary behavior; custom exception hierarchies and inheritance-ordered catch matching live here, not in 10.
- 14: static vs dynamic type — the declared type governs non-virtual calls while the runtime object governs virtual dispatch, including nonvirtual calls during construction.
- 15: member vs free placement — operators needing privileged access or virtuality are members; symmetric conversions and stream insertion are free functions, with `friend` narrowed to exactly the access required.
- 15: compound assignment core — `+=`-style operations are the mutating core from which plain `+` is derived, keeping chaining, conversions, and const operands coherent.
- 15: equality/order consistency — `==` and ordering must agree with each other and with client algorithms; C++20 comparison facilities are used to practical depth only.
- 16: deduction + instantiation — the compiler fills template blanks from call arguments and builds one specialization per used combination; missing visible definitions at use fail.
- 16: requires clause / concept — a compile-time predicate constraining the operations a blank must support, which never proves semantic laws that tests and reasoning must establish.
- 16: constexpr vs const — `constexpr` evaluates at compile time while `const` only forbids reassignment; `static_assert` and `if constexpr` decide and discard branches at compile time.
- 16: definitions in headers — template definitions live in headers because instantiation needs the visible body at the point of use.
- 17: logical vs physical const — const promises no meaningful state change while `mutable` permits hidden cache updates, never visible-state changes.
- 17: shallow const of owning handles — const on an owning handle locks the handle, not the owned object; deep-read-only access must be designed, not assumed.
- 17: const/nonconst overloads + ref-qualified members — overloads selected on caller constness and value category, which also explains const blocking some moves.
- 17: consteval vs constexpr — `consteval` forces compile-time evaluation where `constexpr` merely permits it.
- 17: temporary-backed view rejection — views over temporaries are diagnosed and refused, revisiting 03/08 borrow rules by link.
- 18: cohesion + responsibility — one component owns one reason to change; god classes and speculative abstractions violate this.
- 18: dependency injection — handing implementations in from outside so creation choices and subscription lifetimes stay visible and testable.
- 18: open/closed + dependency inversion as heuristics — contextual guides for extension and dependency direction, never absolute laws; a switch or free function is not inherently a defect.
- 18: strategy / factory / observer after need — pattern names applied only once the concrete variation, creation, or subscription problem already exists.
- 18: test double — a stand-in implementation proving a boundary is testable, paired with removing abstractions that earn no keep.
- 19: warning-clean repeatable build — a minimal CMake build with warnings on, rebuildable from clean by a new reader following written instructions.
- 19: assertion vs check — test checks that fail loudly and specifically, never duplicating the implementation line-for-line or passing vacuously.
- 19: sanitizer purpose and limits — sanitizers observe specific defect classes on the tested configuration; green runs are evidence, never proof of all inputs or schedules.
- 19: guarantee vs implementation evidence — language rules, observed runs, and measured timings are three different claims requiring three different citations.
- 19: reproducible bug report — input, configuration, expected vs actual behavior, and a minimal case sufficient for another reader to re-diagnose.
- 20: data race — two unsynchronized accesses to shared state with at least one write; const alone never prevents it.
- 20: happens-before at join/lock boundaries — joining a thread and locking the same mutex order memory effects; interleavings are possible schedules, never guaranteed output.
- 20: jthread join lifetime — joined threads complete before join returns; arguments must outlive the thread and unwinding must never pass a joinable thread.
- 20: lock granularity — how much work each lock acquisition covers, trading contention against partial-locking and deadlock risk.
- 20: control-block vs pointee synchronization — sharing a `shared_ptr` is not synchronizing through it; the pointed-at state still needs its own protection.

AGENTS.md pairing/fade compliance: the only surviving shadowing-analogy pairing is
03's nickname→reference (paired once in 03-L1, precise term after); 04's parcels/namespace
and compiler/linker vocabulary are precise terms, not analogies, and persist.
`box` does not appear in any wave topic except inside direct quotations of 03-L1;
diagnose/defend depths keep analogy-verbs doing live work only (`dangles`, `leaks`).

---

## §3 — File-ownership map

New lesson numbers 17–31 map 1:1 to curriculum order (verified free: `lessons/` holds
`00`–`16` only; `practice/` holds `control-flow functions headers primer raii` only,
so every `practice/<slug>/` below is new). Never reuse thin-lesson numbers, never invent
another numbering scheme. Frontmatter `id:` reuses the plan slug (loader keys on it).

| Topic | New lesson file | Practice dir | Verifier / validator files (created, NOT wired) | Predecessor thin lesson(s) to archive |
| --- | --- | --- | --- | --- |
| 05 oop-thinking | `lessons/17-oop-thinking.md` | `practice/oop-thinking/` | `scripts/validate-oop-thinking-curriculum.ts`, `scripts/verify-oop-thinking-practice.ts`, `scripts/verify-oop-thinking-snippets.ts`, `src/curriculum/validate-oop-thinking.ts`, `src/practice/oop-thinking.ts` | `lessons/01-oop-thinking.md` (id `oop-thinking`), `lessons/02-encapsulation.md` (id `encapsulation`, folded per migration table) |
| 06 constructors | `lessons/18-constructors.md` | `practice/constructors/` | same five, slug `constructors` | `lessons/03-constructors.md` (id `constructors`) |
| 07 containers | `lessons/19-containers.md` | `practice/containers/` | same five, slug `containers` | none |
| 08 algorithms | `lessons/20-algorithms.md` | `practice/algorithms/` | same five, slug `algorithms` | none |
| 10 exceptions | `lessons/21-exceptions.md` | `practice/exceptions/` | same five, slug `exceptions` | none |
| 11 smart-pointers | `lessons/22-smart-pointers.md` | `practice/smart-pointers/` | same five, slug `smart-pointers` | `lessons/11-smart-pointers.md` (id `smart-pointers`; shared file — 11 archives it, see rule below) |
| 12 copy-move | `lessons/23-copy-move.md` | `practice/copy-move/` | same five, slug `copy-move` | `lessons/05-copy-move.md` (id `copy-move`) |
| 13 shared-ownership | `lessons/24-shared-ownership.md` | `practice/shared-ownership/` | same five, slug `shared-ownership` | none directly (shared portions live in `lessons/11-smart-pointers.md`, archived by 11 — 13 MUST NOT touch it) |
| 14 polymorphism | `lessons/25-polymorphism.md` | `practice/polymorphism/` | same five, slug `polymorphism` | `lessons/06-inheritance.md` (id `inheritance`, folded), `lessons/07-polymorphism.md` (id `polymorphism`), `lessons/08-interfaces.md` (id `interfaces`, folded) |
| 15 operators | `lessons/26-operators.md` | `practice/operators/` | same five, slug `operators` | `lessons/09-operators.md` (id `operators`) |
| 16 templates-concepts | `lessons/27-templates-concepts.md` | `practice/templates-concepts/` | same five, slug `templates-concepts` | `lessons/10-templates-concepts.md` (id `templates-concepts`) |
| 17 const-safety | `lessons/28-const-safety.md` | `practice/const-safety/` | same five, slug `const-safety` | `lessons/12-const-safety.md` (id `const-safety`) |
| 18 solid-patterns | `lessons/29-solid-patterns.md` | `practice/solid-patterns/` | same five, slug `solid-patterns` | `lessons/13-solid-patterns.md` (id `solid-patterns`) |
| 19 project-engineering | `lessons/30-project-engineering.md` | `practice/project-engineering/` | same five, slug `project-engineering` | none |
| 20 threads | `lessons/31-threads.md` | `practice/threads/` | same five, slug `threads` | none |

Row rule: a builder may touch ONLY its row's files plus its own module's rows in
`docs/curriculum-coverage.md` — never shared wiring, never another topic's files,
never `04-raii.md`, `practice/raii/*`, or raii validators (see §5). Verifier files are
written following the `control-flow` pattern but left UNWIRED (no registry/screens/
`package.json` edits); morning closeout wires and gates them.

Predecessor-archive rule (loader keys on frontmatter `id:`, so two files claiming one
slug is a conflict): archive-first, then write. The builder moves its predecessor
file(s) to `docs/archive/<slug>/` BEFORE writing the new lesson file, so no
intermediate state ever holds two files claiming one slug; the topic gate runs only
after both halves are done. Archive-first is safe because builders never touch the
registry — no registry entry references the old slug mid-build, so the neither-exists
interval cannot fail validation. Topics with no predecessor just write.
Topics whose new `id:` equals no thin `id:` (07, 08, 10, 13, 19, 20) have no loader
conflict under any ordering. Shared-file rule: `lessons/11-smart-pointers.md` is
archived by topic 11 only; topic 13 builds standalone and never touches it
(see §4 ambiguity A2).

---

## §4 — Migration allowlist (verified by grep, never memory)

Every `@id` below was confirmed present in `lessons/04-raii.md` on 2026-09-10
(`grep -n 'id:' lessons/04-raii.md`); every practice dir below was confirmed on disk
under `practice/raii/`. Cross-checked against `docs/curriculum-coverage.md` RAI-*/THN-*
rows. Nothing here is deleted by builders — the parent pre-extracts to staging (§5)
and morning closeout removes moved rows from raii.

### 04-raii.md quiz rows moving out (builders: use staged copies, never the donor)

Homed to 06 (`RAI-L1-lifetime`, `RAI-L3-member-order` rows; disposition `move`):
- `l1-lifetime-and-scope` (line 100), `l1-constructors-destructors` (line 124),
  `l1-reverse-destruction-order` (line 178), `l3-member-init-cleanup-order` (line 607).

Homed to 10 (`RAI-L3-ctor-failure`, `RAI-L3-dtor-rules`, `RAI-L3-guarantees`,
`RAI-L4-commit-index` rows; disposition `defer` until 10 exists):
- `l3-partially-constructed-objects` (line 579), `l3-leaks-during-construction` (line 631),
  `l3-destructors-noexcept-termination` (line 653),
  `l3-cleanup-versus-rollback` (line 761),
  `l3-basic-strong-nonthrowing-guarantees` (line 784),
  `l3-raii-boundaries-external-effects` (line 808),
  `l4-prepare-and-commit-exception-safety` (line 1035),
  `l4-record-list-lookup-index-case` (line 1084).

Homed to 11 (`RAI-L2-unique` row; disposition `defer` until 11 exists):
- `l2-unique-ptr-make-unique` (line 420), `l2-custom-deleters` (line 448).

### practice/raii/ exercises moving out (all dirs confirmed on disk)

- To 06: `practice/raii/trace/` (lifetimes; `RAI-L1-lifetime` row).
- To 10: `practice/raii/partial-construct/` (`RAI-L3-ctor-failure`),
  `practice/raii/record-index/` (`RAI-L3-guarantees` part + `RAI-L4-commit-index`).
- To 11: `practice/raii/custom-deleter/` (`RAI-L2-unique`).
- To 12: `practice/raii/move-construct/`, `practice/raii/move-assign/` (`RAI-L4-moves`).

### Thin-lesson salvage: rewrite by default, zero exceptions

All 12 thin lessons grep to ZERO stable `@id`s
(`01-oop-thinking`, `02-encapsulation`, `03-constructors`, `05-copy-move`,
`06-inheritance`, `07-polymorphism`, `08-interfaces`, `09-operators`,
`10-templates-concepts`, `11-smart-pointers`, `12-const-safety`,
`13-solid-patterns` — confirmed `grep -c '@id:'` = 0 for each). No quiz is worth
salvaging by ID; every wave topic rewrites its stages fresh. No exceptions recorded.

### Explicitly NOT in this allowlist — do not touch, do not stage

- 09-retain rows (`l1-resources-beyond-memory`, `l1-manual-cleanup-failures`,
  `l1-owners-versus-borrowers`, `l1-early-returns`, `l1-exception-unwinding`,
  `l1-standard-raii-tools`, `l1-explain-raii-interview`, `l2-ownership-invariants`,
  `l2-acquire-or-fail`, `l2-exactly-once-release`, `l2-noncopyable-owners`,
  `l2-containers-rule-of-zero`, `l3-fallible-close-operations`,
  `l3-borrowers-dangling-references`, `l3-temporary-lifetimes-reference-traps`).
- `practice/raii/` stayers: `guard-basics/`, `acquire-fail/`, `duplicate-release/`
  (module 09), `shared-cycle/` (see A2), `support/`, plus `README.md`.
- Ambiguity A1 (stopped, not guessed): the seven `RAI-L4-moves` quizzes
  (`l4-move-semantics-std-move`, `l4-move-construction`,
  `l4-move-assignment-replacement-cleanup`, `l4-moved-from-contracts`,
  `l4-self-move-behavior`, `l4-rule-of-five-versus-rule-of-zero`,
  `l4-noexcept-moves-container-behavior`) are ledger-homed to 12 but are NOT in the
  C.4 allowlist above, so they stay in `04-raii.md` untouched; the 12 builder teaches
  move semantics fresh per §1 and MUST NOT copy or reference those rows.
- Ambiguity A2 (stopped, not guessed): the two `RAI-L2-shared` quizzes
  (`l2-shared-weak-cycles`, `l2-choose-ownership-model`) and `practice/raii/shared-cycle/`
  are ledger-homed to 13 but are NOT in the C.4 allowlist, so they stay in raii
  untouched; the 13 builder teaches shared ownership fresh per §1 and MUST NOT copy
  or reference those rows. Morning closeout resolves all A1/A2 donor removals.
- Ambiguity A3 (stopped, not guessed): the lock rows homed to 20
  (`l2-lock-guard-unique-lock`, `l4-lock-scope-concurrency-ownership`) likewise stay;
  the 20 builder teaches locking fresh and never stages mutex examples out of raii.

---

## §5 — Donor-freeze protocol

Mechanism (locked): builders never edit `04-raii.md`, `practice/raii/*`, or any raii
validator/verifier. A single serial pre-extraction step, done by the PARENT (grep +
copy, no judgment calls — never a dispatched agent), copies each §4 row to per-topic
staging at `docs/staging/<slug>.md` BEFORE the wave dispatches. Builders build from
their staging copy plus §1; morning closeout removes the moved rows from raii,
rewires the moved practice dirs, and updates raii's gates.

CONTRACT CHOICE (no prior art; parent must create `docs/staging/` during
pre-extraction or substitute an equivalent path and announce it in every dispatch —
builders halt rather than guess the path): staging lives at `docs/staging/<slug>.md`,
one file per receiving topic (06, 10, 11, 12), each containing the verbatim donor rows
for that topic only.

`validate:raii` stays green at every intermediate state, walked state by state:

1. Pre-extraction copies donor rows to staging without editing any donor file —
   donors byte-identical, `validate:raii` green by construction.
2. Wave runs: all 15 builders write only §3-owned files; no two builders edit one
   file because every owned path is disjoint (§3 table) and the only shared file
   (`docs/curriculum-coverage.md`) is row-partitioned by module. Donors untouched,
   `validate:raii` green throughout.
3. Morning closeout, per moved row in one serial pass: remove the row from
   `04-raii.md`, relocate its practice dir, update `validate-raii-curriculum` counts,
   re-run `npm run validate:raii`. Any red halts the pass and is fixed before the
   next row moves — raii is never left half-migrated. Rows under A1/A2/A3 are NOT
   moved in this pass; they remain `published` at `/t/raii/*` per the ledger.

---

## §6 — Builder standing orders (paste verbatim into every wave dispatch)

0. PLAN-THEN-SELF-GRILL (2 rounds, before any lesson prose): write a
   `.hermes/plans/<slug>.md` mini-plan first — unit roster per §1 bullet,
   exercise list with wrong-fix ideas, misconception-to-L3 mapping, and any
   §2 term refinements (refinements apply to your topic only; never rewrite
   shared terms). Then interrogate it twice: round 1 challenges every
   structural choice with your recommendation; round 2 challenges sizes,
   wording, and quiz-type mix. Lock every answer in a `Locked decisions`
   section with one-clause reasons. Only then implement. A topic whose
   mini-plan has no `Locked decisions` section is not ready to build.

1. WRITE FIRST: at most 4 file reads before your first file write. Skim for spellings,
   then scaffold. Research that delays writing is the known failure mode — stage your
   questions in the files, not in your head.
2. BUILD THE FULL CONTROL-FLOW PATTERN: one lesson file (§3 name, frontmatter `id:`
   = plan slug) with Understand → Read-and-trace → Diagnose → Reason-and-defend stages
   plus Practice; one directory per exercise under `practice/<slug>/` with README,
   starter, solution, and wrong-fix files; five verifier files per the §3 row
   (`scripts/validate-<slug>-curriculum.ts`, `scripts/verify-<slug>-practice.ts`,
   `scripts/verify-<slug>-snippets.ts`, `src/curriculum/validate-<slug>.ts`,
   `src/practice/<slug>.ts`), created UNWIRED — never edit the registry, screens,
   `package.json`, progress, or another topic's files.
3. SIZE CAP: one lesson coverage per §1 required bullet plus exit tasks — no bonus
   levels, no extra stages, no follow-up-A–D material smuggled in. Copy caps hold for
   all quoted prose (prompts ≤280 chars, explanations ≤200 chars).
4. LINK/STAGE ASSERTIONS ONLY: when verifying multi-file builds, assert the link or
   stage outcome (compiles / fails-at-compile / fails-at-link), never exact
   diagnostic wording, which varies by compiler.
5. UB IS CLASSIFIED, NEVER EXECUTED: predict-and-classify per the governing rule
   (lifetime, indeterminate values, data races); compile/run only defined programs.
   Cite the exact rule (Guideline number or cppreference section), never the section
   intro. Every `**Sources:**` URL must resolve with a live anchor (`npm run
   check:sources` before finishing); every executable claim needs a verifier case or
   a recorded UB classification.
6. PREREQUISITE RULE: use only your topic's §2-home terms plus earlier topics'
   vocabulary (03/04 frozen list + §2 homes numerically below yours). A later topic
   may be named once as a labeled next step, never used — not in prose, options,
   helpers, or boilerplate. First use of anything else gets a one-sentence plain
   definition where it appears. C++ throughout: `<iostream>`/`std::cout`,
   `std::string`, no C I/O, no C headers where a C++ one exists.
7. STOP-DON'T-GUESS: on a red gate you cannot fix within your owned files, or any
   term/ID/requirement not defined in this contract, HALT the topic, leave the tree
   as-is, and report: what you tried, the exact failing command + output, and the
   missing contract line. Never invent vocabulary, filenames, IDs, or projects.
8. PROOF SCHEMA (end every topic summary with exactly this, filled):
   - `npx tsx scripts/validate-<slug>-curriculum.ts` → output: …
   - `node --import tsx scripts/verify-<slug>-practice.ts` → output: …
   - `node --import tsx scripts/verify-<slug>-snippets.ts` → output: …
   - `npx tsc -b` → output: …
   - `git status --short` (your rows only) → output: …

---

## §7 — Shared Project A–E stand-ins

The plan's Practices reference Projects A–E, which do not exist as pages. Builders
share exactly the stand-ins below and invent no competing projects. Domain precedent
is frozen from topic 02/04 practice (`practice/control-flow/branch-decisions`,
`practice/headers/split-project`, `guard-namespace`, `link-error`).

Shared numeric domain (all projects, fixed inputs, hardcoded — never `cin`/`argv`):
`namespace parcels`; `fee`: 0 for non-positive weights, 4 up to and including 5, 9
above; `express_fee` doubles that price; boundary weights tested are always 0, 5, 6.

- Project A — small report tool [stand-in HOME 04, already built]: single-file parcels
  fee calculator split into headers/sources across `practice/headers/`; change request
  is a boundary-rule change. Topics 05+ reuse A's fee bands as fixed inputs, never
  redefine them.
- Project B — inventory and cart [stand-in INTRODUCED 05, extended 07/08/09]:
  validated item values plus cart totals with container lookup; stream persistence is
  added only after 09. Vocabulary ceiling: free functions + strings only until classes
  land in 05/06; no containers until 07; no algorithms/lambdas/maps until 08; no
  streams until 09. Earlier topics use the value-plus-free-functions shape; the class
  shape arrives with 05/06 and both shapes must agree on the fee-band inputs.
- Project C — ownership under failure [stand-in INTRODUCED 11, decided 13]: project B
  extended with a dynamically owned service and injected DETERMINISTIC
  acquisition/update failures; unique vs shared designs compared with exactly-once
  cleanup, surviving invariants, and documented borrow lifetimes. No threads;
  no timing-based claims.
- Project D — a changing application [stand-in INTRODUCED 14, refactored 16/18]:
  two storage implementations behind one small interface, one Money-or-Quantity value
  type, one useful generic operation; the 18 change request adds a genuine alternate
  implementation plus a test double and removes one abstraction that does not help.
- Project E — independent capstone [stand-in INTRODUCED 19, parallelized 20 as F]:
  a small library/catalog/report application built from a brief across multiple files
  with build instructions, success/failure/boundary tests, a debugger investigation,
  and one unseen requirement change without rewrite; F partitions its independent
  work across joined threads with locked aggregation, deterministic checks, and a
  written ordering proof.

Stand-in discipline: fixed inputs everywhere (fee bands; B's item/cart fixtures are
frozen by the 05 builder's first write and reused verbatim downstream — later topics
link, never redefine); fixed vocabulary ceiling per the prerequisite rule (§6.6);
no project stage may require vocabulary from its later stages.
