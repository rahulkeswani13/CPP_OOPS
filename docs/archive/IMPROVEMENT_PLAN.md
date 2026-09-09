# C++ OOPs Explainer: implementation plan for deeper learning

Status: historical engineering plan; baseline observations below are dated, not current certification.

Current scope and sequence: `docs/full-curriculum-plan.md`. Current authoring workflow:
`docs/curriculum-authoring-sop.md`. Those documents supersede the curriculum restrictions,
row targets, and delivery sequence in this historical plan.

Audience: an AI coding agent continuing work in this repository.

## 1. Objective and execution contract

Improve this project from an introductory quiz site into a credible personal tool for learning C++ through practice and preparing for senior engineering interviews. Preserve its small, local-first architecture. Prioritize technical correctness, meaningful practice, and useful feedback over more UI features or more questions.

The intended outcome is that a learner can explain a concept, read unfamiliar code using it, implement a small working example, diagnose a realistic failure, and discuss tradeoffs without relying on memorized wording.

Read `AGENTS.md`, this document, `IDEA.md`, and the existing code before implementing. The historical plan is `.hermes/plans/2026-09-07_190500-cpp-oops-explainer-site.md`; use it as context, not as proof that features exist.

### Non-negotiable repository constraints

- Never run `git commit`, `git push`, or any other git-mutating command. Leave changes uncommitted. Preserve existing user changes.
- Never touch `RAG_game`. Use development port **5222** only.
- Keep TypeScript strict and do not introduce `any`. Type exports.
- Keep quiz prompts at most 280 characters and quiz explanations at most 200 characters.
- Keep targets at least 44px, visible focus, keyboard usability, and reduced-motion support.
- Progress remains localStorage checkmarks in `src/progress.ts`, schema version 1. No accounts, analytics, scores, attempt histories, or new mastery database.
- Retain Vite, React, TypeScript, Tailwind, and React Router. No framework rewrite, backend, online compiler service, or deployment work.
- Follow the focused twenty-topic practical C++ curriculum. Do not expand to exhaustive language coverage, an interview chatbot, or a gamified product.

### Deliberate revisions to the historical plan

This proposal changes the delivery sequence from “all L1, then all L2…” to “one complete RAII reference lesson, then carefully expand.” Existing introductory material remains available during the transition.

Replace the exact-ten-questions target with objective coverage and question quality. Until the validator is deliberately updated, its existing density warnings remain expected behavior; do not hide unrelated errors. Update documentation and tests together when changing this rule.

Add locally runnable C++ practice outside the site's short quiz snippets. The existing 12-line quiz-code limit remains. Full practice files can be longer because they are a different artifact, not a workaround for quiz limits.

The old plan includes commit instructions, unverifiable generation-time estimates, and a direction to copy source text verbatim. Do not follow those. Follow current repository rules, work by acceptance gates, and write original explanations with precise citations.

## 2. Observed baseline and limits of the assessment

At planning time:

- There are 14 published lesson files: one reading primer and 13 topics. `00-template-note.md` is an additional authoring template excluded from publication.
- Every published lesson has only L1, although the index advertises L1–L4.
- Eight quiz formats exist. The pipeline is markdown → parser AST → adapter → view AST → React components.
- `src/lessons/adapt.ts` collects all prose for a level before its quizzes and aggregates sources. It does not preserve the original prose/quiz sequence as a unified sequence of blocks.
- Matching, ordering, and code-ordering view explanations are set to empty strings by the adapter. Inspect the parser before changing this: preserving explanation text requires an end-to-end contract change.
- Quiz submission records an answered checkmark regardless of correctness. Manual level completion is separate. These are participation indicators, not evidence of mastery.
- Quiz progress IDs contain positional indexes. Content reordering can change the meaning of saved checkmarks.
- `Topic.tsx` hardcodes a total of 10 quizzes per level.
- `src/lessons/load.ts` silently skips parse failures. A broken lesson can disappear from the index.
- README and code comments contain obsolete scaffold/follow-up language.
- The view quiz types use `format: string` and rendering relies on casts. This makes new content changes less safe than a discriminated union would.
- The current tests concentrate on parser/validator behavior. Two browser tests cover an introductory path; they do not establish complete interaction or accessibility coverage.

