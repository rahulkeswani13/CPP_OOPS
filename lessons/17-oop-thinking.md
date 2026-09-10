---
id: oop-thinking
title: "Values, objects, and encapsulation"
order: 5
revision: curriculum-v1
layout: interleaved
quiz_policy: objective-coverage
caps: extended
objectives:
  - Tell structs from classes; build objects with per-object state reached through members.
  - Read and trace member calls, const callers, and validation with this naming the current object.
  - Diagnose public state, mutating readers, reference leaks, overgrown classes, and type-versus-instance confusion.
  - Choose plain values, structs, or invariant-preserving classes; compose member objects; treat OOP as one design tool.
  - Build a validated inventory item and cart line; compare value-plus-free-functions with class designs.
---

## L1

### section: A struct and a class are one machine with different defaults

A `struct` and a `class` both bundle data with the actions that work on it. They differ in exactly one default: `struct` members start public (anyone may touch them) while `class` members start private (only the class's own functions may touch them). Say `public:` or `private:` out loud and the two spellings behave identically, so pick by intent: open bundle or guarded box.

```cpp
struct OpenItem {
    int price;  // public by default: anyone may assign
};
class GuardedItem {
    int price_;  // private by default: only members may assign
public:
    int price() const { return price_; }
};
```

**Sources:** [LearnCpp — classes and class members](https://www.learncpp.com/cpp-tutorial/classes-and-class-members/) · [LearnCpp — public vs private access specifiers](https://www.learncpp.com/cpp-tutorial/public-vs-private-access-specifiers/)

### quiz:mcq: Which line states the struct/class rule correctly?
@id: l1-struct-class-defaults
```cpp
struct OpenItem { int price; };
class GuardedItem { int price_; };
```
- [ ] A struct is slower than a class because it skips access checking.
- [x] A struct defaults to public members; a class defaults to private members.
- [ ] A class cannot hold functions, only a struct can.
> explanation: Same machine, different defaults; labels make them identical.

### section: An object is one live instance with its own member state

An object is one live instance of a class type with its own per-object member state; a class is the type, never a live instance. A member is a variable or function declared inside the class and reached through one object with a member call such as `desk.flip()`. Two objects of one class never share member variables: each carries its own values.

```cpp
class Lamp {
public:
    bool on{false};
    void flip() { on = !on; }
};
Lamp desk{};
Lamp floor{};
desk.flip();
```

`Lamp` is the blueprint; `desk` and `floor` are two separate objects. After `desk.flip()`, `desk.on` is true and `floor.on` is still false.

**Sources:** [LearnCpp — classes and class members](https://www.learncpp.com/cpp-tutorial/classes-and-class-members/) · [cppreference — classes](https://en.cppreference.com/w/cpp/language/classes)

### quiz:predict: What are `desk.on` and `floor.on` after these lines run?
@id: l1-per-object-state
```cpp
Lamp desk{};
Lamp floor{};
desk.flip();
desk.flip();
floor.flip();
```
- [ ] desk is on, floor is off, because the first flip wins.
- [x] desk is off, floor is on, because each object flips only its own state.
- [ ] Both are on, because objects of one class share member state.
> explanation: Two flips return desk to off; floor flips once to on.

### section: this is the current object's own address

Inside a member call, `this` is the current object's own address, naming per-object state when a plain name is ambiguous. The classic use is a parameter that shadows a member: `this->price_` means this object's member, while bare `price` means the parameter. After that one disambiguation, prefer plain member names.

```cpp
class Item {
    int price_{0};
public:
    void restock(int price_) { (void)price_; }  // shadows: assigns nothing
    void set_unchecked(int price) { this->price_ = price; }  // names the member
};
```

**Sources:** [LearnCpp — the hidden this pointer](https://www.learncpp.com/cpp-tutorial/the-hidden-this-pointer/) · [cppreference — this pointer](https://en.cppreference.com/w/cpp/language/this)

### quiz:predict: What does `show()` print for `a` after these lines?
@id: l1-this-names-object
```cpp
class Box {
    int n_{0};
public:
    void set_unchecked(int n) { this->n_ = n; }
    void show() const { std::cout << n_ << '\n'; }
};
Box a{};
Box b{};
a.set_unchecked(3);
```
- [ ] 0, because the parameter shadowed the member so nothing was stored.
- [x] 3, because this->n_ stored the value in a's own member.
- [ ] 3 for both a and b, because this points at the whole class.
> explanation: this names the caller a, so a.n_ becomes 3 and b is untouched.

### section: A const member function promises the compiler it will not mutate

A const member function is a member call the compiler checks for no mutation, callable on const objects; any mutating reader breaks this contract. Spell it with trailing `const` after the parameter list. Const objects may call only const members, so every reader that needs no writes earns the `const` suffix; writers stay non-const.

```cpp
class Item {
    int price_{0};
public:
    int price() const { return price_; }  // reader: const, callable on const Items
    void set_unchecked(int p) { price_ = p; }  // writer: non-const
};
void print(const Item& item) { std::cout << item.price() << '\n'; }  // borrows read-only
```

`const Item&` is a const reference borrow: it borrows read-only with no copy, and the compiler refuses writes through it.

**Sources:** [LearnCpp — const class objects and member functions](https://www.learncpp.com/cpp-tutorial/const-class-objects-and-member-functions/) · [cppreference — const-qualified member functions](https://en.cppreference.com/w/cpp/language/member_functions)

### quiz:mcq: Which declaration keeps the const promise?
@id: l1-const-member-promise
```cpp
class Item {
    int price_{0};
public:
    int price() const { return price_; }
};
```
- [ ] `int price() { return price_++; }` since readers may count their own calls.
- [x] `int price() const { return price_; }` since it changes no member state.
- [ ] `void price() const { price_ = 0; }` since const only affects callers.
> explanation: Trailing const is compiler-checked; the body must change nothing.

### section: An invariant is the validity promise every operation must keep

An invariant is the validity condition on member state that every public operation must leave intact. For Project B inventory items the frozen invariant is `price >= 0 && qty >= 0 && weight >= 0`; money stays a whole-unit `int` so no new numeric concepts sneak in. Guarded state goes private, each setter re-checks the promise, and an invalid update is rejected with the old state whole: return `false` and change nothing.

```cpp
class Item {
    int price_{0};
    int qty_{0};
public:
    int price() const { return price_; }
    int qty() const { return qty_; }
    bool set_price(int p) {
        if (p < 0) { return false; }  // rejected: state untouched
        price_ = p;
        return true;
    }
};
```

**Sources:** [LearnCpp — classes and class members](https://www.learncpp.com/cpp-tutorial/classes-and-class-members/) · [C++ Core Guidelines — class rules overview](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

### quiz:mcq: Why does `set_price` return `false` instead of storing `-3`?
@id: l1-invariant-rejects
```cpp
Item penny{};
bool ok = penny.set_price(-3);
```
- [ ] Because negative prices are slower to print than positive ones.
- [x] Because storing it would break the price >= 0 invariant the class promises.
- [ ] Because const member functions forbid all negative arguments.
> explanation: Every public operation must leave the invariant intact or refuse.

### section: Free functions do work that needs no privileged access

Prefer a free function when the work needs no privileged access or invariant control; a member function is for guarded state. Shipping math reads public numbers and applies fixed bands, so it lives outside the class in `namespace parcels` and callers spell `parcels::fee(6)`. The frozen bands: 0 for non-positive weights, 4 up to and including 5, 9 above; `express_fee` doubles the price.

```cpp
namespace parcels {
inline int fee(int weight) {
    if (weight <= 0) { return 0; }
    if (weight <= 5) { return 4; }
    return 9;
}
inline int express_fee(int weight) { return 2 * fee(weight); }
}
```

**Sources:** [LearnCpp — introduction to object-oriented programming](https://www.learncpp.com/cpp-tutorial/introduction-to-object-oriented-programming/) · [LearnCpp — user-defined namespaces and the scope resolution operator](https://www.learncpp.com/cpp-tutorial/user-defined-namespaces-and-the-scope-resolution-operator/)

### quiz:mcq: Where should the shipping-fee function live?
@id: l1-free-vs-member
```cpp
namespace parcels {
inline int fee(int weight) { /* fixed bands */ }
}
```
- [x] As a free function, because fee math needs no private access or guarded state.
- [ ] As a member of Item, because every operation on an item must be a member.
- [ ] As a member of Lamp, because shipping and lamps are both objects.
> explanation: No privileged access needed, so a free function is the honest shape.

## L2

### section: Trace independent objects one member call at a time

Trace each object separately: a member call touches only its caller's state. Walk the frozen cart fixtures, two rows of plain values: `{"BOOK", "paperback", 12, 2, 2}` and `{"MUG", "mug", 8, 6, 1}`. Cover the value, guess the member, then check by running.

```cpp
Lamp desk{};
Lamp floor{};
desk.flip();
floor.flip();
desk.flip();
// desk.on == false, floor.on == true
```

**Sources:** [LearnCpp — classes and class members](https://www.learncpp.com/cpp-tutorial/classes-and-class-members/) · [cppreference — classes](https://en.cppreference.com/w/cpp/language/classes)

### quiz:predict: What is `left.qty()` after this withdrawal sequence?
@id: l2-independent-objects
```cpp
Item left{};
Item right{};
left.set_price(12);
right.set_price(8);
left.set_price(20);
```
- [ ] 8, because the last write wins across all objects.
- [x] 20, because each set_price touches only its own caller.
- [ ] 12, because the first write to a member sticks.
> explanation: left holds 20, right holds 8; callers never cross.

### section: Trace const callers against the const boundary

A const object (or const reference borrow) may call only const members; a writer call on one is a compile error, not a runtime surprise. When tracing, mark every caller const or not first, then admit only const calls on const callers. The compiler is the enforcer: a rejected line never runs.

```cpp
void print(const Item& item) {
    std::cout << item.price() << '\n';  // fine: price() is const
    // item.set_price(5);  // would not compile: writer on a const caller
}
```

**Sources:** [LearnCpp — const class objects and member functions](https://www.learncpp.com/cpp-tutorial/const-class-objects-and-member-functions/) · [cppreference — const-qualified member functions](https://en.cppreference.com/w/cpp/language/member_functions)

### quiz:bugspot: Which line fails to compile, and why?
@id: l2-const-caller-rejected
```cpp
void audit(const Item& item) {
    int p = item.price();  // line A
    item.set_price(9);     // line B
}
```
- [ ] Line A, because reading through a const borrow still copies state.
- [x] Line B, because a non-const writer cannot run on a const caller.
- [ ] Neither, because const only documents intent for readers.
> explanation: Const callers admit const members only; the writer is rejected.

### section: Trace validation as state transitions that keep the promise

Validation turns each update into a guarded transition: check first, change only on success. Trace `set_price(-3)` on a 12-priced item as two facts, not one: the return is `false` AND the member still holds 12. An invalid update must leave the old state whole, which the trace below pins down.

```cpp
Item penny{};
penny.set_price(12);
bool ok = penny.set_price(-3);
// ok == false, penny.price() == 12
```

**Sources:** [LearnCpp — classes and class members](https://www.learncpp.com/cpp-tutorial/classes-and-class-members/) · [C++ Core Guidelines — class rules overview](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

### quiz:predict: What holds after the rejected update?
@id: l2-rejected-update-keeps-state
```cpp
Item penny{};
penny.set_price(12);
bool ok = penny.set_price(-3);
```
- [ ] ok is true and price is -3, because the last write always lands.
- [x] ok is false and price is still 12, because rejection changes nothing.
- [ ] ok is false and price is 0, because rejection resets the member.
> explanation: Reject means refuse: return false, keep the old state whole.

### section: Trace the frozen cart line across the fee boundaries

A cart line total is `price * qty + parcels::fee(weight)`, traced on the frozen fixtures at boundary weights 0, 5, and 6. BOOK (price 12, weight 2, qty 2) totals 24 + 4 = 28; MUG (price 8, weight 6, qty 1) totals 8 + 9 = 17. Both the value shape and the class shape must agree on these numbers.

```cpp
int book_line = 12 * 2 + parcels::fee(2);  // 24 + 4 == 28
int mug_line = 8 * 1 + parcels::fee(6);    // 8 + 9 == 17
int mug_express = 8 * 1 + parcels::express_fee(6);  // 8 + 18 == 26
```

**Sources:** [LearnCpp — user-defined namespaces and the scope resolution operator](https://www.learncpp.com/cpp-tutorial/user-defined-namespaces-and-the-scope-resolution-operator/) · [LearnCpp — introduction to object-oriented programming](https://www.learncpp.com/cpp-tutorial/introduction-to-object-oriented-programming/)

### quiz:predict: What are `book_line` and `mug_line`?
@id: l2-line-total
```cpp
int book_line = 12 * 2 + parcels::fee(2);
int mug_line = 8 * 1 + parcels::fee(6);
```
- [ ] 24 and 8, because shipping is added only at checkout.
- [x] 28 and 17, because weight 2 costs 4 and weight 6 costs 9.
- [ ] 28 and 26, because weight 6 doubles the middle band.
> explanation: fee(2) is 4, fee(6) is 9; doubling is express only.

## L3

### section: Diagnose public state that lets outsiders break the promise

Public data lets any client assign any value, so the invariant survives only by politeness. `item.price = -5` compiles, the promise `price >= 0` dies silently, and every later total lies. The repair is structural, not moral: make the state private and route every write through a validating setter.

```cpp
struct LooseItem { int price; };  // anyone may assign
LooseItem loose{12};
loose.price = -5;  // compiles: invariant broken, nobody told
```

**Sources:** [LearnCpp — public vs private access specifiers](https://www.learncpp.com/cpp-tutorial/public-vs-private-access-specifiers/) · [cppreference — member access](https://en.cppreference.com/w/cpp/language/access)

### quiz:bugspot: Where does the invariant die?
@id: l3-public-state-breaks
```cpp
struct LooseItem { int price; };
LooseItem loose{12};
loose.price = -5;
int total = loose.price * 2;
```
- [ ] In the multiplication, because totals must clamp negatives themselves.
- [x] In the direct assignment, because public state admits values no setter checked.
- [ ] Nowhere, because -5 is a valid price until someone prints it.
> explanation: Public members bypass validation, so the break is silent at the write.

### section: Diagnose readers that secretly mutate

A reader without trailing `const` cannot run on const callers, and worse, a reader that mutates (counting calls, caching into members, decrementing stock "for audit") breaks the const-member-function contract: callers trusted it to only look. If a reader changes meaningful state, it is a writer wearing a reader's name; rename it or split it.

```cpp
class Item {
    int qty_{4};
public:
    int qty() {  // missing const: refuses const callers
        int seen = qty_;
        qty_ = qty_ - 0;  // harmless here, but the door is open
        return seen;
    }
};
```

**Sources:** [LearnCpp — const class objects and member functions](https://www.learncpp.com/cpp-tutorial/const-class-objects-and-member-functions/) · [cppreference — const-qualified member functions](https://en.cppreference.com/w/cpp/language/member_functions)

### quiz:bugspot: What is wrong with this reader?
@id: l3-mutating-reader
```cpp
class Item {
    int qty_{4};
public:
    int take_one() { qty_ = qty_ - 1; return qty_; }
};
void audit(const Item& item) { int q = item.qty(); }
```
- [ ] Nothing: audit calls a different function than the one shown.
- [x] Two defects: the only reader mutates, and no const reader exists for const callers.
- [ ] Only the name is wrong: renaming take_one to qty fixes const callers too.
> explanation: A mutating reader breaks the no-mutation promise; const callers need a real const reader.

### section: Diagnose getters that leak the member itself

A getter returning a non-const reference hands out the member itself, not a copy: `item.name() = ""` rewrites private state behind the class's back, and any invariant on that member dies. Return by value for small state or by const reference borrow for big read-only views; never hand out a writable alias to guarded state.

```cpp
class Item {
    std::string name_{"mug"};
public:
    std::string& name() { return name_; }  // leaks the member
};
Item mug{};
mug.name() = "";  // private state rewritten through the alias
```

**Sources:** [LearnCpp — classes and class members](https://www.learncpp.com/cpp-tutorial/classes-and-class-members/) · [cppreference — reference declaration](https://en.cppreference.com/w/cpp/language/reference)

### quiz:bugspot: How does the leak break encapsulation?
@id: l3-reference-leak
```cpp
Item mug{};
mug.name() = "";
```
- [ ] It does not: assignment through a getter still runs validation.
- [x] It rewrites the private member directly, skipping every check the class owns.
- [ ] It only breaks if the string is long, because short strings copy anyway.
> explanation: A non-const reference is the member itself, so writes bypass the class.

### section: Diagnose the overgrown class that does every job

An overgrown class swallows jobs that belong elsewhere: pricing, shipping bands, receipt printing, and file saving in one cart. Each extra job is a reason to change, so one requirement edit ripples through all of them. The repair is subtraction: keep what guards the invariant, move the rest to free functions or their own small types. File saving additionally needs streams, a later topic, so it leaves first.

```cpp
class Cart {  // prices lines, applies fees, prints receipts, saves files
public:
    int total();
    void print_receipt();
    void save_to_file();  // needs streams: not this topic's vocabulary
};
```

**Sources:** [LearnCpp — introduction to object-oriented programming](https://www.learncpp.com/cpp-tutorial/introduction-to-object-oriented-programming/) · [LearnCpp — classes and class members](https://www.learncpp.com/cpp-tutorial/classes-and-class-members/)

### quiz:mcq: Which responsibility should leave the cart first?
@id: l3-overgrown-class
```cpp
class Cart {
public:
    int total();
    void print_receipt();
    void save_to_file();
};
```
- [ ] Line totaling, because arithmetic never belongs inside a class.
- [x] File saving, because persistence is a separate job needing later vocabulary.
- [ ] Nothing: one class per shop keeps every operation in a single place.
> explanation: Cohesion means one reason to change; saving is a different job entirely.

### section: Diagnose type-versus-instance confusion

A class is a type, never a live instance: `Item::price` names no object, so there is no member state to read. Only an object such as `penny` carries values. When a diagnostic mentions "the price", always ask whose: the type has members, exactly one object has values.

```cpp
Item penny{};
penny.set_price(12);
// Item::price  // no object: nothing to read
int p = penny.price();  // one object: one value
```

**Sources:** [LearnCpp — classes and class members](https://www.learncpp.com/cpp-tutorial/classes-and-class-members/) · [cppreference — classes](https://en.cppreference.com/w/cpp/language/classes)

### quiz:bugspot: Why does the flagged line fail to compile?
@id: l3-class-is-type
```cpp
Item penny{};
penny.set_price(12);
int p = Item::price;
```
- [ ] Because price is private, and private members are invisible everywhere.
- [x] Because no object is named, and member state exists only on an object.
- [ ] Because set_price was not marked const, so no reads are allowed yet.
> explanation: The type describes members; only an object like penny holds values.

## L4

### section: Reason about values, structs, and guarded classes

Choose the weakest shape that holds: plain values for one-off numbers, a struct when fields vary independently with no promise between them, an invariant-preserving class when a rule must survive every update. The frozen fixtures are a struct (`ItemValue`: five fields, no cross-rule); the validated item is a class (the non-negativity promise). Cost test: could a stranger's assignment break something later code assumes? If yes, guard it.

```cpp
struct ItemValue {  // fields vary independently: no promise to keep
    std::string sku;
    std::string name;
    int price;
    int weight;
    int qty;
};
```

**Sources:** [LearnCpp — introduction to object-oriented programming](https://www.learncpp.com/cpp-tutorial/introduction-to-object-oriented-programming/) · [C++ Core Guidelines — class rules overview](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

### quiz:scenario: Pick the honest shape for each inventory need
@id: l4-choose-shape
```cpp
struct ItemValue { std::string sku; int price; int weight; int qty; };
class Item { /* private price/qty/weight, validating setters */ };
```
- [ ] Class for everything, because more encapsulation is always better design.
- [x] Struct for the frozen fixture rows, class for stock levels that must stay valid.
- [ ] Plain ints everywhere, because shapes only slow down small programs.
> explanation: Fixture rows carry no promise; live stock levels do, so they get the guard.

### section: Reason about composition as a member object

Composition is a member object owned by value inside another object, constructed and destroyed with its owner. A cart line owns its item by value: `CartLine` holds an `Item`, so the line and its item live and die together with no lifetime paperwork. Prefer this over aliases into outside objects, which can dangle.

```cpp
class CartLine {
    Item line_{};
    int qty_{0};
public:
    bool set_line(const Item& item, int qty);
    int line_total() const;  // item price * qty + parcels::fee(weight)
};
```

**Sources:** [LearnCpp — classes and class members](https://www.learncpp.com/cpp-tutorial/classes-and-class-members/) · [cppreference — classes](https://en.cppreference.com/w/cpp/language/classes)

### quiz:predict: What does the composed line total?
@id: l4-composition-owns
```cpp
Item book{};
book.set_price(12);
CartLine line{};
line.set_line(book, 2);
int t = line.line_total();
```
- [ ] 24, because the owned item contributes only its price times quantity.
- [x] 28, because the line adds the weight-2 shipping fee of 4 to 24.
- [ ] 26, because composed members attract the express surcharge.
> explanation: 12 times 2 plus parcels::fee(2) is 24 + 4; ownership changes no math.

### section: Reason about OOP as one design tool among several

OOP is one design tool, not the design: when no invariant needs guarding and no variation needs naming, a free function over plain values beats a class. Fee bands, line math, and fixture comparisons stay free; the class appears exactly where the non-negativity promise lives. A switch or free function is not a defect for lacking objects.

```cpp
int line_value(const ItemValue& row) {  // no guarded state: free function wins
    return row.price * row.qty + parcels::fee(row.weight);
}
```

**Sources:** [LearnCpp — introduction to object-oriented programming](https://www.learncpp.com/cpp-tutorial/introduction-to-object-oriented-programming/) · [LearnCpp — user-defined namespaces and the scope resolution operator](https://www.learncpp.com/cpp-tutorial/user-defined-namespaces-and-the-scope-resolution-operator/)

### quiz:scenario: A teammate wraps `fee` in a class with no state. Your call?
@id: l4-oop-one-tool
```cpp
class FeeCalc {
public:
    int fee(int weight);  // uses no member state at all
};
```
- [ ] Keep it: every function deserves an object, or the design is not OOP.
- [x] Replace it with the free function, because a stateless class guards nothing.
- [ ] Split it: one class per fee band, so each band owns its own object.
> explanation: No invariant and no variation means the class adds ceremony, not safety.

### section: Defend the public API and prove the invariant survives

Exit evidence for this topic has two halves: justify the public API (each member earns its place by guarding or reading guarded state) and prove invalid updates leave the invariant intact (a failing update returns `false` with state unchanged, shown by a run, not by assertion). Walk the checklist in order before calling the design done.

**Sources:** [LearnCpp — public vs private access specifiers](https://www.learncpp.com/cpp-tutorial/public-vs-private-access-specifiers/) · [C++ Core Guidelines — class rules overview](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

### quiz:ordering: Put the API defense in order
@id: l4-api-checklist
1. Write the invariant in one sentence a stranger could test.
2. Make every field the invariant mentions private.
3. Route each write through a setter that returns false on invalid input.
4. Show a rejected update leaving the old state whole by running it.
> explanation: Promise first, then guard, then prove rejection preserves state.
