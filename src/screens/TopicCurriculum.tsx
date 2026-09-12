// Shared five-page topic curriculum: L1–L4 learning pages plus C++ Practice.
// One unit at a time, unit navigator, Previous/Next, five-page nav.
// Rendered per topic via the `slug` prop (`reading-primer`, `raii`, …).
// Correct-only completion: a correct submission marks the unit done; wrong
// answers and solution reveals earn nothing; a later correct retry completes
// it. Practice credit comes from the self-reported "My tests pass" checkbox,
// which can be unchecked. Per-topic namespaces in src/progress.ts are never
// renamed so saved checkmarks survive the shared screen.

import { useEffect, useRef, useState } from 'react'
import type { ReactElement } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { getLesson } from '../lessons/load'
import type { Lesson as ViewLesson, LessonSection } from '../components/types'
import CodeBlock from '../components/CodeBlock'
import { QuizRenderer, renderBody } from './Topic'
import TopicPage from './TopicPage'
import { createPracticeArchive } from '../practice/archive'
import type { PracticeFile } from '../practice/archive'
import { labRecipeFor, labTerminalNote } from '../practice/lab-recipes'
import PracticeLab, { PracticeTaskBrief } from '../components/PracticeLab'
import { primerExercises, primerFiles } from '../practice/primer'
import { controlFlowExercises, controlFlowFiles } from '../practice/control-flow'
import { functionsExercises, functionsFiles } from '../practice/functions'
import { headersExercises, headersFiles } from '../practice/headers'
import { oopThinkingExercises, oopThinkingFiles } from '../practice/oop-thinking'
import { constructorsExercises, constructorsFiles } from '../practice/constructors'
import { containersExercises, containersFiles } from '../practice/containers'
import { algorithmsExercises, algorithmsFiles } from '../practice/algorithms'
import { exceptionsExercises, exceptionsFiles } from '../practice/exceptions'
import { smartPointersExercises, smartPointersFiles } from '../practice/smart-pointers'
import { copyMoveExercises, copyMoveFiles } from '../practice/copy-move'
import { sharedOwnershipExercises, sharedOwnershipFiles } from '../practice/shared-ownership'
import { polymorphismExercises, polymorphismFiles } from '../practice/polymorphism'
import { operatorsExercises, operatorsFiles } from '../practice/operators'
import { templatesConceptsExercises, templatesConceptsFiles } from '../practice/templates-concepts'
import { constSafetyExercises, constSafetyFiles } from '../practice/const-safety'
import { solidPatternsExercises, solidPatternsFiles } from '../practice/solid-patterns'
import { projectEngineeringExercises, projectEngineeringFiles } from '../practice/project-engineering'
import { threadsExercises, threadsFiles } from '../practice/threads'
import { raiiExercises } from '../practice/raii'
import {
  PracticeDownloadButton as RaiiDownloadButton,
  PracticeExerciseCard as RaiiExerciseCard,
  PracticeSetupDetails as RaiiSetupDetails,
} from '../components/RaiiPractice'
import {
  TOPIC_PAGES,
  allUnitKeys,
  buildLearningUnits,
  buildPracticeUnits,
  isTopicPage,
  pageForLevel,
  parseUnitFragment,
  unitFragment,
  type LearningPage,
  type TopicPage as CurriculumPage,
} from '../curriculum/topic'
import { isBuiltTopic, neighbourTopics } from '../curriculum/registry'
import {
  countUnitsDone,
  controlFlowUnitId,
  curriculumUnitId,
  functionsUnitId,
  headersUnitId,
  oopThinkingUnitId,
  constructorsUnitId,
  containersUnitId,
  algorithmsUnitId,
  exceptionsUnitId,
  smartPointersUnitId,
  copyMoveUnitId,
  sharedOwnershipUnitId,
  polymorphismUnitId,
  operatorsUnitId,
  templatesConceptsUnitId,
  constSafetyUnitId,
  solidPatternsUnitId,
  projectEngineeringUnitId,
  threadsUnitId,
  primerUnitId,
  setUnitDone,
  useQuizProgress,
} from '../progress'

interface SlugConfig {
  /** Short brand used in the H1 and completion line (`Primer`, `RAII`). */
  brand: string
  /** Accessible name of the five-page nav, preserved per topic. */
  pagesLabel: string
  /** H1 id, preserved per topic for stable anchors. */
  headingId: string
  meta: Record<CurriculumPage, { heading: string; intro: string }>
  legacyHashes: Record<string, CurriculumPage>
}

const READING_PRIMER_CONFIG: SlugConfig = {
  brand: 'Primer',
  pagesLabel: 'Primer pages',
  headingId: 'primer-page-heading',
  meta: {
    l1: {
      heading: 'L1 — Read shapes without fear',
      intro: 'Meet functions, types, braces, const, and references. Find main, tell boxes from locked boxes from nicknames, and read any snippet top to bottom.',
    },
    l2: {
      heading: 'L2 — Trace tiny snippets',
      intro: 'Follow values through {} init, const, reference aliasing, strings and booleans, and stacked function calls. Predict first, then check.',
    },
    l3: {
      heading: 'L3 — Diagnose beginner breaks',
      intro: 'Spot the breaks beginners hit: narrowing refusals, uninitialized reads, const reassignment, scope errors, and birth-versus-assignment slips.',
    },
    l4: {
      heading: 'L4 — Reason and defend',
      intro: 'Lock set-once values, pick brace, paren, or equals births on purpose, defend plain-value designs, and explain a whole program end to end.',
    },
    practice: {
      heading: 'C++ Practice',
      intro: 'Downloadable C++20 exercises with deterministic checks. Run every exercise in the practice lab on this machine — download a copy for offline work.',
    },
  },
  legacyHashes: {
    '#reading-primer-L1': 'l1',
    '#reading-primer-L2': 'l2',
    '#reading-primer-L3': 'l3',
    '#reading-primer-L4': 'l4',
    '#reading-primer-practice': 'practice',
  },
}

const RAII_CONFIG: SlugConfig = {
  brand: 'RAII',
  pagesLabel: 'RAII pages',
  headingId: 'raii-page-heading',
  meta: {
    l1: {
      heading: 'L1 — Scope and ownership',
      intro: 'Meet resources, owners, and scope. Learn who cleans up, when, and why the destructor is the mechanism.',
    },
    l2: {
      heading: 'L2 — Safe resource owners',
      intro: 'Build owners that cannot leak, double-release, or copy by accident. Reach for the standard tools first.',
    },
    l3: {
      heading: 'L3 — Exceptions and lifetime pitfalls',
      intro: 'Trace what happens when construction fails, destructors throw, and borrowers outlive owners.',
    },
    l4: {
      heading: 'L4 — Moves and interview design',
      intro: 'Transfer ownership with moves, choose Rule of Five versus Rule of Zero, and design an exception-safe update.',
    },
    practice: {
      heading: 'C++ Practice',
      intro: 'Downloadable C++20 exercises with automated tests. Run every exercise in the practice lab on this machine — download a copy for offline work.',
    },
  },
  legacyHashes: {
    '#raii-L1': 'l1',
    '#raii-L2': 'l2',
    '#raii-L3': 'l3',
    '#raii-L4': 'l4',
    '#raii-practice': 'practice',
  },
}