Checks observed during the assessment: 21 unit tests passed; all 15 markdown files passed lesson validation; TypeScript and production build passed. The `tsx` CLI encountered a sandbox IPC restriction, so the same validator was successfully run with `node --import tsx scripts/validate-lessons.ts`. Browser tests were not run, and no rendered visual audit was performed. Recheck the baseline before implementation; do not reuse these results as fresh verification.

## 3. Priorities and dependencies

| Phase | Deliverable | Depends on | Exit condition |
| --- | --- | --- | --- |
| 0 | Inventory and truthful product copy | Nothing | Published coverage is visible and accurately described |
| 1 | Reliable content/rendering contract | 0 | Ordered content, explanations, stable identity, useful validation |
| 2 | Complete RAII L1–L4 reference lesson and local practice | 1 | Technical review, executable examples, meaningful exercises |
| 3 | Navigation and honest progress presentation | 1, RAII draft | A long lesson remains usable and resumable |
| 4 | Remaining curriculum expanded in dependency order | 2, 3 | Every topic meets the reference quality gate |
| 5 | Final regression and handoff | All required phases | Checks pass and limitations are documented |

Do not build all advanced lessons before validating the reference lesson. If resources are limited, finish phases 0–3 and explicitly report the remaining curriculum as incomplete. Do not label partial work “senior ready.”

## 4. Phase 0 — establish reality and fix misleading presentation

### Tasks

1. Inspect actual lesson counts, levels, quiz formats, objectives, source links, and current scripts. Read applicable nested instructions before editing files.
2. Run the current unit tests, validator, TypeScript check, and production build. Inspect `playwright.config.ts` before running browser checks; confirm its server uses port 5222.
3. Create `docs/content-audit.md` with a row per published lesson: available levels, objective gaps, suspect claims, weak questions, practice status, and review status. Mark unreviewed content as unreviewed.
4. Update index copy to describe available content accurately. Derive per-topic level availability from parsed data rather than hardcoding all four levels.
5. Update README to describe files and commands that actually exist. Remove obsolete “follow-up” claims and comments about missing loaders that are already implemented.
6. Keep the primer visibly distinct from the 13 full topics. It is intentionally introductory and does not need L2–L4.

### Acceptance criteria

- Index labels reflect actual parsed levels, including when only L1 is available.
- No generic claim implies that unfinished levels exist.
- Existing lesson URLs continue to work.
- Documentation distinguishes implemented functionality from planned work.
- No new placeholder lessons are published merely to make coverage look complete.

## 5. Phase 1 — strengthen the content pipeline without a rewrite

Primary files: `src/lessons/types.ts`, `parse.ts`, `adapt.ts`, `load.ts`, `src/components/types.ts`, `src/screens/Topic.tsx`, `scripts/validate-lessons.ts`, and parser tests.

### 5.1 Preserve the teaching sequence

Represent a level as an ordered sequence of typed blocks, including prose sections and quizzes. Preserve source order through parsing, adaptation, and rendering so a question can immediately follow the concept it tests.

Keep sources associated with the prose section they substantiate. A deduplicated end-of-level bibliography can supplement those links, but must not be the only attribution available for a long lesson.

Avoid introducing a general markdown framework just for this change. Support the repository's explicit syntax and reject unsupported structural syntax with actionable diagnostics. Maintain current code-block ordering and inline bold/code behavior.

Acceptance: a fixture containing prose A → quiz A → prose B → code → quiz B renders in that order, and source links remain associated with their sections.

### 5.2 Preserve feedback for every quiz format

Add explanation fields to parser types that lack them. Parse, validate, adapt, and render explanations for matching, ordering, and code-ordering. Require a nonempty explanation for each published quiz, preserving the 200-character cap.

For deeper reasoning, put the extended explanation in an adjacent lesson section or a practice solution. Do not bypass the cap with hidden quiz fields.

Acceptance: meaningful explanation text survives a parse/adapt round trip for all eight formats. Feedback never asks the learner to read an empty note.

### 5.3 Use typed quiz dispatch

