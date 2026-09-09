> Historical implementation snapshot. Current goals and sequence are in
> `docs/full-curriculum-plan.md`; follow `docs/curriculum-authoring-sop.md`.
> Counts below describe a snapshot, not a required curriculum size. Recheck current code.

# RAII implementation and handoff

Scope: RAII only. Other lesson markdown files are unchanged. The homepage now distinguishes RAII L1–L4 from the other topics' L1 coverage. Shared parser/rendering additions are opt-in and support this lesson without changing the legacy lesson layout or progress IDs.

## What is delivered

- `lessons/04-raii.md`: L1–L4 with 17 quizzes. Questions cover ownership/borrowing, scope exit, copy hazards, failed construction, nonthrowing cleanup, move contracts, and exception guarantees.
- `practice/raii/`: four C++20 exercises, starters, reference solutions, shared deterministic resource checks, and instructions.
- `/t/raii`: prerequisites, level navigation, prose/quiz interleaving with local sources, actual attempt totals, manual checkmarks, downloadable practice, hints, hidden solutions, and an interview discussion rubric.
- `npm run verify:raii`: compiles/runs all four reference solutions, confirms the four original starters fail intentionally, then verifies six exact lesson snippets with explicit scaffolding where needed.

This is a complete RAII learning slice, not completion of `IMPROVEMENT_PLAN.md` for the whole repository and not a measured claim about learner interview readiness.

## Authoring contract added for this lesson

```yaml
revision: ownership-v2
layout: interleaved
quiz_policy: objective-coverage
```

`revision` identifies a semantically replaced lesson's progress namespace. `layout: interleaved` preserves source order for prose and quizzes and keeps source links with the associated prose. `quiz_policy: objective-coverage` opts out of the old ten-question warning; RAII uses questions that test its stated objectives. Legacy lessons retain their existing defaults.

Every quiz in a revised lesson requires a unique lowercase ID line after its header:

```text
### quiz:mcq: A concrete question?
@id: a-stable-question-id
```

Keep an ID when moving or correcting the wording of the same question. Use a new ID when the assessed concept/answer materially changes. ID metadata is parsed and never rendered as prose. Matching/ordering/codeorder explanation text now survives adaptation; revised lessons require that feedback and enforce the existing 200-character cap. Existing lessons without those explanations remain backward compatible.

## Progress compatibility

Storage is still `oop-progress-v1`, with `version: 1` and the existing boolean `done` and `quizzes` maps. No grades, scores, attempts history, or mastery model were added.

The rewritten lesson uses `raii@ownership-v2#L1` for a manual level checkmark and `raii@ownership-v2#L1#owner-versus-borrower` for an example answered flag. All old RAII questions have been replaced, so mapping their positional answers onto these questions would be misleading. Old `raii#L1` and `raii#L1#0` values remain stored but are not applied to the rewrite. Other topics retain their old keys.

An attempted question stays counted when retried, whether initially correct or incorrect. On reload, the attempt count persists and the question is available to try again; a previous choice itself is not persisted. The UI explains these semantics.

## Practice usage

From the repository root:

```sh
npm run dev -- --port 5222 --strictPort
npm run verify:raii
```

Practice can also be downloaded from the built site as `raii-practice.tar`. The archive is generated directly from the actual text sources at build time through Vite imports and assembled on download; there is no separately maintained copy of the C++ files. Extract it in a new folder, preserve paths, and follow each exercise README. The npm verification command belongs to the repository; downloaded exercises use the documented compiler commands.

The exercise verifier checks the **original intentionally broken** starters. After solving one, run your edited starter directly. An edited starter passing is expected to make the original-starter-failure check fail; it is not a grading command for completed student work.

The fake registry is single-threaded and bounded. It models handle ownership, not real files/mutexes or production allocator behavior. It detects repeated release without executing undefined behavior. Reference cleanup uses an allocation-free release path. Full practice files may exceed the 12-line quiz snippet cap; they are standalone programs, not quiz fences.

## Technical review record

The lesson was rewritten around specific contracts rather than universal cleanup claims. Primary references were opened during implementation; exercises and prose are original.