const CONTROL_FLOW_CONFIG: SlugConfig = {
  brand: 'Control flow',
  pagesLabel: 'Control-flow pages',
  headingId: 'control-flow-page-heading',
  meta: {
    l1: {
      heading: 'L1 — Branch and loop basics',
      intro: 'Pick paths with else-if, switch, and enum class choices. Repeat work with while, do-while, and counted for loops that always finish.',
    },
    l2: {
      heading: 'L2 — Trace decisions and laps',
      intro: 'Hand-trace boundary branches, accumulators, nested loops, and termination. Predict first, then check.',
    },
    l3: {
      heading: 'L3 — Diagnose loop defects',
      intro: 'Spot off-by-one counts, stray semicolons, switch fallthrough, assignment in conditions, and loops with no progress.',
    },
    l4: {
      heading: 'L4 — Defend loop choices',
      intro: 'Flatten nesting with guards, pick while or for on purpose, count real work honestly, and prove a small program.',
    },
    practice: {
      heading: 'C++ Practice',
      intro: 'Downloadable C++20 exercises with deterministic checks. Run every exercise in the practice lab on this machine — download a copy for offline work.',
    },
  },
  legacyHashes: {},
}

const FUNCTIONS_CONFIG: SlugConfig = {
  brand: 'Functions',
  pagesLabel: 'Functions pages',
  headingId: 'functions-page-heading',
  meta: {
    l1: {
      heading: 'L1 — Signatures and borrowing',
      intro: 'Tell declarations from definitions, parameters from arguments. Pass tiny values by copy and borrow text with const references.',
    },
    l2: {
      heading: 'L2 — Trace calls and recursion',
      intro: 'Follow values through nested calls and reference aliasing. Compare the same sum as a loop and as recursion with a base case.',
    },
    l3: {
      heading: 'L3 — Diagnose lifetime breaks',
      intro: 'Spot unbound references, reseat slips, dangling returns, borrows that outlive owners, and runaway recursion.',
    },
    l4: {
      heading: 'L4 — Defend borrowing contracts',
      intro: 'Choose value, borrow, or optional borrow for each input. Say who owns what, what may mutate, and how long each borrow lives.',
    },
    practice: {
      heading: 'C++ Practice',
      intro: 'Downloadable C++20 exercises with deterministic checks. Run every exercise in the practice lab on this machine — download a copy for offline work.',
    },
  },
  legacyHashes: {},
}

const HEADERS_CONFIG: SlugConfig = {
  brand: 'Headers',
  pagesLabel: 'Headers pages',
  headingId: 'headers-page-heading',
  meta: {
    l1: {
      heading: 'L1 — Translation units and headers',
      intro: 'See what the compiler sees: one source file after includes expand. Declare in headers, define once, guard every header.',
    },
    l2: {
      heading: 'L2 — Compiler versus linker errors',
      intro: 'Read a missing declaration apart from an undefined reference. Reproduce both from the same two-file program.',
    },
    l3: {
      heading: 'L3 — Diagnose header breaks',
      intro: 'Spot duplicate definitions, guard collisions, transitive includes, and namespace pollution from headers.',
    },
    l4: {
      heading: 'L4 — Design self-contained headers',
      intro: 'Write headers that compile alone, keep one definition per program, and build a small multi-file project from a clean directory.',
    },
    practice: {
      heading: 'C++ Practice',
      intro: 'Downloadable multi-file C++20 exercises: compile each source file, then link. Run every exercise in the practice lab on this machine — download a copy for offline work.',
    },
  },
  legacyHashes: {},
}

const OOP_THINKING_CONFIG: SlugConfig = {
  brand: 'Objects',
  pagesLabel: 'Objects pages',
  headingId: 'oop-thinking-page-heading',
  meta: {
    l1: {
      heading: 'L1 — Objects with promises',
      intro: 'Meet structs, classes, members, and invariants. Tell plain values from guarded classes.',
    },
    l2: {
      heading: 'L2 — Trace objects',
      intro: 'Follow independent objects through member calls and state changes.',
    },
    l3: {
      heading: 'L3 — Diagnose broken promises',
      intro: 'Spot public state, mutating readers, and leaked references.',
    },
    l4: {
      heading: 'L4 — Defend the design',
      intro: 'Choose values, structs, or classes and justify the public API.',
    },
    practice: {
      heading: 'C++ Practice',
      intro: 'Downloadable C++20 exercises with deterministic checks. Run every exercise in the practice lab on this machine — download a copy for offline work.',
    },
  },
  legacyHashes: {},
}

const CONSTRUCTORS_CONFIG: SlugConfig = {
  brand: 'Construction',
  pagesLabel: 'Construction pages',
  headingId: 'constructors-page-heading',
  meta: {
    l1: {
      heading: 'L1 — Starting values',
      intro: 'Give members starting values with initializers, constructors, and lists.',
    },
    l2: {
      heading: 'L2 — Lifetimes in order',
      intro: 'Trace construction and destruction of composed members.',
    },
    l3: {
      heading: 'L3 — Diagnose bad births',
      intro: 'Spot uninitialized members, misleading order, and dangling members.',
    },
    l4: {
      heading: 'L4 — Valid from birth',
      intro: 'Establish valid state at construction with a clear policy.',
    },
    practice: {
      heading: 'C++ Practice',
      intro: 'Downloadable C++20 exercises with deterministic checks. Run every exercise in the practice lab on this machine — download a copy for offline work.',
    },
  },
  legacyHashes: {},
}

const CONTAINERS_CONFIG: SlugConfig = {
  brand: 'Containers',
  pagesLabel: 'Containers pages',
  headingId: 'containers-page-heading',
  meta: {
    l1: {
      heading: 'L1 — Vectors you use',
      intro: 'Use vector, array, and string through their interfaces — never author them.',
    },
    l2: {
      heading: 'L2 — Trace growth',
      intro: 'Follow copies, growth, reserve, and traversal.',
    },
    l3: {
      heading: 'L3 — Diagnose bounds',
      intro: 'Spot out-of-range access, invalidated references, and empty-sequence slips.',
    },
    l4: {
      heading: 'L4 — Choose the sequence',
      intro: 'Pick vector or fixed array and defend the choice.',
    },
    practice: {
      heading: 'C++ Practice',
      intro: 'Downloadable C++20 exercises with deterministic checks. Run every exercise in the practice lab on this machine — download a copy for offline work.',
    },
  },
  legacyHashes: {},
}

const ALGORITHMS_CONFIG: SlugConfig = {
  brand: 'Algorithms',
  pagesLabel: 'Algorithms pages',
  headingId: 'algorithms-page-heading',
  meta: {
    l1: {
      heading: 'L1 — Ranges and lambdas',
      intro: 'Meet iterator ranges, sort/find/count, lambdas, and keyed lookup.',
    },
    l2: {
      heading: 'L2 — Trace results',
      intro: 'Follow algorithm output, captures, and insertions.',
    },
    l3: {
      heading: 'L3 — Diagnose borrowed trouble',
      intro: 'Spot invalidation, dangling captures, and broken comparators.',
    },
    l4: {
      heading: 'L4 — Choose by complexity',
      intro: 'Pick containers and algorithms by semantics and big-O.',
    },
    practice: {
      heading: 'C++ Practice',
      intro: 'Downloadable C++20 exercises with deterministic checks. Run every exercise in the practice lab on this machine — download a copy for offline work.',
    },
  },
  legacyHashes: {},
}

