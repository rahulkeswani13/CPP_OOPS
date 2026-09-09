
#include <iostream>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}


// TODO: stack the two helpers so compose(value) means "add one first, then
// double". Trace compose(4) by hand before running: the current body doubles
// first and adds second, which is the wrong order.
int add_one(int value) {
    return value + 1;
}

int double_it(int value) {
    return value * 2;
}

int compose(int value) {
    return add_one(double_it(value));
}


void run_compose() {
    require((add_one(4)) == (5), "compose", "add_one(4) should be 5");
    require((double_it(5)) == (10), "compose", "double_it(5) should be 10");
    require((compose(4)) == (10), "compose", "compose(4) should add first, then double: (4 + 1) * 2 == 10");
    require((compose(0)) == (2), "compose", "compose(0) should be (0 + 1) * 2 == 2");
    require(
        compose(4) != add_one(double_it(4)),
        "compose",
        "order matters: doubling first gives 9, composing must give 10");
}


int main() {
    run_compose();
    std::cout << "PASS: compose\n";
    return 0;
}
