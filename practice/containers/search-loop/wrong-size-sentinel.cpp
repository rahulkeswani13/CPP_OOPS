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

// Plausible-but-wrong: a miss reports size() instead of -1, so callers
// comparing against -1 read a "found" position past the last row. Compiles
// cleanly, exits nonzero at runtime.
int find_position(const std::vector<Item>& cart, const std::string& want) {
    for (std::size_t i{0}; i < cart.size(); ++i) {
        if (cart[i].name == want) {
            return static_cast<int>(i);
        }
    }
    return static_cast<int>(cart.size());
}

void run_search_loop() {
    const std::vector<Item> cart{{"rope", 2, 3}, {"tent", 6, 1}, {"rope", 6, 2}};
    require(find_position(cart, "rope") == 0, "search-loop", "first rope sits at 0");
    require(find_position(cart, "tent") == 1, "search-loop", "tent sits at 1");
    require(find_position(cart, "stove") == -1, "search-loop", "a missing name reports -1");
    const std::vector<Item> empty{};
    require(find_position(empty, "rope") == -1, "search-loop", "an empty cart reports -1");
    std::vector<Item> bulk{};
    bulk.reserve(1000);
    for (int k{0}; k < 1000; ++k) {
        bulk.push_back({"bulk", 6, 1});
    }
    require(find_position(bulk, "bulk") == 0, "search-loop", "a 1000-row cart finds row 0");
    require(find_position(bulk, "lamp") == -1, "search-loop", "a 1000-row cart reports a miss");
    std::cout << "PASS: search-loop\n";
}

int main() {
    run_search_loop();
    return 0;
}
