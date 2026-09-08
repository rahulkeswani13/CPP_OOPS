#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <string_view>
#include <type_traits>

namespace {

using raii_practice::FakeResource;

class SingleOwnerGuard final {
public:
    explicit SingleOwnerGuard(std::string_view label)
        : handle_(FakeResource::acquire_or_throw(label)) {}

    ~SingleOwnerGuard() noexcept {
        if (handle_ != FakeResource::invalid) {
            FakeResource::release(handle_, "SingleOwnerGuard");
        }
    }

    // This first owner has no transfer operation yet. Making the policy
    // explicit is the repair: a copied integer is not a copied resource.
    SingleOwnerGuard(const SingleOwnerGuard&) = delete;
    SingleOwnerGuard& operator=(const SingleOwnerGuard&) = delete;
    SingleOwnerGuard(SingleOwnerGuard&&) = delete;
    SingleOwnerGuard& operator=(SingleOwnerGuard&&) = delete;

private:
    FakeResource::Handle handle_ = FakeResource::invalid;
};

static_assert(!std::is_copy_constructible_v<SingleOwnerGuard>);
static_assert(!std::is_move_constructible_v<SingleOwnerGuard>);

void run_duplicate_release() {
    FakeResource::reset();
    const FakeResource::Handle released = FakeResource::acquire("use-check");
    raii_practice::checks::require(
        FakeResource::use(released), "a live fake handle should be usable");
    raii_practice::checks::require(
        FakeResource::release(released, "use-check"),
        "the use-check handle should release successfully");
    raii_practice::checks::require(
        !FakeResource::use(released),
        "an already released fake handle should no longer be usable");

    FakeResource::reset();
    {
        SingleOwnerGuard owner{"single-owner"};
        raii_practice::checks::equal(
            FakeResource::live_count(), std::size_t{1},
            "one owner should keep one fake resource live");
    }

    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "the single owner should release once");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "the repaired type cannot release one handle twice");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "the resource should not remain live");
}

}  // namespace

int main() {
    try {
        run_duplicate_release();
        std::cout << "PASS: duplicate-release\n";
        return 0;
    } catch (const std::exception& error) {
        std::cerr << "FAIL: duplicate-release: " << error.what() << '\n';
        return 1;
    }
}
