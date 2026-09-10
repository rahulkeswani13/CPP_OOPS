# Curriculum coverage ledger

Status: draft — `planned` unless the row's content renders at a live route today.
`published` = renders at a real route today (`/t/reading-primer/*`, `/t/raii/*` five-page
screens, or `/t/:slug` generic screen). Disposition is the migration intent for the
target twenty-module plan in `docs/full-curriculum-plan.md`; Status is today's fact.
Inventory basis (2026-09-09, extended with the control-flow build): `npm run validate` 16 files passed;
`validate:primer` / `validate:raii` / `validate:control-flow` passed; `npm test` 6 files / 74 tests passed;
`@id:` counts — `00-reading-primer.md`: 40, `04-raii.md`: 40, `14-control-flow.md`: 19, all 12 thin lessons: 0,
`00-template-note.md`: 0. Thin lessons render but carry quizzes without stable IDs.
`npm run check:sources` passed 2026-09-09 — every lesson link resolves with a live anchor,
including all 14 control-flow Sources URLs (verified 200s before authoring; no `#fragment`s used). Every executable claim cites its `verify:*` snippet case or a UB
classification with rule; nothing is verified-by-reading.

| Objective ID | Home module | Depends on | Teaching units | Practice / project | Diagnostic / retrieval | Source URL + section | Verifier case or UB rationale | Disposition | Reason | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

## Module 01 — Read, build, and debug a tiny program (`reading-primer`)

| Objective ID | Home module | Depends on | Teaching units | Practice / project | Diagnostic / retrieval | Source URL + section | Verifier case or UB rationale | Disposition | Reason | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PRM-L1-foundations | 01 | assumed background only | 00-reading-primer.md L1 (10 quizzes: l1-main-entry; l1-boxes-and-types; l1-braces-starting-values; l1-locked-box-const; l1-nickname-reference intro; l1-functions-are-jobs; l1-calling-a-function; l1-reading-order; l1-three-shapes; l1-tiny-program) | practice/primer: init-braces; const-lock; trace-calls | L1 quizzes as listed; retrieval via PRM-L2-tracing | cppreference main_function; types; list_initialization; cv; function + LearnCpp counterparts (per-unit Sources lines) | verify:primer primer-smoke-box (compiler path); l1-tiny-program-prints (whole program prints 9); round-2 L1 prose fixes (compile/run, std::, cout, scope) executed 2026-09-09 | retain | core module-01 reading basics; usable as-is | published |
| PRM-L2-tracing | 01 | PRM-L1-foundations | 00-reading-primer.md L2 (10 quizzes: l2-trace-braces; l2-trace-reassignment; l2-trace-const; l2-trace-nickname; l2-trace-string; l2-trace-bool; l2-trace-stacked-calls; l2-five-line-trace; l2-nickname-chain; l2-full-program) | practice/primer: trace-calls; compose; string-bool | L2 predict/ordering/matching quizzes; five-line trace as retrieval of L1 shapes | cppreference statements; operator_assignment; reference; basic_string + LearnCpp counterparts | verify:primer 10 executed L2 cases (l2-trace-braces through l2-full-program), all green 2026-09-09 | retain | hand-tracing is the module-01 exit skill; usable as-is | published |
| PRM-L3-failure-basics | 01 | PRM-L2-tracing | 00-reading-primer.md L3a (4 quizzes: l3-brace-narrowing-refusal; l3-paren-narrowing-silence; l3-uninitialized-read-classify; l3-const-reassignment-refused) + 2 new Diagnose units (l3-scope-outside-braces; l3-assign-not-checked) | practice/primer: narrowing-fix | bugspot + predict quizzes as listed | cppreference list_initialization Narrowing_conversions; default_initialization Indeterminate_values; cv const objects + LearnCpp counterparts | verify:primer l3-paren-chopped + l3-paren-quiz; l3-narrowing-refused + control; l3-const-reassign-refused + control; l3-scope-bonus-refused + control; l3-assign-chops (all green 2026-09-09, reject-plus-control runner added); UB classification for uninit read: indeterminate-value read per default_init rule, never executed | retain | narrowing/uninit/const-diagnosis belongs to module 01 Diagnose stage | published |
| PRM-L4-exit-tasks | 01 | PRM-L2-tracing | 00-reading-primer.md L4 (5 quizzes: l4-explain-snippet-rubric; l4-const-set-once-locals; l4-brace-vs-paren-init; l4-equals-init-meaning; l4-badge-plain-value-defense; retired l4-badge-trace-defend-case, meaning changed to 01-only vocabulary) | practice/primer: explain-snippet; repair-shop (exit task: reproduce 2 refusals, fix overwrite, debugger step) | rubric + badge quizzes double as retrieval of L1–L3 | cppreference function Function_definition; basic_string Operations + LearnCpp counterparts | verify:primer l4-rubric; l4-const-set-once; l4-const-quiz; l4-brace-paren; l4-brace-quiz; l4-badge-values (all green) | retain | exit-task-like evidence for module 01 (build/trace/repair a short program) | published |

