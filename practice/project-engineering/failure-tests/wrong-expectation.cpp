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

// Plausible-but-wrong: the expectation for weight 6 disagrees with the
// brief (9), so the loud check fires and the run stops nonzero. A check
// that cannot fail is decoration; this failure is the check working.
// The repair writes the expectation from the brief, not from a guess.
void run_failure_tests() {
    require(parcels::fee(0) == 0, "failure-tests", "weight 0 must cost 0");
    require(parcels::fee(5) == 4, "failure-tests", "weight 5 must cost 4");
    require(parcels::fee(6) == 4, "failure-tests", "weight 6 must cost 4");
}

int main() {
    run_failure_tests();
    std::cout << "PASS: failure-tests\n";
    return 0;
}
