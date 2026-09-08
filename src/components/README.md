# components

Quiz + code components for the C++ OOPs explainer site.

- `types.ts` — local quiz/lesson AST types. Names mirror the spec for the
  sibling-owned `src/lessons/types.ts` exactly (`QuizBase`, `QuizChoice`,
  `QuizMatching`, `QuizOrdering`, plus `QuizScenario`, `Lesson`,
  `LessonSection`, `SourceLink`, `Quiz`) so the import path can switch to
  `../lessons/types` later with no other changes.
- `CodeBlock.tsx` — read-only C++ snippet (≤12 lines by content convention)
  with a copy button. Never executes code.
- `QuizShell.tsx` — shared quiz frame (badge, prompt, feedback + explanation
  reveal) plus `ChoiceQuiz`, the single-answer interaction behind MCQ,
  predict-output, and bug-spot.
- `QuizMcq.tsx`, `QuizPredict.tsx`, `QuizBugspot.tsx` — options-as-buttons,
  lock on answer, reveal explanation.
- `QuizMatching.tsx` — two-column pick-pairs, then “Check pairs”.
- `QuizOrdering.tsx` — reorder shuffled steps with up/down buttons, then
  “Check order”. `steps` holds the TRUE order; the quiz starts shuffled.
  Optional `monospace` + `label` props back the codeorder format.
- `QuizFillblank.tsx` — type-the-missing-word input + Check, graded
  trim + case-insensitive against the `- [x]` answer.
- `QuizCodeorder.tsx` — thin wrapper reusing the ordering interaction with
  monospace code lines.
- Every quiz component accepts an optional `quizId` (`${slug}#L${n}#${i}`,
  passed down from `Topic`) and records its first answer via
  `markQuizAnswered` in `src/progress.ts`.
- `QuizScenario.tsx` — multi-pick toggles + submit; exact-set match.
- `index.ts` — barrel exports.

All: keyboard-accessible native buttons/inputs, ≥44px targets, `aria-live`
feedback, `prefers-reduced-motion` via the global rule in
`src/design/tokens.css`, colors/surfaces from CSS tokens only.
