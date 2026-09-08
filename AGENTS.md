# AGENTS.md — C++ OOPs Explainer

Minimal static learning site (Vite + React 19 + TS + Tailwind v4, React Router).
Full plan: `.hermes/plans/2026-09-07_190500-cpp-oops-explainer-site.md`.

## Commands

- `npm run dev -- --port 5222` — dev server (port **5222** only; RAG_game squats 5173/5199)
- `npm test` — vitest unit tests
- `npm run validate` — lesson validator (`scripts/validate-lessons.ts`)
- `npm run validate:raii` — RAII curriculum gate: 40 learning units + 10 practice exercises, enforced as errors
- `npm run verify:raii` — compile+run all C++ practice files, wrong fixes, and lesson snippets (needs a C++20 compiler)
- `npm run check:sources` — opt-in audit: every lesson URL resolves (200) and every `#anchor` exists in the page. Network-dependent; run before content merges, never as a default gate.
- `npx tsc -b && npm run build` — must stay green

## Rules

- **NEVER run `git commit`, `git push`, or any git-mutating command.** Working tree stays uncommitted.
- **Never touch `RAG_game`.** Tokens in `RAG_game/src/index.css` are reference only — do not copy game systems.
- TypeScript strict; no `any`; exports typed.
- Copy caps: prompts ≤280 chars, explanations ≤200 chars.
- a11y floor: ≥44px targets, visible focus, keyboard-usable, `prefers-reduced-motion` respected.
- Progress = localStorage checkmarks only (`src/progress.ts`, version 1).

## Lesson content quality (anti-hallucination)

Every unit's claims must be verifiable by machine or by cited source — never by assertion:

- **Sources are load-bearing.** Every `**Sources:**` URL must resolve and every `#anchor` must land on the cited rule/section (`npm run check:sources`). Short-tag Guideline fragments (`#Rc-five`) do not exist — use the full slug anchors (`#c21-...`); verify against the live page, not memory.
- **Quiz answers are executed, not trusted.** Predictions about program behavior must be compiled and run during authoring (see `scripts/verify-raii-snippets.ts` — extend its cases when adding units with executable claims). If it can't run locally, it doesn't ship as a fact.
- **Cite the exact rule.** Link the specific Guideline rule (E.4, C.66, R.3) the unit teaches, not the section intro. A label naming a rule the anchor doesn't point at is a content bug.
- **Self-contained pages.** Everything needed to answer a unit must be on the page; source links are further reading only.
