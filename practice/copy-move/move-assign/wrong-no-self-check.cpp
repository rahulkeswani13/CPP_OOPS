// INTENTIONALLY WRONG — do not copy this fix. It demonstrates the trap of
// skipping the self-move check: every distinct-object transfer works, but
// `ticket = std::move(ticket)` releases its own handle and then holds the
// dead value. Self-move is rare but legal, so the guard must be explicit.
// The self-move checks below reject this assignment.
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
    static Handle acquire_or_throw(const char* label) {
        (void)label;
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

    // WRONG: correct for distinct objects, fatal for self-move. The old
    // handle is released before anyone checks whether it is also the source.
    ClaimTicket& operator=(ClaimTicket&& other) noexcept {
        if (handle_ != Ledger::empty) {
            Ledger::release(handle_);
            handle_ = Ledger::empty;
        }
        handle_ = std::exchange(other.handle_, Ledger::empty);
        return *this;
    }

    [[nodiscard]] bool empty() const { return handle_ == Ledger::empty; }
    [[nodiscard]] bool owns() const { return Ledger::is_live(handle_); }

private:
    Ledger::Handle handle_ = Ledger::empty;
};

void run_move_assign() {
    Ledger::reset();
    {
        ClaimTicket source{"assignment-source"};
        ClaimTicket destination{"assignment-destination"};
        destination = std::move(source);
        require(source.empty(), "move-assign", "move assignment should empty its source");
        require(destination.owns(), "move-assign", "move assignment should make the destination an owner");
    }
    require(Ledger::released_ok == 2, "move-assign", "distinct-object assignment should release both handles once each");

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

int main() {
    run_move_assign();
    std::cout << "PASS: move-assign\n";
    return 0;
}
