# Curriculum authoring SOP

Authority: follow `AGENTS.md` and `docs/full-curriculum-plan.md`. The goal is thorough practical
C++20 understanding across twenty main topics, not exhaustive language coverage or a row quota.
Historical plans and implementation reports do not override this direction.

## Before writing

1. Read the current topic specification, prerequisites, lesson schema, renderer, practice registry,
   and relevant verifiers. Inspect the working tree and preserve other work.
2. Pick a bounded topic or migration slice. Identify observable learner outcomes and missing
   evidence. Do not expand scope merely to include an interesting advanced feature.
3. For content migration, create/update `docs/curriculum-coverage.md`: one row per objective with
   stable objective ID, home module, prior dependencies, teaching unit IDs, practice/project IDs,
   diagnostic/retrieval evidence, exact source URL/section, verifier case or classification rationale,
   migration disposition (retain/rewrite/move/merge/defer/remove), reason, and status.
   Status values: planned, drafted, verified, published. Published requires actual routing/rendering.
   This ledger is authoring metadata, not a learner mastery database.
4. Check vocabulary in all visible code, distractors, starters, solutions, tests, and helpers.
   Introduce every required concept before use. A preview is a next-step label only, not permission
   to use advanced syntax. Existing code being migrated is not exempt.

## Write and assess

- Keep understand/read/diagnose/defend stages, with coding practice interleaved. Unit counts vary.
- Use precise terminology alongside brief analogies; avoid making every topic an OOP metaphor.
- One unit should have a distinct objective. Repetition needs a new context, misconception, or
  retrieval purpose. Coverage takes precedence over either brevity or arbitrary volume.
- Prompt ≤280 characters and quiz explanation ≤200 characters remain presentation limits.
  Put necessary instruction in surrounding prose; do not omit nuance to squeeze it into feedback.
- State assumptions, input domain, and C++ version. Include every fact required to answer on-page.
- Supply an independent exit task and rubric covering correctness, lifetime, error behavior, and
  design reasoning as applicable. Do not equate correct multiple-choice answers with proficiency.
- Projects follow the plan's milestones. Early helpers must stay within the early vocabulary.
- Retain stable IDs for the same assessment. Replace IDs when meaning/answers materially change.
  Reordering alone must not reassign a checkmark to a different concept.

## Establish evidence

1. Verify semantic claims against the exact relevant standard/reference or Core Guideline rule.
   Prefer primary material and precise reference sections. Tutorial chapter order is not proof of
   prerequisite correctness. Resolve URLs and confirm anchors against the live page.
2. Classify each example: defined portable behavior; defined but implementation-dependent or
   unspecified result; expected compilation failure; or undefined behavior (diagnosis only).
3. Compile/run portable executable predictions under C++20 and add them to the appropriate
   verifier. Compare guaranteed properties, not an incidental moved-from value or optional elision.
4. For rejected code, verify that the intended invalid line fails compilation and a corrected
   control compiles. A commented-out invalid line is not evidence. Avoid depending on exact
   compiler diagnostic wording where the standard only requires rejection.
5. Never execute UB to establish an answer. Cite the violated rule and verify the defined repair.
   Use deterministic failure injection for cleanup/rollback. Passing runs do not prove race freedom.
6. Practice includes a starter, reference solution, build/run instructions, meaningful checks, hints,
   and a reasoning rubric. Include plausible wrong fixes that checks reject, or a short explanation
   where none is useful. Do not invent wrong fixes just to meet a number.
7. Record compiler/version/flags, commands, results, source verification and known limitations.
   Neither a source link alone nor a passing compiler alone establishes all learning claims.

## Verify and publish coverage honestly

- Planning/docs-only edits: review the diff, local links, authority conflicts and dependency order.
- Framework/count/progress edits: run unit tests, lesson validators, typecheck/build, and relevant
  browser checks for navigation, completion and persisted IDs. Test uneven and >10-unit pages,
  not only the old ten-unit fixture. Preserve version-1 localStorage checkmarks.
- Content/practice edits: additionally run affected C++ verifiers and the network source audit
  (`npm run check:sources`). If blocked, report the actual limitation and leave evidence incomplete.
- For primer/RAII, `validate:primer` and `validate:raii` enforce structural quality, source/ID/copy
  rules and practice registration. They do not enforce equal unit counts or certify learning coverage.
- Never weaken pairing, stable-ID, missing-file, source or answer checks to make a count change pass.
- Review rendered content when layout or navigation changes. Keep coverage labels based on delivered
  material. Report commands actually run; historical results are not fresh evidence.
- Finish with changed files, passed/failed checks, remaining migration work and the next dependency.
  Never commit, push, deploy, or modify another project.

## Keep the mechanical coverage inventory current

`docs/curriculum-coverage.md` contains one generated inventory block between the
`BEGIN GENERATED CURRICULUM INVENTORY` and `END GENERATED CURRICULUM INVENTORY`
markers. The generator reads the registry, parses every lesson with `buildLesson`,
checks the runtime practice mapping against `src/practice/*.ts` and `practice/*`,
and reads verifier declarations with the TypeScript compiler API without importing
or executing verifier scripts.

- Run `npm run coverage:check` during review; it is read-only and fails when the block is stale, malformed, or the source inventory is inconsistent.
- Run `npm run coverage:generate` after changing lesson IDs, quiz fences, source links, practice exercises, registry/runtime entries, or verifier declarations; it is the only command that updates the generated block.
- Never hand-edit the generated block. Keep all 113 objective rows and their qualitative fields (dependencies, adequacy, disposition, reasons, status, and UB rationale) authored outside the markers.
- The generated inventory intentionally reports declared verifier case/exercise IDs and counts; it does not claim that a verifier passed or that a source URL was live. Use `npm run check:snippets`, the relevant `verify:*` command, and `npm run check:sources` for those claims.
