<!--
  TEMPLATE placeholder, not a real lesson: delete this file once real
  lessons/NN-*.md land (the validator requires every lessons/*.md to pass).
  It doubles as a minimal example of the LESSON CONTRACT: frontmatter
  id/title/order/objectives[], ## L1..L4 levels, ### section: prose +
  **Sources:** (min 2 links), and ### quiz:<format>: blocks.
-->
---
id: template-note
title: Lesson format template
order: 0
objectives:
  - Show the lesson file convention the validator enforces
---

## L1

### section: How a lesson file is shaped

Each level holds prose sections with inline sources, followed by quizzes.
Prompts stay short and every option quiz carries a brief explanation.

**Sources:** [learncpp](https://www.learncpp.com/) · [cppreference](https://en.cppreference.com/w/cpp/language/classes)

### quiz:mcq: Which frontmatter fields does every lesson need?

- [x] id, title, order, and objectives
- [ ] id and title only
- [ ] No frontmatter at all

> The validator checks id, title, order, and objectives.

### quiz:predict: What does this program print?

```cpp
int x{3};
x += 4;
printf("%d\n", x);
```

- [x] 7
- [ ] 3
- [ ] 34

> x starts at 3, then += 4 makes 7.

### quiz:matching: Match each quiz format to its shape

- mcq => one correct [x] option
- matching => term => definition pairs
- ordering => numbered steps in true order

### quiz:ordering: Steps the validator applies to each file

1. Check frontmatter id, title, order, objectives
2. Check levels, sections, and source links
3. Check each quiz block against its format rules
