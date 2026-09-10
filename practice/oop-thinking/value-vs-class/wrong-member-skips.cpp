// Plausible-but-wrong: the member bypasses its own setter. Compiles
// cleanly; the 150-percent discount lands, so the check exits nonzero.
#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

class Item {
    int price_{0};
public:
    int price() const { return price_; }
    bool set_price(int p) {
        if (p < 0) { return false; }
        price_ = p;
        return true;
    }
    bool apply_discount(int pct) {
        price_ = price_ - price_ * pct / 100;  // skips set_price: no range check
        return true;
    }
};

void run_value_vs_class() {
    Item guarded{};
    guarded.set_price(8);
    guarded.apply_discount(150);
    require(guarded.price() >= 0, "value-vs-class", "member must not bypass its own validation");
    std::cout << "PASS: value-vs-class\n";
}

int main() {
    run_value_vs_class();
}
