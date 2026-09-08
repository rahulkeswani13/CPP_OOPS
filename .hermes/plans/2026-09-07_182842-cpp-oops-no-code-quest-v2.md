# c++_oops Quest (No-Code) Implementation Plan

> **For Hermes:** Use subagent-driven-development skill to implement this plan task-by-task.

**Goal:** Build `c++_oops/` into a no-code browser quest game that takes Rahul from zero C++ OOPs to senior-interview ready through quizzes + interactive elements with gradually increasing depth.

**Architecture:** Clone the proven `RAG_game` architecture (verified in `/Users/rahulkeswani/Documents/GitHub/RAG_game/`): static Vite SPA, all content as zod-validated JSON baked at build time, pure-function game engine + Zustand persisted progress, lesson node = scenario dilemma + 4-question burst, boss interviewer per world → Interview Readiness %. No C++ toolchain, no backend, no accounts. Zero code-writing by the learner — all play is tap/click/keyboard: predict-output, spot-the-bug, ordering, matching, scenario tradeoffs.

**Tech Stack:** Vite + React 19 + TypeScript + Tailwind v4 · Zustand (persist → localStorage, versioned schema) · React Router · zod · Vitest · Playwright. No backend. Deploy static (Cloudflare Pages / `dist/`).

---

## Current context / assumptions

- Repo: `/Users/rahulkeswani/Documents/GitHub/c++_oops/` — currently only `IDEA.md` + `.hermes/plans/2026-09-07_182842-cpp-oops-senior-prep.md` (v1 = CLI C++ track, now SUPERSEDED by this no-code track per user 2026-09-07).
- User constraints (locked): NO writing C++ code; quizzes + many interactive elements required; concept depth must increase gradually; scope = pure OOPs + C++ concepts; standard = C++20.
- Reference implementation to copy, not reinvent: `RAG_game` — content model (`src/content/schema.ts`, `src/content/worlds/*.json`), engine (`src/game/engine/`), progression (`src/game/progression/`), validator (`scripts/validate-content.ts`), AGENTS.md conventions. Read those files before writing any code.
- Skill question answered: Hermes has **no `grillme`-equivalent skill** (checked 87 skills via `skills_list` — closest are `plan`, `web-ui-verification`, `test-driven-development`). You don't need one: this plan bakes the grilling into boss battles + a reusable mock-interview prompt (`docs/grill-prompt.md`) you run in chat. If you want it permanent, create it later with the `hermes-agent-skill-authoring` skill.

## Depth ladder (applies to EVERY world — this is the gradual ramp)

- **D1 Recall (child-simple):** what is it? One-term MCQ. No jargon (blocklist: vtable, SFINAE, CRTP, spaceship, `noexcept`, copy elision).
- **D2 Comprehend:** what does this snippet print / which statement is true? Predict-output with 2-line snippets.
- **D3 Apply:** given a goal, pick the right construct (ctor init-list vs assignment, `unique_ptr` vs `shared_ptr`).
- **D4 Analyze:** spot-the-bug / tradeoff scenario (missing virtual dtor, shallow copy, dangling `string_view`) with meters (safety / performance / flexibility animate).
- **D5 Senior mock:** interviewer-style "which would you choose and why?" + 2-min-explain checklist. Short-answer graded by self-check rubric (no free-text AI grading — YAGNI).

Promo rule: ≥70% on a depth ring clears it and unlocks the next depth. Worlds 1–3 gate all others (same as RAG_game).

## Worlds (ordered, 12 — each = 3 scenarios + 10 quiz × 5 depths at full content)

1. `oop-thinking` — objects, classes vs structs, encapsulation idea, invariants
2. `classes-encapsulation` — access, const methods, static, friend, `[[nodiscard]]`
3. `constructors-raii` — init-lists, member order, dtor, RAII guard story
4. `copy-move` — shallow vs deep, Rule of 3/5/0, move steals, self-assign (senior filter)
5. `inheritance` — access modes, hiding vs overriding, diamond + virtual base
6. `polymorphism` — virtual, override/final, slicing, virtual dtor, vtable cost
7. `abstraction-interfaces` — pure virtual, NVI, DIP with tiny Strategy
8. `operators-values` — `==`, `<=>` spaceship, `<<`, explicit ctors
9. `templates-concepts` — function/class templates, C++20 concepts, `requires`
10. `smart-pointers` — unique/shared/weak, cycles, factory returns
11. `safety-const` — const-correctness, `mutable`, `noexcept`, exception guarantees, `string_view` lifetimes
12. `solid-patterns` — SRP/OCP/DIP + Factory, Observer, Strategy, Meyers Singleton

