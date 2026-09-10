#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <stdexcept>
#include <string_view>

namespace {

using raii_practice::FakeResource;

// TODO: give each acquired handle an owner before the next acquisition can
// throw. Two raw handles with one destructor are not enough: if the second
// acquire throws, this object never finishes construction, its destructor
// never runs, and the first handle leaks.
class RawDualSession final {
public:
    explicit RawDualSession(bool fail_second) {
        first_ = FakeResource::acquire_or_throw("first");
        if (fail_second) {
            FakeResource::fail_next_acquire();
        }
        second_ = FakeResource::acquire_or_throw("second");
    }

    ~RawDualSession() noexcept {
        if (first_ != FakeResource::invalid) {
            FakeResource::release(first_, "RawDualSession");
        }
        if (second_ != FakeResource::invalid) {
            FakeResource::release(second_, "RawDualSession");
        }
    }

    RawDualSession(const RawDualSession&) = delete;
    RawDualSession& operator=(const RawDualSession&) = delete;

private:
    FakeResource::Handle first_ = FakeResource::invalid;
    FakeResource::Handle second_ = FakeResource::invalid;
};

void test_success_releases_both() {
    FakeResource::reset();
    {
        RawDualSession session{false};
        raii_practice::checks::equal(
            FakeResource::live_count(), std::size_t{2},
            "both session resources should be live");
    }
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{2},
        "scope exit should release both resources");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "scope exit should leave no live handle");
}

void test_second_failure_cleans_up_the_first() {
    FakeResource::reset();
    bool construction_failed = false;
    try {
        RawDualSession session{true};
        (void)session;
    } catch (const std::runtime_error&) {
        construction_failed = true;
    }
    raii_practice::checks::require(
        construction_failed, "the second acquisition should throw");
    raii_practice::checks::equal(
        FakeResource::successful_acquires(), std::size_t{1},
        "the first handle is acquired before the failure");
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "unwinding must release the already acquired first handle");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "a failed second acquisition must not leak the first resource");
}

void test_first_failure_acquires_nothing() {
    FakeResource::reset();
    FakeResource::fail_next_acquire();
    bool construction_failed = false;
    try {
        RawDualSession session{false};
        (void)session;
    } catch (const std::runtime_error&) {
        construction_failed = true;
    }
    raii_practice::checks::require(
        construction_failed, "the first acquisition should throw");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "a failed first acquisition must not leak");
}

void run_partial_construct() {
    test_success_releases_both();
    test_second_failure_cleans_up_the_first();
    test_first_failure_acquires_nothing();
}

}  // namespace

int main() {
    try {
        run_partial_construct();
        std::cout << "PASS: partial-construct\n";
        return 0;
    } catch (const std::exception& error) {
        std::cerr << "FAIL: partial-construct: " << error.what() << '\n';
        return 1;
    }
}
