#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

int loop_sum(int n) {
    int total{0};
    for (int i{1}; i <= n; ++i) {
        total = total + i;
    }
    return total;
}

// Repair: the base case answers sum(0) directly as 0, and every other input
// adds n to the smaller sum. The argument shrinks by exactly 1 per call, so
// the base case is always reached: this terminates for every n >= 0.
int rec_sum(int n) {
    if (n <= 0) {
        return 0;
    }
    return n + rec_sum(n - 1);
}

void run_recurse_sum() {
    require(loop_sum(0) == 0, "recurse-sum", "the loop reference sums nothing to 0");
    require(loop_sum(100) == 5050, "recurse-sum", "the loop reference sums 1..100 to 5050");
    require(rec_sum(0) == 0, "recurse-sum", "the base case must answer sum(0) as 0");
    require(rec_sum(1) == 1, "recurse-sum", "sum(1) must be 1");
    require(rec_sum(5) == 15, "recurse-sum", "sum(5) must be 15");
    require(rec_sum(100) == 5050, "recurse-sum", "sum(100) must match the loop at 5050");
}

int main() {
    run_recurse_sum();
    std::cout << "PASS: recurse-sum\n";
    return 0;
}
