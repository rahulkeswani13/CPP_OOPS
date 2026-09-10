#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <memory>
#include <stdexcept>
#include <string_view>

namespace {

using raii_practice::FakeResource;

// TODO: give this owner a custom deleter. The default unique_ptr deleter only
// deletes the slot integer: the fake resource itself is never released, so
// every opened handle leaks. The deleter must release the fake handle and
// then free the slot, exactly once, without throwing.
using UniqueCFile = std::unique_ptr<int>;

UniqueCFile open_c_file(std::string_view label) {
    return std::make_unique<int>(FakeResource::acquire_or_throw(label));
}

void test_success_path() {
    FakeResource::reset();
    {
        UniqueCFile file = open_c_file("c-file");
        raii_practice::checks::require(
            file.get() != nullptr, "an opened C handle should be non-null");
        raii_practice::checks::require(
            FakeResource::is_live(*file), "an opened C handle should be live");
    }
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "scope exit should release the C handle, not just delete the slot");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "scope exit should leave no live handle");
}

void test_body_exception_still_cleans_up() {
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
        "unwinding should release the C handle");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "a caught exception should leave no live handle");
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
    raii_practice::checks::require(open_failed, "a failed C open must throw");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "a failed open should leave no live handle");
}

void run_custom_deleter() {
    test_success_path();
    test_body_exception_still_cleans_up();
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
