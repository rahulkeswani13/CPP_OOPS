---
id: solid-patterns
title: "Design composition, patterns, and testable boundaries"
order: 18
revision: curriculum-v1
layout: interleaved
quiz_policy: objective-coverage
caps: extended
objectives:
  - Name responsibility, injection, substitution, and small interfaces, and use pattern names only after a concrete need.
  - Trace injected implementations, factory choices, and subscription lifetimes by hand.
  - Diagnose god classes, speculative abstractions, singleton coupling, and substitution failures.
  - Compare functions, values, templates, and virtual interfaces, and refuse inheritance used only for reuse.
  - Refactor project D with a test double and defend the simplest adequate design.
---

## L1

### section: One component, one reason to change

Cohesion plus responsibility is the rule that one component owns one reason to change: pricing rules live in one place, storage choices in another, output formatting in a third. A class that prices parcels, stores the rows, and prints the report has three reasons to change, so every fix risks the other two jobs. Split it so each piece can change alone.

```cpp
#include <iostream>

namespace parcels {

int fee(int weight) {
    if (weight <= 0) { return 0; }
    else if (weight <= 5) { return 4; }
    else { return 9; }
}

struct Pricer { int price(int w) { return fee(w); } };
struct Reporter { void show(int c) { std::cout << c << '\n'; } };

}

int main() {
    parcels::Pricer price;
    parcels::Reporter out;
    out.show(price.price(5));
}
```

Pricing the middle-band boundary prints 4. `Pricer` knows bands; `Reporter` knows output; neither reaches into the other.

