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

// Plausible-but-wrong: the boundary weight 5 was priced at 9 instead of 4, so
// the "traced" constants describe a different fee rule than the frozen bands.
const int kFirstExpected{18};
const int kSecondExpected{16};
const int kTotalExpected{34};

int one_run(const std::vector<int>& weights) {
    std::vector<int> parts(2, 0);
    std::jthread first(price_range, std::cref(weights), 0, 3, std::ref(parts[0]));
    std::jthread second(price_range, std::cref(weights), 3, 6, std::ref(parts[1]));
    first.join();
    second.join();
    require(parts[0] == kFirstExpected, "ordering-proof", "first partition must match the traced subtotal");
    require(parts[1] == kSecondExpected, "ordering-proof", "second partition must match the traced subtotal");
    std::mutex guard;
    int total{0};
    add_guarded(guard, total, parts[0]);
    add_guarded(guard, total, parts[1]);
    return total;
}

void run_ordering_proof() {
    const std::vector<int> weights{0, 5, 6, 3, 9, 5};
    const int total{one_run(weights)};
    require(total == kTotalExpected, "ordering-proof", "combined total must match the traced total");
    for (int round{0}; round < 50; ++round) {
        require(one_run(weights) == total, "ordering-proof", "joined rerun must agree exactly");
    }
}

int main() {
    run_ordering_proof();
    std::cout << "PASS: ordering-proof\n";
    return 0;
}
