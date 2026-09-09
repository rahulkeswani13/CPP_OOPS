// INTENTIONALLY WRONG — do not copy this fix. It demonstrates the trap of
// reading call order left to right: the outer name (add_one) is seen first,
// so this predicts add_one(3) is 4, then double_it(4) is 8. But the inner
// call must finish first to produce the argument: double_it(3) is 6, then
// add_one(6) is 7. The value check below rejects this prediction at runtime.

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
    // WRONG prediction: reading order is not execution order.
    require((add_one(double_it(3))) == (8), "trace-calls", "wrong fix: the outer name runs first");
}


int main() {
    run_trace_calls();
    std::cout << "PASS: trace-calls\n";
    return 0;
}
