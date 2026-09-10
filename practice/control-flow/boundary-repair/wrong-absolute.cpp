// INTENTIONALLY WRONG — do not copy this fix. It "repairs" the stray
// semicolon by changing what the repair means: negatives now come back
// positive instead of 0. A repair must restore the intended answer, not just
// make the block conditional again.

#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

int count_laps(int n) {
    int laps{0};
    for (int i{0}; i < n; ++i) {
        laps = laps + 1;
    }
    return laps;
}

// Plausible-but-wrong "fix": the block is conditional again, but on the
// wrong answer.
int nonnegative(int n) {
    if (n < 0) {
        n = -n;  // WRONG: -2 becomes 2, but the contract promises 0
    }
    return n;
}

void run_boundary_repair() {
    require(count_laps(0) == 0, "boundary-repair", "zero laps requested, count must be 0");
    require(count_laps(1) == 1, "boundary-repair", "one lap requested, count must be 1");
    require(count_laps(5) == 5, "boundary-repair", "five laps requested, count must be 5");
    require(count_laps(10) == 10, "boundary-repair", "ten laps requested, count must be 10");
    require(nonnegative(3) == 3, "boundary-repair", "3 is already fine, answer must stay 3");
    require(nonnegative(0) == 0, "boundary-repair", "0 is already fine, answer must stay 0");
    require(nonnegative(-2) == 0, "boundary-repair", "-2 must be repaired to 0");
}

int main() {
    run_boundary_repair();
    std::cout << "PASS: boundary-repair\n";
    return 0;
}