Give each view quiz variant a literal format discriminant and render using an exhaustive switch. Avoid broad assertions that claim an arbitrary quiz has the expected shape. Keep an adapter only where it meaningfully transforms data; do not merge all layers merely for aesthetic consistency.

Acceptance: TypeScript catches an unhandled quiz variant; malformed formats fail validation rather than silently rendering as MCQ.

### 5.4 Introduce stable content identity while keeping progress version 1

Add explicit IDs to quizzes before rewriting or reordering them. Choose and document one backward-compatible markdown convention, such as an ID metadata line immediately below the quiz header. Validate uniqueness across a lesson and ensure metadata never appears as prose.

Use those IDs in rendering keys and progress keys. Preserve the existing `done` and `quizzes` boolean maps and version 1. Do not store answer content, correctness histories, dates, or grades.

Capture a frozen mapping of existing positional IDs to explicit IDs **before** editing the original questions. Migrate answered flags only when the old question is semantically the same. Do not infer historical identity from the new order. Changed or replaced questions get new IDs and no inherited flag. Keep migration idempotent, preserve unrelated flags, and document legacy level-completion semantics.

Acceptance: inserting or moving an unchanged quiz does not move its answered checkmark to another question; malformed/missing storage is safe; existing manual completion flags are retained. A blocked localStorage write must not break the session.

### 5.5 Validate quality-related structure, not arbitrary volume

Remove the exact-ten density rule and use actual quiz length for progress totals. Do not substitute a different universal quota.

Require stable IDs, valid formats, correct option cardinality, nonempty explanations, valid level ordering, required source structure, and unique lesson IDs. Reject duplicate levels and dangling practice references. Keep prompt/explanation/snippet caps.

Maintain a coverage report for implemented levels and associated practice. Missing future levels should be visible but should not break incremental delivery. Provide a final completeness check for all 13 topics at L1–L4, excluding the primer and template.

Do not silently omit malformed published content. Validation/build should surface the filename and useful location. Keep the template exemption explicit rather than broadly swallowing parser errors.

Acceptance: an invalid published lesson produces an actionable failure; a valid partial lesson remains publishable and accurately labeled; a level with 6 or 12 good quizzes has a correct denominator.

## 6. Educational standard for all lessons

### Level definitions

| Level | Learner action | Evidence of learning |
| --- | --- | --- |
| L1 — understand | Explain the problem and recognize the concept | Distinguish the concept from a plausible misconception |
| L2 — read and implement | Trace concrete C++ and write a small example | Predict specified behavior and complete a working implementation |
| L3 — diagnose | Find and fix realistic faults | Explain the failure mechanism and demonstrate a correction |
| L4 — reason and defend | Compare designs under constraints | State assumptions, justify a choice, and explain its costs |

Each level must have explicit, observable objectives. Use “explain why,” “implement,” “diagnose,” or “compare,” not vague goals such as “know RAII.” Each objective needs at least one exercise that actually tests it. One exercise may test multiple objectives.

### Prerequisite placement (gradual build)

A level may use only concepts introduced in earlier topics or earlier levels of its own topic, plus assumed background (arithmetic/comparison/logical operators, `if`/`else`, ternary, call syntax, `return`). Each concept has exactly one home topic; other topics link back instead of re-teaching, and a later topic may be named only as a labeled next step. Practice helpers and snippets count as content under this rule. C++ throughout: `<iostream>`/`std::cout`, no C I/O.

### Question quality checklist

- Test a C++ concept or design judgment, not a word from a metaphor.
- Distractors represent credible misconceptions. Avoid absurd choices that reveal the answer without understanding the concept.
- Provide enough context for a unique answer when using single-answer formats.
- Explain why the answer follows from the rule, not merely repeat the selected option.
- Avoid “always,” “never,” and “guaranteed” unless the stated conditions justify them.
- Do not ask for deterministic output from undefined behavior. Ask learners to classify the behavior and explain why instead.
- Distinguish undefined, unspecified, implementation-defined, well-defined, and ill-formed cases where relevant; verify those distinctions against sources.
- Use fill-in-the-blank sparingly for syntax or precise terminology. Remove analogy-word questions such as “a toaster should not do your ____.”
- Use code ordering only where a unique order is required. Multiple valid implementations must not be graded against one arbitrary sequence.
- Do not use a multiple-choice “best design” question when unstated constraints decide the answer. Put nuanced design discussions in self-assessed practice.
- Avoid repetitive questions added only to increase counts. Prefer a transfer problem over another rephrasing of the definition.

