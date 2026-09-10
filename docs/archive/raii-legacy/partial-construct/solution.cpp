#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <optional>
#include <stdexcept>
#include <string_view>

namespace {

using raii_practice::FakeResource;

// One-resource owner used as a member. Fully constructed members are
// destroyed when a later construction step throws; raw handles are not.
class SingleGuard final {
public:
    explicit SingleGuard(std::string_view label)
        : handle_(FakeResource::acquire_or_throw(label)) {}

    ~SingleGuard() noexcept {
        if (handle_ != FakeResource::invalid) {
            FakeResource::release(handle_, "SingleGuard");
        }
    }

    SingleGuard(const SingleGuard&) = delete;
    SingleGuard& operator=(const SingleGuard&) = delete;
    SingleGuard(SingleGuard&&) = delete;
    SingleGuard& operator=(SingleGuard&&) = delete;

private:
    FakeResource::Handle handle_ = FakeResource::invalid;
};

// A session holding two resources. The second is emplaced in the constructor
// body so the test can arm a deterministic failure between the two
// acquisitions. If the emplace throws, primary_ is already fully constructed
// and is destroyed during unwinding.
class DualSession final {
public:
    explicit DualSession(bool fail_second) : primary_("first") {
        if (fail_second) {
            FakeResource::fail_next_acquire();
        }
        secondary_.emplace("second");
    }

private:
    SingleGuard primary_;
    std::optional<SingleGuard> secondary_;
};

void test_success_releases_both_in_reverse_order() {
    FakeResource::reset();
    {
        DualSession session{false};
        raii_practice::checks::equal(
            FakeResource::live_count(), std::size_t{2},
            "both session resources should be live");
    }
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{2},
        "scope exit should release both resources");
    raii_practice::checks::require(
        FakeResource::release_order_is({2, 1}),
        "members are destroyed in reverse declaration order");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "scope exit should leave no live handle");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "each resource should release exactly once");
}

void test_second_failure_cleans_up_the_first() {
    FakeResource::reset();
    bool construction_failed = false;
    try {
        DualSession session{true};
        (void)session;
    } catch (const std::runtime_error&) {
        construction_failed = true;
    }
    raii_practice::checks::require(
        construction_failed, "the second acquisition should throw");
    raii_practice::checks::equal(
        FakeResource::successful_acquires(), std::size_t{1},
        "the first member should finish construction before the failure");
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "unwinding must destroy the fully constructed first member");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "a failed second acquisition must not leak the first resource");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "partial construction must not release anything twice");
}

void test_first_failure_acquires_nothing() {
    FakeResource::reset();
    FakeResource::fail_next_acquire();
    bool construction_failed = false;
    try {
        DualSession session{false};
        (void)session;
    } catch (const std::runtime_error&) {
        construction_failed = true;
    }
    raii_practice::checks::require(
        construction_failed, "the first acquisition should throw");
    raii_practice::checks::equal(
        FakeResource::successful_acquires(), std::size_t{0},
        "no member should exist when the first acquisition fails");
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{0},
        "nothing constructed means nothing to destroy");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "a failed first acquisition must not leak");
}

void run_partial_construct() {
    test_success_releases_both_in_reverse_order();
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
