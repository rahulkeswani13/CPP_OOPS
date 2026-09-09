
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
    // TODO: trace the calls by hand, then fix the two predictions below.
    // Work out which function runs first and what each final result is.
    require((add_one(double_it(3))) == (8), "trace-calls", "starter prediction: add_one(double_it(3))");
    require((double_it(add_one(3))) == (8), "trace-calls", "starter prediction: double_it(add_one(3))");
}


int main() {
    run_trace_calls();
    std::cout << "PASS: trace-calls\n";
    return 0;
}
