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

// Plausible-but-wrong: one middle-weight check plus the claim that a green
// sanitizer run proves correctness on all inputs and schedules. It prints
// PASS in both builds, which is exactly the trap: a green run is evidence
// about the tested configuration, never proof, and this suite never checks
// weights 0, 5, or 6, so a moved band edge would pass unnoticed. Sanitizers
// cannot see wrong prices either. The repair keeps the boundary checks and
// states purpose with limits, never proof.
void run_sanitizer_sweep() {
    require(parcels::fee(3) == 4, "sanitizer-sweep", "fee ran");
}

int main() {
    run_sanitizer_sweep();
    std::cout << "PASS: sanitizer-sweep\n";
    return 0;
}
