import type { PracticeFile } from './archive';

const modules = import.meta.glob<string>('../../practice/raii/**/*.{cpp,hpp,md}', {
  query: '?raw', import: 'default', eager: true,
});

export const raiiFiles: readonly PracticeFile[] = Object.entries(modules)
  .map(([path, content]) => ({ path: path.replace('../../', ''), content }))
  .sort((a, b) => a.path.localeCompare(b.path));

export interface RaiiExercise {
  directory: string;
  title: string;
  level: string;
  objective: string;
  hint: string;
  rubric: string;
}

export const raiiExercises: readonly RaiiExercise[] = [
  {
    directory: 'trace', title: 'Trace lifetimes', level: 'L2',
    objective: 'Predict the release sequence in nested scopes before running the program. Compare your prediction with the registry’s recorded order.',
    hint: 'Track completed constructions and draw a boundary around each scope. Crossing a boundary destroys its live local objects in reverse order.',
    rubric: 'Explain each release event, not only the final count. Identify which resource is still live while the inner scope executes.',
  },
  {
    directory: 'guard-basics', title: 'Implement a guard', level: 'L2–L3',
    objective: 'Complete the starter so one successful acquisition has exactly one release. Keep copying disabled and test failure paths.',
    hint: 'The starter already acquires a handle. Add the missing cleanup to its destructor; do not manually release from the caller. A fully constructed member owner cleans up when a later member throws.',
    rubric: 'Check normal exit, early return, caught exceptions, and failed acquisition. Explain why the destructor cannot clean up an object that never finished construction.',
  },
  {
    directory: 'acquire-fail', title: 'Handle acquisition failure', level: 'L2',
    objective: 'Make a failed open throw instead of returning a zombie session. Cover throwing and non-throwing factories without leaking or double-releasing.',
    hint: 'acquire_or_throw throws before the object exists, so a failed open has no destructor to run. Guard the empty state with the invalid sentinel; report try_open failure as nullptr.',
    rubric: 'Check the success path, the throwing open, an earlier owner surviving a later failure, try_open, and the empty session. Explain when a constructor should throw versus offer a factory.',
  },
  {
    directory: 'partial-construct', title: 'Repair partial construction', level: 'L3',
    objective: 'Hold two resources in one object so a failed second acquisition still releases the first. Give every handle an owner before the next acquisition can throw.',
    hint: 'Only fully constructed members are destroyed during unwinding. Emplace the second owner after the first is safe; destruction runs in reverse declaration order.',
    rubric: 'Check both releases on success, the first handle surviving a second-acquisition failure, and a first-acquisition failure. Explain why the raw-handle destructor cannot run after its constructor throws.',
  },
  {
    directory: 'duplicate-release', title: 'Debug duplicate release', level: 'L3',
    objective: 'Run the intentionally broken starter. Diagnose why two wrappers release the same fake handle, then repair the ownership contract.',
    hint: 'Copying a handle number does not acquire a second resource. Decide which object owns and which only borrows.',
    rubric: 'Show the original failing check and your passing correction. Explain why ignoring duplicate releases would hide the design error.',
  },
  {
    directory: 'custom-deleter', title: 'Wrap a C handle', level: 'L2',
    objective: 'Wrap a C-style handle in unique_ptr with a non-throwing custom deleter. Cover unwinding, reassignment, detach, and failed opens.',
    hint: 'The deleter releases the fake handle and then frees the slot. Acquire before allocating, and hand the handle back if the allocation itself throws.',
    rubric: 'Check scope exit, unwinding, reassignment, release() plus manual cleanup, and failed opens. Explain why the deleter belongs to the owner type rather than each call site.',
  },
  {
    directory: 'move-construct', title: 'Move-construct ownership', level: 'L4',
    objective: 'Add a noexcept move constructor that transfers the handle and leaves the source empty, valid, and silent on destruction.',
    hint: 'std::exchange takes the handle while installing the invalid sentinel. Only that sentinel marks empty; any other value still counts as owned.',
    rubric: 'Check single moves, chained moves, factory returns, and failed acquisition. Explain why the moved-from object must stay valid but empty.',
  },
  {
    directory: 'move-assign', title: 'Move-assign ownership', level: 'L4',
    objective: 'Implement move assignment: release the destination handle, transfer the source handle, and survive self-move with ownership intact.',
    hint: 'Check this == &other before releasing anything. Assignment from an empty source is legal and must empty the destination after releasing its old handle.',
    rubric: 'Check assignment into occupied and empty states, self-move, and failed acquisition. Explain why assignment is harder than construction.',
  },
  {
    directory: 'shared-cycle', title: 'Break shared cycles', level: 'L2',
    objective: 'Diagnose two shared_ptr edges keeping each other alive, then weaken the back edge so both nodes die with their locals.',
    hint: 'Exactly one direction between the nodes may own. A weak_ptr observes without changing use_count; lock() reaches the target only while it lives.',
    rubric: 'Show the surviving cycle, then the weak repair with use_count, lock, and expired evidence. Explain when shared ownership is worth it at all.',
  },
  {
    directory: 'record-index', title: 'Exception-safe index update', level: 'L3–L4',
    objective: 'Keep a record list and lookup index in agreement when the index update can throw. Prepare off to the side, then commit without throwing.',
    hint: 'Hold the new handle in a guard and build the new index as a candidate. Commit with reserved push_back plus noexcept swap after the last throwing step.',
    rubric: 'Check the strong guarantee after failed updates and failed acquires, recovery, and exact release counts. Name which commit steps must not throw.',
  },
];
