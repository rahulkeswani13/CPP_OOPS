// INTENTIONALLY WRONG — do not copy this fix. It demonstrates the trap of
// releasing without checking the empty state: the destructor hands the
// invalid sentinel to the registry, which reports a duplicate release. An
// empty owner must destroy silently. The duplicate-release count below
// rejects this destructor.
#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <string_view>

namespace {

using raii_practice::FakeResource;

class Session final {
public:
    explicit Session(std::string_view label)
        : handle_(FakeResource::acquire_or_throw(label)) {}

    Session() = default;

    // WRONG: releasing unconditionally also "releases" the sentinel held by
    // empty sessions, which the registry reports as a duplicate release.
    ~Session() noexcept {
        FakeResource::release(handle_, "Session");
    }

    Session(const Session&) = delete;
    Session& operator=(const Session&) = delete;
    Session(Session&&) = delete;
    Session& operator=(Session&&) = delete;

    [[nodiscard]] bool empty() const {
        return handle_ == FakeResource::invalid;
    }

    [[nodiscard]] bool owns_resource() const {
        return FakeResource::is_live(handle_);
    }

private:
    FakeResource::Handle handle_ = FakeResource::invalid;
};

void run_acquire_fail() {
    FakeResource::reset();
    {
        Session live{"session"};
        raii_practice::checks::require(
            live.owns_resource(), "an opened session should own its handle");
    }
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "scope exit should release the session handle");

    FakeResource::reset();
    {
        Session empty;
        raii_practice::checks::require(empty.empty(), "a default session is empty");
    }
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{0},
        "destroying an empty session must not release");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "destroying an empty session must not touch the invalid sentinel");
}

}  // namespace

int main() {
    try {
        run_acquire_fail();
        std::cout << "PASS: acquire-fail\n";
        return 0;
    } catch (const std::exception& error) {
        std::cerr << "FAIL: acquire-fail: " << error.what() << '\n';
        return 1;
    }
}