## Module 02 — Control flow and bounded iteration (`control-flow`)

| Objective ID | Home module | Depends on | Teaching units | Practice / project | Diagnostic / retrieval | Source URL + section | Verifier case or UB rationale | Disposition | Reason | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| CTL-L1-branches | 02 | 01 | 14-control-flow.md L1 (3 quizzes: l1-else-if-picks-path; l1-switch-break; l1-enum-class-choices) | practice/control-flow: branch-decisions | mcq + predict + matching quizzes as listed; retrieval via CTL-L2-tracing | cppreference if; switch; enum + LearnCpp counterparts (per-unit Sources lines) | verify:control-flow l1-else-if-chain; l1-switch-jump; l1-enum-switch (all green, Apple clang 21, C++20) | retain | module-02 branch basics; usable as-is | published |
| CTL-L1-loops | 02 | CTL-L1-branches | 14-control-flow.md L1 (3 quizzes: l1-while-finishes; l1-do-while-runs-once; l1-counted-for-continue) | practice/control-flow: two-loop-forms | predict quizzes as listed; invariant retrieval via CTL-L2-tracing and CTL-L4-defense | cppreference while; do; for; operator_incdec + LearnCpp counterparts | verify:control-flow l1-while-countdown; l1-do-while-once; l1-for-continue | retain | module-02 loop basics including invariant intro | published |
| CTL-L2-tracing | 02 | CTL-L1-loops | 14-control-flow.md L2 (4 quizzes: l2-branch-boundary; l2-accumulator-sum; l2-nested-count; l2-termination-order) | practice/control-flow: branch-decisions; two-loop-forms | predict + ordering quizzes; termination-order as retrieval of the L1 invariant | cppreference if; for; while + LearnCpp counterparts | verify:control-flow l2-branch-boundary; l2-accumulator; l2-nested-count; l2-termination-order | retain | hand-tracing branches, accumulators, nesting, and termination is the module-02 L2 skill | published |
| CTL-L3-diagnosis | 02 | CTL-L2-tracing | 14-control-flow.md L3 (5 quizzes: l3-off-by-one-fencepost; l3-stray-semicolon; l3-switch-fallthrough; l3-assign-in-condition; l3-no-progress-loop) | practice/control-flow: boundary-repair | bugspot quizzes as listed | cppreference for; if; switch; while + LearnCpp counterparts | verify:control-flow l3-off-by-one, l3-stray-semicolon, l3-switch-fallthrough, l3-assign-in-condition (each broken behavior + repaired control, all green); no-progress classification: body never moves n toward false per the while rule (diagnosis only, never run), repair case l3-no-progress-repair green | retain | all five required module-02 diagnoses | published |
| CTL-L4-defense | 02 | CTL-L2-tracing | 14-control-flow.md L4 (4 quizzes: l4-guard-continue; l4-while-or-for; l4-count-real-work; l4-exit-task-proof) | practice/control-flow: termination-proof; two-loop-forms | scenario + predict quizzes; exit-task rubric as retrieval of L1–L3 | cppreference for; while; if + LearnCpp counterparts; range-for named once as a module-07 next step, never used | verify:control-flow l4-guard-continue; l4-triangular-count; l4-exit-fee; l4-exit-empty | retain | guard/loop-choice defense plus honest work counting plus exit evidence | published |
| CTL-PRACTICE-core | 02 | CTL-L1-loops | none (practice-only row) | practice/control-flow: branch-decisions; boundary-repair; two-loop-forms; termination-proof | practice checks + wrong-fix rejection in verify:control-flow | per-exercise READMEs | verify:control-flow practice suite 16/16 (solutions print PASS; starters + 8 wrong fixes rejected) | retain | runnable today at module-02 depth; inputs hardcoded per plan lock (no cin/argv) | published |

