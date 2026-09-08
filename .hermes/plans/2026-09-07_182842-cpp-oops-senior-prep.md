# c++_oops Senior Interview Prep — Implementation Plan

> **For Hermes:** Use subagent-driven-development skill to implement this plan task-by-task.

**Goal:** Build `c++_oops/` into a learn-by-doing C++20 OOPs repo that gets Rahul senior-interview ready on pure OOPs + C++ concepts.

**Architecture:** CLI exercises + CTest is the format (not a browser game). Reason: RAII, move semantics, vtables, slicing, and const-correctness can only be learned with a real compiler + failing tests. Each module = `README.md` lesson + `starter/` + `tests/` + `solution/` + `CMakeLists.txt`. Zero external deps so `cmake + ctest` works on a fresh Mac. Gamification is a local progress checklist, not a web app (YAGNI).

**Tech Stack:** C++20, Apple Clang 21.0.0 (arm64), CMake 4.3.0 (Unix Makefiles generator — ninja is NOT installed), CTest, `-Wall -Wextra -Werror`. No GoogleTest / no fetching (keeps setup <2 min).

---

## Current context / assumptions

- Repo: `/Users/rahulkeswani/Documents/GitHub/c++_oops/` — currently only `IDEA.md` ("senior engineer interview, learn by doing c++ and oops").
- Verified toolchain (read-only, 2026-09-07): `clang++ 21.0.0`, `cmake 4.3.0`, no ninja. `g++` = Apple Clang symlink.
- Decisions from user: C++20 (correct for 2026), scope = Pure OOPs + C++ concepts (no DSA, no full system design), format = "whichever is best" → I chose CLI+tests.
- Senior bar assumed: can explain AND write Rule of 5, virtual destructor, slicing, diamond problem, RAII, smart pointers, exception safety, const-correctness, SOLID with C++ examples, 4 high-frequency patterns, C++20 concepts/ranges/string_view.

## Proposed approach

1. Phase 0: zero-dep CMake skeleton + one `00_warmup` module proving the loop works.
2. Phase 1: Core OOPs (4 modules, fully specified below) — encapsulation → constructors/RAII → copy/move → polymorphism.
3. Phase 2: Clone the Phase-1 pattern for 8 more modules (file lists + test names given, implement one subagent-task each).
4. Phase 3: Senior mock pack — 50 Q&A + 5 whiteboard drills + progress tracker.

Conventions for every module `NN_name/`:
```
NN_name/README.md          # 5-min lesson + senior traps + 3 interview Qs
NN_name/starter/*.hpp/.cpp # TODO stubs, must NOT compile-pass tests initially
NN_name/tests/test_*.cpp   # plain <cassert> + main(), no framework
NN_name/solution/          # reference impl, excluded from default build
NN_name/CMakeLists.txt     # add_executable(test_NN ...) + add_test(...)
```

Test style (zero-dep, copy-pasteable):
```cpp
#include <cassert>
#include <iostream>
int main() {
    // Arrange/Act/Assert per case, print PASS line on success
    std::cout << "PASS: <case>\n";
    return 0;
}
```

Root build commands (exact):
```bash
cmake -S . -B build -DCMAKE_BUILD_TYPE=Debug -DCMAKE_CXX_STANDARD=20
cmake --build build
ctest --test-dir build --output-on-failure
```

---

### Task 1: Root CMake skeleton + docs

**Objective:** Fresh clone builds with zero deps.

**Files:**
- Create: `CMakeLists.txt` (root)
- Create: `.gitignore`
- Create: `README.md`
- Create: `PROGRESS.md`
- Create: `.hermes/plans/` (already exists after this plan)

**Step 1: Write root CMakeLists**
```cmake
cmake_minimum_required(VERSION 3.20)
project(cpp_oops_quest VERSION 0.1.0 LANGUAGES CXX)
set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)
add_compile_options(-Wall -Wextra -Werror)
enable_testing()
# Modules added below as they land:
# add_subdirectory(modules/00_warmup)
```

**Step 2: Write .gitignore**
```
build/
.DS_Store
*.o
```

**Step 3: Write README.md**
```markdown
# c++_oops — Senior C++ OOPs by doing (C++20)
`cmake -S . -B build && cmake --build build && ctest --test-dir build --output-on-failure`
Track yourself in PROGRESS.md. Each module: read README → make tests pass → compare with solution.
```

**Step 4: Verify (expected: configure OK, 0 tests)**
```bash
cmake -S . -B build -DCMAKE_BUILD_TYPE=Debug
cmake --build build
ctest --test-dir build
```
Expected: `No tests were found!!!` — that is PASS for this task.

**Step 5: Commit**
```bash
git add CMakeLists.txt .gitignore README.md PROGRESS.md
git commit -m "chore: scaffold cmake skeleton and docs"
```

