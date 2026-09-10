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

// Plausible-but-wrong: find_if is used, but the predicate compares weights
// against the wanted name length instead of comparing names. Compiles
// cleanly, exits nonzero at runtime.
int find_position(const std::vector<Item>& cart, const std::string& want) {
    const auto it = std::find_if(cart.begin(), cart.end(), [&want](const Item& item) {
        return item.weight == static_cast<int>(want.size());
    });
    if (it == cart.end()) {
        return -1;
    }
    return static_cast<int>(it - cart.begin());
}

void run_find_cart() {
    const std::vector<Item> cart{{"rope", 2, 3}, {"tent", 6, 1}, {"stove", 6, 2}};
    require(find_position(cart, "rope") == 0, "find-cart", "rope sits at position 0");
    require(find_position(cart, "tent") == 1, "find-cart", "tent sits at position 1");
    require(find_position(cart, "stove") == 2, "find-cart", "stove sits at position 2");
    require(find_position(cart, "lamp") == -1, "find-cart", "a missing name must report -1");
    const std::vector<Item> empty{};
    require(find_position(empty, "rope") == -1, "find-cart", "an empty cart must report -1");
    std::cout << "PASS: find-cart\n";
}

int main() {
    run_find_cart();
    return 0;
}
