#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

namespace parcels {
inline int fee(int weight) {
    if (weight <= 0) { return 0; }
    if (weight <= 5) { return 4; }
    return 9;
}
inline int express_fee(int weight) { return 2 * fee(weight); }
}

class Item {
    int price_{0};
    int weight_{0};
public:
    int price() const { return price_; }
    int weight() const { return weight_; }
    bool set_price(int p) {
        if (p < 0) { return false; }
        price_ = p;
        return true;
    }
    bool set_weight(int w) {
        if (w < 0) { return false; }
        weight_ = w;
        return true;
    }
};

class CartLine {
    Item line_{};  // composed by value: the line owns its item
    int qty_{0};
public:
    bool set_line(const Item& item, int qty) {
        if (qty < 0) { return false; }
        line_ = item;
        qty_ = qty;
        return true;
    }
    int line_total() const {
        return line_.price() * qty_ + parcels::fee(line_.weight());
    }
};

void run_cart_line() {
    Item book{};
    require(book.set_price(12), "cart-line", "BOOK price 12 must be accepted");
    require(book.set_weight(2), "cart-line", "BOOK weight 2 must be accepted");
    CartLine line{};
    require(line.set_line(book, 2), "cart-line", "qty 2 must be accepted");
    require(line.line_total() == 28, "cart-line", "BOOK line must total 24 + fee 4 = 28");
    const CartLine& view = line;
    require(view.line_total() == 28, "cart-line", "const caller must price through the const reader");
    Item mug{};
    require(mug.set_price(8), "cart-line", "MUG price 8 must be accepted");
    require(mug.set_weight(6), "cart-line", "MUG weight 6 must be accepted");
    CartLine mug_line{};
    require(mug_line.set_line(mug, 1), "cart-line", "qty 1 must be accepted");
    require(mug_line.line_total() == 17, "cart-line", "MUG line must total 8 + fee 9 = 17");
    require(mug.price() * 1 + parcels::express_fee(mug.weight()) == 26, "cart-line", "MUG express must total 8 + 18 = 26");
    require(!line.set_line(book, -1), "cart-line", "negative qty must be rejected");
    require(line.line_total() == 28, "cart-line", "rejected qty must leave the line whole");
    std::cout << "PASS: cart-line\n";
}

int main() {
    run_cart_line();
}
