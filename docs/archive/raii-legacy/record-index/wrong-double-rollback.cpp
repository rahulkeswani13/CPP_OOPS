// INTENTIONALLY WRONG — do not copy this fix. It demonstrates the trap of
// rolling back by hand while the container still owns the handle: the catch
// releases the new record's handle, but the record list keeps holding it, so
// the store destructor releases it a second time. Ownership lives in exactly
// one place; a rollback must move it, not duplicate it. The
// duplicate-release count below rejects the double management.
#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <stdexcept>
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
            FakeResource::release(handle, "Store");
        }
    }

    Store(const Store&) = delete;
    Store& operator=(const Store&) = delete;
    Store(Store&&) = delete;
    Store& operator=(Store&&) = delete;

    void add(std::string_view label, bool fail_index) {
        const FakeResource::Handle handle = FakeResource::acquire_or_throw(label);
        records_.push_back(handle);
        try {
            if (fail_index) {
                throw std::runtime_error("index update failed");
            }
            index_.push_back(handle);
        } catch (...) {
            // WRONG: this releases a handle the record list still owns. The
            // list was never rolled back, so the destructor releases it again.
            FakeResource::release(handle, "rollback");
            throw;
        }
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
        bool update_failed = false;
        try {
            db.add("second", true);
        } catch (const std::runtime_error&) {
            update_failed = true;
        }
        raii_practice::checks::require(
            update_failed, "a failed index update must throw");
    }
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "no handle should outlive its store");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "a rollback must move ownership, not duplicate the release");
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
