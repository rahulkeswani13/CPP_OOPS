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
    int total() const { return total_; }
private:
    int stored_{0};
    int total_{0};
};

}

namespace {

// TODO: the report picks its own storage behind the caller's back. Route the
// record into the injected db instead, so callers (and tests) choose.
parcels::ListStorage global_log;

}

int store_report(parcels::Storage& db, int weight) {
    (void)db;
    int charge{parcels::fee(weight)};
    global_log.put(parcels::Record{weight, charge});
    return charge;
}

void run_inject_storage() {
    parcels::ListStorage rows;
    parcels::TallyStorage tally;
    require(store_report(rows, 5) == 4, "inject-storage", "weight 5 prices at 4 through the injected rows");
    require(store_report(rows, 6) == 9, "inject-storage", "weight 6 prices at 9 through the injected rows");
    require(rows.count() == 2, "inject-storage", "both records must land in the injected rows");
    require(store_report(tally, 0) == 0, "inject-storage", "weight 0 prices at 0 through the injected tally");
    require(tally.count() == 1, "inject-storage", "the record must land in the injected tally");
    require(tally.total() == 0, "inject-storage", "a zero charge must still be recorded, total 0");
}

int main() {
    run_inject_storage();
    std::cout << "PASS: inject-storage\n";
    return 0;
}
