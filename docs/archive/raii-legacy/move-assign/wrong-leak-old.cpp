// INTENTIONALLY WRONG — do not copy this fix. It demonstrates the trap of
// transferring without releasing the destination's old handle: the new
// ownership looks right, but the replaced resource leaks. Assignment must
// clean up before it takes over. The release count below rejects the leak.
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

    // WRONG: takes the source handle but abandons the destination's previous
    // handle without releasing it. The old resource leaks.
    MovableGuard& operator=(MovableGuard&& other) {
        if (this == &other) {
            return *this;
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
        raii_practice::checks::equal(
            FakeResource::successful_releases(), std::size_t{1},
            "move assignment should release the old destination handle");
        raii_practice::checks::equal(
            FakeResource::live_count(), std::size_t{1},
            "move assignment should leave only the transferred handle live");
    }
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "move assignment should not leak the replaced handle");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "move assignment should not duplicate ownership");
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