| Objective ID | Home module | Depends on | Teaching units | Practice / project | Diagnostic / retrieval | Source URL + section | Verifier case or UB rationale | Disposition | Reason | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

## Module 03 — Functions, references, and borrowing (`functions`)

| Objective ID | Home module | Depends on | Teaching units | Practice / project | Diagnostic / retrieval | Source URL + section | Verifier case or UB rationale | Disposition | Reason | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PRM-L3-borrow-pitfalls | 03 | 01; 02 (target sequence) | drafts/03-borrowing.md L3b (6 quizzes: l3-unbound-reference-refused; l3-reseat-myth-writes-through; l3-returned-reference-dangles; l3-borrow-outlives-owner; l3-copy-at-the-door; l3-const-box-nonconst-nickname) | practice/primer: nickname-ref (retained, L1-vocabulary only); dangling-diagnose + reseat-myth moved to drafts/practice (prerequisites extracted) | bugspot + scenario quizzes as listed | cppreference reference Lvalue_references + Dangling_references; lifetime Access_outside_of_lifetime + LearnCpp counterparts | verify:primer l3-reseat; l3-reseat-quiz; l3-copy-at-the-door; l3-copy-quiz; UB classification: dangling-return use per lifetime rule (diagnosis only, never run); gap: unbound-reference and borrow-outlives-owner rejections need snippet cases | move | migration table splits reading basics (01) from borrowing depth (03); staged in drafts/03-borrowing.md for module 03 | drafted |
| PRM-L4-borrow-contracts | 03 | PRM-L3-borrow-pitfalls | drafts/03-borrowing.md contracts (5 quizzes: l4-value-vs-reference-borrow; l4-pointer-optional-borrow; l4-const-contract-params; l4-temporary-lifetime-naming; l4-const-ref-extension-limits; l4-const-set-once-locals, l4-brace-vs-paren-init and l4-equals-init-meaning restored to 01 as 01-vocabulary) | reseat-myth moved to drafts/practice (L4 pointer prerequisite extracted) | scenario quizzes as listed | cppreference pointer Null_pointers; lifetime Temporary_object_lifetime; copy_initialization; cv Conversions + LearnCpp counterparts | verify:primer l4-value-vs-ref; l4-first-or; l4-long-enough; l4-const-set-once; l4-const-quiz; l4-brace-paren; l4-brace-quiz; l4-temporaries; l4-extension | move | value/borrow/optional-borrow contracts are module-03 Understand objectives; staged in drafts/03-borrowing.md + drafts/practice | drafted |

## Module 04 — Files, namespaces, and the build pipeline (`headers`)

No existing content. Gap as prose: no lesson, units, practice, or verifier cases exist
for translation-unit/header/namespace objectives; authored in target order (round 2+).

| Objective ID | Home module | Depends on | Teaching units | Practice / project | Diagnostic / retrieval | Source URL + section | Verifier case or UB rationale | Disposition | Reason | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

## Module 05 — Values, objects, and encapsulation (`oop-thinking`)

| Objective ID | Home module | Depends on | Teaching units | Practice / project | Diagnostic / retrieval | Source URL + section | Verifier case or UB rationale | Disposition | Reason | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| THN-oop-thinking | 05 | 04 (target); actual: assumed background only — limitation | lessons/01-oop-thinking.md (L1 only, ~12 sections, 6 unassessed quizzes, 0 stable @ids) | none | 6 quizzes without IDs — no stable retrieval identity | LearnCpp introduction-to-object-oriented-programming; cppreference classes (per-file Sources lines; check:sources never run) | no executable claims; no verifier case — gap | rewrite | introductory depth only, needs L1–L4 + Practice expansion | published |
| THN-encapsulation | 05 | 04 (target); actual: assumed background only — limitation | lessons/02-encapsulation.md (L1 only, 0 stable @ids) | none | quizzes without IDs — no stable retrieval identity | LearnCpp classes-and-class-members; cppreference classes (per-file Sources lines; check:sources never run) | no executable claims; no verifier case — gap | rewrite | introductory depth only, needs L1–L4 + Practice expansion; consolidate with oop-thinking recognition per migration table | published |

