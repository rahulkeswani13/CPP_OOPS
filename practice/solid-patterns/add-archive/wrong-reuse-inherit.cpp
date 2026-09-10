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

// Plausible-but-wrong: inheriting the list only to reuse its rows. The new
// put fills the archive lines while the inherited count reads the base rows,
// which stay empty, so the substitute breaks the base promise.
class ArchiveStorage : public ListStorage {
public:
    void put(Record r) override {
        lines_.push_back(std::to_string(r.weight) + ":" + std::to_string(r.charge));
    }
    std::string line_at(int i) const { return lines_.at(static_cast<std::size_t>(i)); }
private:
    std::vector<std::string> lines_;
};

int store_report(Storage& db, int weight) {
    int charge{fee(weight)};
    db.put(Record{weight, charge});
    return charge;
}

}

void run_add_archive() {
    parcels::ArchiveStorage archive;
    parcels::ListStorage rows;
    require(parcels::store_report(archive, 5) == 4, "add-archive", "weight 5 prices at 4 through the archive");
    require(archive.count() == 1, "add-archive", "the archive must count the stored record");
    require(archive.line_at(0) == "5:4", "add-archive", "the archive line must read '5:4'");
    require(parcels::store_report(rows, 6) == 9, "add-archive", "the existing list path must still price 9");
    require(rows.count() == 1, "add-archive", "the existing list path must still store its row");
}

int main() {
    run_add_archive();
    std::cout << "PASS: add-archive\n";
    return 0;
}