const EXCEPTIONS_CONFIG: SlugConfig = {
  brand: 'Exceptions',
  pagesLabel: 'Exceptions pages',
  headingId: 'exceptions-page-heading',
  meta: {
    l1: {
      heading: 'L1 — Failure channels',
      intro: 'Meet status codes, optional, try/throw/catch, and unwinding.',
    },
    l2: {
      heading: 'L2 — Trace handlers',
      intro: 'Follow handler selection, member unwinding, and termination.',
    },
    l3: {
      heading: 'L3 — Diagnose silent failures',
      intro: 'Spot swallowed errors, leaks, and half-mutated state.',
    },
    l4: {
      heading: 'L4 — Choose guarantees',
      intro: 'Pick absence, status, or exception — and basic, strong, or nonthrowing.',
    },
    practice: {
      heading: 'C++ Practice',
      intro: 'Downloadable C++20 exercises with deterministic checks. Run every exercise in the practice lab on this machine — download a copy for offline work.',
    },
  },
  legacyHashes: {},
}

const SMART_POINTERS_CONFIG: SlugConfig = {
  brand: 'Smart pointers',
  pagesLabel: 'Smart pointers pages',
  headingId: 'smart-pointers-page-heading',
  meta: {
    l1: {
      heading: 'L1 — Who owns it',
      intro: 'Meet automatic vs dynamic storage, new/delete, and unique_ptr.',
    },
    l2: {
      heading: 'L2 — Trace ownership',
      intro: 'Follow factories, handoffs, and null states.',
    },
    l3: {
      heading: 'L3 — Diagnose leaks',
      intro: 'Spot leaks, double ownership, and use-after-free.',
    },
    l4: {
      heading: 'L4 — Values first',
      intro: 'Prefer values; reach for unique ownership only on demand.',
    },
    practice: {
      heading: 'C++ Practice',
      intro: 'Downloadable C++20 exercises with deterministic checks. Run every exercise in the practice lab on this machine — download a copy for offline work.',
    },
  },
  legacyHashes: {},
}

const COPY_MOVE_CONFIG: SlugConfig = {
  brand: 'Copy & move',
  pagesLabel: 'Copy & move pages',
  headingId: 'copy-move-page-heading',
  meta: {
    l1: {
      heading: 'L1 — Copies and moves',
      intro: 'Meet copy/move construction vs assignment and the special members.',
    },
    l2: {
      heading: 'L2 — Trace transfers',
      intro: 'Follow member-wise copies, transfers, and elision.',
    },
    l3: {
      heading: 'L3 — Diagnose shallow copies',
      intro: 'Spot shared resources, lost state, and moves that block elision.',
    },
    l4: {
      heading: 'L4 — Rule of Zero',
      intro: 'Prefer composed owners; define custom owners deliberately.',
    },
    practice: {
      heading: 'C++ Practice',
      intro: 'Downloadable C++20 exercises with deterministic checks. Run every exercise in the practice lab on this machine — download a copy for offline work.',
    },
  },
  legacyHashes: {},
}

const SHARED_OWNERSHIP_CONFIG: SlugConfig = {
  brand: 'Shared ownership',
  pagesLabel: 'Shared ownership pages',
  headingId: 'shared-ownership-page-heading',
  meta: {
    l1: {
      heading: 'L1 — Sharing ownership',
      intro: 'Meet shared_ptr, control blocks, and weak_ptr.',
    },
    l2: {
      heading: 'L2 — Trace counts',
      intro: 'Follow deterministic counts through scopes and locks.',
    },
    l3: {
      heading: 'L3 — Diagnose cycles',
      intro: 'Spot double control blocks, cycles, and dangling gets.',
    },
    l4: {
      heading: 'L4 — Share only on demand',
      intro: 'Defend sharing with a real co-ownership requirement.',
    },
    practice: {
      heading: 'C++ Practice',
      intro: 'Downloadable C++20 exercises with deterministic checks. Run every exercise in the practice lab on this machine — download a copy for offline work.',
    },
  },
  legacyHashes: {},
}

const POLYMORPHISM_CONFIG: SlugConfig = {
  brand: 'Polymorphism',
  pagesLabel: 'Polymorphism pages',
  headingId: 'polymorphism-page-heading',
  meta: {
    l1: {
      heading: 'L1 — Substitution',
      intro: 'Meet inheritance, virtual, override, and abstract classes.',
    },
    l2: {
      heading: 'L2 — Trace dispatch',
      intro: 'Follow dynamic dispatch, slicing, and construction rules.',
    },
    l3: {
      heading: 'L3 — Diagnose hiding',
      intro: 'Spot hidden signatures, bad deletion, and slicing.',
    },
    l4: {
      heading: 'L4 — Interfaces on purpose',
      intro: 'Choose composition or inheritance by the substitution test.',
    },
    practice: {
      heading: 'C++ Practice',
      intro: 'Downloadable C++20 exercises with deterministic checks. Run every exercise in the practice lab on this machine — download a copy for offline work.',
    },
  },
  legacyHashes: {},
}

const OPERATORS_CONFIG: SlugConfig = {
  brand: 'Operators',
  pagesLabel: 'Operators pages',
  headingId: 'operators-page-heading',
  meta: {
    l1: {
      heading: 'L1 — Symbols as functions',
      intro: 'Meet overloads, placement, friend, and stream output.',
    },
    l2: {
      heading: 'L2 — Trace chains',
      intro: 'Follow chaining, conversions, and const operands.',
    },
    l3: {
      heading: 'L3 — Diagnose surprises',
      intro: 'Spot mutating operators, dangling returns, and skew comparisons.',
    },
    l4: {
      heading: 'L4 — Coherent symbols',
      intro: 'Keep symbols conventional and operations consistent.',
    },
    practice: {
      heading: 'C++ Practice',
      intro: 'Downloadable C++20 exercises with deterministic checks. Run every exercise in the practice lab on this machine — download a copy for offline work.',
    },
  },
  legacyHashes: {},
}

const TEMPLATES_CONCEPTS_CONFIG: SlugConfig = {
  brand: 'Templates',
  pagesLabel: 'Templates pages',
  headingId: 'templates-concepts-page-heading',
  meta: {
    l1: {
      heading: 'L1 — Recipes with blanks',
      intro: 'Meet function/class templates, deduction, and concepts.',
    },
    l2: {
      heading: 'L2 — Trace substitution',
      intro: 'Follow accepted and rejected types through overloads.',
    },
    l3: {
      heading: 'L3 — Diagnose constraints',
      intro: 'Spot missing definitions, weak constraints, and hidden copies.',
    },
    l4: {
      heading: 'L4 — Generic or concrete',
      intro: 'Choose generics, functions, or interfaces deliberately.',
    },
    practice: {
      heading: 'C++ Practice',
      intro: 'Downloadable C++20 exercises with deterministic checks. Run every exercise in the practice lab on this machine — download a copy for offline work.',
    },
  },
  legacyHashes: {},
}

const CONST_SAFETY_CONFIG: SlugConfig = {
  brand: 'Const safety',
  pagesLabel: 'Const safety pages',
  headingId: 'const-safety-page-heading',
  meta: {
    l1: {
      heading: 'L1 — Promises, not frozen bits',
      intro: 'Meet logical const, mutable caches, and const overloads.',
    },
    l2: {
      heading: 'L2 — Trace overloads',
      intro: 'Follow overload selection and view lifetimes.',
    },
    l3: {
      heading: 'L3 — Diagnose escapes',
      intro: 'Spot hidden mutation, escaping references, and const_cast writes.',
    },
    l4: {
      heading: 'L4 — Read-only by design',
      intro: 'Design deep-read-only access; const is not thread safety.',
    },
    practice: {
      heading: 'C++ Practice',
      intro: 'Downloadable C++20 exercises with deterministic checks. Run every exercise in the practice lab on this machine — download a copy for offline work.',
    },
  },
  legacyHashes: {},
}