---

### Task 2: 00_warmup module (proves the loop)

**Objective:** One green test proving compile→test→fix loop works.

**Files:**
- Create: `modules/00_warmup/README.md`
- Create: `modules/00_warmup/starter/rect.hpp` (TODO stub)
- Create: `modules/00_warmup/tests/test_rect.cpp`
- Create: `modules/00_warmup/solution/rect.hpp`
- Create: `modules/00_warmup/CMakeLists.txt`
- Modify: `CMakeLists.txt` root — uncomment `add_subdirectory(modules/00_warmup)`

**Step 1: Write failing test** (`modules/00_warmup/tests/test_rect.cpp`)
```cpp
#include <cassert>
#include <iostream>
#include "../starter/rect.hpp"
int main() {
    Rect r{3, 4};
    assert(r.area() == 12);
    assert(r.perimeter() == 14);
    std::cout << "PASS: rect area+perimeter\n";
    return 0;
}
```

**Step 2: Write starter stub** (`modules/00_warmup/starter/rect.hpp`)
```cpp
#pragma once
struct Rect {
    int w{0}, h{0};
    int area() const { return 0; }       // TODO: implement
    int perimeter() const { return 0; }  // TODO: implement
};
```

**Step 3: Write module CMake** (`modules/00_warmup/CMakeLists.txt`)
```cmake
add_executable(test_00_warmup tests/test_rect.cpp)
target_include_directories(test_00_warmup PRIVATE ${CMAKE_CURRENT_SOURCE_DIR})
add_test(NAME test_00_warmup COMMAND test_00_warmup)
```

**Step 4: Run to verify FAILURE**
```bash
cmake -S . -B build && cmake --build build && ctest --test-dir build --output-on-failure
```
Expected: FAIL — `assert r.area()==12` fires. This proves the exercise is real.

**Step 5: Write solution only** (`modules/00_warmup/solution/rect.hpp` — correct area/perimeter). Do NOT fix starter; learner fixes it.

**Step 6: Verify solution passes**
```bash
cp modules/00_warmup/solution/rect.hpp /tmp/rect_check.hpp && echo OK
# manual: point test include at solution once to confirm green, then restore
```
Expected: PASS (or verify by eye — area = w*h, perimeter = 2*(w+h)).

**Step 7: Commit**
```bash
git add modules/00_warmup CMakeLists.txt
git commit -m "feat: add 00_warmup exercise loop"
```

---

### Task 3: 01_encapsulation (class vs struct, invariants)

**Objective:** Learner enforces invariants via private data + accessors.

**Files:**
- Create: `modules/01_encapsulation/README.md`
- Create: `modules/01_encapsulation/starter/bank_account.hpp` (TODO)
- Create: `modules/01_encapsulation/tests/test_bank.cpp`
- Create: `modules/01_encapsulation/solution/bank_account.hpp`
- Create: `modules/01_encapsulation/CMakeLists.txt`
- Modify: root `CMakeLists.txt` — add `add_subdirectory(modules/01_encapsulation)`

**Step 1: Write failing test**
```cpp
#include <cassert>
#include <iostream>
#include "../starter/bank_account.hpp"
int main() {
    BankAccount a{"Rahul", 100};
    assert(a.balance() == 100);
    assert(a.deposit(50) == true && a.balance() == 150);
    assert(a.withdraw(200) == false && a.balance() == 150); // overdraft rejected
    assert(a.withdraw(50) == true && a.balance() == 100);
    assert(a.deposit(-10) == false); // negative rejected
    std::cout << "PASS: encapsulation invariants\n";
    return 0;
}
```

**Step 2: Starter stub** — private `balance_`, public ctor/deposit/withdraw/balance returning dummy values.

**Step 3: Run, expect FAIL** (same cmake/ctest one-liner as Task 2).

**Step 4: Solution** — real invariant checks, `const` on `balance()`, `[[nodiscard]]` on queries.

**Step 5: Commit** `git commit -m "feat: add 01_encapsulation invariants exercise"`

README must include senior traps: why data private, `const` member fns, `[[nodiscard]]`, struct-vs-class default access.

---

### Task 4: 02_constructors_raii (ctor/dtor, init order, RAII guard)

**Objective:** Learner writes correct ctor init-list + RAII guard.

**Files:**
- Create: `modules/02_constructors_raii/{README.md,starter/file_guard.hpp,tests/test_guard.cpp,solution/file_guard.hpp,CMakeLists.txt}`
- Modify: root `CMakeLists.txt`