### Source and technical review policy

During implementation, verify nuanced C++ claims using primary references: cppreference language/library pages, the C++ Core Guidelines, and standard wording when necessary. Open and read the relevant source rather than copying a URL from another lesson. Record compiler and language-standard assumptions for examples.

Use original explanations. Link to precise relevant sections where possible, maintaining the current minimum source requirement unless explicitly revised with documentation. Sources must support the nearby claim; two generic homepage links are not sufficient evidence.

Maintain C++20 as the default practice standard because the curriculum includes concepts. Label version-specific behavior and extensions. Compilation can verify an example, but cannot prove that a general language claim is correct or that undefined behavior is absent.

Record substantive corrections in `docs/content-audit.md`: original issue, corrected claim, supporting source, and verification performed. Do not claim the whole course has been fact-checked after reviewing only samples.

## 7. Phase 2 — build RAII as the complete reference lesson

Primary content: `lessons/04-raii.md`.

### L1: lifetime and ownership

Objectives: distinguish owning a resource from using it; explain cleanup tied to lifetime; identify where a local object's lifetime ends.

Use at most one brief analogy, then transition to actual C++. Explain that RAII is about resource ownership, not just heap memory. Introduce `std::lock_guard`, a standard file wrapper, or `std::unique_ptr` as concrete examples without assuming all related topics have already been taught.

Questions should distinguish ownership from borrowing and identify the cleanup event in a small normal-scope example. Remove blanket claims that cleanup occurs on every possible exit. State the scope of guarantees and defer detailed exceptional cases to L3.

### L2: construction, destruction, and implementation

Objectives: trace nested-scope destruction order; explain constructor/destructor pairing; write a small noncopyable resource guard.

Include runnable examples of normal exit and early return. State which calls are teaching stand-ins and provide actual definitions in the practice files. Explain that a compiler needs those definitions even when a lesson snippet omits them for readability.

Introduce the risk of accidental copying of an owning wrapper. For the first wrapper, delete copy and move operations; teach move support after ownership transfer has been introduced, rather than quietly giving beginners a double-release example.

### L3: exception paths and failure mechanisms

Objectives: explain cleanup during ordinary stack unwinding; diagnose double release; explain cleanup of fully constructed members when later construction fails; recognize a destructor that can throw as a design risk.

Use a deterministic fake-resource registry with acquire/release counters instead of platform-specific handles. Simulate acquisition failure and early return. Explain limits involving abnormal termination without suggesting those paths are equivalent to ordinary unwinding. Verify exact language claims before publication.

Provide a broken wrapper exercise that reveals an ownership error without invoking actual undefined behavior. The fake registry can report duplicate releases so the learner sees the mechanism safely and deterministically.

### L4: exception guarantees and design tradeoffs

Objectives: compare standard wrappers with a custom owner; distinguish resource safety from broader invariant/transaction guarantees; explain the basic and strong exception guarantees in a scoped example; justify ownership and borrowing choices.

Include an interview discussion: “A function updates two pieces of state and acquires a resource. Cleanup works, but an exception leaves only one update applied. What does RAII solve, and what remains?” Supply assumptions and a rubric; do not imply one universal design answer.

Prefer Rule of Zero in normal application design. A custom guard is a teaching exercise or a boundary adapter, not the default recommendation for every resource.

### Required practice set

1. **Trace:** predict release order in nested scopes, then compile and compare.
2. **Implement:** complete a guard that acquires one fake handle, releases once, and prohibits copying.
3. **Debug:** repair a duplicate-release fault; show a failing check before the fix and a passing check after it.
4. **Extend:** once copy/move prerequisites are available, add move construction and move assignment, test the moved-from state, and explain the ownership transfer.
5. **Discuss:** contrast resource cleanup with rollback of logical state under exceptions.

### Reference lesson acceptance gate

