# DRAFT — module 03 borrowing depth (not learner content, not routed)

Status: deferred. Staged here during round 2; becomes module-03 content when module 03 is
authored. The loader globs `lessons/*.md` only, so this directory is invisible to routes,
validators, and progress by location.

### section: A nickname must name a box at birth

A reference (`int&`) is a nickname, not a box — and a nickname with nobody to name is meaningless, so `int& nick;` never compiles. Unlike a plain box, a nickname cannot be born empty and introduced later: the very next line, `nick = age`, would write through to nobody.

```cpp
int main() {
    int age{21};
    int& nick;   // refused: a nickname must name a box at birth
    nick = age;
}
```

The rule is one sentence: bind every nickname at birth (`int& nick{age};`), because every later `=` writes through instead of attaching. If the target is not known yet — an if/else choice — bind once from a conditional expression instead of declaring first.

**Sources:** [cppreference — references, lvalue references](https://en.cppreference.com/w/cpp/language/reference.html#Lvalue_references) · [LearnCpp — lvalue references](https://www.learncpp.com/cpp-tutorial/lvalue-references/)

### quiz:bugspot: This chooser wants to nickname one of two boxes, but it never compiles. Which statement identifies the defect?
@id: l3-unbound-reference-refused
```cpp
int& pick(bool first, int& a, int& b) {
    int& choice;  // which box? must decide now
    if (first) choice = a; else choice = b;
    return choice;
}
```
- [ ] The if/else writes through before binding, corrupting both boxes
- [x] choice names no box at birth, and `=` can only write through, never attach — bind once with `int& choice = first ? a : b;`
- [ ] References can never be returned from functions, so the return type is illegal
> explanation: Assignment never attaches a nickname. When the target depends on a condition, pick it in the initializer.

### section: The reseat myth: `=` writes through

Once bound, a nickname can never be re-pointed at another box — this surprises everyone exactly once. `nick = b` does not make nick b's nickname; it copies b's value into a's box through the nickname. Think contact-saved-twice: texting the second name still reaches the same person.

```cpp
#include <iostream>
int main() {
    int a{1}, b{2};
    int& nick{a};  // nickname for a's box
    nick = b;      // writes b's value INTO a; still a's nickname
    std::cout << a << ' ' << b << '\n';  // prints 2 2
}
```

So after `nick = b`, a changed and b did not. When tracing, read every `nickname = value` as "store into the original box." If you truly need to switch targets, nicknames cannot do it — the address-card tool in L4 exists for exactly that case.

**Sources:** [cppreference — references, lvalue references](https://en.cppreference.com/w/cpp/language/reference.html#Lvalue_references) · [LearnCpp — pass by lvalue reference](https://www.learncpp.com/cpp-tutorial/pass-by-lvalue-reference/)

### quiz:predict: What does this print?
@id: l3-reseat-myth-writes-through
```cpp
int a{1}, b{9};
int& nick{a};
nick = b;
std::cout << a << ' ' << b << '\n';
```
- [ ] 1 9, because the nickname makes a separate copy
- [x] 9 9, because the assignment stores b's value into a through the nickname
- [ ] 9 1, because the nickname switches from a to b
> explanation: nick stays a's nickname, so the assignment writes 9 into a. b itself is untouched.

### section: Returning a nickname to a dying box

A box dies at its closing brace, but a nickname handed out of the function lives on in the caller — a dangling reference. `return box` where box is local compiles (perhaps with a warning) and then means nothing: the caller's nickname names a destroyed box, and any use is undefined behavior.

```cpp
int& stale() {
    int box{42};  // dies at the closing brace
    return box;   // dangling: nickname outlives its box
}
```

Never run or probe dangling code to "see what happens" — classify it as invalid on sight. The repair is ownership: return the value itself (`int stale()`), so the caller gets its own box holding a copy. (In the quiz below, `std::to_string(n)` simply builds text from a whole number.)

**Sources:** [cppreference — references, dangling references](https://en.cppreference.com/w/cpp/language/reference.html#Dangling_references) · [LearnCpp — return by reference and return by address](https://www.learncpp.com/cpp-tutorial/return-by-reference-and-return-by-address/)

### quiz:bugspot: This label-maker compiles. How should you classify calling it? Do not predict its output.
@id: l3-returned-reference-dangles
```cpp
const std::string& label(int n) {
    std::string s{std::string("id-") + std::to_string(n)};
    return s;  // s dies here
}
```
- [ ] Safe: the const& return extends s past the function
- [x] Invalid: s dies at the brace, so the returned nickname dangles — return std::string by value instead
- [ ] A compile error: nicknames to locals can never be returned
> explanation: Lifetime extension does not cross a return. Hand back an owning box by value, not a nickname to a dying one.

### section: A borrow must not outlive its owner

A function parameter nickname (`const int& box`) is a short-term borrow: safe while the call runs. Storing its address in a longer-lived slot smuggles the borrow past the call — and if the caller handed a temporary (`borrow(5)`), that box dies at the semicolon, leaving the stored address dangling.

Three address facts for this unit: `&box` takes a box's address, a pointer (`const int*`) holds an address, and `nullptr` means "no box". L4 compares address cards with nicknames fully; here only the lifetime rule matters.

```cpp
const int* kept = nullptr;
void borrow(const int& box) {
    kept = &box;  // stored past the call: may dangle
}
int main() {
    borrow(5);    // temporary 5 dies at the semicolon
    return kept == nullptr ? 1 : 0;
}
```

Draw the two lives as nested boxes: the borrower's life must sit strictly inside the owner's. If the helper must remember something past the call, remember a copy in an owning box (`int kept_copy{box};`), never the address of a borrow.

**Sources:** [cppreference — lifetime, access outside of lifetime](https://en.cppreference.com/w/cpp/language/lifetime.html#Access_outside_of_lifetime) · [LearnCpp — pass by lvalue reference](https://www.learncpp.com/cpp-tutorial/pass-by-lvalue-reference/)

### quiz:bugspot: This cache stores a borrower's address for later. Which statement identifies the defect?
@id: l3-borrow-outlives-owner
```cpp
const int* slot = nullptr;
void keep(const int& box) { slot = &box; }
```
- [ ] Storing an address is illegal; only values may cross function calls
- [x] slot can outlive the borrowed box (worst with temporaries); store an owning copy instead of an address
- [ ] slot starts null, so the first stored address is always lost
> explanation: Borrows end with the call. Anything remembered longer must be an owned copy, never a smuggled address.

### section: Copies at the door: by-value parameters

A job that takes its input by value (`int x`) receives a private copy: writes inside the job decorate the copy, and the caller's box never notices. This is the copy-versus-nickname split from L1, now standing at a job's door. Read a plain `int x` parameter as "works on a copy (fine for reading)"; only `int& x` reaches the caller's real box (needed for writing). A job that means to update but copies is a quiet bug — the program runs, the numbers never move.

```cpp
#include <iostream>
void add_ten(int x) { x += 10; }  // decorates a copy
int main() {
    int score{1};
    add_ten(score);
    std::cout << score << '\n';  // still 1
}
```

Read the parameter as the whole story: plain `int x` means work on a copy, `int& x` means work on the real box.

**Sources:** [cppreference — functions](https://en.cppreference.com/w/cpp/language/function) · [LearnCpp — function parameters and arguments](https://www.learncpp.com/cpp-tutorial/function-parameters-and-arguments/)

### quiz:bugspot: This job means to double the caller's score, but the score never changes. Which statement identifies the defect?
@id: l3-copy-at-the-door
```cpp
void grow(int score) { score *= 2; }  // meant to update the caller
int main() {
    int best{10};
    grow(best);
    std::cout << best << '\n';  // still 10
}
```
- [x] score is a copy, so *= decorates the throwaway; take `int& score` to touch the caller's box
- [ ] *= on an int overflows, so the update is silently skipped
- [ ] best is const, so writes through the parameter are refused
> explanation: By-value parameters die with the call. Only a nickname parameter (`int&`) reaches the caller's box; plain `int` only reads.

### section: A locked box needs a locked nickname

A plain nickname (`int&`) promises "I might write," so the compiler refuses to attach it to a locked box: calling `bump(limit)` with `const int limit` fails, because a writing nickname would punch through the lock. This refusal is the const system defending itself.

```cpp
void bump(int& x) { x += 1; }
int main() {
    const int limit{10};
    bump(limit);  // refused: would unlock a locked box
}
```

The fixes mirror intent: if the job only reads, accept a locked nickname (`const int&`); if it truly writes, hand it an unlocked box. Read every "would lose const qualifier" error as "you offered a read-only box where a writable one was demanded."

**Sources:** [cppreference — cv qualifiers, conversions](https://en.cppreference.com/w/cpp/language/cv.html#Conversions) · [LearnCpp — lvalue references to const](https://www.learncpp.com/cpp-tutorial/lvalue-references-to-const/)

### quiz:scenario: A readout job must accept locked boxes, unlocked boxes, and temporaries, and must never change them. Which signatures keep that promise for every caller? Select all that apply.
@id: l3-const-box-nonconst-nickname
- [x] `int show(const int& x)` — borrows read-only; binds to locked, unlocked, and temporary boxes
- [x] `int show(int x)` — copies; every caller is accepted and the original is safe
- [ ] `void bump(int& x)` — refuses locked boxes and temporaries, and may write
- [ ] `const int& grab(const int& x)` returning the parameter — hands a borrow past the call, which dangles on temporaries
> explanation: Read-only borrowing or a small copy accepts every caller. A writable nickname rejects locked boxes, and returning a borrow risks dangling.
### section: Value versus reference: when to borrow

Every job input arrives one of two ways. Pass by value (`int x`) hands the job its own copy — safe and simple. Pass by reference (`const std::string& s`) lends the job a nickname for the caller's box — no copy, but the job must respect the borrow. A parameter is the job's input slot; an argument is the value the caller hands in.

```cpp
#include <iostream>
#include <string>
int cheap(int x) { return x + 1; }                        // tiny box: copy it
bool nonempty(const std::string& s) { return !s.empty(); }  // big box: borrow it
int main() {
    std::cout << cheap(41) << ' ' << nonempty("hello") << '\n';  // 42 1 (true prints as 1)
}
```

The working rule: tiny boxes (`int`, `double`, `bool`) travel by value — copying is cheaper than the ceremony. Big boxes (`std::string`) travel by locked nickname (`const&`) when the job only reads. Copy small, borrow big, lock what you borrow.

**Sources:** [cppreference — references, lvalue references](https://en.cppreference.com/w/cpp/language/reference.html#Lvalue_references) · [LearnCpp — pass by lvalue reference](https://www.learncpp.com/cpp-tutorial/pass-by-lvalue-reference/)

### quiz:scenario: Two jobs under team rules — no pointless copies of big boxes, locked-box callers welcome. `tag` reads a username string; `next` bumps a counter int. Which designs fit? Select all that apply.
@id: l4-value-vs-reference-borrow
- [x] `tag` takes `const std::string&` — no copy, read-only, accepts locked boxes and temporaries
- [x] `next` takes `int` by value and returns the new count — a tiny box, and the caller keeps control
- [ ] `tag` takes `std::string` by value — correct output, but copies the big box on every call for no reason
- [ ] `next` takes `int&` and mutates it — refuses temporaries and locked boxes, and hides the write
> explanation: Borrow big boxes read-only and copy tiny ones. A writable nickname rejects locked callers and hides writes from readers.

### section: Pointers: the optional, reseatable borrow

Building on the address cards met in L3: a pointer names a box by where it lives (`&box` takes the address, `*p` visits the box). Unlike a nickname, an address card may be blank — `nullptr` means "no box" — and it can be repointed at a different box later. That freedom has one price: check for blank before visiting.

```cpp
#include <iostream>
int first_or(const int* p, int fallback) {
    if (p == nullptr) return fallback;  // no box: use fallback
    return *p;
}
int main() {
    int box{7};
    std::cout << first_or(&box, 0) << ' ' << first_or(nullptr, 0) << '\n';  // prints 7 0
}
```

Reach for a pointer when absence is normal (an optional seat that may be empty) or the target must switch. Reach for a nickname when a box is guaranteed present for the whole call. Guaranteed present means nickname; possibly absent or must switch means pointer plus a null check.

**Sources:** [cppreference — pointers, null pointers](https://en.cppreference.com/w/cpp/language/pointer.html#Null_pointers) · [LearnCpp — introduction to pointers](https://www.learncpp.com/cpp-tutorial/introduction-to-pointers/)

### quiz:scenario: A squad roster has an optional captain's seat — some rounds it sits empty, and mid-game it can change hands. Which designs fit these constraints? Select all that apply.
@id: l4-pointer-optional-borrow
- [x] Hold `const int* seat`, possibly nullptr, and check `seat == nullptr` before reading
- [x] When the seat changes, repoint the pointer at the new captain's box
- [ ] Hold `int& seat` bound once — it cannot express "empty" and cannot switch boxes
- [ ] Read through the pointer without checking — a blank card visits no box, which is undefined behavior
> explanation: Pointers model absence and switching; nicknames model guaranteed presence. Never visit an address card without checking it first.

### section: const-as-contract in signatures

Read `const` in a job signature as a signed promise. `bool long_enough(const std::string& tag)` promises two things: it will not copy your box, and it will not change it. That promise is why locked boxes, unlocked boxes, and temporaries can all call it — none of them risk anything.

```cpp
#include <iostream>
#include <string>
bool long_enough(const std::string& tag) { return tag.size() >= 2; }
int main() {
    const std::string fixed{"v1"};
    std::string flex{"v2-long"};
    std::cout << long_enough(fixed) << ' ' << long_enough(flex) << '\n';  // 1 1
}
```

The flip side, from L3: a job taking plain `int&` advertises "I might write," so locked boxes and temporaries are turned away. When you choose a signature, you choose your callers — `const&` welcomes everyone read-only, while `&` admits only boxes it may write.

**Sources:** [cppreference — cv qualifiers, const objects](https://en.cppreference.com/w/cpp/language/cv.html#const_and_volatile_objects) · [LearnCpp — lvalue references to const](https://www.learncpp.com/cpp-tutorial/lvalue-references-to-const/)

### quiz:scenario: Three callers — a locked box, an unlocked box, a temporary — phone two jobs, `show(const std::string&)` and `bump(int&)`. Which calls compile? Select all that apply.
@id: l4-const-contract-params
- [x] show with the locked box — a read-only borrow accepts locked boxes
- [x] show with the temporary — a read-only borrow covers the call
- [ ] bump with the locked box — refused: a writable nickname would pierce the lock
- [ ] bump with the temporary — refused: temporaries do not bind to writable nicknames
> explanation: const& binds to everything read-only. A plain & admits only boxes the job is allowed to write.

### section: Temporaries: name what you keep

A temporary is an unnamed box born mid-expression — `std::string("id-") + std::to_string(7)` exists only to serve its line, then dies at the semicolon. Using it inside its own line is perfectly safe; the danger is only in keeping a nickname or view past that semicolon. (Binding a temporary straight to a local locked nickname stretches its life to the brace — the next section maps the limits — but that stretch never crosses a job's return.)

```cpp
#include <iostream>
#include <string>
int main() {
    std::string name{std::string("id-") + std::to_string(7)};  // give it a name
    std::cout << name << '\n';  // safe: the box outlives the use
}
```

The one-rule version: use temporaries inline, or give them a name before studying them. A named box lives to its closing brace; an unnamed one lives to its semicolon. Name what you keep.

**Sources:** [cppreference — lifetime, temporary object lifetime](https://en.cppreference.com/w/cpp/language/lifetime.html#Temporary_object_lifetime) · [LearnCpp — lvalue references to const](https://www.learncpp.com/cpp-tutorial/lvalue-references-to-const/)

### quiz:bugspot: This forwarder hands the caller's box back out. With `grab(5)`, how should you classify the kept nickname? Do not predict output.
@id: l4-temporary-lifetime-naming
```cpp
const int& grab(const int& x) { return x; }
const int& kept = grab(5);  // 5 dies at the semicolon
```
- [ ] Safe: the const& parameter extends 5 past the call
- [x] Invalid: 5 dies at the semicolon, so kept dangles — return by value instead
- [ ] A compile error: temporaries never bind to const&
> explanation: Extension covers the parameter's own call, not a nickname smuggled out of it. To hand values out, return an owning box by value.

### section: Extension is a convenience, not storage

Binding a temporary directly to a local locked nickname extends its life: `const std::string& kept = std::string("temp");` keeps the box alive to the closing brace. But the extension is fragile — it applies to that direct binding only, not to nicknames of nicknames, members, or anything a job returns.

```cpp
#include <iostream>
#include <string>
int main() {
    const std::string& kept = std::string("temp");  // extended to the brace
    std::cout << kept.size() << '\n';  // 4
}
```

Treat extension as a convenience for one screen of reading, not a storage strategy. If the value must survive the scope, cross functions, or outlive the box that holds it, give it a named owning box. Direct bind-and-read is fine; store-and-keep means name it.

**Sources:** [cppreference — references, dangling references](https://en.cppreference.com/w/cpp/language/reference.html#Dangling_references) · [LearnCpp — lvalue references to const](https://www.learncpp.com/cpp-tutorial/lvalue-references-to-const/)

### quiz:scenario: A job hands you the temporary `std::string("temp")`. Which handlings are safe for reading its characters? Select all that apply.
@id: l4-const-ref-extension-limits
- [x] Bind directly — `const std::string& k = std::string("temp");` — then read before the brace
- [x] Name it first — `std::string k{std::string("temp")};` — then read freely
- [ ] Return a const& to it from your function for the caller to read later
- [ ] Keep a view of it past the semicolon that built it
> explanation: Direct const& binding extends to the brace, and naming owns outright. Anything carried past the temporary's life dangles.
