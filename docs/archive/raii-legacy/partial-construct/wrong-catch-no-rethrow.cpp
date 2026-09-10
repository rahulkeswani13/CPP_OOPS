// INTENTIONALLY WRONG — do not copy this fix. It demonstrates the trap of
// catching a construction failure without rethrowing: the catch releases the
// first handle, but the object then "succeeds" holding an invalid second
// handle — a half-alive session. Callers proceed as if both resources were
// acquired. The checks below reject the zombie object.
#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <stdexcept>
#include <string_view>

namespace {

using raii_practice::FakeResource;

class SwallowingDualSession final {
public:
    // WRONG: the catch cleans up but swallows the failure, so construction
    // reports success with second_ invalid.
    explicit SwallowingDualSession(bool fail_second) {
        first_ = FakeResource::acquire_or_throw("first");
        if (fail_second) {
            FakeResource::fail_next_acquire();
        }
        try {
            second_ = FakeResource::acquire_or_throw("second");
        } catch (const std::runtime_error&) {
            FakeResource::release(first_, "SwallowingDualSession");
            first_ = FakeResource::invalid;
        }
    }

    ~SwallowingDualSession() noexcept {
        if (first_ != FakeResource::invalid) {
            FakeResource::release(first_, "SwallowingDualSession");
        }
        if (second_ != FakeResource::invalid) {
            FakeResource::release(second_, "SwallowingDualSession");
        }
    }

    SwallowingDualSession(const SwallowingDualSession&) = delete;
    SwallowingDualSession& operator=(const SwallowingDualSession&) = delete;

    [[nodiscard]] bool complete() const {
        return FakeResource::is_live(first_) && FakeResource::is_live(second_);
    }

private:
    FakeResource::Handle first_ = FakeResource::invalid;
    FakeResource::Handle second_ = FakeResource::invalid;
};

void run_partial_construct() {
    FakeResource::reset();
    bool construction_failed = false;
    try {
        SwallowingDualSession session{true};
        (void)session;
        // Reaching here proves the bug: construction swallowed the failure
        // and returned a zombie that owns nothing. No check may sit inside
        // this try: a checks::Failure is a std::runtime_error and would be
        // mistaken for the expected construction failure.
    } catch (const std::runtime_error&) {
        construction_failed = true;
    }
    raii_practice::checks::require(
        construction_failed, "the second acquisition should throw");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "a failed second acquisition must not leak the first resource");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "partial construction must not release anything twice");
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
