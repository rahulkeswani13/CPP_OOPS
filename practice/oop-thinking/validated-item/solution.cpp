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
    int qty_{0};
    int weight_{0};
public:
    int price() const { return price_; }
    int qty() const { return qty_; }
    int weight() const { return weight_; }
    bool set_price(int p) {
        if (p < 0) { return false; }
        price_ = p;
        return true;
    }
    bool set_qty(int q) {
        if (q < 0) { return false; }
        qty_ = q;
        return true;
    }
    bool set_weight(int w) {
        if (w < 0) { return false; }
        weight_ = w;
        return true;
    }
};

void run_validated_item() {
    Item penny{};
    require(penny.set_price(12), "validated-item", "price 12 is valid, setter must report success");
    require(penny.price() == 12, "validated-item", "price must hold 12 after the accepted update");
    require(!penny.set_price(-3), "validated-item", "price -3 is invalid, setter must report failure");
    require(penny.price() == 12, "validated-item", "rejected update must leave the old price 12 whole");
    require(penny.set_qty(4), "validated-item", "qty 4 is valid, setter must report success");
    require(!penny.set_qty(-1), "validated-item", "qty -1 is invalid, setter must report failure");
    require(penny.qty() == 4, "validated-item", "rejected update must leave the old qty 4 whole");
    require(penny.set_weight(2), "validated-item", "weight 2 is valid, setter must report success");
    require(!penny.set_weight(-2), "validated-item", "weight -2 is invalid, setter must report failure");
    require(penny.weight() == 2, "validated-item", "rejected update must leave the old weight 2 whole");
    const Item& view = penny;
    require(view.price() == 12, "validated-item", "const caller must read through the const reader");
    std::cout << "PASS: validated-item\n";
}

int main() {
    run_validated_item();
}
