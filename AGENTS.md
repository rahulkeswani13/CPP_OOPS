# AGENTS.md — C++ OOPs Explainer

Minimal static learning site (Vite + React 19 + TS + Tailwind v4, React Router).
Curriculum authority: `docs/full-curriculum-plan.md`.
Authoring workflow: `docs/curriculum-authoring-sop.md`.
Older `.hermes/plans/` files and implementation reports are historical context only.

## Main goal

Teach thorough practical C++20 and object-oriented design through twenty main topics,
with gradual prerequisites, meaningful local practice, and cumulative projects.
This is a focused course, not exhaustive coverage of all C++. The original 1,050-row
request meant depth; there is no fixed topic, level, quiz, or exercise count quota.
Keep understand → trace → diagnose → defend, with practice interleaved.
Judge completeness by objective coverage and independent application, not checkmarks.
Use the plan for scope/sequence and the SOP for evidence and migration.

## Commands

- `npm run dev -- --port 5222` — dev server (port **5222** only; RAG_game squats 5173/5199)
- `npm test` — vitest unit tests
- `npm run validate` — lesson validator (`scripts/validate-lessons.ts`)
- `npm run validate:raii` — RAII structural/content gate; variable unit and exercise counts
- `npm run validate:primer` — primer structural/content gate; variable unit and exercise counts
- `npm run validate:lab-recipes` — recipe ⇄ disk consistency gate for the in-page practice lab
- `npm run verify:primer` — compile/run primer practice and snippet checks
- `npm run verify:raii` — compile+run all C++ practice files, wrong fixes, and lesson snippets (needs a C++20 compiler)
- `npm run verify:lab` — runs the practice-lab runner on a program and a timed-out kill (needs a C++20 compiler)
- `npm run check:sources` — opt-in audit: every lesson URL resolves (200) and every `#anchor` exists in the page. Network-dependent; run before content merges, never as a default gate.
- `npm run check:snippets` — gate: every runnable quiz fence is extracted and compiled by its topic's snippet verifier
- `npm run coverage:check` — read-only: the generated inventory in `docs/curriculum-coverage.md` matches the live registry, lessons, practice, and verifier declarations
- `npm run coverage:generate` — rewrite that generated block after IDs, fences, practice, registry, or verifier declarations change; never hand-edit it
- `npm run check:fast` — fast local gate: unit tests, all 22 validators, `check:snippets`, `coverage:check`, typecheck, build, e2e (~1-2 min)
- `npm run check:all` — full local gate: `check:fast` plus all 41 `verify:*` compile sweeps (~10 min)
- `npm run hooks:install` — install a local `pre-push` hook that runs `check:fast`
- `npx tsc -b && npm run build` — must stay green

## Rules

- **NEVER run `git commit`, `git push`, or any git-mutating command.** Working tree stays uncommitted.
- **There is no CI and there will not be any.** Quality gates are local: run `npm run check:fast` before every commit and `npm run check:all` before a content merge. Nothing may add a `.github/` workflow — CI on a private repo bills overage.
- **Never touch `RAG_game`.** Tokens in `RAG_game/src/index.css` are reference only — do not copy game systems.
- **History is not infrastructure.** No code, test, or gate may read `docs/archive/` — it stays sweepable at any time. Test fixtures live with their tests.
- TypeScript strict; no `any`; exports typed.
- Copy caps: prompts ≤280 chars, explanations ≤200 chars.
- a11y floor: ≥44px targets, visible focus, keyboard-usable, `prefers-reduced-motion` respected.
- Progress = localStorage checkmarks only (`src/progress.ts`, version 1).
- Lesson files are named `<slug>.md` — the file name equals the lesson's frontmatter `id:` (legacy numeric prefixes are retired); `npm run validate` enforces the match.

## Prerequisite rule (gradual build — the learner reads front to back)

- A unit may use only concepts introduced in earlier topics or earlier units of its own topic, plus the assumed background below. Never borrow a later topic's concept — not even in one example, option, or practice boilerplate file.
- Each topic frontmatter lists its prerequisites; each objective has one home at its stated depth. Distinguish using a standard template type from authoring templates. Later applications link back instead of repeating the introduction. A later topic may be named only as a labeled next step, never used.
- Practice support files and check helpers count as content: no classes, exceptions, or authored templates in introductory primer helpers; each exercise uses only its topic's vocabulary.
- C++ throughout: `<iostream>`/`std::cout` for output, `std::string` for text. No C I/O (`printf`/`scanf`), no C headers where a C++ one exists.
- Assumed background (never needs a topic): arithmetic/comparison/logical operators, `if`/`else`, ternary, function-call syntax, `return`.
- First use of anything else gets a one-sentence plain definition where it appears.
- **Retire shadowing analogies.** When an analogy stands in for a precise term the learner must recognize elsewhere — `nickname` for `reference`, which is what compiler errors and interviews say — define it once at first use, pair it with the precise term within its home level, and use only the precise term afterward. Analogies that do not shadow such a term may persist.
- **Fade established scaffolding.** Once learners have used an analogy across a full level, later levels switch to the precise term and keep the analogy only where its visualization does work (scope, lifetime) — `variable`, not `box`, from L3 on. In diagnose/defend depths, analogies survive only as verbs doing live work (`dies`, `chops`, `locks`), never as nouns standing in for terms (`box`, `birth`, `job`).

## Lesson content quality (anti-hallucination)

Every unit's claims must be verifiable by machine or by cited source — never by assertion:

- **Sources are load-bearing.** Every `**Sources:**` URL must resolve and every `#anchor` must land on the cited rule/section (`npm run check:sources`). Short-tag Guideline fragments (`#Rc-five`) do not exist — use the full slug anchors (`#c21-...`); verify against the live page, not memory.
- **Quiz answers are executed, not trusted.** Predictions about program behavior must be compiled and run during authoring (see `scripts/verify-raii-snippets.ts` — extend its cases when adding units with executable claims). For compile failures, verify rejection and a corrected control. Classify UB without running it. If required verification is blocked, record the gap instead of marking the content verified.
- **Execution is not a portable guarantee.** Cite the semantic rule as well as running defined examples. Test guaranteed properties for unspecified results; do not assume moved-from strings are empty, const implies thread safety, or observed timing proves correctness.
- **Cite the exact rule.** Link the specific Guideline rule (E.4, C.66, R.3) the unit teaches, not the section intro. A label naming a rule the anchor doesn't point at is a content bug.
- **Self-contained pages.** Everything needed to answer a unit must be on the page; source links are further reading only.