- All four levels have distinct, observable objectives and meaningful practice.
- Examples and solutions compile under the documented standard.
- Deliberately broken examples are explicitly categorized and handled separately.
- Questions do not require advanced material before it is introduced or linked as a prerequisite.
- Every exercise includes an expected result or a self-assessment rubric.
- The learner can reach prerequisites, practice instructions, solutions, and the next topic.
- No count-padding, empty explanations, or unsupported blanket guarantees remain.
- Complete a human-style walkthrough: read the lesson, attempt the exercise without looking at the solution, follow the provided commands, and assess whether the feedback explains mistakes. Report that this is an agent walkthrough, not real learner research.

## 8. Local C++ practice architecture

Do not build an in-browser compiler for this iteration. Store small C++ projects with clear local commands and make their instructions available through the site.

Suggested layout:

```text
practice/
  README.md
  raii/
    guard-basics/
      README.md
      starter.cpp
      solution.cpp
      checks.hpp
    exception-cleanup/
      README.md
      starter.cpp
      solution.cpp
      checks.hpp
scripts/
  verify-practice.ts
docs/
  content-audit.md
```

Choose the smallest shared harness needed; do not add a heavyweight C++ build system for a handful of single-file exercises. Separate exercises into their own translation units. Keep generated binaries in a temporary directory or an ignored build directory.

Each exercise README must state prerequisites, objective, files to edit, compiler standard, exact compile/run commands, expected results, hints, and the solution rubric. Starter failures must be intentional and clearly described. Solutions must be separately discoverable, not displayed before the learner attempts the task.

The site must provide usable instructions and access to starter/solution content. Repository-relative filesystem links alone will not work in a built SPA. Use a small static import/download mechanism or rendered code with a copy/download action; verify it in the production build. Do not duplicate source files into manually maintained copies.

Example command shape, to verify and adapt to the actual exercise:

```sh
c++ -std=c++20 -Wall -Wextra -Wpedantic practice/raii/guard-basics/solution.cpp -o /tmp/cpp-oops-guard-basics
/tmp/cpp-oops-guard-basics
```

The verification script should detect the compiler, report its version, compile reference solutions, run deterministic checks with timeouts, and return nonzero on unexpected failure. Allow a `CXX` override. Do not claim portability from testing one toolchain; use a second compiler if available and disclose if it is not.

Classify examples explicitly: compile-and-run success, intended compile failure, or non-executed illustration. For expected compile failures, check for failure without depending on exact compiler diagnostic wording. Never execute arbitrary UB examples as output-prediction tests. Sanitizers are useful supplementary checks where supported, not proof of correctness or a requirement for every learner environment.

Checks should exercise meaningful behavior: one release, early-return cleanup, exception cleanup, ownership transfer, and use of an already released fake handle. Ensure a trivial no-op implementation cannot pass. Document which checks a starter is expected to fail.

## 9. Phase 3 — make long lessons usable and progress honest

Primary files: `Index.tsx`, `Topic.tsx`, `App.tsx`, relevant components and design tokens.

### Navigation

- Give each topic a short purpose statement, prerequisites, and available levels.
- Add in-page links to existing levels and practice. Use stable anchors and actual headings.
- Add previous/next topic navigation based on lesson order, excluding the template.
- Show manual completion state on the topic index using the existing progress store.
- Keep the primer easy to find and distinguish available from planned levels.
- Avoid arbitrary reading-time estimates; omit them until there is a credible basis.
- Use semantic expandable solution sections if needed to keep answers out of the initial reading path. Do not collapse all teaching content into accordions.

### Progress semantics

Use labels such as “Questions attempted” and “Marked complete.” Explain succinctly that an attempted question is recorded whether the answer was right or wrong. Do not label either measure “mastery,” “readiness,” or “knowledge.”

Use the actual number of quizzes for each level. Define zero-quiz behavior without a misleading 0/0 progress bar. Keep manual completion independent of quiz submission. Preserve the existing storage model.

Show immediate correctness during the active attempt, as today. Persistent correctness tracking, review queues, confidence ratings, and mastery scoring are deferred because they exceed the checkmark-only constraint. A self-assessment checklist can be shown as instructional text without adding a new storage schema.

