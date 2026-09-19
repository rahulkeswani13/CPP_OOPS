// React-independent runtime data for every curriculum topic. The registry is imported type-only
// so it can use this table for build detection without creating a module cycle.

import type { PracticeFile } from '../practice/archive'
import type { TopicPage as CurriculumPage } from './topic'
import type { TopicSlug } from './registry'
import { primerExercises, primerFiles } from '../practice/primer'
import { controlFlowExercises, controlFlowFiles } from '../practice/control-flow'
import { functionsExercises, functionsFiles } from '../practice/functions'
import { headersExercises, headersFiles } from '../practice/headers'
import { raiiExercises } from '../practice/raii'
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
import {
  algorithmsUnitId,
  constructorsUnitId,
  constSafetyUnitId,
  containersUnitId,
  controlFlowUnitId,
  copyMoveUnitId,
  curriculumUnitId,
  exceptionsUnitId,
  functionsUnitId,
  headersUnitId,
  oopThinkingUnitId,
  operatorsUnitId,
  primerUnitId,
  polymorphismUnitId,
  projectEngineeringUnitId,
  sharedOwnershipUnitId,
  smartPointersUnitId,
  solidPatternsUnitId,
  templatesConceptsUnitId,
  threadsUnitId,
} from '../progress'

export interface TopicScreenConfig {
  /** Short brand used in the H1 and completion line (`Primer`, `RAII`). */
  brand: string
  /** Accessible name of the five-page nav, preserved per topic. */
  pagesLabel: string
  /** H1 id, preserved per topic for stable anchors. */
  headingId: string
  meta: Record<CurriculumPage, { heading: string; intro: string }>
  legacyHashes: Record<string, CurriculumPage>
}

