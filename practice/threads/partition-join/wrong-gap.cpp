#include <cstdlib>
#include <iostream>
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

void run_partition_join() {
    const std::vector<int> weights{0, 5, 6, 3, 9, 5};
    std::vector<int> parts(2, 0);
    // Plausible-but-wrong: the ranges leave a gap at index 2, so that parcel
    // is priced by nobody and the combined total is 21 instead of 30.
    std::jthread first(price_range, std::cref(weights), 0, 2, std::ref(parts[0]));
    std::jthread second(price_range, std::cref(weights), 3, 6, std::ref(parts[1]));
    first.join();
    second.join();
    require(parts[0] == 13, "partition-join", "first partition must subtotal 13");
    require(parts[1] == 17, "partition-join", "second partition must subtotal 17");
    require(parts[0] + parts[1] == 30, "partition-join", "combined total must be 30");
}

int main() {
    run_partition_join();
    std::cout << "PASS: partition-join\n";
    return 0;
}
