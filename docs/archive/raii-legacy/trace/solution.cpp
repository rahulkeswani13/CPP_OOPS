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

        raii_practice::checks::require(
            FakeResource::release_order_is({2}),
            "the inner handle is released at the inner scope's end");
        raii_practice::checks::equal(
            FakeResource::live_count(), std::size_t{1},
            "the outer handle remains live while its scope remains active");
    }

    raii_practice::checks::require(
        FakeResource::release_order_is({2, 1}),
        "automatic destruction is reverse construction order");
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