## Module 06 — Construction, destruction, and local lifetime (`constructors`)

| Objective ID | Home module | Depends on | Teaching units | Practice / project | Diagnostic / retrieval | Source URL + section | Verifier case or UB rationale | Disposition | Reason | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| THN-constructors | 06 | 05 (target); actual: assumed background only — limitation | lessons/03-constructors.md (L1 only, 0 stable @ids) | none | quizzes without IDs — no stable retrieval identity | LearnCpp constructors; cppreference constructor (per-file Sources lines; check:sources never run) | no executable claims; no verifier case — gap | rewrite | introductory depth only, needs L1–L4 + Practice expansion | published |
| RAI-L1-lifetime | 06 | 05 (target); actual: primer only — limitation | 04-raii.md L1 lifetime (3 quizzes: l1-lifetime-and-scope; l1-constructors-destructors; l1-reverse-destruction-order) | practice/raii: trace (lifetimes) | ordering + predict + codeorder quizzes as listed | c++draft stmt.dcl (scope exit); class.dtor; cppreference destructor (per-unit Sources lines; check:sources never run) | verify:raii reverse-destruction-trace + reverse-destruction-quiz (expect BCA) | move | construction/destruction order and scope-exit destruction belong to module 06 | published |
| RAI-L3-member-order | 06 | RAI-L1-lifetime | 04-raii.md L3 member order (1 quiz: l3-member-init-cleanup-order) | none | matching quiz as listed | c++draft class.base.init; cppreference constructor (per-unit Sources lines; check:sources never run) | no snippet case — gap: member-init order claim needs a construction/destruction print-order case | move | initializer-list order vs declaration order is a module-06 Diagnose objective | published |

## Module 09 — Resource ownership and basic RAII (`raii-basics`)

| Objective ID | Home module | Depends on | Teaching units | Practice / project | Diagnostic / retrieval | Source URL + section | Verifier case or UB rationale | Disposition | Reason | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| RAI-L1-resources | 09 | 08 (target); actual: primer only — limitation | 04-raii.md L1 resources (2 quizzes: l1-resources-beyond-memory; l1-manual-cleanup-failures) | none | matching + bugspot quizzes as listed | cppreference raii; throw Stack_unwinding; Core Guidelines R + E (per-unit Sources lines; check:sources never run) | no snippet case — gap: early-return leak claim needs an executed leak-vs-guard comparison case | retain | module-09 Understand core (resources beyond memory; manual-close branches) | published |
| RAI-L1-ownership-intro | 09 | RAI-L1-lifetime | 04-raii.md L1 ownership (5 quizzes: l1-owners-versus-borrowers; l1-early-returns; l1-exception-unwinding; l1-standard-raii-tools; l1-explain-raii-interview) | practice/raii: guard-basics (part) | scenario + ordering + matching quizzes as listed | cppreference destructor; Core Guidelines R1 (auto resource management); R3 (raw pointer is non-owning) (per-unit Sources lines; check:sources never run) | no dedicated snippet case — gap; guard behavior covered by practice build, not lesson-snippet execution | retain | owner-vs-observer and scope/return cleanup are module-09 Read-and-trace core | published |
| RAI-L2-invariants | 09 | RAI-L1-ownership-intro | 04-raii.md L2 guards (4 quizzes: l2-ownership-invariants; l2-acquire-or-fail; l2-exactly-once-release; l2-noncopyable-owners) | practice/raii: guard-basics; acquire-fail; duplicate-release | matching + bugspot + ordering + codeorder quizzes as listed | cppreference constructor + destructor; Core Guidelines C21 (per-unit Sources lines; check:sources never run) | no lesson-snippet case — gap; exactly-once/noncopyable behavior covered by practice builds in verify:raii | retain | acquire-or-fail construction and exactly-once release are module-09 Understand/Diagnose core | published |
| RAI-L2-zero-containers | 09 | 08 for vector use (target); actual: no container prerequisite — limitation | 04-raii.md L2 Rule of Zero (1 quiz: l2-containers-rule-of-zero) | none | scenario quiz as listed | Core Guidelines C20 (Rule of Zero); cppreference vector (per-unit Sources lines; check:sources never run) | no snippet case — gap: usage-level claim, needs a composed-member compiles-and-cleans case | retain | Rule of Zero at usage level is module-09 Reason-and-defend core | published |
| RAI-L3-file-errors | 09 | RAI-L1-resources | 04-raii.md L3 fallible close (1 quiz: l3-fallible-close-operations) | none | bugspot quiz as listed | cppreference fclose; Core Guidelines E (per-unit Sources lines; check:sources never run) | no snippet case — gap: needs a failed-write state-check case toward the module-09 exit evidence | retain | reporting file-operation failure without claiming destructor success is module-09 exit evidence | published |
| RAI-L3-borrow-temporary | 09 (concept home stays 03; link back, no re-teach) | 03; RAI-L1-ownership-intro | 04-raii.md L3 borrows (2 quizzes: l3-borrowers-dangling-references; l3-temporary-lifetimes-reference-traps) | none | scenario + matching quizzes as listed | Core Guidelines R3; c++draft class.temporary; cppreference lifetime (per-unit Sources lines; check:sources never run) | UB classification: use-outside-lifetime per lifetime rule (diagnosis only, never run) | retain | applied in 09 as diagnostic retrieval of module-03 borrow rules; later use links back instead of re-teaching | published |
| RAI-PRACTICE-core | 09 | RAI-L1-ownership-intro | none (practice-only row) | practice/raii: trace; guard-basics; acquire-fail; duplicate-release | practice checks + wrong-fix rejection in verify:raii | per-exercise READMEs (sources not yet per-SOP — gap) | verify:raii practice suite builds + checks for the four listed exercises | retain | runnable today at module-09 depth | published |

