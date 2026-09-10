#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// Plausible-but-wrong: a single-file rewrite for a "small addition" that
// edits the fee contract to match the new column (fee(5) now returns 8)
// instead of adding express_fee beside it. The kept total check fires:
// 0 + 8 + 9 is 17, not 13. Editing old expectations to 17 would hide the
// regression instead of repairing it. The repair restores band 4 and adds
// the express column beside the old behavior.
int fee(int weight) {
    if (weight <= 0) {
        return 0;
    }
    if (weight <= 5) {
        return 8;
    }
    return 9;
}

int main() {
    const int total = fee(0) + fee(5) + fee(6);
    std::cout << "total: " << total << '\n';
    require(total == 13, "change-request", "weights 0, 5, 6 must total 13");
    std::cout << "PASS: change-request\n";
    return 0;
}