### Targeted interaction fixes

Audit repeated quiz instances for duplicate element IDs; matching currently uses fixed label IDs. Generate instance-safe IDs and verify accessible relationships.

Test every format using the keyboard, including selecting/unselecting matches, moving ordered items, submitting, and retrying. Keep feedback understandable without color alone. Ensure navigation between topics resets local quiz state appropriately and does not retain an answer from an unrelated lesson.

Handle unavailable theme storage as gracefully as progress storage. Verify light/dark rendering, focus visibility, code overflow, and layout at 360px width and desktop. Respect reduced motion. Do not claim accessibility conformance from source inspection alone.

## 10. Phase 4 — expand the curriculum in dependency order

After RAII passes its reference gate, deepen supporting fundamentals and then related advanced topics. Keep published topic order unless a clear prerequisite correction justifies changing it. Explain advanced references with links instead of forcing the learner to guess missing prerequisites.

| Topic | L2 emphasis | L3 emphasis | L4 emphasis | Practical evidence |
| --- | --- | --- | --- | --- |
| Reading primer | Remains introductory | Not applicable | Not applicable | Compile a small program; explain values, references, scope, and `const` |
| OOP thinking | Objects, state, behavior, invariants | Coupling and misplaced responsibility | Value-oriented design versus runtime object hierarchies | Refactor a small procedural example and justify whether a class helps |
| Encapsulation | Access control, const methods, invariant-preserving operations | Leaking mutable state and invalid intermediate states | API boundaries and cost of guarantees | Implement a bounded value type with explicit invalid-input behavior |
| Constructors | Initialization lists, member order, explicit construction | Failed construction and misleading initialization order | Valid-state construction, factories, error reporting choices | Build a type that cannot expose a partially valid state |
| RAII | Reference lesson above | Reference lesson above | Reference lesson above | Complete the reference practice set |
| Copy/move | Special member functions and ownership transfer | Shallow copies, self-assignment, moved-from assumptions | Rule of Zero/Five and exception-related tradeoffs | Repair and test a small owner, then replace it with standard members |
| Inheritance | Public inheritance, access, construction/destruction | Slicing and inappropriate substitution | Composition versus inheritance under actual constraints | Diagnose slicing and refactor a misuse of inheritance |
| Polymorphism | Virtual dispatch, override, base references | Lifetime/deletion hazards and dispatch during construction/destruction | Runtime versus static dispatch and ownership boundaries | Implement a small interface with safe destruction |
| Interfaces | Abstract contracts and clients | Concrete dependencies hidden behind “interface” terminology | Dependency inversion, test seams, interface stability | Substitute two implementations without changing the client |
| Operators | Conventional meanings, member/nonmember choices | Surprising semantics and conversion ambiguity | Value semantics, consistency, maintainability | Implement and test a small value type's relevant operations |
| Templates/concepts | Function/class templates and basic constraints | Invalid instantiations and inadequate constraints | Compile-time versus runtime extensibility | Constrain a generic operation with accepted and rejected types |
| Smart pointers | `unique_ptr`, borrowing, shared ownership | Cycles, dangling borrows, accidental ownership extension | API ownership contracts and justified sharing | Fix a graph lifetime issue and explain each ownership edge |
| Const safety | Pointer/reference constness and const methods | Dangling references, shallow constness, const-cast misuse | Logical constness, mutation, and concurrency boundaries | Redesign an accessor that exposes unsafe mutation or lifetime |
| SOLID/patterns | Accurate principle definitions and concrete examples | Pattern overuse and superficial abstraction | Competing constraints and costs of indirection | Refactor a concrete dependency and explain when the abstraction is worthwhile |

For every topic, include a substantive local implementation or debugging task and an L4 discussion rubric. Avoid giving every topic the same artificial exercise shape. Reuse practice infrastructure, not prose or distractors.

### Specific correction required in SOLID

The existing example has `Greeter` hold `Logger&`, where `Logger` is concrete, and identifies that as depending on an abstraction. Rewrite the example to accurately distinguish receiving a dependency from dependency inversion. A real abstract contract with substitutable implementations can demonstrate the latter; explain the extra complexity and when it is justified. Verify the principle against authoritative material before finalizing it.