const SOLID_PATTERNS_CONFIG: SlugConfig = {
  brand: 'Design',
  pagesLabel: 'Design pages',
  headingId: 'solid-patterns-page-heading',
  meta: {
    l1: {
      heading: 'L1 — One reason to change',
      intro: 'Meet responsibility, cohesion, and injection.',
    },
    l2: {
      heading: 'L2 — Trace implementations',
      intro: 'Follow injected code, factories, and subscriptions.',
    },
    l3: {
      heading: 'L3 — Diagnose bloat',
      intro: 'Spot god classes, speculative abstractions, and singletons.',
    },
    l4: {
      heading: 'L4 — Simplest adequate design',
      intro: 'Defend the cheapest design that survives change and testing.',
    },
    practice: {
      heading: 'C++ Practice',
      intro: 'Downloadable C++20 exercises with deterministic checks. Run every exercise in the practice lab on this machine — download a copy for offline work.',
    },
  },
  legacyHashes: {},
}

const PROJECT_ENGINEERING_CONFIG: SlugConfig = {
  brand: 'Engineering',
  pagesLabel: 'Engineering pages',
  headingId: 'project-engineering-page-heading',
  meta: {
    l1: {
      heading: 'L1 — Builds you can repeat',
      intro: 'Meet CMake, warnings, tests, and sanitizers.',
    },
    l2: {
      heading: 'L2 — Follow failures',
      intro: 'Trace multi-file failures to their stage.',
    },
    l3: {
      heading: 'L3 — Diagnose weak proof',
      intro: 'Spot config mismatch, weak assertions, and copycat tests.',
    },
    l4: {
      heading: 'L4 — Maintainable programs',
      intro: 'Separate guarantees from evidence; document contracts.',
    },
    practice: {
      heading: 'C++ Practice',
      intro: 'Downloadable C++20 exercises with deterministic checks. Run every exercise in the practice lab on this machine — download a copy for offline work.',
    },
  },
  legacyHashes: {},
}

const THREADS_CONFIG: SlugConfig = {
  brand: 'Threads',
  pagesLabel: 'Threads pages',
  headingId: 'threads-page-heading',
  meta: {
    l1: {
      heading: 'L1 — Sharing work',
      intro: 'Meet jthread, joining, races, mutexes, and guards.',
    },
    l2: {
      heading: 'L2 — Order across threads',
      intro: 'Reason about join/lock ordering and real guarantees.',
    },
    l3: {
      heading: 'L3 — Diagnose races',
      intro: 'Spot races, dangling arguments, and deadlocks.',
    },
    l4: {
      heading: 'L4 — Prove it safe',
      intro: 'Defend race freedom and lifetime safety in writing.',
    },
    practice: {
      heading: 'C++ Practice',
      intro: 'Downloadable C++20 exercises with deterministic checks. Run every exercise in the practice lab on this machine — download a copy for offline work.',
    },
  },
  legacyHashes: {},
}

const TOPIC_CONFIGS: Record<string, SlugConfig> = {
  'reading-primer': READING_PRIMER_CONFIG,
  raii: RAII_CONFIG,
  'control-flow': CONTROL_FLOW_CONFIG,
  functions: FUNCTIONS_CONFIG,
  headers: HEADERS_CONFIG,
  'oop-thinking': OOP_THINKING_CONFIG,
  'constructors': CONSTRUCTORS_CONFIG,
  'containers': CONTAINERS_CONFIG,
  'algorithms': ALGORITHMS_CONFIG,
  'exceptions': EXCEPTIONS_CONFIG,
  'smart-pointers': SMART_POINTERS_CONFIG,
  'copy-move': COPY_MOVE_CONFIG,
  'shared-ownership': SHARED_OWNERSHIP_CONFIG,
  'polymorphism': POLYMORPHISM_CONFIG,
  'operators': OPERATORS_CONFIG,
  'templates-concepts': TEMPLATES_CONCEPTS_CONFIG,
  'const-safety': CONST_SAFETY_CONFIG,
  'solid-patterns': SOLID_PATTERNS_CONFIG,
  'project-engineering': PROJECT_ENGINEERING_CONFIG,
  'threads': THREADS_CONFIG,
}

function configForSlug(slug: string): SlugConfig {
  return TOPIC_CONFIGS[slug] ?? RAII_CONFIG
}

/** Stable progress key for a unit. Namespaces are per-topic and never renamed
 *  so checkmarks saved by the legacy screens keep counting here. */
function unitIdFor(slug: string, page: string, unit: string): string {
  if (slug === 'reading-primer') return primerUnitId(page, unit)
  if (slug === 'control-flow') return controlFlowUnitId(page, unit)
  if (slug === 'functions') return functionsUnitId(page, unit)
  if (slug === 'headers') return headersUnitId(page, unit)
  if (slug === 'oop-thinking') return oopThinkingUnitId(page, unit)
  if (slug === 'constructors') return constructorsUnitId(page, unit)
  if (slug === 'containers') return containersUnitId(page, unit)
  if (slug === 'algorithms') return algorithmsUnitId(page, unit)
  if (slug === 'exceptions') return exceptionsUnitId(page, unit)
  if (slug === 'smart-pointers') return smartPointersUnitId(page, unit)
  if (slug === 'copy-move') return copyMoveUnitId(page, unit)
  if (slug === 'shared-ownership') return sharedOwnershipUnitId(page, unit)
  if (slug === 'polymorphism') return polymorphismUnitId(page, unit)
  if (slug === 'operators') return operatorsUnitId(page, unit)
  if (slug === 'templates-concepts') return templatesConceptsUnitId(page, unit)
  if (slug === 'const-safety') return constSafetyUnitId(page, unit)
  if (slug === 'solid-patterns') return solidPatternsUnitId(page, unit)
  if (slug === 'project-engineering') return projectEngineeringUnitId(page, unit)
  if (slug === 'threads') return threadsUnitId(page, unit)
  return curriculumUnitId(page, unit)
}

const PAGE_ORDER: readonly CurriculumPage[] = TOPIC_PAGES

/** One topic's downloadable practice bundle: exercises plus raw files. */
interface CardExercise {
  directory: string
  title: string
  level: string
  objective: string
  hint: string
  rubric: string
  /** Multi-line per-exercise build command (headers: compile each TU, then link). */
  build?: string
}

interface TopicPracticeBundle {
  exercises: readonly CardExercise[]
  files: readonly PracticeFile[]
  practiceDir: string
  tarName: string
  workDir: string
  tmpPrefix: string
  verifyCommand: string
  /** Replaces the solution-caption tail (`self-contained, no extra headers`). */
  solutionCaptionSuffix?: string
  /** Replaces the `Every exercise file is self-contained…` setup sentence. */
  setupSelfContained?: string
}

const PRIMER_PRACTICE: TopicPracticeBundle = {
  exercises: primerExercises,
  files: primerFiles,
  practiceDir: 'primer',
  tarName: 'primer-practice.tar',
  workDir: 'primer-work',
  tmpPrefix: 'primer',
  verifyCommand: 'npm run verify:primer',
}

