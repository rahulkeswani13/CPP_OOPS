# RAII: five-page learning and practice plan

Status: agreed plan, ready for implementation. This document does not indicate implementation is complete.

## Summary

Rebuild **RAII only** into five pages: L1, L2, L3, L4, and C++ Practice. Each contains exactly 10 tracked units and contributes 20% toward topic completion.

Balance practical understanding with interview preparation. L1–L4 teach through short explanations, worked examples, and interactions without writing code. Practice contains downloadable C++20 exercises with automated tests.

## Curriculum: exactly 50 units

Each learning unit contains one focused concept, an example, and one graded interaction. Provide prerequisite refreshers in context. Use prediction, matching, ordering, code rearrangement, bug spotting, and scenario questions; avoid freeform code entry.

| Page | Ten units, in learning order |
|---|---|
| **L1 — Scope and ownership** | 1. Resources beyond memory; 2. Manual cleanup failures; 3. Object lifetime and scope; 4. Constructors and destructors; 5. Owners versus borrowers; 6. Reverse destruction order; 7. Early returns; 8. Exception unwinding introduction; 9. Standard RAII tools; 10. Explain RAII in an interview |
| **L2 — Safe resource owners** | 1. Ownership invariants and empty states; 2. Acquire-or-fail construction; 3. Exactly-once release; 4. Noncopyable owners; 5. `unique_ptr` and `make_unique`; 6. Custom deleters for C handles; 7. Containers and Rule of Zero; 8. `lock_guard` versus `unique_lock`; 9. `shared_ptr`, `weak_ptr`, and cycles; 10. Choose an ownership model |
| **L3 — Exceptions and lifetime pitfalls** | 1. Partially constructed objects; 2. Member initialization and cleanup order; 3. Leaks during construction; 4. Destructors, `noexcept`, and termination; 5. Fallible close operations; 6. Borrowers and dangling references; 7. Temporary lifetimes and reference traps; 8. Cleanup versus rollback; 9. Basic, strong, and nonthrowing guarantees; 10. RAII boundaries: abnormal termination and external effects |
| **L4 — Moves and interview design** | 1. Move semantics and `std::move`; 2. Move construction; 3. Move assignment and replacement cleanup; 4. Moved-from contracts; 5. Self-move behavior; 6. Rule of Five versus Rule of Zero; 7. `noexcept` moves and container behavior; 8. Prepare-and-commit exception safety; 9. Lock scope, concurrency, and ownership limits; 10. Integrated interview case: record list and lookup index |
| **C++ Practice** | 1. Trace destruction order; 2. Implement a scope-bound guard; 3. Handle acquisition failure; 4. Repair partial-construction leaks; 5. Prevent duplicate ownership; 6. Wrap a C handle with a custom deleter; 7. Implement move construction; 8. Implement move assignment and self-move; 9. Repair shared-ownership cycles; 10. Implement an exception-safe record/index update |

Research each unit against authoritative material, including C++ Core Guidelines, standard-library references, and relevant standard wording. Verify technical claims and snippets. Include source links as optional further reading; all explanations needed to complete a unit must appear on the site.

“Self-contained” means comprehensive for the listed practical and interview objectives, with advanced boundaries explained—not every obscure C++ language rule.

## Pages, interactions, and progress

- Add `/t/raii/l1`, `/t/raii/l2`, `/t/raii/l3`, `/t/raii/l4`, and `/t/raii/practice`. Redirect `/t/raii` to L1 and translate existing RAII level/practice anchors to their corresponding pages.
- Display one unit at a time, with a visible ten-unit navigator, Previous/Next controls, and five-page navigation. All pages and units remain freely accessible.
- Give units stable URL fragments so refresh, direct links, and browser history retain the selected unit.
- Show overall RAII completion as a single blended percent on its topic card and every RAII page, plus each page's completed count and contribution, such as “6/10 · 12/20%.”
- Each completed unit adds **2 percentage points**. Each page contributes at most 20%; all 50 units yield 100%.
- L1–L4 completion requires a correct submission. Incorrect answers receive feedback and unlimited retries. Revealing a solution earns no credit; the learner must retry correctly.
- Previously earned completion survives revisiting, retries, and reloads. Practice confirmation can be unchecked.
- Keep localStorage version 1 and boolean checkmarks. Use a new `raii@curriculum-v3` namespace; preserve old RAII flags without counting them and leave other topics unchanged.
- Remove manual level-complete overrides for revised RAII. Derive page completion from its ten units.
- Preserve strict TypeScript, visible focus, keyboard operation, 44px targets, and reduced-motion support. Copy/snippet limits apply as-is to L1–L2 and Practice; L3–L4 get doubled limits (prompts ≤560 chars, explanations ≤400 chars).

## Implementation and local practice

Extend the existing lesson pipeline with a typed learning-unit representation that pairs teaching content with a stable-ID quiz. Add an explicit RAII curriculum policy enforcing ten units per level as an error, plus ten practice exercises. Keep existing lessons compatible.

Add a typed quiz-result callback and opt-in correct-answer completion behavior behind a per-topic policy flag, so migrating other topics later is a one-line change. RAII pilots correct-only completion; this is the intended direction for all topics, but other topics keep their current attempt-based behavior in this plan and migrate later.

Each practice exercise includes requirements, starter files, deterministic automated tests, hints, a separately revealed reference solution, and exact commands. Provide a complete downloadable archive containing tests, solutions, and setup instructions.

Use a C++20 compiler and a dependency-free test runner that reports named PASS/FAIL checks and exits nonzero on failure. Explain macOS, Linux, and Windows WSL setup. Cover relevant success paths, failure paths, ownership counts, and lifetime behavior using the existing safe fake-resource registry where appropriate.

The site awards practice credit only after the learner checks **“My tests pass.”** Label this as self-reported local verification. No browser compiler, backend, account, or execution service is included.

## Validation and acceptance

- Enforce exactly 40 learning units and 10 practice exercises, unique stable IDs, valid sources, and content limits.
- Verify incorrect answers and solution reveals earn no credit; correct retries earn exactly 2%; duplicate submissions cannot inflate progress.
- Verify all five pages contribute exactly 20%, reload preserves completion, and historical RAII attempts do not count.
- Test deep links, legacy anchors, browser history, free navigation, mobile layout, keyboard interactions, and focus changes.
- Compile and run all ten reference solutions. Confirm every starter fails its intended checks. For each exercise, keep 1–2 plausible-but-wrong fixes as checked-in files and confirm the tests reject them via `verify:raii` (skip only where no natural wrong fix exists, with a one-line note saying so).
- Compile executable teaching snippets; explicitly verify intentional compile errors or failure demonstrations.
- Run `npm test`, `npm run validate`, `npm run verify:raii`, relevant Playwright tests, and `npx tsc -b && npm run build`. Use port **5222** for browser verification. Run `npm run check:sources` before any content merge.
- Keep other topics unchanged, never touch `RAG_game`, and leave all work uncommitted. Delegated subagents inherit the parent model.
