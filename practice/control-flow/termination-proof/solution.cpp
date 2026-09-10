#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// Repair: run while n is still positive. Termination argument: integer
// division strictly shrinks every positive n (n / 2 < n for n >= 1), so n
// reaches 0 after finitely many laps — 7 for 100, 1 for 1, 0 for 0.
int count_halvings(int n) {
    int laps{0};
    while (n > 0) {
        n = n / 2;
        laps = laps + 1;
    }
    return laps;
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