const CONTROL_FLOW_PRACTICE: TopicPracticeBundle = {
  exercises: controlFlowExercises,
  files: controlFlowFiles,
  practiceDir: 'control-flow',
  tarName: 'control-flow-practice.tar',
  workDir: 'control-flow-work',
  tmpPrefix: 'control-flow',
  verifyCommand: 'npm run verify:control-flow',
}

const FUNCTIONS_PRACTICE: TopicPracticeBundle = {
  exercises: functionsExercises,
  files: functionsFiles,
  practiceDir: 'functions',
  tarName: 'functions-practice.tar',
  workDir: 'functions-work',
  tmpPrefix: 'functions',
  verifyCommand: 'npm run verify:functions',
}

const HEADERS_PRACTICE: TopicPracticeBundle = {
  exercises: headersExercises,
  files: headersFiles,
  practiceDir: 'headers',
  tarName: 'headers-practice.tar',
  workDir: 'headers-work',
  tmpPrefix: 'headers',
  verifyCommand: 'npm run verify:headers',
  solutionCaptionSuffix: 'multi-file project, see its README for the build order',
  setupSelfContained: 'Each exercise is a small multi-file project: headers plus sources, built by compiling every .cpp on its own and then linking. Each README lists the exact commands and names the stage every failure belongs to.',
}

const OOP_THINKING_PRACTICE: TopicPracticeBundle = {
  exercises: oopThinkingExercises,
  files: oopThinkingFiles,
  practiceDir: 'oop-thinking',
  tarName: 'oop-thinking-practice.tar',
  workDir: 'oop-thinking-work',
  tmpPrefix: 'oop-thinking',
  verifyCommand: 'npm run verify:oop-thinking',
}

const CONSTRUCTORS_PRACTICE: TopicPracticeBundle = {
  exercises: constructorsExercises,
  files: constructorsFiles,
  practiceDir: 'constructors',
  tarName: 'constructors-practice.tar',
  workDir: 'constructors-work',
  tmpPrefix: 'constructors',
  verifyCommand: 'npm run verify:constructors',
}

const CONTAINERS_PRACTICE: TopicPracticeBundle = {
  exercises: containersExercises,
  files: containersFiles,
  practiceDir: 'containers',
  tarName: 'containers-practice.tar',
  workDir: 'containers-work',
  tmpPrefix: 'containers',
  verifyCommand: 'npm run verify:containers',
}

const ALGORITHMS_PRACTICE: TopicPracticeBundle = {
  exercises: algorithmsExercises,
  files: algorithmsFiles,
  practiceDir: 'algorithms',
  tarName: 'algorithms-practice.tar',
  workDir: 'algorithms-work',
  tmpPrefix: 'algorithms',
  verifyCommand: 'npm run verify:algorithms',
}

const EXCEPTIONS_PRACTICE: TopicPracticeBundle = {
  exercises: exceptionsExercises,
  files: exceptionsFiles,
  practiceDir: 'exceptions',
  tarName: 'exceptions-practice.tar',
  workDir: 'exceptions-work',
  tmpPrefix: 'exceptions',
  verifyCommand: 'npm run verify:exceptions',
}

const SMART_POINTERS_PRACTICE: TopicPracticeBundle = {
  exercises: smartPointersExercises,
  files: smartPointersFiles,
  practiceDir: 'smart-pointers',
  tarName: 'smart-pointers-practice.tar',
  workDir: 'smart-pointers-work',
  tmpPrefix: 'smart-pointers',
  verifyCommand: 'npm run verify:smart-pointers',
}

const COPY_MOVE_PRACTICE: TopicPracticeBundle = {
  exercises: copyMoveExercises,
  files: copyMoveFiles,
  practiceDir: 'copy-move',
  tarName: 'copy-move-practice.tar',
  workDir: 'copy-move-work',
  tmpPrefix: 'copy-move',
  verifyCommand: 'npm run verify:copy-move',
}

const SHARED_OWNERSHIP_PRACTICE: TopicPracticeBundle = {
  exercises: sharedOwnershipExercises,
  files: sharedOwnershipFiles,
  practiceDir: 'shared-ownership',
  tarName: 'shared-ownership-practice.tar',
  workDir: 'shared-ownership-work',
  tmpPrefix: 'shared-ownership',
  verifyCommand: 'npm run verify:shared-ownership',
}

const POLYMORPHISM_PRACTICE: TopicPracticeBundle = {
  exercises: polymorphismExercises,
  files: polymorphismFiles,
  practiceDir: 'polymorphism',
  tarName: 'polymorphism-practice.tar',
  workDir: 'polymorphism-work',
  tmpPrefix: 'polymorphism',
  verifyCommand: 'npm run verify:polymorphism',
}

const OPERATORS_PRACTICE: TopicPracticeBundle = {
  exercises: operatorsExercises,
  files: operatorsFiles,
  practiceDir: 'operators',
  tarName: 'operators-practice.tar',
  workDir: 'operators-work',
  tmpPrefix: 'operators',
  verifyCommand: 'npm run verify:operators',
}

const TEMPLATES_CONCEPTS_PRACTICE: TopicPracticeBundle = {
  exercises: templatesConceptsExercises,
  files: templatesConceptsFiles,
  practiceDir: 'templates-concepts',
  tarName: 'templates-concepts-practice.tar',
  workDir: 'templates-concepts-work',
  tmpPrefix: 'templates-concepts',
  verifyCommand: 'npm run verify:templates-concepts',
}

const CONST_SAFETY_PRACTICE: TopicPracticeBundle = {
  exercises: constSafetyExercises,
  files: constSafetyFiles,
  practiceDir: 'const-safety',
  tarName: 'const-safety-practice.tar',
  workDir: 'const-safety-work',
  tmpPrefix: 'const-safety',
  verifyCommand: 'npm run verify:const-safety',
}

const SOLID_PATTERNS_PRACTICE: TopicPracticeBundle = {
  exercises: solidPatternsExercises,
  files: solidPatternsFiles,
  practiceDir: 'solid-patterns',
  tarName: 'solid-patterns-practice.tar',
  workDir: 'solid-patterns-work',
  tmpPrefix: 'solid-patterns',
  verifyCommand: 'npm run verify:solid-patterns',
}

const PROJECT_ENGINEERING_PRACTICE: TopicPracticeBundle = {
  exercises: projectEngineeringExercises,
  files: projectEngineeringFiles,
  practiceDir: 'project-engineering',
  tarName: 'project-engineering-practice.tar',
  workDir: 'project-engineering-work',
  tmpPrefix: 'project-engineering',
  verifyCommand: 'npm run verify:project-engineering',
}

const THREADS_PRACTICE: TopicPracticeBundle = {
  exercises: threadsExercises,
  files: threadsFiles,
  practiceDir: 'threads',
  tarName: 'threads-practice.tar',
  workDir: 'threads-work',
  tmpPrefix: 'threads',
  verifyCommand: 'npm run verify:threads',
}

