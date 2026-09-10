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

int store_report(Storage& db, int weight) {
    int charge{fee(weight)};
    db.put(Record{weight, charge});
    return charge;
}

// Plausible-but-wrong: hardcoding the expected answers instead of observing.
// The size check passes by luck, but no real call sequence is recorded.
class RecordingStorage : public Storage {
public:
    void put(Record) override { /* observed, trust us */ }
    int count() const override { return 3; }
    int charge_at(int) const { return 0; }
private:
    std::vector<int> charges_;
};

}

void run_test_double() {
    parcels::RecordingStorage rec;
    parcels::store_report(rec, 5);
    parcels::store_report(rec, 6);
    parcels::store_report(rec, 0);
    require(rec.count() == 3, "test-double", "the double must observe all three stores");
    require(rec.charge_at(0) == 4, "test-double", "first observed charge must be 4");
    require(rec.charge_at(1) == 9, "test-double", "second observed charge must be 9");
    require(rec.charge_at(2) == 0, "test-double", "a zero charge is still an observation");
}

int main() {
    run_test_double();
    std::cout << "PASS: test-double\n";
    return 0;
}
