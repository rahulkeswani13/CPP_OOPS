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

int fee(int weight) {
    if (weight <= 0) {
        return 0;
    } else if (weight <= 5) {
        return 4;
    } else {
        return 9;
    }
}

// Plausible-but-wrong: mutable used to "normalize" while reading. The const
// door reorders member state, so identical const reads disagree afterwards.
struct Cart {
    mutable std::vector<int> weights{0, 5, 6};
    int total() const {
        std::sort(weights.begin(), weights.end(), std::greater<int>());
        int sum{0};
        for (int w : weights) {
            sum += fee(w);
        }
        return sum;
    }
    const std::vector<int>& items() const { return weights; }
};

void run_audit_api() {
    Cart c;
    const Cart& view = c;
    require(view.total() == 13, "audit-api", "weights 0, 5, 6 must total 0+4+9=13");
    require(view.items()[0] == 0, "audit-api", "const reads must leave the stored order 0, 5, 6");
    require(view.items()[1] == 5, "audit-api", "const reads must leave the stored order 0, 5, 6");
    require(view.items()[2] == 6, "audit-api", "const reads must leave the stored order 0, 5, 6");
}

int main() {
    run_audit_api();
    std::cout << "PASS: audit-api\n";
    return 0;
}