/** Practice bundle for bundle-driven topics; null keeps the RAII path. */
function bundleForSlug(slug: string): TopicPracticeBundle | null {
  if (slug === 'reading-primer') return PRIMER_PRACTICE
  if (slug === 'control-flow') return CONTROL_FLOW_PRACTICE
  if (slug === 'functions') return FUNCTIONS_PRACTICE
  if (slug === 'headers') return HEADERS_PRACTICE
  if (slug === 'oop-thinking') return OOP_THINKING_PRACTICE
  if (slug === 'constructors') return CONSTRUCTORS_PRACTICE
  if (slug === 'containers') return CONTAINERS_PRACTICE
  if (slug === 'algorithms') return ALGORITHMS_PRACTICE
  if (slug === 'exceptions') return EXCEPTIONS_PRACTICE
  if (slug === 'smart-pointers') return SMART_POINTERS_PRACTICE
  if (slug === 'copy-move') return COPY_MOVE_PRACTICE
  if (slug === 'shared-ownership') return SHARED_OWNERSHIP_PRACTICE
  if (slug === 'polymorphism') return POLYMORPHISM_PRACTICE
  if (slug === 'operators') return OPERATORS_PRACTICE
  if (slug === 'templates-concepts') return TEMPLATES_CONCEPTS_PRACTICE
  if (slug === 'const-safety') return CONST_SAFETY_PRACTICE
  if (slug === 'solid-patterns') return SOLID_PATTERNS_PRACTICE
  if (slug === 'project-engineering') return PROJECT_ENGINEERING_PRACTICE
  if (slug === 'threads') return THREADS_PRACTICE
  return null
}

/** Exercises for the learning/practice unit builders (directory + title). */
function exercisesForTopic(slug: string): readonly { directory: string; title: string }[] {
  if (slug === 'reading-primer') return primerExercises
  if (slug === 'control-flow') return controlFlowExercises
  if (slug === 'functions') return functionsExercises
  if (slug === 'headers') return headersExercises
  if (slug === 'oop-thinking') return oopThinkingExercises
  if (slug === 'constructors') return constructorsExercises
  if (slug === 'containers') return containersExercises
  if (slug === 'algorithms') return algorithmsExercises
  if (slug === 'exceptions') return exceptionsExercises
  if (slug === 'smart-pointers') return smartPointersExercises
  if (slug === 'copy-move') return copyMoveExercises
  if (slug === 'shared-ownership') return sharedOwnershipExercises
  if (slug === 'polymorphism') return polymorphismExercises
  if (slug === 'operators') return operatorsExercises
  if (slug === 'templates-concepts') return templatesConceptsExercises
  if (slug === 'const-safety') return constSafetyExercises
  if (slug === 'solid-patterns') return solidPatternsExercises
  if (slug === 'project-engineering') return projectEngineeringExercises
  if (slug === 'threads') return threadsExercises
  return raiiExercises
}

/** Topic practice download, driven by the topic's bundle (replaces the old
 *  primer-only button; the RAII download keeps its own component). */
