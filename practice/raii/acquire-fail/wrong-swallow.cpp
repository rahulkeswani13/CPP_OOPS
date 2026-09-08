// INTENTIONALLY WRONG — do not copy this fix. It demonstrates the trap of
// swallowing a constructor failure: catching the acquisition exception inside
// the constructor and storing the invalid sentinel leaves a "zombie" session
// that claims to exist but owns nothing. Callers then dereference a dead
// resource instead of handling the failure. The checks below reject it.
#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <memory>
#include <stdexcept>
#include <string_view>

namespace {

using raii_practice::FakeResource;

class Session final {
public:
    // WRONG: "constructors should never throw" is misapplied here. An owner
    // that cannot acquire has no valid state; hiding the failure manufactures
    // one.
    explicit Session(std::string_view label) : handle_(FakeResource::invalid) {
        try {
            handle_ = FakeResource::acquire_or_throw(label);
        } catch (const std::runtime_error&) {
            handle_ = FakeResource::invalid;
        }
    }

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

std::unique_ptr<Session> open_session(std::string_view label) {
    return std::make_unique<Session>(label);
}

void run_acquire_fail() {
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

    FakeResource::reset();
    {
        auto session = open_session("session");
        raii_practice::checks::require(
            session->owns_resource(), "an opened session should own its handle");
    }
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{1},
        "scope exit should release the session handle");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "the session should release exactly once");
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
