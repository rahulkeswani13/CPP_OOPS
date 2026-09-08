#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <memory>
#include <stdexcept>
#include <string_view>
#include <type_traits>

namespace {

using raii_practice::FakeResource;

// A C-style handle model: the fake resource is identified by an integer, and
// the C++ side owns a small slot holding it. The custom deleter releases the
// fake resource and then frees the slot, so one owner performs both halves of
// cleanup exactly once.
struct CFileDeleter {
    void operator()(int* slot) const noexcept {
        if (slot != nullptr) {
            FakeResource::release(*slot, "c-handle");
            delete slot;
        }
    }
};

static_assert(std::is_nothrow_invocable_v<CFileDeleter, int*>);

using UniqueCFile = std::unique_ptr<int, CFileDeleter>;

UniqueCFile open_c_file(std::string_view label) {
    const FakeResource::Handle handle = FakeResource::acquire_or_throw(label);
    try {
        int* slot = new int(handle);
        return UniqueCFile{slot};
    } catch (...) {
        // The slot never came alive, so hand the handle back before the
        // allocation failure propagates.
        FakeResource::release(handle, "c-handle");
        throw;
    }
}

void test_success_path() {
    FakeResource::reset();
    {
        UniqueCFile file = open_c_file("c-file");
        raii_practice::checks::require(
            file.get() != nullptr, "an opened C handle should be non-null");
        raii_practice::checks::require(
            FakeResource::is_live(*file), "an opened C handle should be live");
        raii_practice::checks::equal(
            FakeResource::live_count(), std::size_t{1},
            "one owner should keep one C handle live");
    }
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "scope exit should run the custom deleter once");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "scope exit should leave no live handle");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "the deleter should release exactly once");
}

void test_body_exception_still_runs_deleter() {
    FakeResource::reset();
    bool body_failed = false;
    try {
        UniqueCFile file = open_c_file("caught-exception");
        throw std::runtime_error("body failed after opening a C handle");
    } catch (const std::runtime_error&) {
        body_failed = true;
    }
    raii_practice::checks::require(
        body_failed, "the body exception should be caught by the caller");
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "unwinding should run the custom deleter");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "a caught exception should leave no live handle");
}

void test_reset_releases_the_old_handle() {
    FakeResource::reset();
    {
        UniqueCFile file = open_c_file("first");
        file = open_c_file("second");
        raii_practice::checks::equal(
            FakeResource::successful_releases(), std::size_t{1},
            "reset should run the deleter for the replaced handle");
        raii_practice::checks::equal(
            FakeResource::live_count(), std::size_t{1},
            "only the replacement handle should be live");
    }
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{2},
        "scope exit should run the deleter for the replacement");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "no C handle should outlive its owner");
}

void test_release_relinquishes_ownership() {
    FakeResource::reset();
    {
        UniqueCFile file = open_c_file("detached");
        int* raw = file.release();
        raii_practice::checks::require(
            file.get() == nullptr, "release should leave the owner empty");
        raii_practice::checks::require(
            FakeResource::is_live(*raw),
            "release must not run the deleter: the handle stays live");
        // Ownership moved to this scope, so it cleans up by hand.
        FakeResource::release(*raw, "detached-test");
        delete raw;
    }
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "exactly one manual release should follow a detach");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "the detached handle must still be cleaned up");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "detach plus one manual release is exactly one release");
}

void test_acquisition_failure() {
    FakeResource::reset();
    FakeResource::fail_next_acquire();
    bool open_failed = false;
    try {
        UniqueCFile file = open_c_file("expected-failure");
        (void)file;
    } catch (const std::runtime_error&) {
        open_failed = true;
    }
    raii_practice::checks::require(
        open_failed, "a failed C open must throw");
    raii_practice::checks::equal(
        FakeResource::failed_acquires(), std::size_t{1},
        "the registry should record the failed acquisition");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "a failed open should leave no live handle");
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{0},
        "a failed open must not run the deleter");
}

void run_custom_deleter() {
    test_success_path();
    test_body_exception_still_runs_deleter();
    test_reset_releases_the_old_handle();
    test_release_relinquishes_ownership();
    test_acquisition_failure();
}

}  // namespace

int main() {
    try {
        run_custom_deleter();
        std::cout << "PASS: custom-deleter\n";
        return 0;
    } catch (const std::exception& error) {
        std::cerr << "FAIL: custom-deleter: " << error.what() << '\n';
        return 1;
    }
}
