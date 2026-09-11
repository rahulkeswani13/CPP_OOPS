# Verification scripts

Use `package.json` for current commands and `docs/curriculum-authoring-sop.md` for evidence requirements.

- `validate-lessons.ts`: lesson schema, sources, quiz structure and copy limits; the file name must equal the frontmatter `id:`; no density quota.
- `validate-primer-curriculum.ts` / `validate-raii-curriculum.ts`: nonempty L1–L4 pages,
  stable unit IDs, prose/quiz pairing, practice files and registry consistency; no exact-count gate.
- `verify-*-practice.ts` / `verify-*-snippets.ts`: C++20 practice and executable claims.
- `check-lesson-sources.ts`: network-dependent URL/anchor audit before publishing content changes.

The curriculum validators enforce structural validity. Objective coverage and prerequisite review
are separate authoring obligations. Planning documents alone do not certify existing lessons.