## Content model (extend RAG_game schema, don't fork it)

```ts
Item { id, worldId, depth: 1..5, kind: "scenario" | "quiz",
  format: "mcq" | "multi" | "ordering" | "matching" | "predict" | "bugspot",
  prompt ≤280 chars, choices/pairs/steps, answer, explanation ≤200 chars,
  code?: string /* ≤12 lines, read-only, never edited by learner */,
  scenario?: { situation, options[]: { label, meters { safety, perf, flex } } },
  xpBase } // 10/18/26/36/50 by depth
```

Interactive elements required (minimum set):
- `predict`: read-only snippet → "what prints?" (D2–D3 workhorse)
- `bugspot`: snippet with 1 planted bug → click the guilty line/choice (D4 workhorse)
- `ordering`: order events (ctor/dtor sequence, overload resolution steps)
- `matching`: term→definition pairs (heap/stack, virtual/override…)
- `scenario`: pipeline-fix style dilemma with animated meters (design tradeoffs)
- Boss per world: timed 10-Q gauntlet mixing formats + interviewer taunts

## Game systems (copy RAG_game numbers so tuning is already done)

- Lesson node = 1 scenario + 4-Q burst → staggered recap. Combo ×1→×2@3→×3@6 cap. XP by depth (10/18/26/36/50).
- Retention: streaks (+freeze every 7-day milestone, auto-used), 3 deterministic daily quests, ~30 medals, unlockable themes, mascot (e.g. "Poly the Polymorphic Parrot"), heavy juice, dark-first + light. NO hearts/lives. NO analytics.
- Readiness % = 60% depth mastery + 40% boss scores. Profile screen shows per-world rings + weakest-3 list driving daily quests.
- Copy: active voice, sentence case. a11y floor: ≥44px targets, focus rings, keyboard-playable (1–4+Enter), `prefers-reduced-motion` respected.
- Motion: CSS + WAAPI only, transform/opacity only, press `scale(0.97)` ~140ms, entries ease-out, exits faster, nothing from `scale(0)`.

---

### Task 1: Scaffold app shell (clone RAG_game skeleton)

**Objective:** `npm run dev` boots an empty map with theme + routing.

**Files:**
- Create: everything from `vite react-ts` scaffold in repo root; `src/app/` routes+shell; `src/design/tokens.css`; `src/game/engine/*.ts`; `src/game/progression/*.ts`; `src/game/state/*.ts`; `src/screens/*`; `src/content/schema.ts`; `scripts/validate-content.ts`; `AGENTS.md`; `README.md`
- Reference: read `RAG_game/AGENTS.md`, `RAG_game/src/index.css`, `RAG_game/vite.config.ts`, `RAG_game/package.json` first and mirror versions.

**Step 1: Scaffold**
```bash
npm create vite@latest . -- --template react-ts
npm i react-router zustand zod
npm i -D vitest playwright @playwright/test
```

**Step 2: Copy design tokens + motion rules** from RAG_game `tokens.css` (rename `--rq-*` → `--oq-*`), load same 3 fonts.

**Step 3: Write AGENTS.md** (mirror RAG_game hard rules):
```markdown
# AGENTS.md — OOP Quest
Content in src/content/worlds/*.json, validated by zod schema. Never hand-edit
generated JSON without re-running the validator. Game logic = pure functions in
src/game/engine/ & src/game/progression/ (no React imports). Design tokens only
from src/index.css. NEVER run git commit/push — user owns all git ops.
```

**Step 4: Verify**
```bash
npm run dev   # boots, empty map renders
npx tsc -b    # clean
```
Expected: dev server 200, no type errors.

**Step 5: Commit**
```bash
git add -A
git commit -m "chore: scaffold oop quest shell"
```

---

### Task 2: Content schema + validator (zod, TDD)

**Objective:** Invalid quiz content fails the build-time check.

**Files:**
- Create: `src/content/schema.ts`
- Create: `scripts/validate-content.ts`
- Create: `tests/content.test.ts` (vitest: 1 valid + 4 invalid fixtures)

