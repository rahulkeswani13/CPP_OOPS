// INTENTIONALLY WRONG — do not copy this fix. It demonstrates the trap of
// taking an owning guard by value: the by-value parameter copies the handle,
// so the worker and the caller both release the same resource. Owners must be
// passed by reference (or moved); only borrowers cross function boundaries by
// value. The duplicate-release count below rejects this call.
#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <string_view>

namespace {

using raii_practice::FakeResource;

class ValueTakenGuard final {
public:
    explicit ValueTakenGuard(std::string_view label)
        : handle_(FakeResource::acquire_or_throw(label)) {}

    ~ValueTakenGuard() noexcept {
        if (handle_ != FakeResource::invalid) {
            FakeResource::release(handle_, "ValueTakenGuard");
        }
    }

    // BUG (kept deliberately): the defaulted copy lets a by-value parameter
    // duplicate ownership at the call boundary.
    ValueTakenGuard(const ValueTakenGuard&) = default;
    ValueTakenGuard& operator=(const ValueTakenGuard&) = default;

    [[nodiscard]] bool owns_resource() const {
        return FakeResource::is_live(handle_);
    }

private:
    FakeResource::Handle handle_ = FakeResource::invalid;
};

// WRONG signature: an owner must not cross into a worker by value.
void inspect_copy(ValueTakenGuard guard) {
    raii_practice::checks::require(
        guard.owns_resource(), "the worker should see a live handle");
}

void run_duplicate_release() {
    FakeResource::reset();
    {
        ValueTakenGuard owner{"shared-handle"};
        inspect_copy(owner);  // Copies the handle into the parameter.
        raii_practice::checks::require(
            owner.owns_resource(), "the caller should still own its handle");
    }

    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "one resource has exactly one release");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "the owner must not release one handle twice");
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
