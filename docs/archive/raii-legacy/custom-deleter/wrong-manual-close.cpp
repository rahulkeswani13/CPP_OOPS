// INTENTIONALLY WRONG — do not copy this fix. It demonstrates the trap of
// closing by hand next to a custom deleter: the manual release plus the
// deleter's release report a duplicate release for one handle. With a deleter
// in place, the owner is the only closer; extra "safety" closes are the bug.
// The duplicate-release count below rejects this belt-and-braces close.
#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <memory>
#include <string_view>

namespace {

using raii_practice::FakeResource;

struct CFileDeleter {
    void operator()(int* slot) const noexcept {
        if (slot != nullptr) {
            FakeResource::release(*slot, "c-handle");
            delete slot;
        }
    }
};

using UniqueCFile = std::unique_ptr<int, CFileDeleter>;

UniqueCFile open_c_file(std::string_view label) {
    return UniqueCFile{new int(FakeResource::acquire_or_throw(label))};
}

void run_custom_deleter() {
    FakeResource::reset();
    {
        UniqueCFile file = open_c_file("c-file");
        raii_practice::checks::require(
            FakeResource::is_live(*file), "an opened C handle should be live");
        // WRONG: the deleter already owns cleanup. This manual close runs the
        // release a first time; scope exit runs it again.
        FakeResource::release(*file, "manual-close");
    }
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "one handle has exactly one release");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "a manual close next to a deleter must not double-release");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "scope exit should leave no live handle");
}

}  // namespace

int main() {
    try {
        run_custom_deleter();
        std::cout << "PASS: custom-deleter\n";
        return 0;
    } catch (const std::exception& error) {
        std::cerr << "FAIL: custom-deleter: " << error.what() << '\n';
        return 1;
    }
}
