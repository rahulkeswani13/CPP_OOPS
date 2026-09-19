import { describe, expect, it } from 'vitest'
import { parseLesson } from '../src/lessons/parse'
import { proseCodeBefore, splitAnnotatedFiles } from '../scripts/lib/lesson-code'

const LESSON = `---
id: helper-demo
title: Helper Demo
order: 1
revision: test
objectives:
  - Extract prose code
---

## L1

### section: Displayed program

The displayed program has two files.

\`\`\`cpp
// file: main.cpp
#include "value.hpp"
int main() { return value(); }

// file: value.hpp
int value();
\`\`\`

**Sources:** [a](https://example.com/a) · [b](https://example.com/b)

### quiz:mcq: Which program is displayed?
@id: displayed-program
- [x] The annotated program
- [ ] A different program
> The prose fence is the source of truth.
`

describe('lesson-code helpers', () => {
  it('extracts the exact immediately preceding prose cpp fence', () => {
    const lesson = parseLesson(LESSON)
    expect(proseCodeBefore(lesson, 'displayed-program')).toContain('// file: main.cpp')
    expect(proseCodeBefore(lesson, 'displayed-program')).toContain('int main()')
  })

  it('splits annotated files in display order and normalizes final newlines', () => {
    const files = splitAnnotatedFiles(proseCodeBefore(parseLesson(LESSON), 'displayed-program'))
    expect(files).toEqual([
      { path: 'main.cpp', code: '#include "value.hpp"\nint main() { return value(); }\n' },
      { path: 'value.hpp', code: 'int value();\n' },
    ])
  })

  it('requires exactly one immediately preceding cpp fence', () => {
    const textLesson = parseLesson(LESSON.replace('```cpp', '```text'))
    expect(() => proseCodeBefore(textLesson, 'displayed-program')).toThrow(/exactly one/)
    const twoFenceLesson = parseLesson(LESSON.replace('```cpp\n', '```cpp\nint extra{0};\n```\n\n```cpp\n'))
    expect(() => proseCodeBefore(twoFenceLesson, 'displayed-program')).toThrow(/exactly one/)
  })

  it('rejects duplicate and unmarked annotated files', () => {
    expect(() => splitAnnotatedFiles('// file: one.cpp\nint x;\n// file: one.cpp\nint y;')).toThrow(/Duplicate/)
    expect(() => splitAnnotatedFiles('int x;')).toThrow(/file: marker/)
  })
})
