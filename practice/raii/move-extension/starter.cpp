#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <stdexcept>
#include <string_view>
#include <utility>

namespace {

using raii_practice::FakeResource;

class MovableGuard final {
public:
    explicit MovableGuard(std::string_view label)
        : handle_(FakeResource::acquire_or_throw(label)) {}

    ~MovableGuard() noexcept {
        if (handle_ != FakeResource::invalid) {
            FakeResource::release(handle_, "starter MovableGuard");
        }
    }

    MovableGuard(const MovableGuard&) = delete;
    MovableGuard& operator=(const MovableGuard&) = delete;

    // BUG: this copies the handle without emptying the source.
    MovableGuard(MovableGuard&& other) noexcept : handle_(other.handle_) {}

    // BUG: this releases the old destination but neither handles self-move nor
    // empties the source after transfer.
    MovableGuard& operator=(MovableGuard&& other) {
        if (handle_ != FakeResource::invalid) {
            FakeResource::release(handle_, "starter move assignment");
        }
        handle_ = other.handle_;
        return *this;
    }

    [[nodiscard]] bool empty() const {
        return handle_ == FakeResource::invalid;
    }

    [[nodiscard]] bool owns_resource() const {
        return FakeResource::is_live(handle_);
    }

private:
    FakeResource::Handle handle_ = FakeResource::invalid;
};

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
}

void test_move_assignment() {
    FakeResource::reset();
    {
        MovableGuard source{"assignment-source"};
        MovableGuard destination{"assignment-destination"};
        destination = std::move(source);

        raii_practice::checks::require(
            source.empty(), "move assignment should empty its source");
        raii_practice::checks::require(
            destination.owns_resource(),
            "move assignment should make the destination an owner");
        raii_practice::checks::equal(
            FakeResource::successful_releases(), std::size_t{1},
            "move assignment should release the old destination handle");
        raii_practice::checks::equal(
            FakeResource::live_count(), std::size_t{1},
            "move assignment should leave only the transferred handle live");
    }
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{2},
        "the transferred handle should release when the destination dies");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "move assignment should not duplicate ownership");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "move assignment should not leak the old or new handle");
}

void test_self_move_assignment() {
    FakeResource::reset();
    {
        MovableGuard guard{"self-move"};
        guard = std::move(guard);
        raii_practice::checks::require(
            !guard.empty(), "self-move should leave the guard non-empty");
        raii_practice::checks::require(
            guard.owns_resource(),
            "self-move should leave its original resource live");
        raii_practice::checks::equal(
            FakeResource::successful_releases(), std::size_t{0},
            "self-move should not release before scope exit");
    }
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "self-move should release once at normal scope exit");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "self-move should not create duplicate release");
}

void test_acquisition_failure() {
    FakeResource::reset();
    FakeResource::fail_next_acquire();
    bool acquisition_failed = false;
    try {
        MovableGuard guard{"expected-failure"};
    } catch (const std::runtime_error&) {
        acquisition_failed = true;
    }
    raii_practice::checks::require(
        acquisition_failed, "the deterministic acquisition failure should throw");
    raii_practice::checks::equal(
        FakeResource::failed_acquires(), std::size_t{1},
        "the fake registry should record the failed acquisition");
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{0},
        "a failed construction should not release an invalid handle");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "a failed construction should not leak a handle");
}

void run_move_extension() {
    test_move_constructor();
    test_move_assignment();
    test_self_move_assignment();
    test_acquisition_failure();
}

}  // namespace

int main() {
    try {
        run_move_extension();
        std::cout << "PASS: move-extension\n";
        return 0;
    } catch (const std::exception& error) {
        std::cerr << "FAIL: move-extension: " << error.what() << '\n';
        return 1;
    }
}
