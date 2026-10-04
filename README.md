# C++ OOPs Explainer

Minimal static learning site: one page per topic, each L1→L4 depth ramp
with inline quizzes. Local-first, no accounts, no gamification.

## Screenshots

![Curriculum index: twenty topics in order](docs/screenshots/01-curriculum-index.png)

![Primer L1: level navigation, unit picker, and the first lesson](docs/screenshots/02-topic-levels.png)

![Threads lesson: mutex holders, with a code sample and sources](docs/screenshots/03-threads-lesson.png)

![Polymorphism quiz: predict the output, then the explanation](docs/screenshots/04-quiz-feedback.png)

![Practice lab: edit, compile, and run a primer exercise in the page](docs/screenshots/05-practice-lab.png)

## Curriculum direction

The target is twenty main topics covering practical C++20 and object-oriented design,
with flexible lesson sizes and cumulative projects. This is a plan, not a claim that
all topics are implemented.

- [Curriculum plan](docs/full-curriculum-plan.md): sequence, objectives, projects and migration.
- [Implementation plan](docs/archive/implementation-plan.md): completed build order — coverage map, shared topic framework, then topics in order (kept as a record).
- [Authoring SOP](docs/curriculum-authoring-sop.md): prerequisite and evidence checks for future agents.
- [Coverage ledger](docs/curriculum-coverage.md): generated mechanical inventory plus authored objective rows.
- [Repository instructions](AGENTS.md): constraints and commands.

## Commands

- `npm run dev -- --port 5222` — dev server (port 5222; never 5173/5199)
- `npm test` — unit tests (vitest)
- `npm run validate` — lesson validator (all `lessons/*.md`)
- `npm run validate:primer` — primer structural/content gate
- `npm run validate:raii` — RAII structural/content gate
- `npm run verify:primer` — compile/run primer practice and snippet checks (needs a C++20 compiler)
- `npm run verify:raii` — compile/run RAII practice, wrong fixes, and lesson snippets (needs a C++20 compiler)
- `npm run check:sources` — opt-in audit: every lesson URL resolves and every `#anchor` exists (network-dependent)
- `npm run check:snippets` — gate: every runnable quiz fence is extracted and compiled from the lesson
- `npm run coverage:check` — read-only: generated inventory in `docs/curriculum-coverage.md` matches the live sources
- `npm run coverage:generate` — rewrite that generated block after IDs, fences, practice, registry, or verifier declarations change
- `npm run check:fast` — fast local gate: unit tests, validators, `check:snippets`, `coverage:check`, typecheck, build, e2e (~1-2 min)
- `npm run check:all` — full local gate: `check:fast` plus every C++ compile sweep (~10 min)
- `npm run hooks:install` — install a local `pre-push` hook that runs `check:fast`
- `npm run test:e2e` — browser tests (Playwright)
- `npx tsc -b && npm run build` — typecheck + production build

## Structure

- `src/app/` — routes + shell (`/`, `/t/:slug`, `/t/:slug/:page`)
- `src/screens/` — `Index`, `TopicCurriculum` (the shared five-page screen for all twenty topics), `TopicPage` (legacy/unknown-slug fallback), `Topic` (quiz renderers)
- `src/lessons/` — markdown parser, adapter, loader (`parse.ts`, `adapt.ts`, `load.ts`, `types.ts`)
- `src/curriculum/` — the twenty-topic registry, per-topic runtime table (`topic-runtime.ts`), the shared curriculum builder (`topic.ts`), and the per-topic policy validators (`validate-*.ts`)
- `src/practice/` — practice registries + `.tar` download (`primer.ts`, `raii.ts`, `archive.ts`)
- `src/components/` — quiz + code components
- `src/progress.ts` — localStorage checkmarks, schema version 1
- `lessons/` — 20 built lesson markdown sources
- `practice/<topic>/` — runnable starters, solutions, wrong-fix reject cases and deterministic checks for each of the 20 topics
- `scripts/` — validators, source checker, coverage inventory, C++ verifiers
- `tests/` — unit + e2e
- `docs/` — current plans (`full-curriculum-plan.md`, `curriculum-authoring-sop.md`, `curriculum-coverage.md`)
- `docs/archive/` — historical snapshots (old 1,050-row plan, `IMPROVEMENT_PLAN.md`, `primer-units.md`, `raii-implementation.md`, `IDEA.md`, `implementation-plan.md`, `fanout-contract.md`)

## Curriculum screens

All twenty topics ship the five-page experience (`/t/:slug/l1`–`l4` plus `/t/:slug/practice`) with per-topic progress namespaces in `src/progress.ts`. Each topic's practice set is downloadable from its Practice page as a `.tar` archive and verifiable in-repo with `npm run verify:<topic>` using a C++20 compiler (`CXX` overrides `c++`). Checkmarks indicate completion activity, not measured mastery.
