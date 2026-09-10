// INTENTIONALLY WRONG — do not copy this fix. It demonstrates the trap of
// clearing the source with the wrong sentinel: only FakeResource::invalid
// marks "owns nothing". Storing 0 leaves a handle that still compares as
// owned, so the moved-from destructor reports a duplicate release. The
// duplicate-release count below rejects this almost-right transfer.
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

    // WRONG: 0 is not the empty sentinel. The source keeps a value its
    // destructor treats as owned, and the registry has never seen handle 0.
    MovableGuard(MovableGuard&& other) noexcept
        : handle_(std::exchange(other.handle_, 0)) {}

    MovableGuard& operator=(MovableGuard&&) = delete;

    [[nodiscard]] bool owns_resource() const {
        return FakeResource::is_live(handle_);
    }

private:
    FakeResource::Handle handle_ = FakeResource::invalid;
};

void run_move_construct() {
    FakeResource::reset();
    {
        MovableGuard source{"move-source"};
        MovableGuard destination{std::move(source)};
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
        "the moved-from guard must destroy silently");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "move construction should not leak");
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
