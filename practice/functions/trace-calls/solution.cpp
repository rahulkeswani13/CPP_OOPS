#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

int twice(int x) {
    return x * 2;
}

// Repair: total is a reference parameter, so it names the caller's variable.
// v stays a private copy: doubling reads it twice but never needs to write it.
void add_twice(int& total, int v) {
    total = total + twice(v);
}

void run_trace_calls() {
    require(twice(3) == 6, "trace-calls", "twice(3) must be 6");
    int total{0};
    add_twice(total, 3);
    require(total == 6, "trace-calls", "after adding twice(3), total must be 6");
    add_twice(total, 4);
    require(total == 14, "trace-calls", "after adding twice(4), total must be 14");
}

int main() {
    run_trace_calls();
    std::cout << "PASS: trace-calls\n";
    return 0;
}
