#include <algorithm>
#include <cstdlib>
#include <iostream>
#include <set>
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

int fee(int weight) {
    if (weight <= 0) {
        return 0;
    }
    if (weight <= 5) {
        return 4;
    }
    return 9;
}

// Defect: the copy is never sorted and the reorder list keeps duplicates.
// Sort the copy with the strict (fee, name) comparator and dedup through a
// set; keep the checks.
std::vector<Item> ordered_copy(const std::vector<Item>& cart) {
    return cart;
}

std::set<std::string> reorder_names(const std::vector<Item>& cart) {
    std::set<std::string> names{};
    for (const auto& item : cart) {
        if (item.qty == 0) {
            names.insert(item.name);
            names.insert(item.name);
        }
    }
    return names;
}

void run_sorted_report() {
    const std::vector<Item> cart{{"tent", 6, 0}, {"rope", 2, 3}, {"stove", 6, 2}, {"lamp", 1, 0}};
    const std::vector<Item> ordered = ordered_copy(cart);
    require(ordered.size() == 4, "sorted-report", "the report keeps all four rows");
    require(ordered[0].name == "lamp", "sorted-report", "fee 4 sorts before fee 9");
    require(ordered[1].name == "rope", "sorted-report", "fee ties break by name");
    require(ordered[2].name == "stove", "sorted-report", "stove precedes tent by name");
    require(ordered[3].name == "tent", "sorted-report", "tent sorts last");
    require(cart[0].name == "tent", "sorted-report", "the caller's cart is untouched");
    const std::set<std::string> names = reorder_names(cart);
    require(names.size() == 2, "sorted-report", "reorder names are unique");
    require(names.find("lamp") != names.end(), "sorted-report", "lamp needs reorder");
    require(names.find("tent") != names.end(), "sorted-report", "tent needs reorder");
    std::cout << "PASS: sorted-report\n";
}

int main() {
    run_sorted_report();
    return 0;
}
