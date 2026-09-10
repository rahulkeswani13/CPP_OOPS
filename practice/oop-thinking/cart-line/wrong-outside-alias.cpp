// Plausible-but-wrong: the line borrows instead of owning. Compiles
// cleanly; an outside edit moves the total, so the check exits nonzero.
// (Worse, the alias dangles once the outside item dies.)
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
    const Item* line_{nullptr};  // alias into someone else's item
    int qty_{0};
public:
    bool set_line(const Item& item, int qty) {
        if (qty < 0) { return false; }
        line_ = &item;
        qty_ = qty;
        return true;
    }
    int line_total() const {
        return line_->price() * qty_ + parcels::fee(line_->weight());
    }
};

void run_cart_line() {
    Item book{};
    book.set_price(12);
    book.set_weight(2);
    CartLine line{};
    line.set_line(book, 2);
    book.set_price(1);  // outside edit moves the line's total
    require(line.line_total() == 28, "cart-line", "line must own its item, not track outside edits");
    std::cout << "PASS: cart-line\n";
}

int main() {
    run_cart_line();
}
