// INTENTIONALLY WRONG — do not copy this fix. It moves BOTH thresholds with
// strict <, so weight 0 (not below 0) falls into the middle band and costs 4.
// Boundary inputs, not middle ones, expose a threshold defect: 1 still passes.

#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

enum class Size { Small, Large };

// Plausible-but-wrong "fix": strict comparisons everywhere.
int fee(int weight) {
    if (weight < 0) {  // WRONG: weight 0 slips through to the middle band
        return 0;
    } else if (weight < 5) {
        return 4;
    } else {
        return 9;
    }
}

std::string tag_for(Size size) {
    switch (size) {
        case Size::Small:
            return "S";
        case Size::Large:
            return "L";
    }
    return "?";
}

void run_branch_decisions() {
    require(fee(0) == 0, "branch-decisions", "weight 0 is not shippable, fee must be 0");
    require(fee(1) == 4, "branch-decisions", "weight 1 lands in the middle band, fee must be 4");
    require(fee(5) == 4, "branch-decisions", "weight 5 is still inside the middle band, fee must be 4");
    require(fee(6) == 9, "branch-decisions", "weight 6 leaves the middle band, fee must be 9");
    require(tag_for(Size::Small) == "S", "branch-decisions", "Small must map to S");
    require(tag_for(Size::Large) == "L", "branch-decisions", "Large must map to L");
}

int main() {
    run_branch_decisions();
    std::cout << "PASS: branch-decisions\n";
    return 0;
}
