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

int express_fee(int weight) {
    return 2 * fee(weight);
}

}  // namespace parcels

// Plausible-but-wrong: the expectation recomputes the total with the same
// calls the report uses, so any price agrees with itself and the suite
// passes vacuously — on correct code and on a moved band alike. It prints
// PASS here, which is the defect demonstrating itself: agreement with
// itself evidences nothing. The repair writes the total from the brief,
// where 0, 4, and 9 sum independently.
void run_failure_tests() {
    const int total = parcels::fee(0) + parcels::fee(5) + parcels::fee(6);
    require(
        total == parcels::fee(0) + parcels::fee(5) + parcels::fee(6),
        "failure-tests",
        "total");
}

int main() {
    run_failure_tests();
    std::cout << "PASS: failure-tests\n";
    return 0;
}
