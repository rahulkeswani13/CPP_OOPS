# Implementation plan: twenty-topic C++ learning course

Status: implementation roadmap; completion of this document does not mean the work is implemented.

Follow `../AGENTS.md` for repository constraints, `full-curriculum-plan.md` for curriculum
scope and sequence, and `curriculum-authoring-sop.md` for content and verification requirements.
This is the current implementation roadmap; older engineering plans are historical context.

## Delivery strategy

Build in small, complete releases. Establish one reusable topic framework, then finish topics
in curriculum order. Each release must provide something the learner can study and practice.

Every topic retains L1, L2, L3, L4, and Practice. Unit and exercise counts follow objective
coverage, not a quota. Cumulative projects supplement each topic's practice.

Reuse the existing lesson parser, quizzes, primer/RAII pages, downloadable exercises, verification
scripts, and saved checkmarks. Preserve the small, local-first architecture. No backend, online
compiler, accounts, gamification, or progress-schema migration is required.

## 1. Map existing material before changing it

Create `curriculum-coverage.md` using the authoring SOP's objective-level ledger schema. Map
existing lessons, quizzes, exercises, and verification cases to the revised curriculum.

Assign each existing unit a disposition and reason:

- Keep material that fits the objective and prerequisites.
- Rewrite inaccurate or incomplete explanations.
- Move material whose prerequisites come later.
- Merge repeated units that assess the same skill without a useful new context.
- Defer specialist material to optional follow-ups.

The existing RAII lesson spans several topics in the new sequence. Preserve usable material
while preparing its destinations. Do not delete advanced content simply because an earlier
prerequisite topic is not yet implemented.

Acceptance:

- Existing content has a destination or an explicit disposition.
- Missing objectives and prerequisite conflicts are visible.
- Existing routes, stable IDs, practice registrations, and verification cases are inventoried.
- Published coverage is distinguished from planned, drafted, and verified coverage.

## 2. Make the five-page topic structure reusable

The primer and RAII currently have separate screens and curriculum implementations. Extract
shared behavior before extending that pattern to twenty topics.

The shared framework must support:

- `/t/:slug/l1` through `/t/:slug/l4`, plus `/t/:slug/practice`.
- Topic-specific headings, lessons, exercises, and prerequisites.
- Variable unit counts and stable deep links.
- Completion calculated from actual content.
- Meaningful existing URLs and saved IDs, with redirects where necessary.

Add a typed topic registry containing curriculum order, prerequisites, available levels, and
practice location. Keep lesson content in Markdown and C++ exercises in files. Avoid introducing
a content-management system or a new framework.

Preserve unchanged assessment IDs and version-1 localStorage checkmarks. Semantically replaced
assessments receive new IDs; never transfer completion to a different learning objective.

Acceptance:

- Both existing five-page topics work through the shared framework.
- Adding another topic primarily requires content and configuration.
- Uneven page sizes and pages with more than ten units render completely.
- Navigation, deep links, completion, reload, and practice downloads pass relevant checks.
- Incomplete topics are represented honestly; placeholder pages do not count as delivered content.

## 3. Establish the teaching pattern with Topic 01

Refine one complete topic before scaling content production. Use this learning cycle where the
objective permits it:

Explain a fact → predict behavior → reveal the result → explain why → change one condition → predict again.

For example, after reference parameters have been introduced, compare a function receiving a
value with one receiving a reference. Ask the learner to explain the changed behavior from the
parameter contract. Never introduce a later concept just to construct a variation.

| Part | Learner's work |
| --- | --- |
| L1 | Understand fundamental facts and vocabulary |
| L2 | Predict and trace unfamiliar examples |
| L3 | Identify the cause of a failure and repair it |
| L4 | Compare alternatives and justify a decision |
| Practice | Implement, test, and explain code independently |

Surrounding prose carries the reasoning; short quiz feedback cannot carry the whole lesson.
Use precise terminology alongside brief analogies. Interleave coding opportunities once the
necessary concepts have been taught, while retaining the dedicated Practice page.

