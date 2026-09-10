#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <stdexcept>
#include <string_view>
#include <type_traits>
#include <utility>

namespace {

using raii_practice::FakeResource;

// A noncopyable owner with a working move constructor (given) and an
// explicit move assignment. Assignment has two jobs: release the
// destination's current handle, then take the source's handle and leave the
// source empty. Self-move must preserve the one owned resource.
class MovableGuard final {
public:
    explicit MovableGuard(std::string_view label)
        : handle_(FakeResource::acquire_or_throw(label)) {}

    ~MovableGuard() noexcept {
        release_owned_handle();
    }

    MovableGuard(const MovableGuard&) = delete;
    MovableGuard& operator=(const MovableGuard&) = delete;

    MovableGuard(MovableGuard&& other) noexcept
        : handle_(std::exchange(other.handle_, FakeResource::invalid)) {}

    MovableGuard& operator=(MovableGuard&& other) {
        if (this == &other) {
            return *this;
        }
        release_owned_handle();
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
    void release_owned_handle() noexcept {
        if (handle_ != FakeResource::invalid) {
            FakeResource::release(handle_, "MovableGuard");
            handle_ = FakeResource::invalid;
        }
    }

    FakeResource::Handle handle_ = FakeResource::invalid;
};

static_assert(!std::is_copy_assignable_v<MovableGuard>);
static_assert(std::is_move_assignable_v<MovableGuard>);

void test_move_assignment_into_occupied() {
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

void test_move_assignment_from_empty_source() {
    FakeResource::reset();
    {
        MovableGuard spent{"spent-source"};
        MovableGuard keeper{std::move(spent)};
        MovableGuard destination{"assignment-destination"};
        destination = std::move(spent);
        raii_practice::checks::require(
            destination.empty(),
            "assigning from an empty source should empty the destination");
        raii_practice::checks::require(
            keeper.owns_resource(),
            "the earlier transfer should be unaffected");
        raii_practice::checks::equal(
            FakeResource::successful_releases(), std::size_t{1},
            "assigning from empty should still release the old handle");
        raii_practice::checks::equal(
            FakeResource::live_count(), std::size_t{1},
            "only the keeper handle should be live");
    }
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{2},
        "both handles should release exactly once");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "assigning from empty should not duplicate ownership");
}

void test_self_move_assignment() {
    FakeResource::reset();
    {
        MovableGuard guard{"self-move"};
        // A distinct expression for the same object, so the self-move path is
        // exercised without tripping -Wself-move under -Wall.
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
        FakeResource::live_count(), std::size_t{0},
        "a failed construction should not leak a handle");
}

void run_move_assign() {
    test_move_assignment_into_occupied();
    test_move_assignment_from_empty_source();
    test_self_move_assignment();
    test_acquisition_failure();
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
