// INTENTIONALLY WRONG — do not copy this fix. It demonstrates the trap of
// deleting only the copy constructor: copy assignment still copies the raw
// integer handle, so two objects end up owning one resource (and the
// destination's original handle leaks). The ownership counts below reject it.
#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <string_view>

namespace {

using raii_practice::FakeResource;

class HalfFixedGuard final {
public:
    explicit HalfFixedGuard(std::string_view label)
        : handle_(FakeResource::acquire_or_throw(label)) {}

    ~HalfFixedGuard() noexcept {
        if (handle_ != FakeResource::invalid) {
            FakeResource::release(handle_, "HalfFixedGuard");
        }
    }

    // WRONG: deleting only construction still leaves assignment copying the
    // handle. Ownership policy must cover every copy operation.
    HalfFixedGuard(const HalfFixedGuard&) = delete;
    HalfFixedGuard& operator=(const HalfFixedGuard&) = default;

    HalfFixedGuard(HalfFixedGuard&&) = delete;
    HalfFixedGuard& operator=(HalfFixedGuard&&) = delete;

private:
    FakeResource::Handle handle_ = FakeResource::invalid;
};

void run_duplicate_release() {
    FakeResource::reset();
    {
        HalfFixedGuard original{"shared-handle"};
        HalfFixedGuard other{"other-handle"};
        other = original;  // Copies the handle; "other-handle" now leaks.
        raii_practice::checks::equal(
            FakeResource::live_count(), std::size_t{2},
            "assignment must not create a second owner for one resource");
    }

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