## Module 10 — Error channels, exceptions, and unwinding (`exceptions`)

Destination topic not built yet — all rows below are `defer`, content stays live at
`/t/raii/*`. Do not delete.

| Objective ID | Home module | Depends on | Teaching units | Practice / project | Diagnostic / retrieval | Source URL + section | Verifier case or UB rationale | Disposition | Reason | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| RAI-L3-ctor-failure | 10 | 09 (target) | 04-raii.md L3 ctor failure (2 quizzes: l3-partially-constructed-objects; l3-leaks-during-construction) | practice/raii: partial-construct | predict + ordering quizzes as listed | c++draft except.ctor; cppreference constructor; unique_ptr (per-unit Sources lines; check:sources never run) | no snippet case — gap: member-unwinding on throwing ctor needs an executed survivor-state case | defer | destination topic not built yet — do not delete; throwing construction deferred to 10 per module-06 spec | published |
| RAI-L3-dtor-rules | 10 | RAI-L3-ctor-failure | 04-raii.md L3 dtors (1 quiz: l3-destructors-noexcept-termination) | none | predict quiz as listed (expects termination) | cppreference destructor; terminate (per-unit Sources lines; check:sources never run) | verify:raii throwing-destructor-terminates (expects SIGABRT; termination observed on the test compiler, never claimed as portable behavior) | defer | destination topic not built yet — do not delete; noexcept/terminate rules home is 10 | published |
| RAI-L3-guarantees | 10 | 09 (target) | 04-raii.md L3 guarantees (3 quizzes: l3-cleanup-versus-rollback; l3-basic-strong-nonthrowing-guarantees; l3-raii-boundaries-external-effects) | practice/raii: record-index (part) | ordering + scenario + codeorder quizzes as listed | cppreference throw Stack_unwinding; terminate; Core Guidelines E4 + R (per-unit Sources lines; check:sources never run) | no snippet case — gap: guarantee grades need prepare-then-commit execution cases | defer | destination topic not built yet — do not delete; guarantee grades home is 10 | published |
| RAI-L4-commit-index | 10 | RAI-L3-guarantees | 04-raii.md L4 commit (2 quizzes: l4-prepare-and-commit-exception-safety; l4-record-list-lookup-index-case) | practice/raii: record-index | case quizzes as listed | Core Guidelines E4; cppreference vector (per-unit Sources lines; check:sources never run) | no snippet case — gap | defer | destination topic not built yet — do not delete; transactional update home is 10 | published |

## Module 11 — Dynamic storage and exclusive smart ownership (`smart-pointers`)

