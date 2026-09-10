// Plausible-but-wrong: clamps but lies about it. Compiles cleanly; the
// caller cannot tell rejection from success, so the check exits nonzero.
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
        if (p < 0) {
            price_ = 0;  // clamps silently...
            return true;  // ...and still reports success
        }
        price_ = p;
        return true;
    }
};

void run_validated_item() {
    Item penny{};
    penny.set_price(12);
    require(!penny.set_price(-3), "validated-item", "invalid update must report failure, not silent clamping");
    std::cout << "PASS: validated-item\n";
}

int main() {
    run_validated_item();
}
