#pragma once

#include <array>
#include <cstddef>
#include <initializer_list>
#include <stdexcept>
#include <string>
#include <string_view>

namespace raii_practice {

// A deliberately small, bounded resource registry used by the exercises. It
// has no operating-system handles: every acquire/release is observable and a
// second release is reported instead of becoming undefined behaviour. The
// fixed arrays keep the release path allocation-free, which lets the example
// guards make their destructors non-throwing by design.
class FakeResource final {
public:
    using Handle = int;

    static constexpr Handle invalid = -1;
    static constexpr std::size_t capacity = 64;

    static void reset() {
        state() = State{};
    }

    static void fail_next_acquire() {
        state().fail_next = true;
    }

    [[nodiscard]] static Handle acquire(std::string_view label) {
        // Labels are intentionally not stored. The bounded registry cannot
        // throw while recording an acquisition, so a successful handle is
        // never stranded by telemetry allocation.
        (void)label;
        State& current = state();
        ++current.acquire_attempts;

        if (current.fail_next) {
            current.fail_next = false;
            ++current.failed_acquires;
            return invalid;
        }

        if (current.live_count >= capacity) {
            ++current.failed_acquires;
            return invalid;
        }

        const Handle handle = current.next_handle++;
        current.live_handles[current.live_count] = handle;
        ++current.live_count;
        ++current.successful_acquires;
        return handle;
    }

    [[nodiscard]] static Handle acquire_or_throw(std::string_view label) {
        const Handle handle = acquire(label);
        if (handle == invalid) {
            throw std::runtime_error(
                "fake resource acquisition failed for " + std::string(label));
        }
        return handle;
    }

    // Returns false for an invalid or already released handle. This is the
    // intentional debugging signal used by the duplicate-release exercise.
    static bool release(Handle handle, std::string_view label = {}) noexcept {
        (void)label;
        State& current = state();
        ++current.release_attempts;

        std::size_t found = current.live_count;
        for (std::size_t index = 0; index < current.live_count; ++index) {
            if (current.live_handles[index] == handle) {
                found = index;
                break;
            }
        }

        if (found == current.live_count) {
            ++current.duplicate_releases;
            return false;
        }

        for (std::size_t index = found + 1; index < current.live_count; ++index) {
            current.live_handles[index - 1] = current.live_handles[index];
        }
        --current.live_count;
        if (current.release_order_count < capacity) {
            current.release_order[current.release_order_count] = handle;
            ++current.release_order_count;
        }
        ++current.successful_releases;
        return true;
    }

    [[nodiscard]] static bool use(Handle handle) {
        return is_live(handle);
    }

    [[nodiscard]] static bool is_live(Handle handle) {
        const State& current = state();
        for (std::size_t index = 0; index < current.live_count; ++index) {
            if (current.live_handles[index] == handle) {
                return true;
            }
        }
        return false;
    }

    [[nodiscard]] static std::size_t live_count() {
        return state().live_count;
    }

    [[nodiscard]] static std::size_t acquire_attempts() {
        return state().acquire_attempts;
    }

    [[nodiscard]] static std::size_t successful_acquires() {
        return state().successful_acquires;
    }

    [[nodiscard]] static std::size_t failed_acquires() {
        return state().failed_acquires;
    }

    [[nodiscard]] static std::size_t release_attempts() {
        return state().release_attempts;
    }

    [[nodiscard]] static std::size_t successful_releases() {
        return state().successful_releases;
    }

    [[nodiscard]] static std::size_t duplicate_release_count() {
        return state().duplicate_releases;
    }

    [[nodiscard]] static bool release_order_is(
        std::initializer_list<Handle> expected) noexcept {
        const State& current = state();
        if (expected.size() != current.release_order_count) {
            return false;
        }
        std::size_t index = 0;
        for (const Handle handle : expected) {
            if (current.release_order[index] != handle) {
                return false;
            }
            ++index;
        }
        return true;
    }

private:
    struct State {
        Handle next_handle = 1;
        bool fail_next = false;
        std::size_t acquire_attempts = 0;
        std::size_t successful_acquires = 0;
        std::size_t failed_acquires = 0;
        std::size_t release_attempts = 0;
        std::size_t successful_releases = 0;
        std::size_t duplicate_releases = 0;
        std::array<Handle, capacity> live_handles{};
        std::size_t live_count = 0;
        std::array<Handle, capacity> release_order{};
        std::size_t release_order_count = 0;
    };

    static State& state() {
        static State current;
        return current;
    }
};

}  // namespace raii_practice
