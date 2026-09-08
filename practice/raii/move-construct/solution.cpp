#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <stdexcept>
#include <string_view>
#include <type_traits>
#include <utility>

namespace {

using raii_practice::FakeResource;

// A noncopyable owner with an explicit move constructor. Moving takes the
// handle and leaves the source empty; the moved-from object stays valid and
// destroys silently. (Move assignment is deleted here on purpose: it gets its
// own exercise.)
class MovableGuard final {
public:
    explicit MovableGuard(std::string_view label)
        : handle_(FakeResource::acquire_or_throw(label)) {}

    ~MovableGuard() noexcept {
        if (handle_ != FakeResource::invalid) {
            FakeResource::release(handle_, "MovableGuard");
        }
    }

    MovableGuard(const MovableGuard&) = delete;
    MovableGuard& operator=(const MovableGuard&) = delete;

    MovableGuard(MovableGuard&& other) noexcept
        : handle_(std::exchange(other.handle_, FakeResource::invalid)) {}

    MovableGuard& operator=(MovableGuard&&) = delete;

    [[nodiscard]] bool empty() const {
        return handle_ == FakeResource::invalid;
    }

    [[nodiscard]] bool owns_resource() const {
        return FakeResource::is_live(handle_);
    }

private:
    FakeResource::Handle handle_ = FakeResource::invalid;
};

static_assert(!std::is_copy_constructible_v<MovableGuard>);
static_assert(std::is_move_constructible_v<MovableGuard>);
static_assert(!std::is_move_assignable_v<MovableGuard>);

MovableGuard make_guard(std::string_view label) {
    return MovableGuard{label};
}

void test_move_constructor() {
    FakeResource::reset();
    {
        MovableGuard source{"move-source"};
        MovableGuard destination{std::move(source)};
        raii_practice::checks::require(
            source.empty(), "the moved-from guard should be empty");
        raii_practice::checks::require(
            destination.owns_resource(),
            "the move destination should own the live handle");
        raii_practice::checks::equal(
            FakeResource::live_count(), std::size_t{1},
            "moving should preserve one live resource");
    }
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "move construction should release the resource once");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "move construction should not duplicate ownership");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "move construction should not leak");
}

void test_chained_moves() {
    FakeResource::reset();
    {
        MovableGuard first{"chain"};
        MovableGuard second{std::move(first)};
        MovableGuard third{std::move(second)};
        raii_practice::checks::require(
            first.empty() && second.empty(),
            "every moved-from guard in the chain should be empty");
        raii_practice::checks::require(
            third.owns_resource(), "the final guard should own the handle");
        raii_practice::checks::equal(
            FakeResource::live_count(), std::size_t{1},
            "a move chain should keep exactly one handle live");
    }
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "a move chain should release the resource once");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "a move chain should not duplicate ownership");
}

void test_factory_return() {
    FakeResource::reset();
    {
        MovableGuard guard = make_guard("factory");
        raii_practice::checks::require(
            guard.owns_resource(),
            "a factory-returned guard should own its handle");
    }
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "a factory-returned guard should release once");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "a factory-returned guard should not leak");
}

void test_acquisition_failure() {
    FakeResource::reset();
    FakeResource::fail_next_acquire();
    bool acquisition_failed = false;
    try {
        MovableGuard guard{"expected-failure"};
        (void)guard;
    } catch (const std::runtime_error&) {
        acquisition_failed = true;
    }
    raii_practice::checks::require(
        acquisition_failed, "the deterministic acquisition failure should throw");
    raii_practice::checks::equal(
        FakeResource::failed_acquires(), std::size_t{1},
        "the fake registry should record the failed acquisition");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "a failed construction should not leak a handle");
}

void run_move_construct() {
    test_move_constructor();
    test_chained_moves();
    test_factory_return();
    test_acquisition_failure();
}

}  // namespace

int main() {
    try {
        run_move_construct();
        std::cout << "PASS: move-construct\n";
        return 0;
    } catch (const std::exception& error) {
        std::cerr << "FAIL: move-construct: " << error.what() << '\n';
        return 1;
    }
}
