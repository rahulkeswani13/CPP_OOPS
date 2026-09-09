# C++ OOPs Explainer

Minimal static learning site: one page per topic, each L1→L4 depth ramp
with inline quizzes. Local-first, no accounts, no gamification.

## Curriculum direction

The target is twenty main topics covering practical C++20 and object-oriented design,
with flexible lesson sizes and cumulative projects. This is a plan, not a claim that
all topics are implemented.

- [Curriculum plan](docs/full-curriculum-plan.md): sequence, objectives, projects and migration.
- [Implementation plan](docs/implementation-plan.md): build order — coverage map, shared topic framework, then topics in order.
- [Authoring SOP](docs/curriculum-authoring-sop.md): prerequisite and evidence checks for future agents.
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
- `npm run test:e2e` — browser tests (Playwright)
- `npx tsc -b && npm run build` — typecheck + production build

## Structure

- `src/app/` — routes + shell (`/`, `/t/reading-primer/:page`, `/t/raii/:page`, `/t/:slug`)
- `src/screens/` — `Index`, `Topic`/`TopicPage`, `PrimerCurriculum`, `RaiiCurriculum`
- `src/lessons/` — markdown parser, adapter, loader (`parse.ts`, `adapt.ts`, `load.ts`, `types.ts`)
- `src/curriculum/` — primer/RAII curriculum data + validators (`primer.ts`, `raii.ts`, `validate*.ts`)
- `src/practice/` — practice registries + `.tar` download (`primer.ts`, `raii.ts`, `archive.ts`)
- `src/components/` — quiz + code components
- `src/progress.ts` — localStorage checkmarks, schema version 1
- `lessons/` — lesson markdown (primer + 13 introductory topics + RAII)
- `practice/primer/`, `practice/raii/` — runnable starters, solutions, deterministic checks
- `scripts/` — validators, source checker, C++ verifiers
- `tests/` — unit + e2e
- `docs/` — current plans (`full-curriculum-plan.md`, `implementation-plan.md`, `curriculum-authoring-sop.md`)
- `docs/archive/` — historical snapshots (old 1,050-row plan, `IMPROVEMENT_PLAN.md`, `primer-units.md`, `raii-implementation.md`, `IDEA.md`)

## Primer and RAII learning slices

The primer and RAII have dedicated five-page curriculum views (L1–L4 + Practice)
with local verification. Other topics have introductory material; inspect the
current lesson files before claiming their depth. The target sequence will require
a deliberate migration of the broad existing RAII material.

- `practice/primer/` + `npm run verify:primer` — primer starters, solutions, snippet checks.
- `practice/raii/` + `npm run verify:raii` — RAII starters, solutions, deterministic checks.
  Use a C++20 compiler; `CXX` can override `c++`.
- Lesson pages download the same practice sources as a `.tar` archive.
- `docs/archive/raii-implementation.md` — historical authoring/verification notes for RAII.

Progress starts fresh for rewritten questions. Older flags remain in
storage. Checkmarks indicate completion activity, not measured mastery.
