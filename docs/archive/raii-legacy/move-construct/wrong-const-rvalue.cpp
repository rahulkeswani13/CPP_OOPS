// INTENTIONALLY WRONG — do not copy this fix. It demonstrates the trap of a
// const rvalue reference: taking `const MovableGuard&&` compiles and even
// looks like a move constructor, but a const source cannot be pilfered, so
// the "move" silently copies the handle and both objects release it. The
// ownership counts below reject the duplicate.
#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <string_view>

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

    // WRONG: a const source cannot be emptied, so this copies the handle
    // while wearing move syntax. Move sources are always non-const.
    MovableGuard(const MovableGuard&& other) noexcept : handle_(other.handle_) {}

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

void run_move_construct() {
    FakeResource::reset();
    {
        MovableGuard source{"move-source"};
        MovableGuard destination{std::move(source)};
        raii_practice::checks::require(
            source.empty(), "the moved-from guard should be empty");
        raii_practice::checks::require(
            destination.owns_resource(),
            "the move destination should own the live handle");
    }
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "move construction should release the resource once");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "move construction should not duplicate ownership");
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
