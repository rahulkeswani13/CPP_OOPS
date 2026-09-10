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

// TODO: this report totals 8, but weights {0, 5, 6} must total 13. Reproduce
// it, then investigate with a debugger: break on each addition, print the
// live running total, and fill the expected-vs-actual table in the README.
// Repair the single addition row whose live value departs from its
// expectation. Do not guess edits before the table names the row.
int main() {
    int total{0};
    total = total + parcels::fee(0);
    total = total + parcels::fee(5);
    total = total + parcels::fee(5);
    std::cout << "total: " << total << '\n';
    require(total == 13, "debug-trace", "weights 0, 5, 6 must total 13");
    std::cout << "PASS: debug-trace\n";
    return 0;
}
