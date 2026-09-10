// Plausible-but-wrong: public data. Compiles cleanly; the invariant dies at
// the direct assignment, so the check below exits nonzero.
#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

struct LooseItem {
    int price{0};
    int qty{0};
};

void run_validated_item() {
    LooseItem loose{12, 4};
    loose.price = -5;  // compiles: no setter stands in the way
    require(loose.price >= 0, "validated-item", "public assignment of -5 broke the price invariant");
    std::cout << "PASS: validated-item\n";
}

int main() {
    run_validated_item();
}
