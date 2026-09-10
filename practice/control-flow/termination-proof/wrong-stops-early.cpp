// INTENTIONALLY WRONG — do not copy this fix. It keeps the early exit
// (n > 1) and only renames the counter: 1 still answers 0 and 8 still
// answers 3. Cosmetic edits are not repairs; the condition itself must change.

#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// Plausible-but-wrong "fix": same early exit, friendlier name.
int count_halvings(int n) {
    int halvings{0};  // WRONG: renaming changes nothing about the exit
    while (n > 1) {
        n = n / 2;
        halvings = halvings + 1;
    }
    return halvings;
}

void run_termination_proof() {
    require(count_halvings(0) == 0, "termination-proof", "0 needs no halvings (empty input)");
    require(count_halvings(1) == 1, "termination-proof", "1 needs exactly one halving (one step)");
    require(count_halvings(2) == 2, "termination-proof", "2 halves to 1, then to 0");
    require(count_halvings(7) == 3, "termination-proof", "7 halves to 3, 1, 0");
    require(count_halvings(8) == 4, "termination-proof", "8 halves to 4, 2, 1, 0 (boundary)");
    require(count_halvings(100) == 7, "termination-proof", "100 needs exactly 7 halvings");
}

int main() {
    run_termination_proof();
    std::cout << "PASS: termination-proof\n";
    return 0;
}
