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

// Value shape: the free function must repeat the range check by hand at
// every call site that needs it — the guard lives nowhere central.
bool apply_discount(ItemValue& row, int pct) {
    if (pct < 0 || pct > 100) { return false; }
    row.price = row.price - row.price * pct / 100;
    return true;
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
    // Class shape: one guarded member; every caller shares the same check.
    bool apply_discount(int pct) {
        if (pct < 0 || pct > 100) { return false; }
        price_ = price_ - price_ * pct / 100;
        return true;
    }
};

void run_value_vs_class() {
    ItemValue book{"BOOK", "paperback", 12, 2, 2};
    require(apply_discount(book, 25), "value-vs-class", "25 percent off must be accepted");
    require(book.price == 9, "value-vs-class", "25 percent off 12 must leave 9");
    require(!apply_discount(book, 150), "value-vs-class", "150 percent off must be rejected");
    require(book.price == 9, "value-vs-class", "rejected discount must leave the price 9 whole");
    Item guarded{};
    require(guarded.set_price(12), "value-vs-class", "price 12 must be accepted");
    require(guarded.apply_discount(25), "value-vs-class", "25 percent off must be accepted");
    require(guarded.price() == 9, "value-vs-class", "25 percent off 12 must leave 9");
    require(!guarded.apply_discount(150), "value-vs-class", "150 percent off must be rejected");
    require(guarded.price() == 9, "value-vs-class", "rejected discount must leave the price 9 whole");
    std::cout << "PASS: value-vs-class\n";
}

int main() {
    run_value_vs_class();
}