Acceptance:

- Topic 01 meets its objectives across all four levels and Practice.
- Required knowledge is available before use, including in helpers and solutions.
- An unseen exit task tests application rather than recognition of lesson wording.
- The learner can explain mistakes and predict the effect of a small change.

## 4. Build the course in five releases

Within each release, finish one topic's L1–L4 and Practice before advancing. Do not produce all
twenty L1 pages first. Projects must use only concepts already introduced at their placement.

| Release | Topics | Concrete outcome |
| --- | --- | --- |
| Foundations | 01–04 | Read, debug, and build a small multi-file program; complete Project A |
| Objects and containers | 05–08 | Model validated values and manipulate collections; complete Project B's initial stage |
| Ownership and failure | 09–13 | Extend B with persistence, handle failures, and reason about resource lifetimes; complete Project C |
| Abstraction and design | 14–18 | Use interfaces, operators, templates, and design principles where justified; complete Project D |
| Independent engineering | 19–20 | Complete and maintain an application, then add safe concurrent work; complete Projects E–F |

Use the full curriculum plan for exact topic objectives and project specifications. The optional
advanced follow-ups sit outside the twenty-topic course and do not block its completion.

For each release:

1. Confirm prerequisites and objective coverage.
2. Implement and verify one complete topic at a time.
3. Complete the milestone project and an unseen application task.
4. Incorporate learner feedback before expanding the next release.
5. Update the coverage ledger and UI only to reflect delivered work.

## 5. Verify content as it is authored

For every topic:

- Audit prerequisites in explanations, examples, distractors, starters, solutions, and helpers.
- Verify technical claims against exact sources and live anchors.
- Compile and run defined executable examples under C++20.
- Verify intentional compilation failures alongside corrected controls.
- Diagnose undefined behavior without executing it to establish an answer.
- Test reference solutions and plausible wrong fixes with meaningful checks.
- Inspect rendered lessons and navigation, including keyboard and mobile use when affected.

Generalize existing primer/RAII verification scripts where that removes duplication. Structural
validators catch malformed content; the coverage ledger records whether objectives have adequate
teaching and assessment. Passing tests alone does not prove pedagogical completeness, portable
language guarantees, absence of undefined behavior, or correctness under every thread schedule.

Verification by change type:

| Change | Required evidence |
| --- | --- |
| Planning/docs only | Diff review, local-link checks, prerequisite/authority consistency |
| Shared framework | Unit tests, lesson/curriculum validators, typecheck/build, relevant browser checks |
| Lesson/practice content | Structural checks plus affected C++ verifiers, exact-source audit, and rendered review |
| Topic/release completion | All applicable checks plus objective ledger, independent exit task, and project evidence |

Use current commands in `package.json`. Report commands actually run, failures, and blocked checks.
Do not reuse historical test results as fresh evidence or relax quality checks to mark work complete.

## 6. Use the learner's experience to refine depth

After each topic, the learner attempts an unseen exercise without opening the solution. Record
where they needed an unexplained concept, guessed correctly, or could follow an explanation but
could not write the code independently.

Use these observations to add targeted practice, improve explanations, or adjust sequencing.
Additional units must address a specific gap or misconception. Checkmarks remain completion
activity, not measured mastery; this feedback does not require analytics or new persistent scores.

The goal is to build intuition through prediction, feedback, and corrected mental models, while
using first-principles reasoning to explain unfamiliar cases.

## First implementation milestone

Deliver these in order:

1. Complete the existing-content coverage map and identify migration dependencies.
2. Extract the shared five-page topic framework and verify existing topic compatibility.
3. Deliver revised Topic 01 through Practice with source, executable, and exit-task evidence.

Then implement Topics 02–04 and Project A. This provides an end-to-end learning experience to
evaluate before expanding the remaining course.

Leave all changes uncommitted. Preserve unrelated working-tree changes and never touch RAG_game.
