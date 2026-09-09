
#include <iostream>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}


int double_it(int value) {
    return value * 2;
}

int add_one(int value) {
    return value + 1;
}

void run_trace_calls() {
    // The inner call finishes first: double_it(3) is 6, then add_one(6) is 7.
    require((add_one(double_it(3))) == (7), "trace-calls", "add_one(double_it(3)) should be 7");
    // Swapped nesting answers differently: add_one(3) is 4, then double_it(4)
    // is 8. The two answers together prove the inner job always runs first.
    require((double_it(add_one(3))) == (8), "trace-calls", "double_it(add_one(3)) should be 8");
}


int main() {
    run_trace_calls();
    std::cout << "PASS: trace-calls\n";
    return 0;
}
