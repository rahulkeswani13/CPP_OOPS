# AGENTS.md — C++ OOPs Explainer

Minimal static learning site (Vite + React 19 + TS + Tailwind v4, React Router).
Full plan: `.hermes/plans/2026-09-07_190500-cpp-oops-explainer-site.md`.

## Commands

- `npm run dev -- --port 5222` — dev server (port **5222** only; RAG_game squats 5173/5199)
- `npm test` — vitest unit tests
- `npm run validate` — lesson validator (`scripts/validate-lessons.ts`)
- `npx tsc -b && npm run build` — must stay green

## Rules

- **NEVER run `git commit`, `git push`, or any git-mutating command.** Working tree stays uncommitted.
- **Never touch `RAG_game`.** Tokens in `RAG_game/src/index.css` are reference only — do not copy game systems.
- TypeScript strict; no `any`; exports typed.
- Copy caps: prompts ≤280 chars, explanations ≤200 chars.
- a11y floor: ≥44px targets, visible focus, keyboard-usable, `prefers-reduced-motion` respected.
- Progress = localStorage checkmarks only (`src/progress.ts`, version 1).