| Objective ID | Home module | Depends on | Teaching units | Practice / project | Diagnostic / retrieval | Source URL + section | Verifier case or UB rationale | Disposition | Reason | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| RAI-L2-unique | 11 | 10 (target); actual: primer only — limitation | 04-raii.md L2 unique (2 quizzes: l2-unique-ptr-make-unique; l2-custom-deleters) | practice/raii: custom-deleter | predict + bugspot quizzes as listed | cppreference unique_ptr; make_unique; fclose (per-unit Sources lines; check:sources never run) | verify:raii unique-ptr-move-quiz + file-closer-deleter | defer | destination topic not built yet — do not delete; raw new/delete taught alongside its safer replacement per migration table | published |
| THN-smart-pointers-unique | 11 | 10 (target); actual: assumed background only — limitation | lessons/11-smart-pointers.md unique-ownership portions (L1 only, 0 stable @ids) | none | quizzes without IDs — no stable retrieval identity | cppreference unique_ptr; LearnCpp smart-pointers-move-semantics (per-file Sources lines; check:sources never run) | no executable claims; no verifier case — gap | rewrite | introductory depth only, needs L1–L4 + Practice expansion; split unique (11) from shared (13) per migration table | published |

## Module 12 — Copy, move, and resource-owning value types (`copy-move`)

Destination topic not built yet — all rows below are `defer`, content stays live at
`/t/raii/*`. Do not delete.

| Objective ID | Home module | Depends on | Teaching units | Practice / project | Diagnostic / retrieval | Source URL + section | Verifier case or UB rationale | Disposition | Reason | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| RAI-L4-moves | 12 | 11 (target) | 04-raii.md L4 moves (7 quizzes: l4-move-semantics-std-move; l4-move-construction; l4-move-assignment-replacement-cleanup; l4-moved-from-contracts; l4-self-move-behavior; l4-rule-of-five-versus-rule-of-zero; l4-noexcept-moves-container-behavior) | practice/raii: move-construct; move-assign | predict + codeorder + bugspot quizzes as listed | cppreference move_constructor; move_assignment; move (valid-but-unspecified); Core Guidelines C64 + C65 + C20 + C21 + C66; move_if_noexcept (per-unit Sources lines; check:sources never run) | verify:raii move-construction-quiz; moved-from treated as valid-but-unspecified per the move reference — never asserted empty, never executed for UB | defer | destination topic not built yet — do not delete; custom-owner special members home is 12 | published |
| THN-copy-move | 12 | 11 (target); actual: assumed background only — limitation | lessons/05-copy-move.md (L1 only, 0 stable @ids) | none | quizzes without IDs — no stable retrieval identity | cppreference copy_constructor; LearnCpp classes-and-class-members (per-file Sources lines; check:sources never run) | no executable claims; no verifier case — gap | rewrite | introductory depth only, needs L1–L4 + Practice expansion; must correct moved-from claims to valid-but-unspecified per migration table | published |
| RAI-PRACTICE-advanced | 12 (part; also 10; 11; 13) | 09 (actual) | none (practice-only row) | practice/raii: partial-construct; custom-deleter; move-construct; move-assign; shared-cycle; record-index | practice checks + wrong-fix rejection in verify:raii | per-exercise READMEs (sources not yet per-SOP — gap) | verify:raii practice suite builds + checks for the six listed exercises | defer | destination topics not built yet — do not delete; keep running as advanced material | published |

## Module 13 — Shared ownership and lifetime-aware observation (`shared-ownership`)

| Objective ID | Home module | Depends on | Teaching units | Practice / project | Diagnostic / retrieval | Source URL + section | Verifier case or UB rationale | Disposition | Reason | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| RAI-L2-shared | 13 | 11; 12 (target) | 04-raii.md L2 shared (2 quizzes: l2-shared-weak-cycles; l2-choose-ownership-model) | practice/raii: shared-cycle | predict + scenario quizzes as listed | cppreference shared_ptr; weak_ptr (per-unit Sources lines; check:sources never run) | no snippet case — gap: deterministic single-threaded count-trace case needed | defer | destination topic not built yet — do not delete | published |
| THN-smart-pointers-shared | 13 | 11; 12 (target); actual: assumed background only — limitation | lessons/11-smart-pointers.md shared-ownership portions (L1 only, 0 stable @ids) | none | quizzes without IDs — no stable retrieval identity | cppreference shared_ptr; Core Guidelines (per-file Sources lines; check:sources never run) | no executable claims; no verifier case — gap | rewrite | introductory depth only; shared/weak observation home is 13, split from unique per migration table | published |

