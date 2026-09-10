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

// Plausible-but-wrong: a guessed edit far from the evidence. The first
// addition was already right (fee(0) is 0), so swapping in fee(1) moves the
// total from 8 to 12 and the check still fires. Guessing edits without the
// expected-vs-actual table trades one wrong total for another.
int main() {
    int total{0};
    total = total + parcels::fee(1);
    total = total + parcels::fee(5);
    total = total + parcels::fee(5);
    std::cout << "total: " << total << '\n';
    require(total == 13, "debug-trace", "weights 0, 5, 6 must total 13");
    std::cout << "PASS: debug-trace\n";
    return 0;
}
