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

// Price one partition of the fixed catalog into its own slot.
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
    // TODO: the split below drops one parcel: the second partition starts at
    // index 4, so index 3 is priced by nobody. Repair the boundary so the two
    // partitions are disjoint and cover every index exactly once.
    std::jthread first(price_range, std::cref(weights), 0, 3, std::ref(parts[0]));
    std::jthread second(price_range, std::cref(weights), 4, 6, std::ref(parts[1]));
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
