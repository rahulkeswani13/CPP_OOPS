#include <cstdlib>
#include <iostream>
#include <string>
#include <vector>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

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
private:
    int stored_{0};
    int total_{0};
};

int store_report(Storage& db, int weight) {
    int charge{fee(weight)};
    db.put(Record{weight, charge});
    return charge;
}

template <typename Db>
int total_fees(Db& db, int first, int second) {
    return store_report(db, first) + store_report(db, second);
}

std::string describe_total(int total) { return "total " + std::to_string(total); }

// Plausible-but-wrong: deleting the injection (which earns keep) instead of
// the formatter layer (which does not). The caller can no longer observe or
// substitute the storage the day ran against.
std::string run_day() {
    TallyStorage own;
    int bill{total_fees(own, 5, 6)};
    return describe_total(bill);
}

}

void run_remove_abstraction() {
    parcels::TallyStorage tally;
    require(parcels::run_day() == "total 13", "remove-abstraction", "the day report must read 'total 13'");
    require(tally.count() == 2, "remove-abstraction", "both records must reach the injected storage");
    require(parcels::describe_total(0) == "total 0", "remove-abstraction", "an empty day must read 'total 0'");
}

int main() {
    run_remove_abstraction();
    std::cout << "PASS: remove-abstraction\n";
    return 0;
}
