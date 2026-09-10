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

int express_fee(int weight) {
    return 2 * fee(weight);
}

}  // namespace parcels

void price_range(const std::vector<int>& weights, std::size_t first, std::size_t last, int& slot) {
    int subtotal{0};
    for (std::size_t i{first}; i < last; ++i) {
        // Plausible-but-wrong: every parcel is priced as express although the
        // report counts standard fees, so each partition doubles to 26 and 34.
        subtotal = subtotal + parcels::express_fee(weights[i]);
    }
    slot = subtotal;
}

void add_guarded(std::mutex& guard, int& total, int part) {
    std::lock_guard<std::mutex> hold(guard);
    total = total + part;
}

void run_report() {
    const std::vector<int> weights{0, 5, 6, 3, 9, 5};
    std::vector<int> parts(2, 0);
    std::jthread first(price_range, std::cref(weights), 0, 3, std::ref(parts[0]));
    std::jthread second(price_range, std::cref(weights), 3, 6, std::ref(parts[1]));
    first.join();
    second.join();
    require(parts[0] == 13, "report", "partition 0 must subtotal 13");
    require(parts[1] == 17, "report", "partition 1 must subtotal 17");
    std::mutex guard;
    int total{0};
    add_guarded(guard, total, parts[0]);
    add_guarded(guard, total, parts[1]);
    require(total == 30, "report", "combined total must be 30");
    std::cout << "partition 0: " << parts[0] << '\n';
    std::cout << "partition 1: " << parts[1] << '\n';
    std::cout << "total: " << total << '\n';
}

int main() {
    run_report();
    std::cout << "PASS: report\n";
    return 0;
}
