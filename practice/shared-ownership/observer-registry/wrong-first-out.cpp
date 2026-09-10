// INTENTIONALLY WRONG — do not copy this fix. It watches correctly but the
// unsubscribe removes the first entry instead of the named observer. The
// wrong observer keeps receiving reports, so the check on ann's call count
// fails after the unsubscribe.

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
    std::vector<std::weak_ptr<Observer>> watched;
    void subscribe(const std::shared_ptr<Observer>& watcher) { watched.push_back(watcher); }
    void unsubscribe(const std::string& /*name*/) {
        // WRONG: drops the first entry whatever its name, so "ann" stays in.
        std::vector<std::weak_ptr<Observer>> kept;
        bool skipped{false};
        for (const auto& entry : watched) {
            if (!skipped) {
                skipped = true;
                continue;
            }
            kept.push_back(entry);
        }
        watched = kept;
    }
    void notify(int fee) {
        std::vector<std::weak_ptr<Observer>> live;
        for (const auto& entry : watched) {
            if (auto locked = entry.lock()) {
                locked->on_report(fee);
                live.push_back(entry);
            }
        }
        watched = live;
    }
};

void run_observer_registry() {
    Observer::destroyed = 0;
    Registry board;
    auto ann = std::make_shared<Observer>("ann");
    auto ben = std::make_shared<Observer>("ben");
    // NOTE: ben subscribes first on purpose, so the defect below bites:
    // unsubscribe("ann") drops the first entry (ben) instead of ann.
    board.subscribe(ben);
    board.subscribe(ann);
    board.notify(4);
    require(ann->calls == 1 && ann->last == 4, "observer-registry", "ann must receive the first report");
    require(ben->calls == 1 && ben->last == 4, "observer-registry", "ben must receive the first report");
    board.unsubscribe("ann"); // WRONG: drops ben, so ann wrongly stays subscribed
    board.notify(9);
    require(ann->calls == 1, "observer-registry", "unsubscribed ann must receive no further reports");
    require(ben->calls == 2 && ben->last == 9, "observer-registry", "ben must still receive reports after ann unsubscribes");
    ben.reset();
    ann.reset();
    require(Observer::destroyed == 2, "observer-registry", "every observer must be destroyed at the end");
}

int main() {
    run_observer_registry();
    std::cout << "PASS: observer-registry\n";
    return 0;
}
