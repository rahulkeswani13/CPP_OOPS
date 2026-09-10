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

// Defect: erasing shifts the next row into position i, but the loop still
// steps forward, so the second of two adjacent zero-qty rows survives.
// Repair with the erase-remove idiom; keep the checks.
void drop_out_of_stock(std::vector<Item>& cart) {
    for (std::size_t i{0}; i < cart.size(); ++i) {
        if (cart[i].qty == 0) {
            cart.erase(cart.begin() + static_cast<std::ptrdiff_t>(i));
        }
    }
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
