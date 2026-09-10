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

// Reference suite: fixed boundary inputs with independently written
// expectations from the brief. Every failure names its band and stops the
// run with a nonzero exit, so a moved price cannot pass quietly.
void run_failure_tests() {
    require(parcels::fee(0) == 0, "failure-tests", "weight 0 must cost 0");
    require(parcels::fee(-2) == 0, "failure-tests", "non-positive weight must cost 0");
    require(parcels::fee(1) == 4, "failure-tests", "weight 1 must cost 4");
    require(parcels::fee(5) == 4, "failure-tests", "weight 5 must cost 4");
    require(parcels::fee(6) == 9, "failure-tests", "weight 6 must cost 9");
    require(parcels::express_fee(0) == 0, "failure-tests", "express of 0 must cost 0");
    require(parcels::express_fee(5) == 8, "failure-tests", "express of 5 must cost 8");
    require(parcels::express_fee(6) == 18, "failure-tests", "express of 6 must cost 18");
    const int total = parcels::fee(0) + parcels::fee(5) + parcels::fee(6);
    require(total == 13, "failure-tests", "weights 0, 5, 6 must total 13");
}

int main() {
    run_failure_tests();
    std::cout << "PASS: failure-tests\n";
    return 0;
}