const READING_PRIMER_CONFIG: TopicScreenConfig = {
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

const RAII_CONFIG: TopicScreenConfig = {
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

const CONTROL_FLOW_CONFIG: TopicScreenConfig = {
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

const FUNCTIONS_CONFIG: TopicScreenConfig = {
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

const HEADERS_CONFIG: TopicScreenConfig = {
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

const OOP_THINKING_CONFIG: TopicScreenConfig = {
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

const CONSTRUCTORS_CONFIG: TopicScreenConfig = {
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

const CONTAINERS_CONFIG: TopicScreenConfig = {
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

const ALGORITHMS_CONFIG: TopicScreenConfig = {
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

const EXCEPTIONS_CONFIG: TopicScreenConfig = {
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

const SMART_POINTERS_CONFIG: TopicScreenConfig = {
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

const COPY_MOVE_CONFIG: TopicScreenConfig = {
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

const SHARED_OWNERSHIP_CONFIG: TopicScreenConfig = {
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

const POLYMORPHISM_CONFIG: TopicScreenConfig = {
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

const OPERATORS_CONFIG: TopicScreenConfig = {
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

const TEMPLATES_CONCEPTS_CONFIG: TopicScreenConfig = {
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

const CONST_SAFETY_CONFIG: TopicScreenConfig = {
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

const SOLID_PATTERNS_CONFIG: TopicScreenConfig = {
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

const PROJECT_ENGINEERING_CONFIG: TopicScreenConfig = {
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

const THREADS_CONFIG: TopicScreenConfig = {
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


export interface CardExercise {
  directory: string
  title: string
  level: string
  objective: string
  hint: string
  rubric: string
  /** Multi-line per-exercise build command (headers: compile each TU, then link). */
  build?: string
}

export interface TopicPracticeBundle {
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


export type UnitIdBuilder = (page: string, unit: string) => string

export type TopicPracticeConfig =
  | { readonly kind: 'bundle'; readonly bundle: TopicPracticeBundle }
  | { readonly kind: 'raii'; readonly exercises: readonly CardExercise[] }

export interface TopicRuntime {
  readonly screen: TopicScreenConfig
  readonly unitId: UnitIdBuilder
  readonly exercises: readonly CardExercise[]
  readonly practice: TopicPracticeConfig
}

function bundle(bundleValue: TopicPracticeBundle): TopicPracticeConfig {
  return { kind: 'bundle', bundle: bundleValue }
}

export const TOPIC_RUNTIME = {
  'reading-primer': { screen: READING_PRIMER_CONFIG, unitId: primerUnitId, exercises: primerExercises, practice: bundle(PRIMER_PRACTICE) },
  'control-flow': { screen: CONTROL_FLOW_CONFIG, unitId: controlFlowUnitId, exercises: controlFlowExercises, practice: bundle(CONTROL_FLOW_PRACTICE) },
  functions: { screen: FUNCTIONS_CONFIG, unitId: functionsUnitId, exercises: functionsExercises, practice: bundle(FUNCTIONS_PRACTICE) },
  headers: { screen: HEADERS_CONFIG, unitId: headersUnitId, exercises: headersExercises, practice: bundle(HEADERS_PRACTICE) },
  'oop-thinking': { screen: OOP_THINKING_CONFIG, unitId: oopThinkingUnitId, exercises: oopThinkingExercises, practice: bundle(OOP_THINKING_PRACTICE) },
  constructors: { screen: CONSTRUCTORS_CONFIG, unitId: constructorsUnitId, exercises: constructorsExercises, practice: bundle(CONSTRUCTORS_PRACTICE) },
  containers: { screen: CONTAINERS_CONFIG, unitId: containersUnitId, exercises: containersExercises, practice: bundle(CONTAINERS_PRACTICE) },
  algorithms: { screen: ALGORITHMS_CONFIG, unitId: algorithmsUnitId, exercises: algorithmsExercises, practice: bundle(ALGORITHMS_PRACTICE) },
  raii: { screen: RAII_CONFIG, unitId: curriculumUnitId, exercises: raiiExercises, practice: { kind: 'raii', exercises: raiiExercises } },
  exceptions: { screen: EXCEPTIONS_CONFIG, unitId: exceptionsUnitId, exercises: exceptionsExercises, practice: bundle(EXCEPTIONS_PRACTICE) },
  'smart-pointers': { screen: SMART_POINTERS_CONFIG, unitId: smartPointersUnitId, exercises: smartPointersExercises, practice: bundle(SMART_POINTERS_PRACTICE) },
  'copy-move': { screen: COPY_MOVE_CONFIG, unitId: copyMoveUnitId, exercises: copyMoveExercises, practice: bundle(COPY_MOVE_PRACTICE) },
  'shared-ownership': { screen: SHARED_OWNERSHIP_CONFIG, unitId: sharedOwnershipUnitId, exercises: sharedOwnershipExercises, practice: bundle(SHARED_OWNERSHIP_PRACTICE) },
  polymorphism: { screen: POLYMORPHISM_CONFIG, unitId: polymorphismUnitId, exercises: polymorphismExercises, practice: bundle(POLYMORPHISM_PRACTICE) },
  operators: { screen: OPERATORS_CONFIG, unitId: operatorsUnitId, exercises: operatorsExercises, practice: bundle(OPERATORS_PRACTICE) },
  'templates-concepts': { screen: TEMPLATES_CONCEPTS_CONFIG, unitId: templatesConceptsUnitId, exercises: templatesConceptsExercises, practice: bundle(TEMPLATES_CONCEPTS_PRACTICE) },
  'const-safety': { screen: CONST_SAFETY_CONFIG, unitId: constSafetyUnitId, exercises: constSafetyExercises, practice: bundle(CONST_SAFETY_PRACTICE) },
  'solid-patterns': { screen: SOLID_PATTERNS_CONFIG, unitId: solidPatternsUnitId, exercises: solidPatternsExercises, practice: bundle(SOLID_PATTERNS_PRACTICE) },
  'project-engineering': { screen: PROJECT_ENGINEERING_CONFIG, unitId: projectEngineeringUnitId, exercises: projectEngineeringExercises, practice: bundle(PROJECT_ENGINEERING_PRACTICE) },
  threads: { screen: THREADS_CONFIG, unitId: threadsUnitId, exercises: threadsExercises, practice: bundle(THREADS_PRACTICE) },
} satisfies Record<TopicSlug, TopicRuntime>

export function getTopicRuntime(slug: string): TopicRuntime | undefined {
  if (!Object.prototype.hasOwnProperty.call(TOPIC_RUNTIME, slug)) return undefined
  return TOPIC_RUNTIME[slug as TopicSlug]
}
