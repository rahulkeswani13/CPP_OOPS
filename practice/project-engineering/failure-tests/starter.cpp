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

// TODO: this suite is weak: it checks one middle weight and no boundary,
// so a moved band edge passes unnoticed. Add fixed boundary checks for
// weights 0, 5, and 6, a non-positive input, and the express doubling, each
// with a loud message naming its band. Expectations come from the brief
// (0, 4, 9, doubled), never recomputed from the code under test.
void run_failure_tests() {
    require(parcels::fee(3) == 4, "failure-tests", "weight 3 must cost 4");
}

int main() {
    run_failure_tests();
    std::cout << "PASS: failure-tests\n";
    return 0;
}
