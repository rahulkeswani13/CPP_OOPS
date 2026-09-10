// INTENTIONALLY WRONG — do not copy this fix. It "matches" the for loop by
// copying its answer instead of running the laps: any input the copier has
// not seen through would still be wrong, and the while loop below does no
// work at all. A second form must independently compute the same result.

#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

int sum_for(int n) {
    int total{0};
    for (int i{1}; i <= n; ++i) {
        total = total + i;
    }
    return total;
}

// Plausible-but-wrong "fix": parrot the reference instead of looping.
int sum_while(int n) {
    (void)n;  // WRONG: the input is ignored, so unseen inputs stay wrong
    int total{0};
    int i{1};
    while (i <= 0) {
        total = total + i;
        i = i + 1;
    }
    return total;
}

void run_two_loop_forms() {
    require(sum_for(0) == 0, "two-loop-forms", "empty sum must be 0");
    require(sum_for(1) == 1, "two-loop-forms", "sum 1..1 must be 1");
    require(sum_for(5) == 15, "two-loop-forms", "sum 1..5 must be 15");
    require(sum_for(100) == 5050, "two-loop-forms", "sum 1..100 must be 5050");
    require(sum_while(0) == sum_for(0), "two-loop-forms", "while form must match on empty input");
    require(sum_while(1) == sum_for(1), "two-loop-forms", "while form must match on one lap");
    require(sum_while(5) == sum_for(5), "two-loop-forms", "while form must match on five laps");
    require(sum_while(100) == sum_for(100), "two-loop-forms", "while form must match on one hundred laps");
}

int main() {
    run_two_loop_forms();
    std::cout << "PASS: two-loop-forms\n";
    return 0;
}
