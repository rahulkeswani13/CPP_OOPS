#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

int add(int a, int b) {
    return a + b;
}

// Repair: an honest brace initialization (24, nothing hidden), the fee declared in the
// outer scope because later lines need it, and no overwrite — the running
// total keeps every addition.
int main() {
    const std::string name{"ada"};
    int subtotal{add(19, 5)};  // 24
    int total{subtotal};       // honest birth: exactly 24, braces agree
    int fee{5};                // packing fee, outer scope: later lines need it
    total = total + fee;       // 29
    require(total == 29, "repair-shop", "expected the repaired bill 29");
    require(name == "ada", "repair-shop", "expected the shop tag for ada");
    std::cout << name << ": " << total << '\n';
    std::cout << "PASS: repair-shop\n";
    return 0;
}
