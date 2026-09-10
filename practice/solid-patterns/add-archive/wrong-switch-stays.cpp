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

class ArchiveStorage : public Storage {
public:
    void put(Record r) override {
        lines_.push_back(std::to_string(r.weight) + ":" + std::to_string(r.charge));
    }
    int count() const override { return static_cast<int>(lines_.size()); }
    std::string line_at(int i) const { return lines_.at(static_cast<std::size_t>(i)); }
private:
    std::vector<std::string> lines_;
};

}

enum class Backend { List, Archive };

namespace {

// Plausible-but-wrong: documenting the tag switch keeps the defect. Every new
// backend still edits this function and every caller, instead of varying
// behind the interface.
std::vector<std::string> archive_log;

}

// Handles List and Archive; extend here for each future backend.
int store_report(parcels::Storage& db, Backend kind, int weight) {
    int charge{parcels::fee(weight)};
    if (kind == Backend::Archive) {
        archive_log.push_back(std::to_string(weight) + ":" + std::to_string(charge));
        return charge;
    }
    db.put(parcels::Record{weight, charge});
    return charge;
}

void run_add_archive() {
    parcels::ArchiveStorage archive;
    parcels::ListStorage rows;
    require(store_report(archive, Backend::Archive, 5) == 4, "add-archive", "weight 5 prices at 4 through the archive");
    require(archive.count() == 1, "add-archive", "the archive must count the stored record");
    require(archive.line_at(0) == "5:4", "add-archive", "the archive line must read '5:4'");
    require(store_report(rows, Backend::List, 6) == 9, "add-archive", "the existing list path must still price 9");
    require(rows.count() == 1, "add-archive", "the existing list path must still store its row");
}

int main() {
    run_add_archive();
    std::cout << "PASS: add-archive\n";
    return 0;
}