**Step 1: Failing test sketch**
```cpp
// test_guard.cpp: FileGuard opens a tmp file on construct, closes+removes on destruct.
// Cases: (1) file exists during scope, (2) gone after scope, (3) member-init order correct.
#include <cassert>
#include <cstdio>
#include <filesystem>
#include "../starter/file_guard.hpp"
int main() {
    std::string p = "/tmp/oops_guard_test.txt";
    std::remove(p.c_str());
    { FileGuard g{p}; assert(std::filesystem::exists(p)); }
    assert(!std::filesystem::exists(p));
    std::cout << "PASS: raii guard lifetime\n";
    return 0;
}
```

**Step 2: Starter** — struct with `std::string path_; std::FILE* fh_;` TODO ctor/dtor, no copying (declare `=delete` later in Task 5).

**Step 3: Run, expect FAIL.**

**Step 4: Solution** — init-list `path_(p), fh_(std::fopen(...))`, dtor closes+removes, `noexcept` dtor, check `fh_`.

**Step 5: Commit** `git commit -m "feat: add 02_constructors_raii guard exercise"`

README traps: init-list vs assignment, member init order = declaration order, dtor `noexcept`, RAII = resource lifetime bound to object lifetime.

---

### Task 5: 03_copy_move_rule_of_5 (the senior filter)

**Objective:** Learner implements Rule of 5 for an owning buffer; detects shallow-copy bug.

**Files:**
- Create: `modules/03_copy_move/{README.md,starter/buffer.hpp,tests/test_buffer.cpp,solution/buffer.hpp,CMakeLists.txt}`
- Modify: root `CMakeLists.txt`

**Step 1: Failing test sketch**
```cpp
#include <cassert>
#include <iostream>
#include <utility>
#include "../starter/buffer.hpp"
int main() {
    Buffer a(4); a[0]=1; a[3]=4;
    Buffer b = a;            // deep copy
    b[0]=99; assert(a[0]==1);
    Buffer c = std::move(a); // move steals, source valid-empty
    assert(c.size()==4 && a.size()==0);
    Buffer d(2); d = b;      // copy-assign deep
    assert(d[0]==99);
    std::cout << "PASS: rule of 5 deep+move\n";
    return 0;
}
```

**Step 2: Starter** — owns `int* data_; size_t n_;` with TODO copy/move ctors + assignments + dtor; `size()`/`operator[]` stubbed.

**Step 3: Run, expect FAIL** (double-free or shallow alias if stub naively copies pointer).

**Step 4: Solution** — dtor `delete[]`, copy ctor/assign deep-copy w/ self-assign guard (or copy-and-swap), move ctor/assign steal+null source, `noexcept` on moves.

**Step 5: Commit** `git commit -m "feat: add 03_copy_move rule-of-5 exercise"`

README traps (senior Qs): Rule of 3/5/0, when compiler deletes moves, self-assignment, exception safety levels, copy elision, moved-from state validity.

---

### Task 6: 04_polymorphism (virtual, override, slicing, diamond)

**Objective:** Learner fixes slicing + missing virtual dtor + diamond.

**Files:**
- Create: `modules/04_polymorphism/{README.md,starter/shapes.hpp,tests/test_shapes.cpp,solution/shapes.hpp,CMakeLists.txt}`
- Modify: root `CMakeLists.txt`

**Step 1: Failing test sketch**
```cpp
#include <cassert>
#include <iostream>
#include <memory>
#include <vector>
#include "../starter/shapes.hpp"
int main() {
    std::vector<std::unique_ptr<Shape>> v;
    v.push_back(std::make_unique<Circle>(1.0));
    v.push_back(std::make_unique<Square>(2.0));
    assert(v[0]->name() == "circle"); // dynamic dispatch, no slicing
    assert(v[1]->area() == 4.0);
    { Shape* s = new Circle(1.0); delete s; } // must not leak/UB → virtual dtor
    std::cout << "PASS: polymorphism dispatch+vd tor\n";
    return 0;
}
```

**Step 2: Starter** — `Shape` WITHOUT virtual dtor (intentional bug), `Circle/Square` missing `override`, one by-value param that slices.

**Step 3: Run, expect FAIL** (wrong name / leak under ASan if enabled, or slicing assert).

**Step 4: Solution** — `virtual ~Shape()=default; virtual double area() const=0; virtual const char* name() const=0;`, `override` everywhere, pass by `const Shape&`/`unique_ptr<Shape>`.

**Step 5: Commit** `git commit -m "feat: add 04_polymorphism virtual-slicing exercise"`

README traps: vtable cost, `override`/`final`, slicing, virtual dtor rule, diamond + virtual inheritance (include small `Drawable` diamond diagram), NVI idiom mention.

---

## Phase 2: clone-the-pattern modules (one task each, same TDD recipe)

For each module below: create the 5 files (`README/starter/tests/solution/CMakeLists`), wire root `CMakeLists.txt`, verify FAIL before solution, PASS after, commit `feat: add NN_name`. Test sketches are acceptance criteria:

