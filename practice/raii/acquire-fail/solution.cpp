#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <memory>
#include <stdexcept>
#include <string_view>
#include <type_traits>

namespace {

using raii_practice::FakeResource;

// A session owns one fake handle, or is empty. Construction either acquires
// successfully or throws: there is no half-owning state.
class Session final {
public:
    explicit Session(std::string_view label)
        : handle_(FakeResource::acquire_or_throw(label)) {}

    Session() = default;

    ~Session() noexcept {
        if (handle_ != FakeResource::invalid) {
            FakeResource::release(handle_, "Session");
        }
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

static_assert(!std::is_copy_constructible_v<Session>);
static_assert(!std::is_move_constructible_v<Session>);

// Throwing factory: the exception propagates, so the caller cannot mistake a
// failed open for a live session.
std::unique_ptr<Session> open_session(std::string_view label) {
    return std::make_unique<Session>(label);
}

// Non-throwing factory: failure is reported as an empty pointer, never as a
// session that claims to own a resource it never acquired.
std::unique_ptr<Session> try_open(std::string_view label) noexcept {
    try {
        return std::make_unique<Session>(label);
    } catch (const std::runtime_error&) {
        return nullptr;
    }
}

void test_success_path() {
    FakeResource::reset();
    {
        auto session = open_session("session");
        raii_practice::checks::require(
            session->owns_resource(), "an opened session should own its handle");
        raii_practice::checks::equal(
            FakeResource::live_count(), std::size_t{1},
            "one session should keep one handle live");
    }
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "scope exit should release the session handle");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "scope exit should leave no live handle");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "the session should release exactly once");
}

void test_failed_open_throws() {
    FakeResource::reset();
    FakeResource::fail_next_acquire();
    bool open_failed = false;
    try {
        auto session = open_session("expected-failure");
        (void)session;
    } catch (const std::runtime_error&) {
        open_failed = true;
    }
    raii_practice::checks::require(
        open_failed, "a failed open must throw, not return an empty session");
    raii_practice::checks::equal(
        FakeResource::failed_acquires(), std::size_t{1},
        "the registry should record the failed acquisition");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "a failed open should leave no live handle");
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{0},
        "a session that never existed cannot release");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "a failed open must not release the invalid sentinel");
}

void test_failure_leaves_earlier_owner_alone() {
    FakeResource::reset();
    {
        auto outer = open_session("outer");
        FakeResource::fail_next_acquire();
        bool inner_failed = false;
        try {
            auto inner = open_session("inner-failure");
            (void)inner;
        } catch (const std::runtime_error&) {
            inner_failed = true;
        }
        raii_practice::checks::require(
            inner_failed, "the inner open should throw");
        raii_practice::checks::require(
            outer->owns_resource(),
            "the earlier session must still own its handle after a later failure");
        raii_practice::checks::equal(
            FakeResource::live_count(), std::size_t{1},
            "only the earlier handle should be live");
    }
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "the earlier session should still release exactly once");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "no handle should outlive its session");
}

void test_try_open_reports_failure_without_throwing() {
    FakeResource::reset();
    FakeResource::fail_next_acquire();
    auto missing = try_open("expected-failure");
    raii_practice::checks::require(
        missing == nullptr, "try_open should report failure as a null pointer");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "a failed try_open should leave no live handle");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "a failed try_open must not release anything");

    auto present = try_open("retry");
    raii_practice::checks::require(
        present != nullptr && present->owns_resource(),
        "try_open should own a handle once acquisition succeeds");
}

void test_empty_session_releases_nothing() {
    FakeResource::reset();
    {
        Session empty;
        raii_practice::checks::require(empty.empty(), "a default session is empty");
        raii_practice::checks::require(
            !empty.owns_resource(), "an empty session owns nothing");
    }
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{0},
        "destroying an empty session must not release");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "destroying an empty session must not touch the invalid sentinel");
}

void run_acquire_fail() {
    test_success_path();
    test_failed_open_throws();
    test_failure_leaves_earlier_owner_alone();
    test_try_open_reports_failure_without_throwing();
    test_empty_session_releases_nothing();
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
