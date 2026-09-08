// INTENTIONALLY WRONG — do not copy this fix. It demonstrates the trap of
// ignoring member declaration order: members are destroyed in reverse
// declaration order, not in acquisition order. Declaring the second resource
// first flips the destruction sequence, so the recorded release order below
// rejects this layout even though every handle is released exactly once.
#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <optional>
#include <stdexcept>
#include <string_view>

namespace {

using raii_practice::FakeResource;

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

class FlippedDualSession final {
public:
    explicit FlippedDualSession(bool fail_second) : primary_("first") {
        if (fail_second) {
            FakeResource::fail_next_acquire();
        }
        secondary_.emplace("second");
    }

private:
    // WRONG order: secondary_ is declared first, so it is destroyed last,
    // even though it was acquired second. Dependencies must be declared last
    // so they are destroyed first.
    std::optional<SingleGuard> secondary_;
    SingleGuard primary_;
};

void run_partial_construct() {
    FakeResource::reset();
    {
        FlippedDualSession session{false};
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

    FakeResource::reset();
    bool construction_failed = false;
    try {
        FlippedDualSession session{true};
        (void)session;
    } catch (const std::runtime_error&) {
        construction_failed = true;
    }
    raii_practice::checks::require(
        construction_failed, "the second acquisition should throw");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "a failed second acquisition must not leak the first resource");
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
