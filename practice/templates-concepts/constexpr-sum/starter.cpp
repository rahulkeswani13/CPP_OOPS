#include <cstdlib>
#include <iostream>
#include <string>
#include <type_traits>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// TODO: tri(n) must return 0 + 1 + ... + n. The formula below is off by one
// pairing, so every total is short. Fix the formula, then restore the two
// commented-out static_assert lines: they only compile once tri is right.
constexpr int tri(int n) {
    return n * (n - 1) / 2;
}

// static_assert(tri(4) == 10);
// static_assert(tri(6) == 21);

template <typename T>
std::string kind_of() {
    if constexpr (std::is_pointer_v<T>) {
        return "pointer";
    } else {
        return "value";
    }
}

void run_constexpr_sum() {
    require(tri(0) == 0, "constexpr-sum", "tri(0) must be 0");
    require(tri(1) == 1, "constexpr-sum", "tri(1) must be 1");
    require(tri(4) == 10, "constexpr-sum", "tri(4) must be 10");
    require(tri(6) == 21, "constexpr-sum", "tri(6) must be 21");
    require(tri(100) == 5050, "constexpr-sum", "tri(100) must be 5050");
    require(kind_of<int>() == "value", "constexpr-sum", "int is a value");
    require(kind_of<int*>() == "pointer", "constexpr-sum", "int* is a pointer");
}

int main() {
    run_constexpr_sum();
    std::cout << "PASS: constexpr-sum\n";
    return 0;
}
