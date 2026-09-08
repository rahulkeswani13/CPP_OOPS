# c++_oops Explainer Site (Minimal, No-Game) Implementation Plan

> **For Hermes:** Use subagent-driven-development skill to implement this plan task-by-task.

**Goal:** Build `c++_oops/` into a public, minimal static learning site: one page per OOPs topic, each page L1→L4 depth ramp with inline quizzes. No game systems. Learner (Rahul: fresh on C++ and OOPs, senior interview in ~4 weeks from 2026-09-07) studies each layer as it lands.

**Architecture:** Static Vite SPA, local-first (deployment deferred — see Q8). Lessons live as markdown files (`lessons/NN-topic.md`) with frontmatter + quiz-block convention, validated by a script. Pages render sections in order with quiz components inline. Progress = checkmarks in localStorage only. Every section shows its source links inline on the page (Q9). No XP, streaks, bosses, medals, mascots, analytics.

**Tech Stack:** Vite + React 19 + TypeScript + Tailwind v4 · React Router · zod (frontmatter validation) · Vitest · Playwright. Dev port **5222** (RAG_game squats 5173/5199 — never reuse those). Clean-premium reading experience: strong typography, dark/light, subtle motion (Q7). No custom game juice.

---

## Locked decisions (grill-me sessions, 2026-09-07)

- **Sources (correctness):** cppreference.com is the bible (rule of 3/5/0 text pulled verbatim); C++ Core Guidelines C.20/C.21/C.67, R.*, I.25 for practice claims; learncpp.com ch.25 for teaching ramp; TowardsDev 120-Q 2026 + TheLinuxCode senior guide + Algoroq SOLID/patterns for L4 traps. GFG OOP roadmap contributes **ordering only** (what/why → analogy → basics → keywords within L1), never content — it's Java-flavored and pre-C++20.
- **Scope:** 12 topics L1→L4 + Topic 0 thin primer (Q1c, Q6). Topic 0 = single "reading C++" page (functions, types, `{}` init, `const`, references), not a full topic.
- **Topic path:** 00-reading-primer → oop-thinking → encapsulation → constructors → RAII → copy-move → inheritance → polymorphism → interfaces → operators → templates-concepts (C++20) → smart-pointers → const-safety → solid-patterns.
- **Build order (Q5): horizontal by level** — week 1: scaffold + validator + all six quiz components + Topic 0 + ALL topics' L1. Week 2: all L2. Week 3: all L3. Week 4: all L4 + polish. Learner studies breadth-first (all L1s, then all L2s…).
- **Deploy (Q8): local only for now**, revisit later. No deploy task in v1; keep `base: './'`-friendly config so Pages works later without rework.
- **Interactive formats: eight, all built week 1** — mcq, predict-output, bugspot, matching, ordering, scenario, **fillblank** (type-the-missing-word, exact match graded leniently), **codeorder** (rearrange code lines into correct order, monospace variant of ordering).
- **Density rule: exactly 10 interactive items per ## Ln level** (validator-enforced; `template-note` exempt). L1s may use mcq / matching / predict (tiny snippets) / fillblank / ordering-conceptual; bugspot + scenario reserved for L3–L4 depth.
- **Per-level progress bar:** level header shows a bar + `n/10` answered count, updating live; answers tracked per quiz id in the progress store (survives reload). Manual section checkmarks stay as well.
- **Study loop (Q11): site + weekly chat drills, DECOUPLED** — after each layer lands, Hermes grills the learner on that level in chat. Drill performance NEVER gates the next layer's build.
- **Per-topic ramp:** L1 what/why (jargon-free, analogy) → L2 how it reads in C++ (read-only snippets ≤12 lines) → L3 gotchas → L4 senior depth + interview traps. Copy caps: prompt ≤280 chars, explanation ≤200 chars.

## Topic 1 tracer content (encapsulation L1 — sets the template, week 1)

- L1: what encapsulation is (bundle data+methods, hide internals; BankAccount example), real-world analogy, class vs object, access modifiers. Sources: learncpp classes + GFG ordering.
- (L2–L4 land in their week-layers: L2 `class`-vs-`struct`/const methods/[[nodiscard]]; L3 leaked-ref getters/mutable abuse/friend overuse; L4 const-as-contract/invariant design.)

---

### Task 1 (week 1): Scaffold + validator + quiz components + Topic 0 + ALL L1s

**Objective:** `npm run dev -- --port 5222` serves Topic 0 + every topic's L1 with working quizzes.

**Files:**
- Create: Vite react-ts scaffold; `src/app/` routes+shell; `src/design/tokens.css` (clean-premium type, dark/light tokens); `src/lessons/schema.ts` (zod); `scripts/validate-lessons.ts`; `tests/lessons.test.ts`; `AGENTS.md`; `README.md`
- Create: `src/components/{CodeBlock,QuizMcq,QuizPredict,QuizBugspot,QuizMatching,QuizOrdering,QuizScenario}.tsx` — read-only code, keyboard-accessible, ≥44px targets, `prefers-reduced-motion` respected
- Create: `src/screens/{Index,Topic}.tsx`; `src/progress.ts` (localStorage checkmarks, `version: 1`)
- Create: `lessons/00-reading-primer.md` + `lessons/01-*.md … 12-*.md` **L1 sections only** (each with ≥2 inline source links)

