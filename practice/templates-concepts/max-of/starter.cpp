#include <concepts>
#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// TODO: return the larger of a and b. The comparison below picks the
// smaller one, so every uneven pair fails. Fix the comparison; keep the
// constraint and the const reference borrows as they are.
template <std::totally_ordered T>
T max_of(const T& a, const T& b) {
    return (a < b) ? a : b;
}

void run_max_of() {
    require(max_of(3, 7) == 7, "max-of", "max of 3 and 7 must be 7");
    require(max_of(7, 3) == 7, "max-of", "max of 7 and 3 must be 7");
    require(max_of(4, 4) == 4, "max-of", "max of 4 and 4 must be 4");
    require(max_of(2.5, 9.1) == 9.1, "max-of", "max of 2.5 and 9.1 must be 9.1");
    require(max_of<double>(3, 2.5) == 3.0, "max-of", "explicit double max of 3 and 2.5 must be 3");
    require(max_of(std::string{"a"}, std::string{"z"}) == "z", "max-of", "max of a and z must be z");
}

int main() {
    run_max_of();
    std::cout << "PASS: max-of\n";
    return 0;
}
