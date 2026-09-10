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

// TODO: reject percents outside 0..100 and leave row.price unchanged.
// Right now every percent lands, including 150.
void apply_discount(ItemValue& row, int pct) {
    row.price = row.price - row.price * pct / 100;
}

void run_value_vs_class() {
    ItemValue book{"BOOK", "paperback", 12, 2, 2};
    apply_discount(book, 25);
    require(book.price == 9, "value-vs-class", "25 percent off 12 must leave 9");
    ItemValue mug{"MUG", "mug", 8, 6, 1};
    apply_discount(mug, 150);
    require(mug.price >= 0, "value-vs-class", "150 percent off must not drive the price negative");
    require(mug.price == 8, "value-vs-class", "rejected discount must leave the price 8 whole");
    std::cout << "PASS: value-vs-class\n";
}

int main() {
    run_value_vs_class();
}
