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

// Plausible-but-wrong: every reader is marked const, yet items() still escapes
// a mutable handle. Const marks without deep-read-only design guard nothing.
struct Cart {
    std::vector<int> weights{0, 5, 6};
    int total() const {
        int sum{0};
        for (int w : weights) {
            sum += fee(w);
        }
        return sum;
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
    require(c.weights.size() == 3, "audit-api", "const borrowers must not rewrite the cart");
}

int main() {
    run_audit_api();
    std::cout << "PASS: audit-api\n";
    return 0;
}
