## L4

### section: Move semantics and std::move

Copying duplicates a resource; moving transfers it. C++ picks between the two with value categories: an rvalue (a temporary, or anything cast to one) prefers the move overload, while a named object stays an lvalue and copies. `std::move` performs no moving itself — it is an unconditional cast to an rvalue reference that merely enables the move. The actual transfer happens inside the move constructor or move assignment that the cast selects.

```cpp
Buffer mine{"data"};
Buffer yours = std::move(mine);  // move: mine is cast to an rvalue
Buffer copy = mine;              // copy: mine is still a named object
```

Because the source keeps its name, later uses of it copy (or read a moved-from state) rather than move again. Moving from a `const` object silently falls back to copying, since the move cannot steal through const.

**Sources:** [cppreference — std::move](https://en.cppreference.com/w/cpp/utility/move.html) · [cppreference — move constructor](https://en.cppreference.com/w/cpp/language/move_constructor.html)

### quiz:predict: Moving into w2, then copying from w1. Which constructors run?
@id: l4-move-semantics-std-move
```cpp
Widget w1;
Widget w2 = std::move(w1);
Widget w3 = w1;
```
- [ ] w2 copies and w3 copies, since w1 is a named object
- [x] w2 moves and w3 copies, since std::move casts w1 to an rvalue for that call
- [ ] w2 moves and w3 moves, since w1 was already moved from
> explanation: std::move only casts to an rvalue so the move overload is chosen; the source keeps its name and later uses copy.

### section: Move construction

A move constructor steals the source's handle and leaves the source in a state its destructor can safely handle — typically empty. It runs when an object is born from an rvalue: returning locals, `push_back(std::move(x))`, or `make_unique` chains. Declare it `noexcept` whenever the theft itself cannot fail, so containers and wrappers can rely on it during reallocation.

```cpp
struct Buffer {
    char* data{nullptr};
    std::size_t size{0};
    Buffer(Buffer&& o) noexcept : data{o.data}, size{o.size} {
        o.data = nullptr;  // source stays destructible
        o.size = 0;
    }
    ~Buffer() { delete[] data; }
};
```

Steal in the init list, null the source in the body. A move constructor that allocates instead of stealing is a copy wearing a costume — and callers paying for a move deserve the cheap version.

**Sources:** [cppreference — move constructor](https://en.cppreference.com/w/cpp/language/move_constructor.html) · [Core Guidelines — C.64, leave a moved-from object valid](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-move)

### quiz:codeorder: Put these lines in the order that forms a correct noexcept move constructor.
@id: l4-move-construction
1. Buffer(Buffer&& other) noexcept
2. : data{other.data}, size{other.size}
3. {
4. other.data = nullptr; other.size = 0;
5. }
> explanation: Steal the handle in the init list, then leave the source empty so both destructors are safe.

### section: Move assignment and replacement cleanup

Move assignment differs from move construction in one decisive way: the target already owns something. The correct sequence is release-then-steal — free the old resource, take the source's handle, and leave the source empty. Forgetting the release turns every reassignment into a leak; forgetting to null the source turns it into a double-free.

```cpp
Buffer& operator=(Buffer&& o) noexcept {
    if (this != &o) {          // self-move guard
        delete[] data;         // release the old resource first
        data = o.data;         // then steal
        size = o.size;
        o.data = nullptr;      // source stays destructible
        o.size = 0;
    }
    return *this;
}
```

Return `*this` by reference so chains like `a = std::move(b)` keep working, and keep the whole operation `noexcept` when the release and theft cannot throw.

**Sources:** [cppreference — move assignment](https://en.cppreference.com/w/cpp/language/move_assignment.html) · [Core Guidelines — C.60-C.62, copy and move assignment](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-copy)

### quiz:bugspot: This move assignment replaces a live buffer. Which statement identifies the defect?
@id: l4-move-assignment-replacement-cleanup
```cpp
Buffer& operator=(Buffer&& o) noexcept {
    data = o.data;
    size = o.size;
    o.data = nullptr;
    return *this;
}
```
- [ ] Self-assignment corrupts the buffer because there is no self-check
- [x] The old allocation is never released, so each assignment leaks it
- [ ] The source is left empty, so its destructor will double-free
> explanation: Move assignment must release the old resource before stealing the new one; nulling the source only protects the new handle.

### section: Moved-from contracts

After a move, the source is left in a valid-but-unspecified state: the one guarantee the standard library makes is that you may destroy it or assign a fresh value to it. Anything else — reading its size, assuming it is empty, calling operations with preconditions — relies on a value nobody promised. Your own types should mirror that contract: leave moved-from sources empty (or otherwise plainly safe), document it, and never let observers depend on more.

```cpp
Buffer src{"payload"};
Buffer dst = std::move(src);
src = Buffer{"fresh"};  // safe: assignment restores a known state
use(dst);               // safe: dst owns the payload now
```

Treat every moved-from object as a sealed box: you may throw the box away or put something new inside, but you may not peek at what is left.

**Sources:** [cppreference — move constructor](https://en.cppreference.com/w/cpp/language/move_constructor.html) · [Core Guidelines — C.64, leave a moved-from object valid](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-move)

### quiz:matching: Match each use of a moved-from standard object with its safety.
@id: l4-moved-from-contracts
- Destroy a moved-from object => safe: destruction has no precondition
- Assign a fresh value to it => safe: assignment restores a known state
- Read its old size without resetting => unsafe: the value is unspecified
- Require it to be non-empty => unsafe until a new value is established
> explanation: Moved-from means valid but unspecified: destroy or reassign freely, but never rely on the old value.

### section: Self-move behavior

Self-move — `b = std::move(b)` — looks absurd until it arrives through an alias, a reference parameter, or a container algorithm where source and target happen to be the same object. An unguarded move assignment then frees the resource and steals back the freed pointer, leaving a dangling owner. The Core Guidelines ask move assignment to be safe for self-assignment (C.65): test `this != &other`, or structure the code so self-move is harmless.

```cpp
Buffer& operator=(Buffer&& o) noexcept {
    if (this == &o) return *this;  // self-move: nothing to do
    delete[] data;
    data = o.data; size = o.size;
    o.data = nullptr; o.size = 0;
    return *this;
}
```

At minimum a self-move must leave the object destructible and assignable — the same floor the moved-from contract sets. Never assume self-move cannot happen; prove it safe instead.

**Sources:** [cppreference — move assignment](https://en.cppreference.com/w/cpp/language/move_assignment.html) · [Core Guidelines — C.65, self-assignment safety](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-move-self)

### quiz:scenario: A reviewer flags `b = std::move(b)`. Which statements about self-move are correct? Select all that apply.
@id: l4-self-move-behavior
- [x] Guard with a self-check or write the assignment so self-move stays safe
- [x] A self-move must at minimum leave the object destructible and assignable
- [ ] Self-move can be ignored because the compiler rewrites it into a copy
- [ ] Nulling the source first is safe since the target is assigned later
> explanation: Self-move is possible through aliases and containers, so guard it; never corrupt the object on the way out.

### section: Rule of Five versus Rule of Zero

If your members already own their resources (`string`, `vector`, `unique_ptr`, guards), declare none of the special operations and let the compiler generate them — that is the Rule of Zero (C.20). The moment you customize one of destructor, copy constructor, copy assignment, move constructor, or move assignment, the compiler-generated versions of the rest stop matching your ownership — so declare (or explicitly `=default` / `=delete`) all five. That is the Rule of Five (C.21).

```cpp
struct Report {  // Rule of Zero: members own everything
    std::string title;
    std::vector<Row> rows;
};  // no destructor, no copy/move declarations needed

struct Buffer {  // owns raw memory: Rule of Five
    Buffer(const Buffer&); Buffer(Buffer&&) noexcept;
    Buffer& operator=(const Buffer&); Buffer& operator=(Buffer&&) noexcept;
    ~Buffer();
};
```

Default what member-wise semantics get right, delete what must not exist (copies of a unique owner), and write by hand only what ownership truly demands.

**Sources:** [Core Guidelines — C.20, prefer Rule of Zero](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-zero) · [Core Guidelines — C.21, define or delete all five](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-five)

### quiz:ordering: Order the steps for deciding between Rule of Zero and Rule of Five.
@id: l4-rule-of-five-versus-rule-of-zero
1. Give every resource a member owner so the class may need no custom operations
2. If no destructor, copy, or move needs customizing, declare none of them
3. If a custom destructor is unavoidable, declare all five operations
4. Default the operations member-wise semantics get right; delete the forbidden ones
> explanation: Prefer zero custom operations; once one is custom, declare the full set and default or delete each deliberately.

### section: noexcept moves and container behavior

Growing a `vector` relocates existing elements into fresh storage — and relocation must not lose data if something throws midway. So the library consults `std::move_if_noexcept`: when the move constructor is `noexcept`, elements move; when it can throw, elements copy instead, keeping the old storage intact as a fallback. A throwing move therefore silently pays copy prices on every reallocation, and the Guidelines say to make move operations `noexcept` (C.66).

```cpp
struct Item {
    Item(Item&&) noexcept;  // vector will move these on regrowth
    Item(const Item&);
};
static_assert(std::is_nothrow_move_constructible_v<Item>);
```

Mark moves `noexcept` only when they truly cannot throw — stealing pointers and swapping handles qualifies; allocating does not. A lying `noexcept` trades a slow path for termination.

**Sources:** [cppreference — move_if_noexcept](https://en.cppreference.com/w/cpp/utility/move_if_noexcept.html) · [Core Guidelines — C.66, noexcept moves](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rc-move-noexcept)

### quiz:predict: Reallocation must relocate elements of a type with a throwing move. What does vector do?
@id: l4-noexcept-moves-container-behavior
```cpp
struct Item {
    Item(const Item&);
    Item(Item&&) noexcept(false);
};
std::vector<Item> v(64);
v.push_back(Item{});
```
- [ ] It moves, because relocation always prefers the move constructor
- [x] It copies, because the throwing move cannot keep reallocation safe
- [ ] It refuses to compile, because the move is not noexcept
> explanation: Vector picks move_if_noexcept: a throwing move falls back to copying so a failed reallocation keeps the old storage intact.

### section: Prepare-and-commit exception safety

Strong exception safety — failure leaves state exactly as before — comes from a discipline, not a keyword: prepare the new state aside where throws are harmless, validate it, then commit with operations that cannot fail. The commit is usually a `noexcept` swap of handles or pointers, after which the retired old state destroys itself through its owner. Callers can then retry without untangling half-applied edits.

```cpp
void update(Table& live, const Row& row) {
    Table next = live;   // prepare aside: may throw, live untouched
    next.apply(row);     // validate: may throw, live untouched
    live.swap(next);     // commit: noexcept, observers see all or nothing
}  // retired state freed through its owner
```

Every commit step must genuinely be non-throwing; a strong guarantee built on a throwing swap is a promise the code cannot keep.

**Sources:** [cppreference — RAII](https://en.cppreference.com/w/cpp/language/raii.html) · [Core Guidelines — E.27 and error handling](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-errors)

### quiz:codeorder: Put these lines in the order of a prepare-and-commit update with a strong guarantee.
@id: l4-prepare-and-commit-exception-safety
1. Table next = live;
2. next.apply(row);
3. live.swap(next);
4. // next dies here: the retired state frees itself
> explanation: Build and validate aside where throws are harmless, then commit with a nonthrowing swap.

### section: Lock scope, concurrency, and ownership limits

A mutex guard is RAII for threads: `lock_guard` takes the lock for exactly one scope and releases it on every exit, including exceptions. Reach for `unique_lock` only when one scope is not enough — deferred, timed, or transferred locking. Keep the locked region to the commit alone: slow I/O, callbacks, or virtual calls under a lock stall every other thread and invite deadlocks. And remember what ownership does not buy: a `shared_ptr` shared across threads shares lifetime, not mutual exclusion — mutating the pointee still needs a mutex.

```cpp
int read() const {
    std::lock_guard<std::mutex> g{m};  // held for the scope only
    return value;                      // released here, even on throw
}
```

Short scopes, no lock across irreversible or blocking work, and no smuggling references to guarded data past the unlock. The lock protects the data it brackets — nothing more.

**Sources:** [cppreference — lock_guard](https://en.cppreference.com/w/cpp/thread/lock_guard.html) · [Core Guidelines — CP.20, use RAII for locks](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rconc-mutex)

### quiz:matching: Match each concurrency choice with its consequence.
@id: l4-lock-scope-concurrency-ownership
- lock_guard over a short scope => lock is held briefly and released automatically
- unique_lock => deferred, timed, or transferred locking when one scope is not enough
- Holding a mutex across file I/O => other threads stall and callbacks can deadlock
- shared_ptr shared across threads => shared ownership only: mutation still needs a mutex
> explanation: Keep lock scopes short, pick the guard that fits, and remember ownership sharing is not mutation safety.

### section: Integrated interview case: record list and lookup index

The interview setup: a store keeps records in a `vector<Record>` plus a `unordered_map<string, size_t>` index from key to position, and the two must always agree. Two edits, two failure points — `push_back` can throw while growing, and index insertion can throw while allocating — so editing live state directly can strand a record without an index entry or vice versa. The winning design layers the earlier units: prepare the record fully outside the lock (parse, validate, allocate the key string), then take the mutex only for a short commit that appends and indexes together, rolling back the append if the index insert throws.

Costs stay proportional to the work: one record construction, amortized constant-time append and hash insert, and a lock held for microseconds rather than across file or network I/O. Concurrency boundaries are explicit — readers either see the record through both structures or not at all, because no pointer to the half-committed state escapes before both edits land. And the RAII boundary from L3 still applies: this design survives exceptions, not `abort` or power loss mid-commit, and it cannot unsend a notification already emitted — so external effects go after the commit, never inside it. Asked to explain, the shape of the answer is prepare outside, commit briefly, roll back partial edits, and name what the design does not cover.

```cpp
void Store::add(Record rec) {          // rec fully built by the caller
    auto key = rec.key();              // prepare: may throw, lock not held
    std::lock_guard<std::mutex> g{m};  // commit window starts here
    data_.push_back(std::move(rec));   // may throw: index untouched
    try { index_.emplace(std::move(key), data_.size() - 1); }
    catch (...) { data_.pop_back(); throw; }  // roll back the half-commit
}
```

**Sources:** [cppreference — vector](https://en.cppreference.com/w/cpp/container/vector.html) · [Core Guidelines — CP.20, use RAII for locks](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#Rconc-mutex)

### quiz:scenario: A store keeps a record list plus a lookup index that must agree. Which design decisions keep them consistent? Select all that apply.
@id: l4-record-list-lookup-index-case
- [x] Build and validate the new record outside the lock, then commit under a short lock
- [x] Commit with nonthrowing steps, or roll back the list edit if the index edit throws
- [x] Keep lock scope around the commit only so slow I/O never blocks readers
- [ ] Hold the lock during the whole file load and rely on the destructor to unsend notifications
> explanation: Prepare outside, commit briefly with rollback on partial failure, and never promise cleanup across process death or the outside world.
