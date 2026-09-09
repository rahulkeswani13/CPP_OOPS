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

// WRONG FIX: silencing the check instead of repairing. Parens dodge the
// narrowing refusal and the fee was "simplified" away — the tag proves the
// bill is wrong. Compiles cleanly, exits nonzero.
int main() {
    const std::string name{"ada"};
    int subtotal{add(19, 5)};   // 24
    int total(subtotal + 0.5);  // silenced, not repaired: 24, fee missing
    require(total == 29, "repair-shop", "expected the repaired bill 29");
    require(name == "ada", "repair-shop", "expected the shop tag for ada");
    std::cout << name << ": " << total << '\n';
    std::cout << "PASS: repair-shop\n";
    return 0;
}
