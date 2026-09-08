# C++ OOPs Explainer

Minimal static learning site: one page per OOPs topic, each L1→L4 depth ramp
with inline quizzes. Local-first, no accounts, no gamification.

## Commands

- `npm run dev -- --port 5222` — dev server (port 5222; never 5173/5199)
- `npm test` — unit tests
- `npm run validate` — lesson validator
- `npx tsc -b && npm run build` — typecheck + production build

## Structure

- `src/app/` — routes + shell
- `src/design/tokens.css` — clean-premium type, dark/light tokens
- `src/screens/` — `Index` (topic list), `Topic` (lesson page)
- `src/progress.ts` — localStorage checkmarks, schema version 1
- `src/components/` — quiz + code components (follow-up)
- `src/lessons/schema.ts` — frontmatter validation (follow-up)
- `lessons/` — lesson markdown (follow-up)
- `scripts/` — `validate-lessons.ts` (follow-up)
- `tests/` — unit + e2e (follow-up)

## RAII learning slice

Open `/t/raii` for the complete L1–L4 RAII lesson, with 17 questions and four
local C++20 exercises. Other topics remain introductory L1 lessons.

- `practice/raii/` — runnable starters, solutions, and deterministic checks.
- `npm run verify:raii` — verify reference solutions, expected original starter
  failures, and lesson snippets. Use a C++20 compiler; `CXX` can override `c++`.
- The lesson page downloads the same practice sources as a `.tar` archive.
- `docs/raii-implementation.md` — authoring additions, source review, progress
  compatibility, and verification instructions for the next AI.

RAII progress starts fresh for the rewritten questions. Older flags remain in
storage; other topics' progress is unaffected. Progress still means attempted
questions and manually marked completion, not mastery.