## Module 14 — Inheritance, polymorphism, and interfaces (`polymorphism`)

| Objective ID | Home module | Depends on | Teaching units | Practice / project | Diagnostic / retrieval | Source URL + section | Verifier case or UB rationale | Disposition | Reason | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| THN-inheritance | 14 | 13 (target); actual: assumed background only — limitation | lessons/06-inheritance.md (L1 only, 0 stable @ids) | none | quizzes without IDs — no stable retrieval identity | LearnCpp basic-inheritance-in-c; cppreference derived_class (per-file Sources lines; check:sources never run) | no executable claims; no verifier case — gap | rewrite | introductory depth only, needs L1–L4 + Practice expansion; consolidate repeated dispatch examples per migration table | published |
| THN-polymorphism | 14 | THN-inheritance (target) | lessons/07-polymorphism.md (L1 only, 0 stable @ids) | none | quizzes without IDs — no stable retrieval identity | cppreference virtual; LearnCpp virtual-functions (per-file Sources lines; check:sources never run) | no executable claims; no verifier case — gap | rewrite | introductory depth only, needs L1–L4 + Practice expansion | published |
| THN-interfaces | 14 | THN-polymorphism (target) | lessons/08-interfaces.md (L1 only, 0 stable @ids) | none | quizzes without IDs — no stable retrieval identity | cppreference abstract_class; LearnCpp pure-virtual-functions (per-file Sources lines; check:sources never run) | no executable claims; no verifier case — gap | rewrite | introductory depth only, needs L1–L4 + Practice expansion; keep substantive contracts and failure modes | published |

## Module 15 — Operators and coherent value semantics (`operators`)

| Objective ID | Home module | Depends on | Teaching units | Practice / project | Diagnostic / retrieval | Source URL + section | Verifier case or UB rationale | Disposition | Reason | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| THN-operators | 15 | 14 (target); actual: assumed background only — limitation | lessons/09-operators.md (L1 only, 0 stable @ids) | none | quizzes without IDs — no stable retrieval identity | cppreference operators; LearnCpp overloading-arithmetic-operators (per-file Sources lines; check:sources never run) | no executable claims; no verifier case — gap | rewrite | introductory depth only, needs L1–L4 + Practice expansion; advanced ADL/hidden friends to follow-up C | published |

## Module 16 — Generic code with templates and concepts (`templates`)

| Objective ID | Home module | Depends on | Teaching units | Practice / project | Diagnostic / retrieval | Source URL + section | Verifier case or UB rationale | Disposition | Reason | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| THN-templates | 16 | 15 (target); actual: assumed background only — limitation | lessons/10-templates-concepts.md (L1 only, 0 stable @ids) | none | quizzes without IDs — no stable retrieval identity | cppreference templates + constraints; LearnCpp function-templates (per-file Sources lines; check:sources never run) | no executable claims; no verifier case — gap | rewrite | introductory depth only, needs L1–L4 + Practice expansion; SFINAE/forwarding/CRTP/erasure to follow-up A | published |

## Module 17 — Const-correct and `constexpr` designs (`const-constexpr`)

| Objective ID | Home module | Depends on | Teaching units | Practice / project | Diagnostic / retrieval | Source URL + section | Verifier case or UB rationale | Disposition | Reason | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| THN-const-safety | 05 (member-const part) + 17 (deeper const) | 04 (target); actual: assumed background only — limitation | lessons/12-const-safety.md (L1 only, 0 stable @ids) | none | quizzes without IDs — no stable retrieval identity | cppreference cv; LearnCpp const-class-objects-and-member-functions (per-file Sources lines; check:sources never run) | no executable claims; no verifier case — gap | rewrite | introductory depth only; split member-const (05) from deeper const (17) per migration table | published |

## Module 18 — SOLID, patterns, and sustainable design (`design`)

