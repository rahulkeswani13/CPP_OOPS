#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// Reference: the counted for says "laps 1 through n" in one header line.
int sum_for(int n) {
    int total{0};
    for (int i{1}; i <= n; ++i) {
        total = total + i;
    }
    return total;
}

// TODO: spell the same sum as a while loop. The bound below stops one lap
// early, so sum_while(5) answers 10 instead of 15. Keep the counter, the
// condition, and the progress step; fix which laps run.
int sum_while(int n) {
    int total{0};
    int i{1};
    while (i < n) {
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