function TopicDownloadButton({ bundle }: { bundle: TopicPracticeBundle }): ReactElement {
  const [downloadError, setDownloadError] = useState<string | null>(null)

  function download(): void {
    try {
      const archive = createPracticeArchive(bundle.files)
      const url = URL.createObjectURL(new Blob([new Uint8Array(archive)], { type: 'application/x-tar' }))
      const link = document.createElement('a')
      link.href = url
      link.download = bundle.tarName
      document.body.append(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
      setDownloadError(null)
    } catch {
      setDownloadError(`The download could not start. The practice files are also in practice/${bundle.practiceDir} in the repository.`)
    }
  }

  return (
    <div>
      <button type="button" onClick={download} className="mt-4 inline-flex min-h-[44px] items-center rounded-[var(--radius)] border border-accent px-4 py-2 font-semibold text-accent">Download all practice files (.tar)</button>
      {downloadError !== null && <p role="alert" className="mt-2 text-danger">{downloadError}</p>}
    </div>
  )
}

function TopicExerciseCard({ bundle, directory }: { bundle: TopicPracticeBundle; directory: string }): ReactElement | null {
  const exercise = bundle.exercises.find((e) => e.directory === directory)
  if (exercise === undefined) return null
  const source = bundle.files.find((file) => file.path === `practice/${bundle.practiceDir}/${exercise.directory}/solution.cpp`)
  const recipe = labRecipeFor(bundle.practiceDir, exercise.directory)
  const note = labTerminalNote(bundle.practiceDir, exercise.directory)
  const buildCommand = exercise.build ?? `c++ -std=c++20 -Wall -Wextra -Wpedantic \\\n  practice/${bundle.practiceDir}/${exercise.directory}/starter.cpp \\\n  -o /tmp/${bundle.tmpPrefix}-${exercise.directory}\n/tmp/${bundle.tmpPrefix}-${exercise.directory}`
  const solutionCaption = `${exercise.directory}/solution.cpp · ${bundle.solutionCaptionSuffix ?? 'self-contained, no extra headers'}`
  return (
    <section aria-labelledby={`practice-${exercise.directory}`} className="mt-8 border-b border-line pb-8">
      <h3 id={`practice-${exercise.directory}`} className="text-xl font-semibold">{exercise.title}</h3>
      <p className="mt-1 text-sm text-mid">After {exercise.level}</p>
      <p className="mt-3 max-w-[var(--measure)]">{exercise.objective}</p>
      <PracticeTaskBrief topic={bundle.practiceDir} exerciseDirectory={exercise.directory} files={bundle.files} />
      {recipe === null ? (
        <p className="mt-4 max-w-[var(--measure)] text-sm text-mid">This exercise needs new files and cmake; run it locally with the commands below.</p>
      ) : (
        <PracticeLab topic={bundle.practiceDir} exerciseDirectory={exercise.directory} title={exercise.title} files={bundle.files} />
      )}
      <div className="mt-4">
        {note !== null && <p className="mb-3 max-w-[var(--measure)] text-sm text-mid">{note}</p>}
        <CodeBlock caption={`Terminal · ${exercise.title}`} code={buildCommand} />
      </div>
      <p className="mt-3 max-w-[var(--measure)] text-sm text-mid">Read <code className="break-all">{`practice/${bundle.practiceDir}/${exercise.directory}/README.md`}</code> for the task and expected output. To compare the reference, replace <code>starter.cpp</code> with <code>solution.cpp</code> in the command.</p>
      <details className="mt-3">
        <summary className="min-h-[44px] cursor-pointer py-3">Hint for {exercise.title.toLowerCase()}</summary>
        <p className="max-w-[var(--measure)] text-mid">{exercise.hint}</p>
      </details>
      <details>
        <summary className="min-h-[44px] cursor-pointer py-3">Solution and self-check: {exercise.title.toLowerCase()}</summary>
        <p className="mb-4 max-w-[var(--measure)]">{exercise.rubric}</p>
        {source !== undefined && <CodeBlock code={source.content} caption={solutionCaption} />}
      </details>
    </section>
  )
}

function TopicSetupDetails({ bundle }: { bundle: TopicPracticeBundle }): ReactElement {
  return (
    <details className="mt-4 border-b border-line pb-4">
      <summary className="min-h-[44px] cursor-pointer py-3 font-semibold">Set up and run locally</summary>
      <p className="my-3 max-w-[var(--measure)]">If you already have the repository, run commands from its root. Otherwise, extract the download into a new folder and run commands there. {bundle.setupSelfContained ?? 'Every exercise file is self-contained: no shared headers, no extra setup.'}</p>
      <CodeBlock caption="Terminal · extract the download" code={`mkdir ${bundle.workDir}\ncd ${bundle.workDir}\ntar -xf ../${bundle.tarName}`} />
      <p className="my-3 max-w-[var(--measure)]">Confirm your compiler with <code>c++ --version</code>. If it is missing, install your platform’s C++ toolchain: the Xcode command-line tools on macOS, <code>build-essential</code> (or your distro’s equivalent) on Linux, or g++ inside WSL on Windows. Each exercise README describes expected failures and the precise checks.</p>
      <p className="mt-3 max-w-[var(--measure)]">From the repository, <code>{bundle.verifyCommand}</code> verifies reference solutions, expected starter failures, and rejected wrong fixes. This command does not grade your edited starter; compile and run that file with the command under its exercise.</p>
    </details>
  )
}

/** Setup + download for a bundle-driven slug; RAII keeps its own components. */
function SetupDetailsForSlug({ slug }: { slug: string }): ReactElement {
  const bundle = bundleForSlug(slug)
  if (bundle !== null) return <TopicSetupDetails bundle={bundle} />
  return <RaiiSetupDetails />
}

function DownloadButtonForSlug({ slug }: { slug: string }): ReactElement {
  const bundle = bundleForSlug(slug)
  if (bundle !== null) return <TopicDownloadButton bundle={bundle} />
  return <RaiiDownloadButton />
}

function sectionForPage(lesson: ViewLesson, page: LearningPage): LessonSection | undefined {
  return lesson.sections.find((section) => pageForLevel(section.level) === page)
}

function PageNav({ slug, counts, totals }: { slug: string; counts: Record<CurriculumPage, number>; totals: Record<CurriculumPage, number> }): React.JSX.Element {
  const config = configForSlug(slug)
  return (
    <nav aria-label={config.pagesLabel} className="mt-5 border-y border-line py-3">
      <ul className="flex flex-wrap gap-x-6 gap-y-1">
        {PAGE_ORDER.map((page) => (
          <li key={page}>
            <Link
              to={`/t/${slug}/${page}`}
              className="inline-flex min-h-[44px] items-center underline underline-offset-4"
            >
              {page === 'practice' ? 'Practice' : page.toUpperCase()} · {counts[page] ?? 0}/{totals[page]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function UnitNavigator({
  slug,
  page,
  units,
  doneIds,
  selectedId,
}: {
  slug: string
  page: CurriculumPage
  units: Array<{ id: string; title: string }>
  doneIds: ReadonlySet<string>
  selectedId: string | null
}): React.JSX.Element {
  const navigate = useNavigate()
  return (
    <nav aria-label="Units on this page" className="mt-5">
      <ol className="flex flex-wrap gap-2">
        {units.map((unit, i) => {
          const done = doneIds.has(unitIdFor(slug, page, unit.id))
          const selected = unit.id === selectedId
          return (
            <li key={unit.id}>
              <button
                type="button"
                aria-current={selected ? 'true' : undefined}
                aria-label={`Unit ${i + 1}: ${unit.title}${done ? ' (completed)' : ''}`}
                title={unit.title}
                onClick={() => navigate(`#${unitFragment(page, unit.id)}`)}
                className={[
                  'inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius)] border px-3 font-semibold',
                  selected ? 'border-accent' : 'border-line',
                ].join(' ')}
              >
                {i + 1}{done ? ' ✓' : ''}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

function LearningUnitView({
  slug,
  lesson,
  page,
  index,
  unitId,
}: {
  slug: string
  lesson: ViewLesson
  page: LearningPage
  index: number
  unitId: string
}): React.JSX.Element | null {
  const section = sectionForPage(lesson, page)
  const proseBlocks = section?.blocks?.filter((b) => b.kind === 'prose') ?? []
  const prose = proseBlocks[index]
  const quiz = section?.quizzes[index]
  const key = unitIdFor(slug, page, unitId)
  if (prose === undefined || prose.kind !== 'prose' || quiz === undefined) return null
  const done = countUnitsDone([key]) > 0
  return (
    <div className="mt-8">
      <h3 className="text-xl font-semibold">{prose.heading}</h3>
      {renderBody(prose, `${page}-unit-${index}`)}
      {prose.sources.length > 0 && (
        <ul aria-label={`Sources for ${prose.heading}`} className="mt-3 flex flex-wrap gap-x-5 text-sm text-mid">
          {prose.sources.map((source) => (
            <li key={source.url}>
              <a href={source.url} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center underline underline-offset-4 hover:text-hi">{source.title}</a>
            </li>
          ))}
        </ul>
      )}
      <div key={unitId} className="mt-5">
        <QuizRenderer
          quiz={quiz}
          onResult={(correct) => {
            if (correct) setUnitDone(key, true)
          }}
        />
      </div>
      {done && (
        <p role="status" className="mt-3 font-semibold text-accent">
          Unit completed
        </p>
      )}
    </div>
  )
}

function PracticeUnitView({
  slug,
  exerciseId,
}: {
  slug: string
  exerciseId: string
}): React.JSX.Element | null {
  useQuizProgress()
  const key = unitIdFor(slug, 'practice', exerciseId)
  const bundle = bundleForSlug(slug)
  if (bundle !== null) {
    const exercise = bundle.exercises.find((e) => e.directory === exerciseId)
    if (exercise === undefined) return null
    return (
      <div className="mt-8">
        <TopicExerciseCard bundle={bundle} directory={exercise.directory} />
        <label className="mt-4 flex min-h-[44px] w-fit cursor-pointer items-center gap-2 rounded-[var(--radius)] border border-line bg-raised px-4">
          <input
            type="checkbox"
            checked={countUnitsDone([key]) > 0}
            onChange={(e) => setUnitDone(key, e.target.checked)}
            className="h-5 w-5 accent-[var(--accent)]"
          />
          <span className="font-semibold">My tests pass.</span>
        </label>
        <p className="mt-2 text-sm text-mid">
          Self-reported local verification — the lab runs your code, but passing it is not the rubric. Uncheck to withdraw the credit.
        </p>
      </div>
    )
  }
  const exercise = raiiExercises.find((e) => e.directory === exerciseId)
  if (exercise === undefined) return null
  return (
    <div className="mt-8">
      <RaiiExerciseCard directory={exercise.directory} />
      <label className="mt-4 flex min-h-[44px] w-fit cursor-pointer items-center gap-2 rounded-[var(--radius)] border border-line bg-raised px-4">
        <input
          type="checkbox"
          checked={countUnitsDone([key]) > 0}
          onChange={(e) => setUnitDone(key, e.target.checked)}
          className="h-5 w-5 accent-[var(--accent)]"
        />
        <span className="font-semibold">My tests pass.</span>
      </label>
      <p className="mt-2 text-sm text-mid">
        Self-reported local verification — the lab runs your code, but passing it is not the rubric. Uncheck to withdraw the credit.
      </p>
    </div>
  )
}

/** Previous/next topic footer, derived from the registry order so a new topic
 *  cannot be left out of the walk or link to a neighbour that is not adjacent. */
function ContinueNav({ slug }: { slug: string }): React.JSX.Element {
  const { prev, next } = neighbourTopics(slug)
  return (
    <nav aria-label="Continue learning" className="mt-10 flex flex-wrap justify-between gap-3 border-t border-line pt-4">
      {prev !== undefined ? (
        <Link to={`/t/${prev.slug}`} className="inline-flex min-h-[44px] items-center underline underline-offset-4">
          ← Previous: {prev.title}
        </Link>
      ) : <span />}
      {next !== undefined ? (
        <Link to={`/t/${next.slug}`} className="inline-flex min-h-[44px] items-center underline underline-offset-4">
          Next: {next.title} →
        </Link>
      ) : <span />}
    </nav>
  )
}

export default function TopicCurriculum({ slug }: { slug: string }): React.JSX.Element {
  const { page: pageParam } = useParams()
  const { hash } = useLocation()
  const navigate = useNavigate()
  const headingRef = useRef<HTMLHeadingElement>(null)
  useQuizProgress()

  // Unbuilt curriculum rows and unknown slugs keep the legacy screens; only
  // shipped five-page topics render here.
  if (!isBuiltTopic(slug)) {
    return <TopicPage />
  }
  const config = configForSlug(slug)

  if (pageParam === undefined || !isTopicPage(pageParam)) {
    return <Navigate to={`/t/${slug}/l1`} replace />
  }
  const page: CurriculumPage = pageParam

  const lesson = getLesson(slug)
  const learning = lesson !== undefined ? buildLearningUnits(lesson).learning : []
  const practice = buildPracticeUnits(exercisesForTopic(slug)).units

  const pageUnits: Array<{ id: string; title: string }> = page === 'practice'
    ? practice.map((u) => ({ id: u.id, title: u.title }))
    : learning.filter((u) => u.page === page).map((u) => ({ id: u.id, title: u.title }))

  const parsed = parseUnitFragment(hash)
  const selected = parsed !== null && parsed.page === page
    ? (pageUnits.find((u) => u.id === parsed.id) ?? null)
    : null
  const current = selected ?? pageUnits[0] ?? null
  const currentIndex = current !== null ? pageUnits.findIndex((u) => u.id === current.id) : -1

  // Canonicalize missing or foreign fragments so refresh and direct links
  // always retain the selected unit.
  useEffect(() => {
    if (current !== null && (parsed === null || parsed.page !== page || selected === null)) {
      navigate(`#${unitFragment(page, current.id)}`, { replace: true })
    }
  }, [page, hash]) // eslint-disable-line react-hooks/exhaustive-deps

  // Move focus to the unit heading when the selected unit changes.
  const currentId = current?.id ?? null
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [currentId])

  const allKeys = allUnitKeys(learning, practice)
  const allIds = allKeys.map((k) => unitIdFor(slug, k.page, k.id))
  const totalDone = countUnitsDone(allIds)
  const totalPercent = allIds.length === 0 ? 0 : Math.floor(100 * totalDone / allIds.length)

  const totals = {} as Record<CurriculumPage, number>
  const counts = {} as Record<CurriculumPage, number>
  for (const p of PAGE_ORDER) {
    const ids = allKeys.filter((k) => k.page === p).map((k) => unitIdFor(slug, k.page, k.id))
    totals[p] = ids.length
    counts[p] = countUnitsDone(ids)
  }
  const doneIds = new Set(
    pageUnits.filter((u) => countUnitsDone([unitIdFor(slug, page, u.id)]) > 0).map((u) => unitIdFor(slug, page, u.id)),
  )
  const pageDone = counts[page] ?? 0
  const pageLabel = page === 'practice' ? 'Practice' : page.toUpperCase()

  const prev = currentIndex > 0 ? pageUnits[currentIndex - 1] : null
  const next = currentIndex >= 0 && currentIndex < pageUnits.length - 1 ? pageUnits[currentIndex + 1] : null

  return (
    <article aria-labelledby={config.headingId}>
      <Link
        to="/"
        className="inline-flex min-h-[44px] items-center text-mid underline-offset-4 hover:underline"
      >
        &larr; All topics
      </Link>
      <h1 id={config.headingId} className="mt-2 text-3xl font-bold tracking-tight">
        {config.brand} · {config.meta[page].heading}
      </h1>
      <p className="mt-3 max-w-[var(--measure)] text-mid">{config.meta[page].intro}</p>
      <p className="mt-3 text-sm font-semibold" role="status">
        {totalPercent}% complete across {config.brand} · {pageLabel}: {pageDone}/{totals[page]} units complete
      </p>
      <PageNav slug={slug} counts={counts} totals={totals} />
      {page === 'practice' && (
        <>
          <SetupDetailsForSlug slug={slug} />
          <div className="mt-2"><DownloadButtonForSlug slug={slug} /></div>
        </>
      )}
      {current === null ? (
        <p className="mt-8 rounded-[var(--radius)] border border-line bg-raised p-6 text-mid">
          Curriculum units for this page have not landed yet. The framework is ready; content fills it in next.
        </p>
      ) : (
        <>
          <UnitNavigator slug={slug} page={page} units={pageUnits} doneIds={doneIds} selectedId={current.id} />
          <h2 ref={headingRef} tabIndex={-1} className="mt-8 text-2xl font-bold tracking-tight outline-none">
            Unit {currentIndex + 1}: {current.title}
          </h2>
          {page === 'practice' ? (
            <PracticeUnitView slug={slug} exerciseId={current.id} />
          ) : lesson !== undefined ? (
            <LearningUnitView slug={slug} lesson={lesson} page={page} index={currentIndex} unitId={current.id} />
          ) : null}
          <nav aria-label="Previous and next units" className="mt-10 flex flex-wrap justify-between gap-3 border-t border-line pt-4">
            {prev !== undefined && prev !== null ? (
              <button
                type="button"
                onClick={() => navigate(`#${unitFragment(page, prev.id)}`)}
                className="inline-flex min-h-[44px] items-center underline underline-offset-4"
              >
                ← {prev.title}
              </button>
            ) : <span />}
            {next !== undefined && next !== null ? (
              <button
                type="button"
                onClick={() => navigate(`#${unitFragment(page, next.id)}`)}
                className="inline-flex min-h-[44px] items-center underline underline-offset-4"
              >
                {next.title} →
              </button>
            ) : <span />}
          </nav>
        </>
      )}
      <ContinueNav slug={slug} />
    </article>
  )
}

/** Hash-preserving redirect for a known registry slug: legacy section anchors
 *  (`#raii-L2`) map to their page, stable `#<page>-<unit>` fragments keep
 *  their page, everything else lands on `l1`. */
export function LegacyTopicRedirect({ slug }: { slug: string }): React.JSX.Element {
  const { hash } = useLocation()
  const parsed = parseUnitFragment(hash)
  if (parsed !== null) {
    return <Navigate to={`/t/${slug}/${parsed.page}${hash}`} replace />
  }
  const page = configForSlug(slug).legacyHashes[hash] ?? 'l1'
  return <Navigate to={`/t/${slug}/${page}`} replace />
}

/** Route element for `/t/:slug`: built topics redirect to their first
 *  page (hash-preserving); every other slug keeps the legacy topic screen. */
export function TopicRedirect(): React.JSX.Element {
  const { slug } = useParams()
  if (slug === undefined || !isBuiltTopic(slug)) {
    return <TopicPage />
  }
  return <LegacyTopicRedirect slug={slug} />
}

/** Route element for `/t/:slug/:page`: built topics render the shared
 *  screen; unknown slugs keep the existing not-found placeholder. */
export function TopicCurriculumPage(): React.JSX.Element {
  const { slug } = useParams()
  if (slug === undefined || !isBuiltTopic(slug)) {
    return <TopicPage />
  }
  return <TopicCurriculum slug={slug} />
}
