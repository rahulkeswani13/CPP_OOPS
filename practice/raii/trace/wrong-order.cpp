// INTENTIONALLY WRONG — do not copy this fix. It demonstrates the trap of
// reading destruction order as construction order: it expects the outer
// handle (1) to be released first, but C++ destroys nested locals in reverse
// construction order, so the inner handle (2) is released first. The checks
// below reject this prediction at runtime.
#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <string_view>

namespace {

using raii_practice::FakeResource;

class TraceGuard final {
public:
    explicit TraceGuard(std::string_view label)
        : handle_(FakeResource::acquire_or_throw(label)) {}

    ~TraceGuard() noexcept {
        if (handle_ != FakeResource::invalid) {
            FakeResource::release(handle_, "TraceGuard");
        }
    }

    TraceGuard(const TraceGuard&) = delete;
    TraceGuard& operator=(const TraceGuard&) = delete;
    TraceGuard(TraceGuard&&) = delete;
    TraceGuard& operator=(TraceGuard&&) = delete;

private:
    FakeResource::Handle handle_ = FakeResource::invalid;
};

void run_trace() {
    FakeResource::reset();

    {
        TraceGuard outer{"outer"};
        {
            TraceGuard inner{"inner"};
            raii_practice::checks::equal(
                FakeResource::live_count(), std::size_t{2},
                "both nested resources should be live");
        }

        // WRONG prediction: construction order is not destruction order.
        raii_practice::checks::require(
            FakeResource::release_order_is({1}),
            "wrong fix: the outer handle is released first");
        raii_practice::checks::equal(
            FakeResource::live_count(), std::size_t{1},
            "the outer handle remains live while its scope remains active");
    }

    raii_practice::checks::require(
        FakeResource::release_order_is({1, 2}),
        "wrong fix: release order follows construction order");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "all nested resources should be released");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "trace should release each handle once");
}

}  // namespace

int main() {
    try {
        run_trace();
        std::cout << "PASS: trace\n";
        return 0;
    } catch (const std::exception& error) {
        std::cerr << "FAIL: trace: " << error.what() << '\n';
        return 1;
    }
}