- **05_const_static_friend** — `const` methods, `mutable` cache, static counter, friend test hook. Assert: const object calls getters; counter tracks live instances.
- **06_inheritance_access** — public/protected/private inheritance + `using` promotion. Assert: derived exposes only intended API; private-inheritance client code fails to compile (document as `static_assert` case in README, not in test).
- **07_interfaces_nvi** — pure-virtual `IStore` + NVI (`save()` non-virtual calls virtual `doSave()`). Assert: mock store records calls; base enforces pre/post checks.
- **08_operator_overloading** — `Money` value type: `+,-,==,<=> (C++20 spaceship)`, `<<`. Assert: arithmetic + ordering + stream output; no implicit-conversion surprises (`explicit` ctor).
- **09_templates_concepts** — `Box<T>` + `concept Addable`; `maxOf`. Assert: works for int/string, constrained function rejects non-addable (README `static_assert` demo).
- **10_ranges_views** — `string_view`-safe filter + `ranges::views::filter/transform` pipeline over orders. Assert: no dangling view (string_view lifetime test), pipeline sum correct.
- **11_smart_pointers** — `unique_ptr` factory, `shared_ptr` cycle broken with `weak_ptr` (Observer-ish). Assert: no leak (counter to zero), expired `weak_ptr` detected.
- **12_exceptions_safety** — strong-guarantee `push` via copy-and-swap. Assert: failed push leaves container unchanged; noexcept-move asserted with `static_assert(noexcept(...))`.
- **13_solid_mini_lld** — Strategy + DIP: `Pricer` takes `IDiscount&`. Assert: swap FlatPct vs BOGO without touching `Pricer`; OCP/SRP explained in README.
- **14_patterns_asked** — Factory + Observer + Singleton-safe (Meyers) + Decorator mini. Assert: factory creates by id string; observer notified once; decorator adds fee.

Keep each module ≤1 header + 1 test (~60-120 lines). If a module balloons, split it — YAGNI.

## Phase 3: senior mock pack + progress

- **Task: `docs/50_questions.md`** — 50 senior Qs with 3-line answers + file links (e.g. "Why virtual dtor? → modules/04…", "Rule of 5 when? → modules/03…").
- **Task: `docs/5_drills.md`** — 5× 20-min whiteboard drills: (1) Rule-of-5 buffer from scratch, (2) polymorphic `Shape` hierarchy with NVI, (3) thread-safe Meyers Singleton + why double-checked locking is subtle, (4) Strategy-pricer LLD, (5) `string_view` dangling + lifetime fix.
- **Task: `PROGRESS.md` tracker** — checkbox per module + "can explain in 2 min" column + date. Learner ticks only when tests green AND can whiteboard it.
- Final verify: full clean build + all tests green:
```bash
rm -rf build && cmake -S . -B build -DCMAKE_BUILD_TYPE=Debug && cmake --build build && ctest --test-dir build --output-on-failure
```
Expected: 100% tests passed.

---

## Files likely to change (new repo)

- `CMakeLists.txt`, `.gitignore`, `README.md`, `PROGRESS.md`
- `modules/00_warmup/**` through `modules/14_patterns_asked/**`
- `docs/50_questions.md`, `docs/5_drills.md`
- This plan: `.hermes/plans/2026-09-07_182842-cpp-oops-senior-prep.md`

## Tests / validation

- Per-module: `ctest --test-dir build -R test_NN --output-on-failure` — must FAIL on starter, PASS on solution.
- Full: clean configure + build + `ctest` green with `-Wall -Wextra -Werror`.
- Optional senior-grade: `clang++ -std=c++20 -fsanitize=address,undefined` on 03/04/11 to prove no double-free/leak/UB.

## Risks, tradeoffs, open questions

- **Risk:** Apple Clang 21 vs GCC interview environment differ on diagnostics — mitigate with strict warnings + standard-only code, no Apple extensions.
- **Risk:** C++20 `<ranges>`/`spaceship` compile slower — keep examples tiny; avoid C++20 modules (poor CMake/Clang support in 2026 for beginners).
- **Tradeoff:** No GoogleTest (chosen: zero-dep `<cassert>` harness) — less pretty output, but zero setup and forces reading asserts. Revisit if learner wants death tests/mocks.
- **Tradeoff:** Solutions in-repo invite peeking — accepted for self-study; PROGRESS rule ("tests green + whiteboard it") compensates.
- **Open:** Interview company stack? (If games/embedded/HFT, add follow-up pack: allocators/latency/real-time.) Ask before Phase 2 if scope shifts.
- **Open:** Time budget per day? Plan assumes ~30 min/module; 15 modules ≈ 2–3 weeks at 1/day.
