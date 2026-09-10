#include <cstdlib>
#include <functional>
#include <iostream>
#include <mutex>
#include <string>
#include <thread>
#include <vector>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

namespace parcels {

int fee(int weight) {
    if (weight <= 0) {
        return 0;
    } else if (weight <= 5) {
        return 4;
    }
    return 9;
}

}  // namespace parcels

void price_range(const std::vector<int>& weights, std::size_t first, std::size_t last, int& slot) {
    int subtotal{0};
    for (std::size_t i{first}; i < last; ++i) {
        subtotal = subtotal + parcels::fee(weights[i]);
    }
    slot = subtotal;
}

void add_guarded(std::mutex& guard, int& total, int part) {
    std::lock_guard<std::mutex> hold(guard);
    total = total + part;
}

// One joined run: three disjoint partitions priced on workers, combined under
// the single shared mutex. Disjoint ownership plus same-mutex updates fix the
// result regardless of schedule.
int one_run(const std::vector<int>& weights) {
    std::vector<int> parts(3, 0);
    std::jthread first(price_range, std::cref(weights), 0, 2, std::ref(parts[0]));
    std::jthread second(price_range, std::cref(weights), 2, 4, std::ref(parts[1]));
    std::jthread third(price_range, std::cref(weights), 4, 6, std::ref(parts[2]));
    first.join();
    second.join();
    third.join();
    std::mutex guard;
    int total{0};
    add_guarded(guard, total, parts[0]);
    add_guarded(guard, total, parts[1]);
    add_guarded(guard, total, parts[2]);
    return total;
}

void run_locked_total() {
    const std::vector<int> weights{0, 5, 6, 3, 9, 5};
    const int total{one_run(weights)};
    require(total == 30, "locked-total", "guarded total must be 30");
    // Determinism check: repeat the joined run; every round must agree. Equal
    // outputs check determinism only — they never prove race freedom, which is
    // argued in ORDERING_PROOF.md (see ordering-proof).
    for (int round{0}; round < 50; ++round) {
        require(one_run(weights) == total, "locked-total", "joined rerun must agree exactly");
    }
}

int main() {
    run_locked_total();
    std::cout << "PASS: locked-total\n";
    return 0;
}