**Sources:** [SOLID principles](https://en.wikipedia.org/wiki/SOLID) · [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

### quiz:mcq: A parcel class prices, stores, and prints. What does responsibility say about it?
@id: l1-one-reason-to-change
- [x] It owns three reasons to change, so split it into three pieces
- [ ] It is efficient, because one class does everything in one place
- [ ] It needs more member functions before it can be judged
- [ ] It must never talk to any other class again
> explanation: Each reason to change is a future edit; shared classes spread every fix.

### section: Hand the implementation in from outside

Dependency injection means handing implementations in from outside so creation choices and subscription lifetimes stay visible and testable. A report tool that builds its own concrete storage hides that choice; the same tool taking a `Storage&` parameter lets the caller pick either implementation and lets a test hand in a recording double. The parameter list advertises what the tool needs.

```cpp
#include <iostream>
#include <string>
#include <vector>

namespace parcels {

int fee(int weight) {
    if (weight <= 0) { return 0; }
    else if (weight <= 5) { return 4; }
    else { return 9; }
}

struct Record { int weight; int charge; };

class Storage {
public:
    virtual ~Storage() = default;
    virtual void put(Record r) = 0;
    virtual int count() const = 0;
};

class ListStorage : public Storage {
public:
    void put(Record r) override { rows_.push_back(r); }
    int count() const override { return static_cast<int>(rows_.size()); }
private:
    std::vector<Record> rows_;
};

class TallyStorage : public Storage {
public:
    void put(Record r) override { stored_ = stored_ + 1; total_ = total_ + r.charge; }
    int count() const override { return stored_; }
private:
    int stored_{0};
    int total_{0};
};

int store_report(Storage& db, int weight) {
    int charge{fee(weight)};
    db.put(Record{weight, charge});
    return charge;
};

}

int main() {
    parcels::ListStorage rows;
    parcels::TallyStorage tally;
    std::cout << parcels::store_report(rows, 6) << '\n';
    std::cout << parcels::store_report(tally, 6) << '\n';
    std::cout << rows.count() << '\n';
    std::cout << tally.count() << '\n';
}
```

Both calls price weight 6 at 9, and each storage counts its own single row, so this prints 9, 9, 1, 1. The caller chose both implementations; `store_report` never names either one. (`virtual` dispatch and `override` arrive from topic 14; here they only route the call.)

**Sources:** [cppreference — virtual functions](https://en.cppreference.com/w/cpp/language/virtual) · [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

### quiz:mcq: `store_report` takes a `Storage&` instead of building a `ListStorage`. What did that buy?
@id: l1-injection-buys-what
- [x] Callers pick the implementation, and tests can hand in a double
- [ ] The function now runs faster, because references skip dispatch
- [ ] Only one storage implementation can ever exist again
- [ ] The function no longer needs any caller at all
> explanation: Injection moves the creation choice to the caller, where tests can see it.

### section: Substitutes must behave, and interfaces must stay small

A substitution contract says a derived object must behave wherever its base is expected, not merely compile there (topic 14 substitutability, applied here to design). Interface segregation says keep interfaces small and focused, so a test double implements two functions instead of twenty. `Storage` above has exactly two: `put` and `count`. Auditing helpers live outside it, so nothing is forced to implement what it never uses.

```cpp
#include <iostream>
#include <vector>

namespace parcels {

int fee(int weight) {
    if (weight <= 0) { return 0; }
    else if (weight <= 5) { return 4; }
    else { return 9; }
}

struct Record { int weight; int charge; };

class Storage {
public:
    virtual ~Storage() = default;
    virtual void put(Record r) = 0;
    virtual int count() const = 0;
};

class ListStorage : public Storage {
public:
    void put(Record r) override { rows_.push_back(r); }
    int count() const override { return static_cast<int>(rows_.size()); }
private:
    std::vector<Record> rows_;
};

class TallyStorage : public Storage {
public:
    void put(Record r) override { stored_ = stored_ + 1; (void)r; }
    int count() const override { return stored_; }
private:
    int stored_{0};
};

int store_report(Storage& db, int weight) {
    int charge{fee(weight)};
    db.put(Record{weight, charge});
    return charge;
};

int total_two(Storage& db) {
    store_report(db, 5);
    store_report(db, 6);
    return db.count();
}

}

int main() {
    parcels::ListStorage rows;
    parcels::TallyStorage tally;
    std::cout << parcels::total_two(rows) << '\n';
    std::cout << parcels::total_two(tally) << '\n';
}
```

Both implementations honor the same contract, so one shared behavioral check covers both, printing 2 and 2.

**Sources:** [SOLID principles](https://en.wikipedia.org/wiki/SOLID) · [cppreference — virtual functions](https://en.cppreference.com/w/cpp/language/virtual)

### quiz:mcq: One behavioral check covers both storages. What makes that possible?
@id: l1-contract-covers-both
- [x] Both honor the same small contract, so the check tests behavior, not type
- [ ] Both classes have identical private members underneath
- [ ] Virtual calls are free, so checks run twice as fast
- [ ] The check uses no storage object at all
> explanation: A shared contract means one test proves the behavior every implementation owes.

### section: Heuristics guide; they never legislate

Open/closed plus dependency inversion as heuristics says prefer designs that accept new behavior without rewriting old code and that point dependencies toward stable contracts. They are contextual guides, never absolute laws: a switch or free function is not inherently a design defect. Three frozen fee bands in one free function need no interface, no hierarchy, and no pattern; adding virtual dispatch there would be ceremony with no customer.

```cpp
#include <iostream>

namespace parcels {

int fee(int weight) {
    if (weight <= 0) { return 0; }
    else if (weight <= 5) { return 4; }
    else { return 9; }
}

}

int main() {
    std::cout << parcels::fee(0) << '\n';
    std::cout << parcels::fee(5) << '\n';
    std::cout << parcels::fee(6) << '\n';
}
```

The boundary weights print 0, 4, 9. No caller varies the band table at run time, so the plain `if` chain is the whole design, and it stays open to a band change by editing one function.

**Sources:** [SOLID principles](https://en.wikipedia.org/wiki/SOLID) · [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

### quiz:mcq: The three-band fee table is a plain `if` chain. Why is that acceptable?
@id: l1-switch-not-a-defect
- [x] The band set is closed and stable, so a free function is the simplest adequate design
- [ ] Switches and if chains are always better than interfaces
- [ ] Fee bands can never change, so design no longer matters
- [ ] Virtual dispatch is unavailable for numeric code
> explanation: Heuristics serve the change at hand; a stable closed set needs no variation machinery.

### section: Pattern names come after the need

Strategy, factory, and observer after need means pattern names are applied only once the concrete variation, creation, or subscription problem already exists. Two storages varying behind one interface earn the word strategy; one creation choice with callers that must not name concrete types earns a factory function; parcel-ready notifications with subscribe and unsubscribe earn an observer. Name the need first, then spend the name.

```cpp
#include <iostream>
#include <memory>
#include <vector>

namespace parcels {

int fee(int weight) {
    if (weight <= 0) { return 0; }
    else if (weight <= 5) { return 4; }
    else { return 9; }
}

struct Record { int weight; int charge; };

class Storage {
public:
    virtual ~Storage() = default;
    virtual void put(Record r) = 0;
    virtual int count() const = 0;
};

class ListStorage : public Storage {
public:
    void put(Record r) override { rows_.push_back(r); }
    int count() const override { return static_cast<int>(rows_.size()); }
private:
    std::vector<Record> rows_;
};

class TallyStorage : public Storage {
public:
    void put(Record r) override { stored_ = stored_ + 1; (void)r; }
    int count() const override { return stored_; }
private:
    int stored_{0};
};

int store_report(Storage& db, int weight) {
    int charge{fee(weight)};
    db.put(Record{weight, charge});
    return charge;
};

std::unique_ptr<Storage> make_storage(bool keep_rows) {
    if (keep_rows) { return std::make_unique<ListStorage>(); }
    return std::make_unique<TallyStorage>();
}

}

int main() {
    auto db = parcels::make_storage(true);
    db->put(parcels::Record{6, 9});
    std::cout << db->count() << '\n';
    auto tally = parcels::make_storage(false);
    parcels::store_report(*tally, 5);
    std::cout << tally->count() << '\n';
}
```

The factory hides which concrete type each caller gets, and both paths count their single row, printing 1 and 1. (`unique_ptr` ownership arrives from topic 11; here it only carries the creation answer home.)

**Sources:** [Refactoring.Guru — Factory Method](https://refactoring.guru/design-patterns/factory-method) · [Refactoring.Guru — Strategy](https://refactoring.guru/design-patterns/strategy)

### quiz:matching: Match each pattern name to the concrete need that earns it
@id: l1-pattern-needs
- strategy => interchangeable behaviors behind one interface
- factory => a creation choice callers must not name concretely
- observer => subscribe and unsubscribe to later updates
- heuristic => a contextual guide, never an absolute law
> Pattern names label needs the design already has; they never justify machinery alone.

## L2

### section: Trace which implementation actually runs

An injected call site runs the implementation the caller handed in, chosen per object, not per function. Read `store_report(rows, 5)` as "price 5, hand the record to rows": which `put` body executes depends on the argument's live type at that line. Trace each call with its own argument; totals follow per object.

```cpp
#include <iostream>
#include <vector>

namespace parcels {

int fee(int weight) {
    if (weight <= 0) { return 0; }
    else if (weight <= 5) { return 4; }
    else { return 9; }
}

struct Record { int weight; int charge; };

class Storage {
public:
    virtual ~Storage() = default;
    virtual void put(Record r) = 0;
    virtual int count() const = 0;
};

class ListStorage : public Storage {
public:
    void put(Record r) override { rows_.push_back(r); }
    int count() const override { return static_cast<int>(rows_.size()); }
private:
    std::vector<Record> rows_;
};

class TallyStorage : public Storage {
public:
    void put(Record r) override { stored_ = stored_ + 1; (void)r; }
    int count() const override { return stored_; }
private:
    int stored_{0};
};

int store_report(Storage& db, int weight) {
    int charge{fee(weight)};
    db.put(Record{weight, charge});
    return charge;
};

}

int main() {
    parcels::ListStorage rows;
    parcels::TallyStorage tally;
    parcels::store_report(rows, 5);
    parcels::store_report(rows, 6);
    parcels::store_report(tally, 6);
    std::cout << rows.count() << '\n';
    std::cout << tally.count() << '\n';
}
```

Rows collects two records, the tally one, so this prints 2 and 1.

**Sources:** [cppreference — virtual functions](https://en.cppreference.com/w/cpp/language/virtual) · [LearnCpp — virtual functions](https://www.learncpp.com/cpp-tutorial/virtual-functions/)

### quiz:predict: What does the trace above print?
@id: l2-injected-trace
```cpp
parcels::ListStorage rows;
parcels::TallyStorage tally;
parcels::store_report(rows, 5);
parcels::store_report(rows, 6);
parcels::store_report(tally, 6);
std::cout << rows.count() << '\n';
std::cout << tally.count() << '\n';
```
- [ ] 1 and 1, because every call stores into both objects
- [x] 2 and 1, because rows takes two records and the tally takes one
- [ ] 3 and 0, because all three records land in the first object named
> explanation: Each call stores into its own argument only; count each object separately.

### section: Trace creation answers and subscription lifetimes

A factory answer is fixed at the creation line: `make_storage(false)` means every later call on that handle runs the tally body, even though the handle type never names it. An observer registry only notifies current subscribers: `unsubscribe` removes the address, so a later `publish` must leave that slot untouched. Trace the address list, not the intent: whoever is still listed gets written.

```cpp
#include <iostream>
#include <string>
#include <vector>

namespace parcels {

class Board {
public:
    void subscribe(std::string* slot) { slots_.push_back(slot); }
    void unsubscribe(std::string* slot) {
        for (auto it = slots_.begin(); it != slots_.end(); ++it) {
            if (*it == slot) { slots_.erase(it); break; }
        }
    }
    void publish(const std::string& msg) {
        for (auto* s : slots_) { if (s != nullptr) { *s = msg; } }
    }
private:
    std::vector<std::string*> slots_;
};

}

int main() {
    parcels::Board board;
    std::string inbox_a{"-"};
    std::string inbox_b{"-"};
    board.subscribe(&inbox_a);
    board.subscribe(&inbox_b);
    board.unsubscribe(&inbox_b);
    board.publish("ready");
    std::cout << inbox_a << '\n';
    std::cout << inbox_b << '\n';
}
```

Only the first inbox is still listed at publish time, so this prints `ready` and `-`. The slots borrow their strings (topic 03 addresses): both inboxes outlive the board, which is the documented lifetime this registry needs.

**Sources:** [Refactoring.Guru — Observer](https://refactoring.guru/design-patterns/observer) · [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

### quiz:predict: What does the subscription trace above print?
@id: l2-subscription-trace
```cpp
board.subscribe(&inbox_a);
board.subscribe(&inbox_b);
board.unsubscribe(&inbox_b);
board.publish("ready");
std::cout << inbox_a << '\n';
std::cout << inbox_b << '\n';
```
- [ ] `ready` and `ready`, because publish reaches everyone ever subscribed
- [x] `ready` and `-`, because the second inbox left before publishing
- [ ] `-` and `-`, because unsubscribe clears the whole list
> explanation: Publish walks the current list only; removed addresses are never written.

## L3

### section: God classes, guesses, and the one global captain

A god class does three jobs behind one name, so pricing, storage, and output changes all collide in it. A speculative abstraction is machinery for a variation nobody has: a formatter hierarchy with one implementation, a registry with one customer. Global singleton coupling is the quietest of the three: a function that reads its configuration from one shared instance answers to hidden input no caller can see and no test can replace. All three share one symptom: the code compiles, the output looks right, and the next change still hurts.

```cpp
#include <iostream>
#include <vector>

namespace parcels {

int fee(int weight) {
    if (weight <= 0) { return 0; }
    else if (weight <= 5) { return 4; }
    else { return 9; }
}

struct Record { int weight; int charge; };

class Shop {
public:
    int checkout(int weight) {
        int charge{fee(weight)};
        rows_.push_back(Record{weight, charge});
        std::cout << charge << '\n';
        return charge;
    }
    int count() const { return static_cast<int>(rows_.size()); }
private:
    std::vector<Record> rows_;
};

}

int main() {
    parcels::Shop shop;
    shop.checkout(6);
    std::cout << shop.count() << '\n';
}
```

Weight 6 prices at 9 and the shop holds one row, printing 9 and 1. Correct output, three jobs: a band change, a storage change, and a format change all edit this one class. The split design from L1 prints the same 9 and 1 with each job in its own piece.

**Sources:** [SOLID principles](https://en.wikipedia.org/wiki/SOLID) · [Refactoring.Guru — Singleton](https://refactoring.guru/design-patterns/singleton)

### quiz:bugspot: The shop above prints the right answer. Which statement identifies the real defect?
@id: l3-god-class-defect
```cpp
parcels::Shop shop;
shop.checkout(6);
std::cout << shop.count() << '\n';
```
- [ ] The output is wrong: weight 6 must print 4, not 9
- [x] One class owns pricing, storage, and output, so three unrelated changes collide in it
- [ ] The program leaks its rows, because nothing deletes the vector
- [ ] Virtual dispatch is missing, so the code cannot compile
> explanation: Right output with three reasons to change is still a god class; split by job.

### section: A substitute that misbehaves is broken, however well it compiles

Behavioral substitution failures compile as substitutes and then break the promise: a storage whose `count` reports zero after a successful `put` lies to every caller that trusted the base contract. The compiler checks signatures; only tracing and tests check behavior. Treat every new implementation as guilty until one shared behavioral check runs green against it.

```cpp
#include <iostream>
#include <vector>

namespace parcels {

int fee(int weight) {
    if (weight <= 0) { return 0; }
    else if (weight <= 5) { return 4; }
    else { return 9; }
}

struct Record { int weight; int charge; };

class Storage {
public:
    virtual ~Storage() = default;
    virtual void put(Record r) = 0;
    virtual int count() const = 0;
};

class QuietStorage : public Storage {
public:
    void put(Record /*r*/) override { dropped_ = dropped_ + 1; }
    int count() const override { return 0; }
    int dropped() const { return dropped_; }
private:
    int dropped_{0};
};

int store_report(Storage& db, int weight) {
    int charge{fee(weight)};
    db.put(Record{weight, charge});
    return charge;
};

}

int main() {
    parcels::QuietStorage quiet;
    parcels::store_report(quiet, 6);
    std::cout << quiet.count() << '\n';
    std::cout << quiet.dropped() << '\n';
}
```

One record arrives, the count still claims zero, printing 0 and 1. The honest `ListStorage` control prints 1 for the same call sequence: same signature, kept promise.

**Sources:** [SOLID principles](https://en.wikipedia.org/wiki/SOLID) · [cppreference — virtual functions](https://en.cppreference.com/w/cpp/language/virtual)

### quiz:bugspot: One record was stored, yet the count prints 0. Which statement identifies the defect?
@id: l3-substitution-defect
```cpp
parcels::QuietStorage quiet;
parcels::store_report(quiet, 6);
std::cout << quiet.count() << '\n';
```
- [ ] The call fails to compile, because the signatures do not match
- [ ] The record is lost in transit, because references cannot carry structs
- [x] The override breaks the base promise: stored records must be counted
- [ ] The counter overflows, because one record exceeds its range
> explanation: Substitutability is behavioral; a compiling override can still lie to its callers.

## L4

### section: Functions, values, templates, or virtual interfaces

One variation need, four mechanisms. A value plus a free function (an enum tag with a switch) fits a closed set the program never extends at run time. A virtual interface fits implementations that vary per object and must stay testable through doubles. A function template (topic 16) fits one generic operation over many types decided at compile time, with its definition visible in a header. Compare on the need: who varies, when is it chosen, and who tests it.

```cpp
#include <iostream>
#include <vector>

namespace parcels {

int fee(int weight) {
    if (weight <= 0) { return 0; }
    else if (weight <= 5) { return 4; }
    else { return 9; }
}

struct Record { int weight; int charge; };

class Storage {
public:
    virtual ~Storage() = default;
    virtual void put(Record r) = 0;
    virtual int count() const = 0;
};

class ListStorage : public Storage {
public:
    void put(Record r) override { rows_.push_back(r); }
    int count() const override { return static_cast<int>(rows_.size()); }
private:
    std::vector<Record> rows_;
};

int store_report(Storage& db, int weight) {
    int charge{fee(weight)};
    db.put(Record{weight, charge});
    return charge;
};

template <typename Db>
int total_fees(Db& db, int first, int second) {
    return store_report(db, first) + store_report(db, second);
}

}

int main() {
    parcels::ListStorage rows;
    std::cout << parcels::total_fees(rows, 5, 6) << '\n';
    std::cout << rows.count() << '\n';
}
```

Weights 5 and 6 price 4 and 9, so the generic operation prints 13 and the storage counts 2. Same answer a virtual call would give; the template resolves the type at compile time instead, which is why its body must be visible where it is used.

**Sources:** [LearnCpp — virtual functions](https://www.learncpp.com/cpp-tutorial/virtual-functions/) · [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

### quiz:scenario: Two parcel storages vary per depot and tests need a recording double. Which mechanism fits, and why?
@id: l4-mechanism-choice
- [x] A virtual interface: the choice is per object at run time and doubles plug in
- [ ] An enum tag plus a switch in every caller: it keeps all choices visible
- [ ] A template over both types: it removes the need for any shared contract
- [ ] A global registry of storages: it avoids threading parameters through callers
> explanation: Per-object run-time variation plus test doubles is the virtual-interface need.

### section: Never inherit just to borrow code

Avoid inheritance solely for code reuse: public inheritance promises that every derived object behaves as its base (topic 14 substitutability), and borrowing a vector through a base class advertises a promise nobody asked for. A tally that derives from list storage to reuse its rows inherits listing behavior its callers never wanted and its tests never check. Reuse by composition (a member object, topic 05) or by a shared free function; reserve inheritance for genuine variation behind a small contract.

```cpp
#include <iostream>
#include <vector>

namespace parcels {

struct Record { int weight; int charge; };

struct RowLog {
    void append(Record r) { rows_.push_back(r); }
    int size() const { return static_cast<int>(rows_.size()); }
private:
    std::vector<Record> rows_;
};

class Tally {
public:
    void put(Record r) { log_.append(r); total_ = total_ + r.charge; }
    int count() const { return log_.size(); }
    int total() const { return total_; }
private:
    RowLog log_;
    int total_{0};
};

}

int main() {
    parcels::Tally tally;
    tally.put(parcels::Record{5, 4});
    tally.put(parcels::Record{6, 9});
    std::cout << tally.count() << '\n';
    std::cout << tally.total() << '\n';
}
```

Composition reuses the row logic with no substitutability promise attached, printing 2 and 13. Nothing here claims to be a `RowLog`, so no caller can mistake it for one.

**Sources:** [SOLID principles](https://en.wikipedia.org/wiki/SOLID) · [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

### quiz:scenario: A tally needs the row log's append logic. A teammate proposes deriving tally from the log. Which feedback is right?
@id: l4-reuse-not-inheritance
- [x] Hold a log as a member instead: reuse needs no substitutability promise
- [ ] Derive publicly: inheritance is the standard way to reuse member code
- [ ] Copy the append body into the tally: duplication is safer than members
- [ ] Make the log's rows public: access beats both members and inheritance
> explanation: Inheritance advertises behaves-as; reuse only needs has-a or a shared function.

### section: Exit task: defend the simplest adequate design

Read this unseen depot program end to end. Project D assumption (morning alignment will confirm topic 14's landing): two storages behind one small `Storage` interface, one `Money`-style value type replaced here by plain integer charges, one generic `total_fees` operation, fee bands as fixed inputs. Deliver three things: (1) the exact printed output; (2) the mechanism each variation point uses and one mechanism you refused, with the change it would have complicated; (3) a testing-cost argument naming the double you would hand in and the abstraction you would delete if it earned no keep. A correct output with no cost argument earns partial credit only.

```cpp
#include <iostream>
#include <memory>
#include <vector>

namespace parcels {

int fee(int weight) {
    if (weight <= 0) { return 0; }
    else if (weight <= 5) { return 4; }
    else { return 9; }
}

struct Record { int weight; int charge; };

class Storage {
public:
    virtual ~Storage() = default;
    virtual void put(Record r) = 0;
    virtual int count() const = 0;
};

class TallyStorage : public Storage {
public:
    void put(Record r) override { stored_ = stored_ + 1; total_ = total_ + r.charge; }
    int count() const override { return stored_; }
    int total() const { return total_; }
private:
    int stored_{0};
    int total_{0};
};

int store_report(Storage& db, int weight) {
    int charge{fee(weight)};
    db.put(Record{weight, charge});
    return charge;
};

template <typename Db>
int total_fees(Db& db, int first, int second) {
    return store_report(db, first) + store_report(db, second);
}

std::string describe_total(int total) { return "total " + std::to_string(total); }

}

int main() {
    auto db = std::make_unique<parcels::TallyStorage>();
    int bill{parcels::total_fees(*db, 5, 6)};
    std::cout << parcels::describe_total(bill) << '\n';
    std::cout << db->count() << '\n';
}
```

Work it by hand: weights 5 and 6 price 4 and 9, the bill is 13, the tally counts 2. The bands stay a free function (closed set), the storage stays injected (per-depot variation), the total stays a template (compile-time generic). Build and test tooling for the argument's evidence arrives as the labeled next step in topic 19.

**Sources:** [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines) · [Refactoring.Guru — Strategy](https://refactoring.guru/design-patterns/strategy)

### quiz:scenario: Which defense of the exit-task design is adequate?
@id: l4-exit-defense
- [ ] It uses three mechanisms, and more mechanisms always mean a better design
- [x] Each variation names its cheapest mechanism, a double tests storage, and dead layers go
- [ ] It avoids all interfaces, because every abstraction is speculative by default
- [ ] It proves itself by compiling, so change and testing costs need no argument
> explanation: Adequate means cheapest mechanism per need plus concrete change and testing costs.
