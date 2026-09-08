# scripts/ (TODO stub)

`validate-lessons.ts` lands here in a follow-up (`feat: add lesson validator`),
run via `npm run validate`. It checks every `lessons/*.md`: frontmatter schema
(× `src/lessons/schema.ts`), ≥2 inline source links per L-section, prompt ≤280
chars, explanation ≤200 chars, exactly-one-correct quizzes.
