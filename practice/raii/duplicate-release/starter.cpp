#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <string_view>

namespace {

using raii_practice::FakeResource;

class DuplicateProneGuard final {
public:
    explicit DuplicateProneGuard(std::string_view label)
        : handle_(FakeResource::acquire_or_throw(label)) {}

    ~DuplicateProneGuard() noexcept {
        if (handle_ != FakeResource::invalid) {
            FakeResource::release(handle_, "DuplicateProneGuard");
        }
    }

    // BUG: the compiler-generated copy operations copy the integer handle.
    // Two objects now believe they own one resource.

private:
    FakeResource::Handle handle_ = FakeResource::invalid;
};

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
        DuplicateProneGuard original{"shared-handle"};
        DuplicateProneGuard copy = original;
        raii_practice::checks::equal(
            FakeResource::live_count(), std::size_t{1},
            "copying must not create a second live fake resource");
    }

    // The registry safely reports the second release. A real close/free here
    // could be undefined behaviour; this exercise deliberately does not do it.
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
