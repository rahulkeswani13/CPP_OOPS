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

// One joined run over the fixed catalog; the partitions are disjoint and
// cover every index, so the result is fixed regardless of schedule.
void one_run(const std::vector<int>& weights, std::vector<int>& parts) {
    std::jthread first(price_range, std::cref(weights), 0, 3, std::ref(parts[0]));
    std::jthread second(price_range, std::cref(weights), 3, 6, std::ref(parts[1]));
    first.join();
    second.join();
}

void run_partition_join() {
    const std::vector<int> weights{0, 5, 6, 3, 9, 5};
    std::vector<int> parts(2, 0);
    one_run(weights, parts);
    require(parts[0] == 13, "partition-join", "first partition must subtotal 13");
    require(parts[1] == 17, "partition-join", "second partition must subtotal 17");
    require(parts[0] + parts[1] == 30, "partition-join", "combined total must be 30");
    // Determinism check: repeat the joined run; every round must agree. Equal
    // outputs across rounds check determinism only — they never prove the
    // absence of a data race. Race freedom is argued in ORDERING_PROOF.md.
    for (int round{0}; round < 50; ++round) {
        std::vector<int> again(2, 0);
        one_run(weights, again);
        require(again == parts, "partition-join", "joined rerun must agree exactly");
    }
}

int main() {
    run_partition_join();
    std::cout << "PASS: partition-join\n";
    return 0;
}
