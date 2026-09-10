#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <stdexcept>
#include <string_view>
#include <utility>
#include <vector>

namespace {

using raii_practice::FakeResource;

// Owns a handle until the store update commits. If any preparation step
// throws, the guard hands the handle back and the store is untouched.
class UncommittedHandle final {
public:
    explicit UncommittedHandle(FakeResource::Handle handle) : handle_(handle) {}

    ~UncommittedHandle() noexcept {
        if (handle_ != FakeResource::invalid) {
            FakeResource::release(handle_, "UncommittedHandle");
        }
    }

    UncommittedHandle(const UncommittedHandle&) = delete;
    UncommittedHandle& operator=(const UncommittedHandle&) = delete;

    FakeResource::Handle commit() {
        return std::exchange(handle_, FakeResource::invalid);
    }

    [[nodiscard]] FakeResource::Handle peek() const {
        return handle_;
    }

private:
    FakeResource::Handle handle_ = FakeResource::invalid;
};

// A record list plus a lookup index that must agree: same size, and every
// index entry is a live handle owned by the record list. The index borrows;
// the record list owns. Capacity is reserved up front so the commit step uses
// only non-throwing operations in this model.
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
            bool owned = false;
            for (const FakeResource::Handle record : records_) {
                if (record == entry) {
                    owned = true;
                    break;
                }
            }
            if (!owned) {
                return false;
            }
        }
        return true;
    }

    // Adds one record with its index entry. When fail_index is set, the index
    // preparation throws after the handle is acquired. Prepare everything
    // fallible off to the side; commit only with non-throwing steps.
    void add(std::string_view label, bool fail_index) {
        UncommittedHandle guard{FakeResource::acquire_or_throw(label)};
        std::vector<FakeResource::Handle> candidate = index_;
        candidate.push_back(guard.peek());
        if (fail_index) {
            throw std::runtime_error("index update failed");
        }
        records_.push_back(guard.commit());
        index_.swap(candidate);
    }

private:
    std::vector<FakeResource::Handle> records_;
    std::vector<FakeResource::Handle> index_;
};

void test_successful_adds() {
    FakeResource::reset();
    {
        Store db;
        db.add("first", false);
        db.add("second", false);
        raii_practice::checks::equal(
            db.size(), std::size_t{2}, "two successful adds make two records");
        raii_practice::checks::require(
            db.invariant(), "records and index should agree after success");
        raii_practice::checks::equal(
            FakeResource::live_count(), std::size_t{2},
            "two records should keep two handles live");
    }
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{2},
        "destroying the store should release every record");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "no handle should outlive its store");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "each record should release exactly once");
}

void test_failed_update_keeps_the_strong_guarantee() {
    FakeResource::reset();
    {
        Store db;
        db.add("first", false);
        const std::size_t live_before = FakeResource::live_count();
        bool update_failed = false;
        try {
            db.add("second", true);
        } catch (const std::runtime_error&) {
            update_failed = true;
        }
        raii_practice::checks::require(
            update_failed, "a failed index update must throw");
        raii_practice::checks::require(
            db.invariant(),
            "a failed update must preserve the records/index agreement");
        raii_practice::checks::equal(
            db.size(), std::size_t{1},
            "a failed update must not add a record");
        raii_practice::checks::equal(
            FakeResource::live_count(), live_before,
            "the failed update's handle must be handed back, not leaked");
        db.add("recovery", false);
        raii_practice::checks::require(
            db.invariant(), "the store should stay usable after a failure");
        raii_practice::checks::equal(
            db.size(), std::size_t{2}, "recovery add should commit");
    }
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "no handle should outlive its store");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "failed and retried updates must not duplicate releases");
}

void test_failed_acquire_changes_nothing() {
    FakeResource::reset();
    {
        Store db;
        db.add("first", false);
        FakeResource::fail_next_acquire();
        bool add_failed = false;
        try {
            db.add("second", false);
        } catch (const std::runtime_error&) {
            add_failed = true;
        }
        raii_practice::checks::require(
            add_failed, "a failed acquisition must throw");
        raii_practice::checks::equal(
            db.size(), std::size_t{1}, "a failed acquire must not add a record");
        raii_practice::checks::require(
            db.invariant(), "a failed acquire must preserve the invariant");
        raii_practice::checks::equal(
            FakeResource::live_count(), std::size_t{1},
            "a failed acquire must not disturb the live record");
    }
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "no handle should outlive its store");
}

void run_record_index() {
    test_successful_adds();
    test_failed_update_keeps_the_strong_guarantee();
    test_failed_acquire_changes_nothing();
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
