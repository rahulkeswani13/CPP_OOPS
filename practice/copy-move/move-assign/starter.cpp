// Starter: finish the transfer (guard self-move AND empty the source).
// Run: c++ -std=c++20 -Wall -Wextra -Wpedantic practice/copy-move/move-assign/starter.cpp -o /tmp/cma-starter && /tmp/cma-starter
#include <cstddef>
#include <cstdlib>
#include <iostream>
#include <stdexcept>
#include <utility>

void require(bool condition, const char* exercise, const char* message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// Bounded, allocation-free claim registry backing the exercise owner.
// Handles are small integers; only Ledger::empty means "owns nothing".
// Releasing anything else twice is reported (never undefined behavior),
// so ownership mistakes fail checks instead of corrupting memory.
struct Ledger {
    using Handle = int;
    static constexpr Handle empty = -1;
    static constexpr std::size_t capacity = 32;
    static inline bool live_slots[capacity] = {};
    static inline std::size_t live = 0;
    static inline std::size_t released_ok = 0;
    static inline std::size_t double_release = 0;
    static inline int next = 0;
    static inline bool fail_next = false;

    static void reset() {
        live = 0;
        released_ok = 0;
        double_release = 0;
        next = 0;
        fail_next = false;
        for (std::size_t i{0}; i < capacity; ++i) {
            live_slots[i] = false;
        }
    }
    static void fail_next_acquire() { fail_next = true; }
    static Handle acquire_or_throw(const char* label) {
        (void)label;
        if (fail_next) {
            fail_next = false;
            throw std::runtime_error("claim acquisition failed");
        }
        if (next >= static_cast<int>(capacity)) {
            throw std::runtime_error("claim registry full");
        }
        const Handle handle{next++};
        live_slots[static_cast<std::size_t>(handle)] = true;
        ++live;
        return handle;
    }
    static bool release(Handle handle) noexcept {
        if (handle == empty || handle < 0 ||
            static_cast<std::size_t>(handle) >= capacity ||
            !live_slots[static_cast<std::size_t>(handle)]) {
            ++double_release;
            return false;
        }
        live_slots[static_cast<std::size_t>(handle)] = false;
        --live;
        ++released_ok;
        return true;
    }
    static bool is_live(Handle handle) {
        return handle != empty && handle >= 0 &&
            static_cast<std::size_t>(handle) < capacity &&
            live_slots[static_cast<std::size_t>(handle)];
    }
};

class ClaimTicket final {
public:
    explicit ClaimTicket(const char* label)
        : handle_(Ledger::acquire_or_throw(label)) {}

    ~ClaimTicket() noexcept {
        if (handle_ != Ledger::empty) {
            Ledger::release(handle_);
        }
    }

    ClaimTicket(const ClaimTicket&) = delete;
    ClaimTicket& operator=(const ClaimTicket&) = delete;

    ClaimTicket(ClaimTicket&& other) noexcept
        : handle_(std::exchange(other.handle_, Ledger::empty)) {}

    // TODO: finish the transfer. This releases the destination's old handle
    // but neither guards self-move nor empties the source, so one claim
    // ends up with two owners (and a self-move destroys its own handle).
    ClaimTicket& operator=(ClaimTicket&& other) noexcept {
        if (handle_ != Ledger::empty) {
            Ledger::release(handle_);
        }
        handle_ = other.handle_;
        return *this;
    }

    [[nodiscard]] bool empty() const { return handle_ == Ledger::empty; }
    [[nodiscard]] bool owns() const { return Ledger::is_live(handle_); }

private:
    Ledger::Handle handle_ = Ledger::empty;
};

void test_assign_into_occupied() {
    Ledger::reset();
    {
        ClaimTicket source{"assignment-source"};
        ClaimTicket destination{"assignment-destination"};
        destination = std::move(source);
        require(source.empty(), "move-assign", "move assignment should empty its source");
        require(destination.owns(), "move-assign", "move assignment should make the destination an owner");
        require(Ledger::released_ok == 1, "move-assign", "move assignment should release the old destination handle");
        require(Ledger::live == 1, "move-assign", "move assignment should leave only the transferred handle live");
    }
    require(Ledger::released_ok == 2, "move-assign", "the transferred handle should release when the destination dies");
    require(Ledger::double_release == 0, "move-assign", "move assignment should not duplicate ownership");
    require(Ledger::live == 0, "move-assign", "move assignment should not leak");
}

void test_self_move() {
    Ledger::reset();
    {
        ClaimTicket guard{"self-move"};
        ClaimTicket& same = guard;
        guard = std::move(same);
        require(!guard.empty(), "move-assign", "self-move should leave the ticket non-empty");
        require(guard.owns(), "move-assign", "self-move should leave its original claim live");
        require(Ledger::released_ok == 0, "move-assign", "self-move should not release before scope exit");
    }
    require(Ledger::released_ok == 1, "move-assign", "self-move should release once at normal scope exit");
    require(Ledger::double_release == 0, "move-assign", "self-move should not create a duplicate release");
}

void test_assign_from_empty() {
    Ledger::reset();
    {
        ClaimTicket source{"empty-source"};
        ClaimTicket spare{std::move(source)};
        ClaimTicket destination{"stays"};
        destination = std::move(source);
        require(destination.empty(), "move-assign", "assignment from an empty source should empty the destination");
        require(Ledger::released_ok == 1, "move-assign", "assignment from empty should still release the old handle");
        require(Ledger::live == 1, "move-assign", "only the spare should keep a handle");
    }
    require(Ledger::released_ok == 2, "move-assign", "the spare handle should release at scope exit");
    require(Ledger::double_release == 0, "move-assign", "assignment from empty should not duplicate ownership");
    require(Ledger::live == 0, "move-assign", "assignment from empty should not leak");
}

void test_acquisition_failure() {
    Ledger::reset();
    Ledger::fail_next_acquire();
    bool acquisition_failed = false;
    try {
        ClaimTicket ticket{"expected-failure"};
        (void)ticket;
    } catch (const std::runtime_error&) {
        acquisition_failed = true;
    }
    require(acquisition_failed, "move-assign", "the deterministic acquisition failure should throw");
    require(Ledger::live == 0, "move-assign", "a failed construction should not leak a handle");
}

void run_move_assign() {
    test_assign_into_occupied();
    test_self_move();
    test_assign_from_empty();
    test_acquisition_failure();
}

int main() {
    run_move_assign();
    std::cout << "PASS: move-assign\n";
    return 0;
}
