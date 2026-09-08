#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <stdexcept>
#include <string_view>
#include <type_traits>

namespace {

using raii_practice::FakeResource;

class NoncopyableGuard final {
public:
    explicit NoncopyableGuard(std::string_view label)
        : handle_(FakeResource::acquire_or_throw(label)) {}

    ~NoncopyableGuard() noexcept {
        if (handle_ != FakeResource::invalid) {
            FakeResource::release(handle_, "NoncopyableGuard");
        }
    }

    NoncopyableGuard(const NoncopyableGuard&) = delete;
    NoncopyableGuard& operator=(const NoncopyableGuard&) = delete;
    NoncopyableGuard(NoncopyableGuard&&) = delete;
    NoncopyableGuard& operator=(NoncopyableGuard&&) = delete;

    [[nodiscard]] bool owns_resource() const {
        return FakeResource::is_live(handle_);
    }

private:
    FakeResource::Handle handle_ = FakeResource::invalid;
};

static_assert(!std::is_copy_constructible_v<NoncopyableGuard>);
static_assert(!std::is_move_constructible_v<NoncopyableGuard>);

void return_early() {
    NoncopyableGuard guard{"early-return"};
    if (guard.owns_resource()) {
        return;
    }
}

void throw_after_acquire() {
    NoncopyableGuard guard{"caught-exception"};
    throw std::runtime_error("body failed after acquiring a resource");
}

class ThrowingMember final {
public:
    explicit ThrowingMember(bool should_throw) {
        if (should_throw) {
            throw std::runtime_error("later member construction failed");
        }
    }
};

// resource_ is fully constructed before later_ because members initialize in
// declaration order. If later_ throws, resource_'s destructor still runs.
class OwnerThenThrow final {
public:
    explicit OwnerThenThrow(bool fail_later)
        : resource_("fully-constructed-member"), later_(fail_later) {}

private:
    NoncopyableGuard resource_;
    ThrowingMember later_;
};

void run_guard_basics() {
    FakeResource::reset();
    {
        NoncopyableGuard guard{"scope"};
        raii_practice::checks::require(
            guard.owns_resource(), "the guard should own a live handle");
        raii_practice::checks::equal(
            FakeResource::live_count(), std::size_t{1},
            "one handle should be live inside the scope");
    }
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "scope exit should release the handle");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "scope exit should leave no live handle");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "scope exit should release exactly once");

    FakeResource::reset();
    return_early();
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "early return should still release the handle");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "early return should leave no live handle");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "early return should release exactly once");

    FakeResource::reset();
    bool body_failed = false;
    try {
        throw_after_acquire();
    } catch (const std::runtime_error&) {
        body_failed = true;
    }
    raii_practice::checks::require(
        body_failed, "the body exception should be caught by the caller");
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "stack unwinding should release an acquired guard");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "caught exception should leave no live handle");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "caught exception should release exactly once");

    FakeResource::reset();
    FakeResource::fail_next_acquire();
    bool acquisition_failed = false;
    try {
        NoncopyableGuard guard{"expected-failure"};
    } catch (const std::runtime_error&) {
        acquisition_failed = true;
    }
    raii_practice::checks::require(
        acquisition_failed, "the deterministic acquisition failure should throw");
    raii_practice::checks::equal(
        FakeResource::failed_acquires(), std::size_t{1},
        "the fake registry should record the failed acquisition");
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{0},
        "a guard that never finished construction cannot release");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "failed construction should leave no live handle");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "failed construction should not release an invalid handle");

    FakeResource::reset();
    bool member_failed = false;
    try {
        OwnerThenThrow object{true};
    } catch (const std::runtime_error&) {
        member_failed = true;
    }
    raii_practice::checks::require(
        member_failed, "the later member should throw during construction");
    raii_practice::checks::equal(
        FakeResource::successful_acquires(), std::size_t{1},
        "the owner member should finish construction first");
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "a fully constructed member must be destroyed during unwinding");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "construction unwinding should release exactly once");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "member construction failure should not leak the earlier owner");
}

}  // namespace

int main() {
    try {
        run_guard_basics();
        std::cout << "PASS: guard-basics\n";
        return 0;
    } catch (const std::exception& error) {
        std::cerr << "FAIL: guard-basics: " << error.what() << '\n';
        return 1;
    }
}
