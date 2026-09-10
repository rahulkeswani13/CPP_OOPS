// Reference solution: noncopyable claim owner with transfer-only construction.
// Run: c++ -std=c++20 -Wall -Wextra -Wpedantic practice/copy-move/move-construct/solution.cpp -o /tmp/cm-solution && /tmp/cm-solution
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

// A noncopyable owner with an explicit move constructor. Moving takes the
// handle and leaves the source empty; the moved-from ticket stays valid and
// destroys silently. (Move assignment is deleted here on purpose: it gets its
// own exercise.)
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

    ClaimTicket& operator=(ClaimTicket&&) = delete;

    [[nodiscard]] bool empty() const { return handle_ == Ledger::empty; }
    [[nodiscard]] bool owns() const { return Ledger::is_live(handle_); }

private:
    Ledger::Handle handle_ = Ledger::empty;
};

ClaimTicket make_ticket(const char* label) { return ClaimTicket{label}; }

void test_single_move() {
    Ledger::reset();
    {
        ClaimTicket source{"move-source"};
        ClaimTicket destination{std::move(source)};
        require(source.empty(), "move-construct", "the moved-from ticket should be empty");
        require(destination.owns(), "move-construct", "the move destination should own the live handle");
        require(Ledger::live == 1, "move-construct", "moving should preserve one live claim");
    }
    require(Ledger::released_ok == 1, "move-construct", "move construction should release the claim once");
    require(Ledger::double_release == 0, "move-construct", "move construction should not duplicate ownership");
}

void test_chained_moves() {
    Ledger::reset();
    {
        ClaimTicket first{"chain"};
        ClaimTicket second{std::move(first)};
        ClaimTicket third{std::move(second)};
        require(first.empty() && second.empty(), "move-construct", "every moved-from ticket in the chain should be empty");
        require(third.owns(), "move-construct", "the final ticket should own the handle");
    }
    require(Ledger::released_ok == 1, "move-construct", "a move chain should release the claim once");
    require(Ledger::double_release == 0, "move-construct", "a move chain should not duplicate ownership");
}

void test_factory_return() {
    Ledger::reset();
    {
        ClaimTicket ticket{make_ticket("factory")};
        require(ticket.owns(), "move-construct", "the factory ticket should own its handle");
        require(Ledger::live == 1, "move-construct", "the factory path should hold one live claim");
    }
    require(Ledger::released_ok == 1, "move-construct", "the factory ticket should release once");
    require(Ledger::double_release == 0, "move-construct", "the factory path should not duplicate ownership");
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
    require(acquisition_failed, "move-construct", "the deterministic acquisition failure should throw");
    require(Ledger::live == 0, "move-construct", "a failed construction should not leak a handle");
}

void run_move_construct() {
    test_single_move();
    test_chained_moves();
    test_factory_return();
    test_acquisition_failure();
}

int main() {
    run_move_construct();
    std::cout << "PASS: move-construct\n";
    return 0;
}
