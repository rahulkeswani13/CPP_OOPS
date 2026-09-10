// Plausible-but-wrong: clamps silently and says nothing. Compiles cleanly;
// the caller reads 0 as a real price, so the check exits nonzero.
#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

struct ItemValue {
    std::string sku;
    std::string name;
    int price;
    int weight;
    int qty;
};

void apply_discount(ItemValue& row, int pct) {
    int next = row.price - row.price * pct / 100;
    row.price = next < 0 ? 0 : next;  // rescues silently, reports nothing
}

void run_value_vs_class() {
    ItemValue mug{"MUG", "mug", 8, 6, 1};
    apply_discount(mug, 150);
    require(mug.price == 8, "value-vs-class", "rejected discount must leave the price 8 whole, not 0");
    std::cout << "PASS: value-vs-class\n";
}

int main() {
    run_value_vs_class();
}
