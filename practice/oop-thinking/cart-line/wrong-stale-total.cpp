// Plausible-but-wrong: the total is cached once. Compiles cleanly; a later
// price change leaves it stale, so the check below exits nonzero.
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
    Item line_{};
    int qty_{0};
    int cached_{0};
public:
    bool set_line(const Item& item, int qty) {
        if (qty < 0) { return false; }
        line_ = item;
        qty_ = qty;
        cached_ = line_.price() * qty_ + parcels::fee(line_.weight());
        return true;
    }
    void reprice(int p) { line_.set_price(p); }  // forgets the cache
    int line_total() const { return cached_; }
};

void run_cart_line() {
    Item book{};
    book.set_price(12);
    book.set_weight(2);
    CartLine line{};
    line.set_line(book, 2);
    line.reprice(20);
    require(line.line_total() == 44, "cart-line", "repriced BOOK line must total 40 + fee 4 = 44");
    std::cout << "PASS: cart-line\n";
}

int main() {
    run_cart_line();
}
