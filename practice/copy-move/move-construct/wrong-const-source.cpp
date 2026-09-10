// INTENTIONALLY WRONG — do not copy this fix. It demonstrates the trap of a
// const move source: taking `const ClaimTicket&&` compiles and even looks
// like a move constructor, but a const source cannot be emptied, so the
// "move" silently copies the handle and both tickets release it. The
// ownership counts below reject the duplicate.
#include <cstddef>
#include <cstdlib>
#include <iostream>
#include <stdexcept>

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

    // WRONG: a const source cannot be emptied, so this copies the handle
    // while wearing move syntax. Move sources are always non-const.
    ClaimTicket(const ClaimTicket&& other) noexcept : handle_(other.handle_) {}

    ClaimTicket& operator=(ClaimTicket&&) = delete;

    [[nodiscard]] bool empty() const { return handle_ == Ledger::empty; }
    [[nodiscard]] bool owns() const { return Ledger::is_live(handle_); }

private:
    Ledger::Handle handle_ = Ledger::empty;
};

void run_move_construct() {
    Ledger::reset();
    {
        ClaimTicket source{"move-source"};
        ClaimTicket destination{std::move(source)};
        require(source.empty(), "move-construct", "the moved-from ticket should be empty");
        require(destination.owns(), "move-construct", "the move destination should own the live handle");
    }
    require(Ledger::released_ok == 1, "move-construct", "move construction should release the claim once");
    require(Ledger::double_release == 0, "move-construct", "move construction should not duplicate ownership");
}

int main() {
    run_move_construct();
    std::cout << "PASS: move-construct\n";
    return 0;
}
