#include <cstdlib>
#include <iostream>
#include <string>
#include <vector>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

namespace parcels {
inline int fee(int weight) {
    if (weight <= 0) {
        return 0;
    }
    if (weight <= 5) {
        return 4;
    }
    return 9;
}
}  // namespace parcels

// Build the parcel store: one push per boundary weight, in order.
std::vector<int> make_store() {
    std::vector<int> store{};
    store.push_back(0);
    store.push_back(5);
    store.push_back(6);
    return store;
}

// Defect: the loop stops one element early (i + 1 < size), so the last
// stored weight never pays its fee. Fix the bound; keep the checks.
int total_fee(const std::vector<int>& weights) {
    int sum{0};
    for (std::size_t i{0}; i + 1 < weights.size(); ++i) {
        sum = sum + parcels::fee(weights[i]);
    }
    return sum;
}

void run_grow_store() {
    const std::vector<int> store{make_store()};
    require(store.size() == 3, "grow-store", "three pushes leave size 3");
    require(store[0] == 0, "grow-store", "first stored weight is 0");
    require(store[2] == 6, "grow-store", "last stored weight is 6");
    require(total_fee(store) == 13, "grow-store", "0/4/9 bands total 13");
    const std::vector<int> empty{};
    require(total_fee(empty) == 0, "grow-store", "an empty store totals 0");
    std::cout << "PASS: grow-store\n";
}

int main() {
    run_grow_store();
    return 0;
}
