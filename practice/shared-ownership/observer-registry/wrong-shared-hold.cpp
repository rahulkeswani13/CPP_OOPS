// INTENTIONALLY WRONG — do not copy this fix. It keeps the shared_ptr
// holding so that "no report is ever missed". The cost is the lifetime
// policy: released observers stay pinned alive, keep receiving reports, and
// are never destroyed.

#include <cstdlib>
#include <iostream>
#include <memory>
#include <string>
#include <vector>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

struct Observer {
    std::string name;
    int calls{0};
    int last{-1};
    static inline int destroyed{0};
    explicit Observer(std::string label) : name(std::move(label)) {}
    ~Observer() { ++destroyed; }
    void on_report(int fee) {
        ++calls;
        last = fee;
    }
};

struct Registry {
    std::vector<std::shared_ptr<Observer>> watched; // WRONG: pinning every subscriber alive
    void subscribe(const std::shared_ptr<Observer>& watcher) { watched.push_back(watcher); }
    void unsubscribe(const std::string& name) {
        std::vector<std::shared_ptr<Observer>> kept;
        for (const auto& entry : watched) {
            if (entry->name != name) {
                kept.push_back(entry);
            }
        }
        watched = kept;
    }
    void notify(int fee) {
        for (const auto& entry : watched) {
            entry->on_report(fee);
        }
    }
};

void run_observer_registry() {
    Observer::destroyed = 0;
    Registry board;
    auto ann = std::make_shared<Observer>("ann");
    auto ben = std::make_shared<Observer>("ben");
    board.subscribe(ann);
    board.subscribe(ben);
    board.notify(4);
    require(ann->calls == 1 && ann->last == 4, "observer-registry", "ann must receive the first report");
    require(ben->calls == 1 && ben->last == 4, "observer-registry", "ben must receive the first report");
    ben.reset();
    board.notify(9);
    require(ann->calls == 2 && ann->last == 9, "observer-registry", "ann must receive the second report");
    require(Observer::destroyed == 1, "observer-registry", "released ben must be destroyed, not pinned by the registry");
    board.unsubscribe("ann");
    board.notify(4);
    require(ann->calls == 2, "observer-registry", "unsubscribed ann must receive no further reports");
    ann.reset();
    require(Observer::destroyed == 2, "observer-registry", "every observer must be destroyed at the end");
}

int main() {
    run_observer_registry();
    std::cout << "PASS: observer-registry\n";
    return 0;
}