**Step 1: Write failing test** — validator rejects: two correct choices, prompt >280 chars, explanation >200 chars, D1 item containing "vtable".

**Step 2: Run** `npx vitest run tests/content.test.ts` — Expected: FAIL (validator missing).

**Step 3: Implement schema** — mirror `RAG_game/src/content/schema.ts`, add `format: predict|bugspot` + optional `code` field (≤12 lines enforced).

**Step 4: Re-run** — Expected: PASS.

**Step 5: Commit** `git commit -m "feat: add content schema and validator"`

---

### Task 3: Engine pure functions (TDD: scoring, combo, readiness)

**Objective:** Scoring math unit-tested, no UI.

**Files:**
- Create: `src/game/engine/score.ts`, `tests/score.test.ts`
- Create: `src/game/engine/combo.ts`, `tests/combo.test.ts`
- Create: `src/game/engine/readiness.ts`, `tests/readiness.test.ts`

**Step 1: Write failing tests** — answer scoring with xpBase by depth; combo ×1→×2@3→×3@6; readiness = 0.6·mastery + 0.4·boss.

**Step 2: Run** `npm test` — Expected: FAIL.

**Step 3: Implement minimal pure functions** (copy formulas from RAG_game engine, no React imports).

**Step 4: Run** `npm test` — Expected: PASS.

**Step 5: Commit** `git commit -m "feat: add scoring combo readiness engine"`

---

### Task 4: Progress store + streaks/quests (TDD)

**Objective:** Progress survives reload; streak/quests deterministic.

**Files:**
- Create: `src/game/state/progress.ts` (zustand + persist, `version: 1`, migration hook)
- Create: `src/game/progression/{xp,quests,streaks,medals}.ts`
- Create: `tests/progress.test.ts`

**Step 1: Failing tests** — XP accumulates; day-keys timezone-safe; freeze auto-uses; daily quests deterministic from date-seed.

**Step 2: Run** — Expected: FAIL. **Step 3: Implement.** **Step 4: PASS.** **Step 5: Commit** `git commit -m "feat: add persisted progress and quests"`

---

### Task 5: Vertical tracer — World 1 depths 1–2 playable

**Objective:** One full lesson playable start→finish (proves the loop).

**Files:**
- Create: `src/content/worlds/oop-thinking.json` (3 scenarios + 10 quiz × D1–D2 only, hand-authored following caps)
- Create: `src/screens/{Map,NodeDetail,LessonRunner,Boss,Profile}.tsx` (minimal per RAG_game §4: static cluster map w/ 1 node, runner = scenario + 4-Q burst + recap)
- Create: `tests/e2e/lesson.spec.ts` (Playwright: complete lesson → reload → progress persists)

**Step 1: Author content** (all prompts ≤280 chars, explanations ≤200 chars, D1 jargon-free).

**Step 2: Validate** `npx tsx scripts/validate-content.ts` — Expected: PASS.

**Step 3: Play through** `npm run dev` → complete D1 lesson → D2 unlocks.

**Step 4: E2E** `npm run test:e2e` — Expected: PASS.

**Step 5: Commit** `git commit -m "feat: add world1 d1-d2 vertical tracer"`

---

### Task 6: Interactive formats (predict, bugspot, ordering, matching)

**Objective:** All four no-code formats render + score + keyboard-playable.

**Files:**
- Modify: `src/screens/LessonRunner.tsx`, `src/content/schema.ts`
- Create: `src/components/{CodeBlock,PredictCard,BugspotCard,OrderingCard,MatchingCard}.tsx`
- Create: `tests/e2e/formats.spec.ts` (keyboard-only playthrough of one of each)

**Steps:** one format per sub-step with a fixture item; verify `npm run test:e2e -g formats` PASS; commit `git commit -m "feat: add interactive quiz formats"`

Design rules: code blocks read-only with copy button, never editable; bugspot = click line → highlight; ordering = up/down buttons (keyboard accessible, no drag-only); matching = two-column pick pairs.

---

### Task 7: Content expansion waves (depth ramp per world)

**Objective:** Fill all 12 worlds × D1–D5 (~780 items lean launch, same as RAG_game).

**Files:** `src/content/worlds/*.json` (one file per world)

Wave order (generate → validate → spot-check → commit each):
1. Worlds 1–3, D3 (apply) — unlocks the core path
2. Worlds 1–3, D4–D5 (bugspot + senior mock)
3. Worlds 4–6 (copy-move → polymorphism — the senior filter), D1–D5
4. Worlds 7–12, D1–D5

