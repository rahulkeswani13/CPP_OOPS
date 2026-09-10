#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// Repair: i < n visits exactly n values (0 through n - 1), so the count
// matches the request. List the values i takes whenever a count looks wrong.
int count_laps(int n) {
    int laps{0};
    for (int i{0}; i < n; ++i) {
        laps = laps + 1;
    }
    return laps;
}

// Repair: delete the stray `;` so the if guards the block again. An if
// followed by `;` guards nothing, which tracing (not the compiler) catches.
int nonnegative(int n) {
    if (n < 0) {
        n = 0;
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
