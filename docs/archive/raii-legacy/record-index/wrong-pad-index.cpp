// INTENTIONALLY WRONG — do not copy this fix. It demonstrates the trap of
// restoring the SHAPE of an invariant without its meaning: when the index
// update fails, this pushes the invalid sentinel so both containers keep
// equal sizes. The sizes agree, but the index now names a resource that does
// not exist. The invariant check below rejects the placeholder.
#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <string_view>
#include <vector>

namespace {

using raii_practice::FakeResource;

class Store final {
public:
    Store() {
        records_.reserve(16);
        index_.reserve(16);
    }

    ~Store() noexcept {
        for (const FakeResource::Handle handle : records_) {
            if (handle != FakeResource::invalid) {
                FakeResource::release(handle, "Store");
            }
        }
    }

    Store(const Store&) = delete;
    Store& operator=(const Store&) = delete;
    Store(Store&&) = delete;
    Store& operator=(Store&&) = delete;

    [[nodiscard]] std::size_t size() const {
        return records_.size();
    }

    [[nodiscard]] bool invariant() const {
        if (index_.size() != records_.size()) {
            return false;
        }
        for (const FakeResource::Handle entry : index_) {
            if (!FakeResource::is_live(entry)) {
                return false;
            }
        }
        return true;
    }

    void add(std::string_view label, bool fail_index) {
        const FakeResource::Handle handle = FakeResource::acquire_or_throw(label);
        records_.push_back(handle);
        if (fail_index) {
            // WRONG: equal sizes, meaningless index. The agreement that
            // matters is "every entry names a live owned record".
            index_.push_back(FakeResource::invalid);
            return;
        }
        index_.push_back(handle);
    }

private:
    std::vector<FakeResource::Handle> records_;
    std::vector<FakeResource::Handle> index_;
};

void run_record_index() {
    FakeResource::reset();
    {
        Store db;
        db.add("first", false);
        db.add("second", true);
        raii_practice::checks::equal(
            db.size(), std::size_t{2}, "both adds should be recorded");
        raii_practice::checks::require(
            db.invariant(), "records and index should agree after every add");
    }
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "no handle should outlive its store");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "each record should release exactly once");
}

}  // namespace

int main() {
    try {
        run_record_index();
        std::cout << "PASS: record-index\n";
        return 0;
    } catch (const std::exception& error) {
        std::cerr << "FAIL: record-index: " << error.what() << '\n';
        return 1;
    }
}
