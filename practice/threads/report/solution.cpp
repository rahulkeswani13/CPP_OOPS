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

// One joined run returning both partition subtotals and the guarded total.
void one_run(const std::vector<int>& weights, std::vector<int>& parts, int& total) {
    std::jthread first(price_range, std::cref(weights), 0, 3, std::ref(parts[0]));
    std::jthread second(price_range, std::cref(weights), 3, 6, std::ref(parts[1]));
    first.join();
    second.join();
    std::mutex guard;
    total = 0;
    add_guarded(guard, total, parts[0]);
    add_guarded(guard, total, parts[1]);
}

void run_report() {
    const std::vector<int> weights{0, 5, 6, 3, 9, 5};
    std::vector<int> parts(2, 0);
    int total{0};
    one_run(weights, parts, total);
    require(parts[0] == 13, "report", "partition 0 must subtotal 13");
    require(parts[1] == 17, "report", "partition 1 must subtotal 17");
    require(total == 30, "report", "combined total must be 30");
    // Determinism check only: equal reruns never prove race freedom.
    for (int round{0}; round < 50; ++round) {
        std::vector<int> again(2, 0);
        int rerun{0};
        one_run(weights, again, rerun);
        require(again == parts && rerun == total, "report", "joined rerun must agree exactly");
    }
    std::cout << "partition 0: " << parts[0] << '\n';
    std::cout << "partition 1: " << parts[1] << '\n';
    std::cout << "total: " << total << '\n';
}

int main() {
    run_report();
    std::cout << "PASS: report\n";
    return 0;
}