**Steps:** scaffold → failing validator test → implement → all six components with fixtures → author Topic 0 + 12× L1 → validate → play through → e2e (topic open → quiz → reload persists).

**Verify:**
```bash
npx tsx scripts/validate-lessons.ts   # PASS
npm test                              # green
npm run test:e2e                      # PASS
npx tsc -b && npm run build           # clean
```

**Commit per chunk:** `chore: scaffold…` / `feat: add lesson validator` / `feat: add six quiz formats` / `content: add topic0 + all L1 layers`

---

### Task 2 (week 2): ALL L2 layers (how it reads in C++)

**Objective:** Every topic gains its L2 section + L2-appropriate quizzes (predict-heavy).

**Files:** Append L2 sections to `lessons/00…12-*.md` (Topic 0 gets no L2 — primer stays single-page).

**Verify per batch:** validator PASS + read-through for ramp continuity (L1→L2 must read as one page) + e2e. Commit per batch: `content: add L2 layer (topics 1-4)` etc.

---

### Task 3 (week 3): ALL L3 layers (gotchas / what breaks)

Same recipe, bugspot-heavy quizzes. Source anchor per topic from L3 column of the plan's source table (Guidelines + senior guides).

### Task 4 (week 4): ALL L4 layers + polish

Senior depth + interview traps per topic; polish pass (typography, 360px layout, keyboard-only completion, reduced-motion). Final verify: clean `tsc`, `lint`, `build`, full e2e green.

### Backlog (explicitly NOT v1)

- Deploy to GitHub Pages / Cloudflare (Q8 deferred) — config kept compatible.
- LLD design pack (parking-lot-style) — out of scope (pure OOPs + C++ concepts only).
- Any gamification — rejected.

---

## Chat drills (parallel track, never gating)

After each weekly layer lands: Hermes grills learner on that level in chat (predict-outputs, bug-spots, explain-backs, grading like an interviewer). Drill results feed back as content fixes only if the learner chooses — build schedule is unaffected (Q11).

## Agent timelines (muse-spark-1.3 @ max 100 tok/s)

Assumes sustained max rate; tool wall-time (npm, builds, Playwright) dominates. Realistic = ~1.5–2× theoretical for round-trips/retries.

| Session | Work | Gen tokens | Gen time | Tool wall | Session total |
|---|---|---|---|---|---|
| Wk1 build | scaffold shell + docs | ~10k | ~2 min | ~4 min (npm i, dev boot) | ~6 min |
| | validator + schema + tests | ~6k | ~1 min | ~1 min | ~2 min |
| | six quiz components | ~9k | ~1.5 min | ~1 min | ~2.5 min |
| | Topic 0 + 12× L1 lessons | ~16k | ~3 min | <1 min | ~3.5 min |
| | e2e spec + first run | ~3k | <1 min | ~5 min (browser install) | ~6 min |
| **Wk1 total** | | **~44k** | | | **~20 min** |
| Wk2 | twelve L2 sections + verify | ~18k | ~3 min | ~2.5 min | **~6 min** |
| Wk3 | twelve L3 sections + verify | ~18k | ~3 min | ~2.5 min | **~6 min** |
| Wk4 | twelve L4 sections | ~22k | ~4 min | ~2 min | ~6 min |
| | polish + full gates | ~5k | ~1 min | ~5 min | ~6 min |
| **BUILD TOTAL** | | **~107k** | **~18 min** | **~23 min** | **~40 min theory / ~60–90 min realistic** |

Reading: the 4-week calendar is study pacing, not build speed. Each weekly layer is one ~15–25 min agent session; generation is only ~45% of the clock — package installs, `tsc`/`build`, and Playwright runs are the rest.

## Tests / validation

- Unit (Vitest): validator fixtures — `npm test` green.
- Content: validator on every lesson change (sources present ≥2 per L-section, length caps, exactly-one-correct).
- E2E (Playwright): topic read-through → quiz → reload persistence · keyboard-only completion · reduced-motion.
- Gates: `tsc -b` clean, `lint` clean, `build` green before each commit.

## Risks

- **No-buffer schedule:** 4 layers in 4 weeks; any slip eats polish. Mitigation: L4s may land thin first, deepened post-interview if needed — learner confirms.
- **No-compiler correctness risk:** mitigated by read-only snippets traceable to cppreference/learncpp + visible inline sources (Q9) the learner can audit.
- **Six formats in week 1** is the heaviest build week; components stay visually plain (clean-premium, no juice) to protect the schedule.