### Batch completion protocol

For each topic: audit existing L1 → correct weak/misleading content → write L2–L4 → add practice and solutions → verify technical claims → compile examples → validate content → exercise the browser flow → update audit status. Do not mark a topic finished merely because four headings exist.

## 11. Verification strategy

Tests must target failures introduced or exposed by the changes. Do not create broad snapshot suites that only encode current markup.

### Unit and content checks

- Ordered prose/quiz/source preservation through parsing and adaptation.
- Explanation preservation for all formats and enforcement of copy caps.
- Duplicate/missing stable IDs, invalid levels, invalid formats, and broken practice references.
- Actual progress denominators and correct handling of zero questions.
- Version-1 progress compatibility, idempotent legacy mapping, and storage failure behavior.
- No silent loss of a malformed published lesson.
- Source code examples and declared expected-result categories checked by the practice verifier.

### Browser checks

- Index reflects actual level availability and excludes the template.
- Open RAII, navigate to each level, attempt a quiz, and use practice instructions/downloads.
- Wrong answers increment attempted state without claiming mastery.
- Reload preserves answered/manual flags with the documented behavior.
- Keyboard completion and retry for each of the eight formats, not just programmatic focus on one MCQ button.
- Two matching quizzes on the same page have unique accessible label relationships.
- Navigate between topics and confirm stale answer state does not carry across.
- Verify mobile code overflow, light/dark themes, focus, reduced motion, and direct lesson navigation.
- Verify any source download/copy and solution reveal in a production preview as well as development.

### Required command gates

```sh
npm test
npm run validate
npx tsc -b
npm run build
npm run test:e2e
```

Add and document a practice-verification command when its script exists, then include it in the final gate. Do not claim an absent script, a nonexistent lint command, or unavailable compiler/browser has passed. If `tsx` IPC is sandbox-blocked, use `node --import tsx scripts/validate-lessons.ts` and disclose that equivalent invocation. Do not weaken checks to accommodate an environmental restriction.

Run focused checks while editing and the complete relevant gate after integration. A documentation-only correction does not need a new test suite. Browser and C++ checks must report actual environments and results.

## 12. Definition of done

The overall improvement is complete only when:

- [ ] All 13 full topics provide substantive L1–L4 content; the primer remains intentionally introductory.
- [ ] The homepage accurately represents available material at every intermediate stage.
- [ ] Every advanced topic includes implementation/debugging practice and interview reasoning with a rubric.
- [ ] RAII meets the full reference gate and sets the standard for other topics.
- [ ] Sources support reviewed claims, and the audit records remaining uncertainties honestly.
- [ ] No analogy-word filler, empty feedback, or arbitrary question-count padding remains.
- [ ] Content order and source associations survive the complete rendering pipeline.
- [ ] Quiz identity remains stable across edits, with documented version-1 compatibility.
- [ ] Progress is clearly described as attempted/manual completion, never inferred mastery.
- [ ] Long lessons are navigable on keyboard, mobile, and desktop.
- [ ] Practice instructions and artifacts work from the built site, and reference solutions pass their checks.
- [ ] Required unit/content/type/build/browser checks pass, with environmental gaps explicitly reported.
- [ ] README and authoring documentation match the implementation.
- [ ] No git mutations, deployment, backend, analytics, or prohibited neighboring-project changes occurred.

## 13. Handoff expected from the implementing AI

At the end of each completed phase, report the concrete outcome, files changed, checks run with results, and unfinished items. Update this plan's status or a linked execution log without checking off unverified work.

At final handoff, provide:

1. A short description of how the learning experience changed.
2. A per-topic coverage/practice table and link to the content audit.
3. Exact commands for running the site and a representative C++ exercise.
4. Test results and compiler/browser versions actually used.
5. Progress compatibility behavior and any intentionally unpreserved obsolete quiz identities.
6. Remaining technical/content limitations, without calling self-assessment proof of interview readiness.

Keep implementation decisions small and reviewable. Do not spend the content budget building a dashboard, scoring system, editor, or custom compiler infrastructure. The central deliverable is a learner who has better opportunities to reason about and write C++, supported by a simple reliable site.