| Reviewed issue | Correction / supported distinction | Reference |
| --- | --- | --- |
| Cleanup described as guaranteed on every path | Distinguish normal return/unwinding to a handler from process termination | [RAII](https://en.cppreference.com/w/cpp/language/raii.html), [std::exit](https://en.cppreference.com/w/cpp/utility/program/exit.html) |
| Scope exit order | Inner scope first; reverse completed construction within an exiting scope | [Declaration statements](https://eel.is/c++draft/stmt.dcl), [Destructors](https://eel.is/c++draft/class.dtor) |
| Failed constructor cleanup | Already constructed members unwind; the containing non-delegating object's destructor is not called | [Constructor exceptions](https://eel.is/c++draft/except.ctor), [Stack unwinding](https://en.cppreference.com/w/cpp/language/throw.html#Stack_unwinding) |
| `noexcept` mistaken for exception handling | An escaping exception violates the nonthrowing contract and terminates | [Exception specifications](https://en.cppreference.com/w/cpp/language/noexcept_spec.html) |
| Copying handle versus ownership | Copying an identifier does not acquire another resource | [Rule of Three/Five/Zero](https://en.cppreference.com/w/cpp/language/rule_of_three.html) |
| Moved-from state overgeneralized | Empty source is this guard's contract, not a rule for every C++ type | [Move constructors](https://en.cppreference.com/w/cpp/language/move_constructor.html), [unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr.html) |
| RAII conflated with rollback | Cleanup alone does not establish invariant preservation or unchanged state | [Exception guarantees](https://en.cppreference.com/w/cpp/language/exceptions.html#Exception_safety), [Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-errors) |

The linked draft is a living reference. Examples target C++20 and do not rely on a newly introduced draft-only feature. The schematic `Session` and `Bad` examples state their assumptions. Their verification uses fake types/counters; no UB or real resource leak is executed to “prove” an answer.

## Production routing

The local/root-hosted build uses `base: '/'` so direct BrowserRouter URLs such as `/t/raii` and reloads fetch `/assets/...`. The former relative base resolved assets under `/t/assets` on a deep link and produced a blank page. Deployment remains out of scope; a future subpath deployment must configure both Vite base and router basename deliberately.

## Verification and remaining boundaries

Commands to rerun:

```sh
npm test
npm run validate
npx tsc -b
npm run build
npm run verify:raii
npm run test:e2e
PLAYWRIGHT_USE_BUILD=1 npm run test:e2e
```

Use `node --import tsx scripts/validate-lessons.ts` if a sandbox blocks the `tsx` CLI's IPC pipe. Browser tests require permission to bind port 5222 and launch Chromium. Stop a development server on that port before the production-preview test, which deliberately refuses to reuse it.

Unit coverage includes revised content IDs, prose order, explanation preservation, legacy defaults, version-1 progress isolation, storage failure, and extraction of the tar archive. Browser coverage includes actual keyboard traversal, wrong/correct retry, persisted counts, level links, multi-answer questions, solution disclosure, downloaded C++ compilation, mobile overflow, and themes/reduced motion. Legacy encapsulation smoke tests remain part of the gate.

No in-browser compiler, grading of free-form explanations, deployment, account system, or changes to the remaining curriculum are included. The interview answer is a self-assessment rubric. Visual inspection and agent walkthroughs are not a substitute for real learner usability testing.

### Results observed at delivery

- Unit tests: 31/31 passed.
- Lesson validation: all 15 markdown files passed (14 published lessons plus the template).
- App TypeScript and production build: passed.
- Both new verification scripts: strict TypeScript check passed with Node types explicitly enabled.
- C++ practice: 4 reference solutions passed; all 4 original starters produced their expected failure markers.
- Exact lesson snippets: 6/6 compiled and produced their expected behavior with documented scaffolding.
- Development browser suite: 7/7 passed.
- Production-preview browser suite: 7/7 passed after correcting the relative asset-base defect.
- The browser suite extracted the site's actual archive and compiled/ran its guard solution successfully.
- Visual inspection: 1280px dark desktop and 360px light mobile, lesson and practice views; no horizontal page overflow. Chromium 153.0.8010.12.
- C++ compiler: Apple Clang 21.0.0, C++20. The `clang++` override also passed, but it is the same compiler family; GCC/MSVC were not tested.

No git-mutating commands were run. Other lesson markdown content was not edited.
