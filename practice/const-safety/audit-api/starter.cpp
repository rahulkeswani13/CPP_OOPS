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

int fee(int weight) {
    if (weight <= 0) {
        return 0;
    } else if (weight <= 5) {
        return 4;
    } else {
        return 9;
    }
}

// TODO: audit this cart API for mutation and lifetime defects, then fix it.
// Defect 1: total() caches once and never refreshes, so later totals lie.
// Defect 2: items() hands a mutable handle out of a const door (shallow const escape).
struct Cart {
    std::vector<int> weights{0, 5, 6};
    mutable int cached{0};
    mutable bool ready{false};
    int total() const {
        if (!ready) {
            int sum{0};
            for (int w : weights) {
                sum += fee(w);
            }
            cached = sum;
            ready = true;
        }
        return cached;
    }
    std::vector<int>& items() const {
        return const_cast<std::vector<int>&>(weights);
    }
};

void run_audit_api() {
    Cart c;
    const Cart& view = c;
    require(view.total() == 13, "audit-api", "weights 0, 5, 6 must total 0+4+9=13");
    view.items().push_back(6);
    require(view.total() == 22, "audit-api", "after adding weight 6 the total must refresh to 22");
    require(c.weights.size() == 3, "audit-api", "const borrowers must not rewrite the cart");
}

int main() {
    run_audit_api();
    std::cout << "PASS: audit-api\n";
    return 0;
}
