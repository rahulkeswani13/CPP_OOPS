#include <algorithm>
#include <cstdlib>
#include <iostream>
#include <string>
#include <vector>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

struct Item {
    std::string name;
    int weight;
    int qty;
};

// Plausible-but-wrong: the idiom is used, but the predicate keeps the wrong
// rows (it drops qty > 0, the stock worth keeping). Compiles cleanly, exits
// nonzero at runtime.
void drop_out_of_stock(std::vector<Item>& cart) {
    cart.erase(std::remove_if(cart.begin(), cart.end(),
                              [](const Item& item) { return item.qty > 0; }),
               cart.end());
}

void run_erase_while_iterating() {
    std::vector<Item> cart{{"rope", 2, 3}, {"tent", 6, 0}, {"stove", 6, 0}, {"lamp", 1, 2}};
    drop_out_of_stock(cart);
    require(cart.size() == 2, "erase-while-iterating", "both zero-qty rows must go");
    require(cart[0].name == "rope", "erase-while-iterating", "rope stays first");
    require(cart[1].name == "lamp", "erase-while-iterating", "lamp stays second");
    std::vector<Item> empty{};
    drop_out_of_stock(empty);
    require(empty.empty(), "erase-while-iterating", "an empty cart stays empty");
    std::vector<Item> all_gone{{"a", 1, 0}, {"b", 1, 0}};
    drop_out_of_stock(all_gone);
    require(all_gone.empty(), "erase-while-iterating", "all-removed cart ends empty");
    std::cout << "PASS: erase-while-iterating\n";
}

int main() {
    run_erase_while_iterating();
    return 0;
}
