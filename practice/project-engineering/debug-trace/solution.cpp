#include <cstdlib>
#include <iostream>
#include <string>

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
    }
    if (weight <= 5) {
        return 4;
    }
    return 9;
}

}  // namespace parcels

// Reference repair: the third addition read weight 5 twice, so the running
// total arrived at 8 instead of 13. The expected-vs-actual table convicted
// that row; this fix changes only that row.
int main() {
    int total{0};
    total = total + parcels::fee(0);
    total = total + parcels::fee(5);
    total = total + parcels::fee(6);
    std::cout << "total: " << total << '\n';
    require(total == 13, "debug-trace", "weights 0, 5, 6 must total 13");
    std::cout << "PASS: debug-trace\n";
    return 0;
}
