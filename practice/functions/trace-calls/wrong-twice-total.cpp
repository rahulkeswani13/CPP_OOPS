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

// WRONG: doubles the running total instead of the new value: "double
// everything" sounds like the task but traces differently. The first call
// already proves it: twice(0) + 3 is 3, not 6.
void add_twice(int& total, int v) {
    total = twice(total) + v;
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