**Per-wave verify:**
```bash
npx tsx scripts/validate-content.ts   # oracle + dupes + length + depth-register
npm run test:e2e
```
Content evals required (mirror RAG_game §6): exactly-one-correct oracle, near-dupe Jaccard check, D1–D2 jargon blocklist (`vtable|SFINAE|CRTP|spaceship|noexcept|elision|ABI`), golden set of ~30 approved items diffed every batch.

Commit per wave: `git commit -m "content: add worlds 1-3 depth 3"` etc.

---

### Task 8: Boss interviewers + readiness + medals/skins

**Objective:** Each world ends in a timed 10-Q boss; readiness % + medals motivate replay.

**Files:**
- Create: `src/screens/Boss.tsx`, `src/data/{medals.ts,quest-pool.ts,skins.ts,mascot-lines.ts}`
- Modify: `src/screens/Profile.tsx` (rings + weakest-3), `src/game/progression/*`

**Verify:** Playwright boss-scores test PASS; reduced-motion strips confetti/shake (4th e2e test). Commit `git commit -m "feat: add bosses readiness medals"`

---

### Task 9: Grill-prompt + docs (the Hermes-native "grillme")

**Objective:** Chat-based grilling without building any skill.

**Files:**
- Create: `docs/grill-prompt.md` — paste-into-Hermes prompt: "You are a senior C++ interviewer. Ask one D4/D5 question from world X, wait for my answer, then grade: verdict / what was right / what was wrong / model 2-min answer / follow-up. Track score across sessions."
- Create: `docs/50_questions.md` — 50 senior Qs with 3-line answers + world links
- Create: `docs/5_drills.md` — 5× 15-min no-code drills (predict-output sheets, bugspot sheets)
- Create: `README.md` (how to play, deploy), `PROGRESS.md` tracker

**Verify:** run one grill round in chat using the prompt; confirm it references world content. Commit `git commit -m "docs: add grill prompt and interview packs"`

---

## Files likely to change (new repo)

- Scaffold: `package.json`, `vite.config.ts`, `tsconfig.*`, `index.html`, `src/**`, `AGENTS.md`, `README.md`
- Content: `src/content/worlds/*.json`, `src/content/schema.ts`, `scripts/validate-content.ts`
- Game: `src/game/{engine,progression,state}/**`, `src/screens/**`, `src/components/**`, `src/data/**`
- Docs: `docs/grill-prompt.md`, `docs/50_questions.md`, `docs/5_drills.md`
- This plan: `.hermes/plans/2026-09-07_182842-cpp-oops-no-code-quest-v2.md` (this file; v1 CLI plan superseded)

## Tests / validation

- Unit (Vitest, TDD): engine math, combo, readiness, streak keys, quest determinism, storage migrations — `npm test` green.
- Content evals: `npx tsx scripts/validate-content.ts` must pass on every batch (oracle, dupes, length, depth-register, golden set).
- E2E (Playwright, 4 tests mirroring RAG_game): lesson→reload persistence · boss scores · keyboard-only playthrough · reduced-motion strips juice.
- Gates: `npx tsc -b` clean, `npm run lint` clean, `npm run build` green before each commit.

## Risks, tradeoffs, open questions

- **Risk:** Content volume (~780 items) is the long pole, not code — mitigate with waves (Task 7) + validator catching junk early; hand-author World 1, generate rest in batches against golden set.
- **Risk:** No-code means weak whiteboard muscle — mitigated by D5 explain-checklists + grill-prompt, but stated honestly: live C++ coding rounds will still be hard without typing practice.
- **Tradeoff:** Static JSON content (chosen: free, offline, no backend) vs AI-generated-on-demand questions (richer but needs API keys/cost) — static wins for v1; on-demand grill lives in Hermes chat instead.
- **Tradeoff:** Cloned RAG_game systems (chosen: proven numbers, faster) vs fresh design — clone wins; reskin mascot/theme so it isn't a copy.
- **Open:** Port 5199 pinned for RAG_game e2e (per repo memory) — pick a different dev/e2e port (e.g. 5222) to avoid phantom failures when both repos are open.
- **Open:** Daily time budget? Assumes ~15 min/day (1 lesson + quests); 12 worlds ≈ 4–6 weeks at that pace.
