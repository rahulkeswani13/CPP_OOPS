// INTENTIONALLY WRONG — do not copy this fix. It demonstrates the trap of
// skipping the self-move check: every distinct-object transfer works, but
// `guard = std::move(guard)` releases its own handle and then holds the dead
// value. Self-move is rare but legal, so the guard must be explicit. The
// self-move checks below reject this assignment.
#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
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
            FakeResource::release(handle_, "MovableGuard");
        }
    }

    MovableGuard(const MovableGuard&) = delete;
    MovableGuard& operator=(const MovableGuard&) = delete;

    MovableGuard(MovableGuard&& other) noexcept
        : handle_(std::exchange(other.handle_, FakeResource::invalid)) {}

    // WRONG: correct for distinct objects, fatal for self-move. The old
    // handle is released before anyone checks whether it is also the source.
    MovableGuard& operator=(MovableGuard&& other) {
        if (handle_ != FakeResource::invalid) {
            FakeResource::release(handle_, "move assignment");
            handle_ = FakeResource::invalid;
        }
        handle_ = std::exchange(other.handle_, FakeResource::invalid);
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

void run_move_assign() {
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
    }
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{2},
        "distinct-object assignment should release both handles once each");

    FakeResource::reset();
    {
        MovableGuard guard{"self-move"};
        MovableGuard& same = guard;
        guard = std::move(same);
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
        "self-move should not create a duplicate release");
}

}  // namespace

int main() {
    try {
        run_move_assign();
        std::cout << "PASS: move-assign\n";
        return 0;
    } catch (const std::exception& error) {
        std::cerr << "FAIL: move-assign: " << error.what() << '\n';
        return 1;
    }
}