| Objective ID | Home module | Depends on | Teaching units | Practice / project | Diagnostic / retrieval | Source URL + section | Verifier case or UB rationale | Disposition | Reason | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| THN-solid | 18 | 17 (target); actual: assumed background only — limitation | lessons/13-solid-patterns.md (L1 only, 0 stable @ids) | none | quizzes without IDs — no stable retrieval identity | wikipedia SOLID; refactoring.guru design-patterns; Core Guidelines (per-file Sources lines; check:sources never run) | no executable claims; no verifier case — gap | rewrite | introductory depth only, needs L1–L4 + Practice expansion; Pimpl to follow-up C; emphasize concrete design needs | published |

## Module 20 — Threads, locks, and shared state (`concurrency`)

Destination topic not built yet — all rows below are `defer`, content stays live at
`/t/raii/*`. Do not delete. Per SOP, passing runs never prove race freedom.

| Objective ID | Home module | Depends on | Teaching units | Practice / project | Diagnostic / retrieval | Source URL + section | Verifier case or UB rationale | Disposition | Reason | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| RAI-L2-lock | 20 | 09 (target); threads unbuilt | 04-raii.md L2 locks (1 quiz: l2-lock-guard-unique-lock) | none | matching quiz as listed | cppreference lock_guard; unique_lock; Core Guidelines CP.20 (per-unit Sources lines; check:sources never run) | no snippet case — gap; mutex examples deferred to 20 per module-09 spec | defer | destination topic not built yet — do not delete | published |
| RAI-L4-lock-scope | 20 | RAI-L2-lock | 04-raii.md L4 lock scope (1 quiz: l4-lock-scope-concurrency-ownership) | none | case quiz as listed | cppreference lock_guard; Core Guidelines CP.20 (per-unit Sources lines; check:sources never run) | no snippet case — gap; passing runs cannot prove race freedom per SOP | defer | destination topic not built yet — do not delete | published |

## Authoring template (not learner content)

| Objective ID | Home module | Depends on | Teaching units | Practice / project | Diagnostic / retrieval | Source URL + section | Verifier case or UB rationale | Disposition | Reason | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TPL-note | — | — | lessons/00-template-note.md (authoring template, 0 @ids) | — | — | — | no claims | remove | not learner content; keep file as authoring aid, exclude from learner coverage | planned |

## Migration dependencies

- RAII L2/L4 ownership rows (RAI-L2-unique, RAI-L2-shared, RAI-L4-moves) are blocked
  until modules 10–13 exist; they stay `defer` + `published` at `/t/raii/*` meanwhile.
- RAII L3 exception rows (RAI-L3-ctor-failure, RAI-L3-dtor-rules, RAI-L3-guarantees,
  RAI-L4-commit-index) are blocked until module 10 exists.
- RAII lock rows (RAI-L2-lock, RAI-L4-lock-scope) are blocked until module 20 exists;
  per the module-09 spec no mutex example may move into module 09 itself.
- Primer borrow rows (PRM-L3-borrow-pitfalls, PRM-L4-borrow-contracts) are staged in
  `drafts/03-borrowing.md` (+ `drafts/practice/`: dangling-diagnose, reseat-myth) for
  module 03, which needs module 02 (control flow, currently empty) before it.
  Three misfiled 01-vocabulary units were restored to L4 in round 2; see rows.
- All 12 thin-lesson rows are `rewrite`: they render today but carry zero stable `@id`
  assessments, so no checkmark identity exists to preserve; semantically replaced
  quizzes get new IDs per the SOP when rewritten.
- `npm run check:sources` passed 2026-09-09 — every lesson link resolves with a
  live anchor, including round-2 additions (`#Block_scope`, std::cout page).
  Re-run after future content edits; older rows keep their transcribed citations.

## Published vs planned

Renders real content today (`published`): `/t/reading-primer/*` (five-page primer
screen, 31 stable `@id`s: 10 L1 + 10 L2 + 6 L3 + 5 L4; retired
l4-badge-trace-defend-case replaced by l4-badge-plain-value-defense), `/t/raii/*` (five-page RAII screen, 40 stable `@id`s),
and `/t/:slug` (generic screen rendering every lesson including the 12 thin lessons
and this ledger's unassessed quizzes). Everything else in this ledger is `planned`
(authoring template) or `defer`/`move`/`rewrite` migration intent on published rows —
no row describes content that does not exist yet as anything but a prose gap.
