// INTENTIONALLY WRONG — do not copy this fix. It demonstrates an arithmetic
// slip while tracing: it doubles 3 to 6 and then stops, forgetting the +1
// step, so it predicts 6 instead of 7. The value check below rejects this
// prediction at runtime.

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
    // WRONG prediction: the trace drops the add_one step.
    require((add_one(double_it(3))) == (6), "trace-calls", "wrong fix: add_one(double_it(3))");
}


int main() {
    run_trace_calls();
    std::cout << "PASS: trace-calls\n";
    return 0;
}
