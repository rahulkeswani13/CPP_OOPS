// INTENTIONALLY WRONG — do not copy this fix. It demonstrates the trap of
// replacing the destructor with a manual release() call: the happy path can
// be fixed up by hand, but the early-return and exception paths still leak,
// so the ownership counts below reject it at runtime.
#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <stdexcept>
#include <string_view>
#include <type_traits>

namespace {

using raii_practice::FakeResource;

class ManualGuard final {
public:
    explicit ManualGuard(std::string_view label)
        : handle_(FakeResource::acquire_or_throw(label)) {}

    // WRONG: cleanup only happens when the caller remembers to call it.
    ~ManualGuard() noexcept = default;

    void release() {
        if (handle_ != FakeResource::invalid) {
            FakeResource::release(handle_, "ManualGuard");
            handle_ = FakeResource::invalid;
        }
    }

    ManualGuard(const ManualGuard&) = delete;
    ManualGuard& operator=(const ManualGuard&) = delete;
    ManualGuard(ManualGuard&&) = delete;
    ManualGuard& operator=(ManualGuard&&) = delete;

    [[nodiscard]] bool owns_resource() const {
        return FakeResource::is_live(handle_);
    }

private:
    FakeResource::Handle handle_ = FakeResource::invalid;
};

static_assert(!std::is_copy_constructible_v<ManualGuard>);
static_assert(!std::is_move_constructible_v<ManualGuard>);

void return_early() {
    ManualGuard guard{"early-return"};
    if (guard.owns_resource()) {
        return;  // WRONG: the manual release below is skipped on this path.
    }
    guard.release();
}

void throw_after_acquire() {
    ManualGuard guard{"caught-exception"};
    throw std::runtime_error("body failed after acquiring a resource");
}

void run_guard_basics() {
    FakeResource::reset();
    {
        ManualGuard guard{"scope"};
        raii_practice::checks::require(
            guard.owns_resource(), "the guard should own a live handle");
        guard.release();  // The one path a manual call can cover.
    }
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "scope exit should release the handle");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "scope exit should leave no live handle");

    FakeResource::reset();
    return_early();
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "early return should still release the handle");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "early return should leave no live handle");

    FakeResource::reset();
    bool body_failed = false;
    try {
        throw_after_acquire();
    } catch (const std::runtime_error&) {
        body_failed = true;
    }
    raii_practice::checks::require(
        body_failed, "the body exception should be caught by the caller");
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "stack unwinding should release an acquired guard");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "caught exception should leave no live handle");
}

}  // namespace

int main() {
    try {
        run_guard_basics();
        std::cout << "PASS: guard-basics\n";
        return 0;
    } catch (const std::exception& error) {
        std::cerr << "FAIL: guard-basics: " << error.what() << '\n';
        return 1;
    }
}
