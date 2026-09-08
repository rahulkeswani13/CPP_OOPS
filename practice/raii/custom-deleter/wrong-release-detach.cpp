// INTENTIONALLY WRONG — do not copy this fix. It demonstrates the trap of
// detaching with release() and then forgetting the handle: release()
// relinquishes ownership without running the deleter, so the raw handle is
// yours to clean up. Dropping it leaks the resource. The live count below
// rejects the forgotten detach.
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
        UniqueCFile file = open_c_file("detached");
        int* raw = file.release();
        raii_practice::checks::require(
            file.get() == nullptr, "release should leave the owner empty");
        raii_practice::checks::require(
            FakeResource::is_live(*raw),
            "release must not run the deleter: the handle stays live");
        // WRONG: ownership moved here, but this scope never releases the fake
        // handle and never frees the slot. (The slot leak is incidental to
        // the teaching model; the registry leak is the failed check.)
        (void)raw;
    }
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "a detached handle must still be cleaned up by its new owner");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "detaching must not release anything");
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
