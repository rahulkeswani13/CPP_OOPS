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

// Repair: one honest cache invalidated by the single mutating door; readers
// are const; the lent list is deep-read-only, so const borrowers cannot edit.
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
    const std::vector<int>& items() const { return weights; }
    void add(int w) {
        weights.push_back(w);
        ready = false;
    }
};

void run_audit_api() {
    Cart c;
    const Cart& view = c;
    require(view.total() == 13, "audit-api", "weights 0, 5, 6 must total 0+4+9=13");
    require(view.total() == 13, "audit-api", "repeated const reads must agree");
    require(view.items().size() == 3, "audit-api", "the cart starts with three weights");
    c.add(6);
    require(view.total() == 22, "audit-api", "after adding weight 6 the total must refresh to 22");
    require(view.items().size() == 4, "audit-api", "the lent list must show four weights");
    require(view.items()[3] == 6, "audit-api", "the lent list must end with weight 6");
}

int main() {
    run_audit_api();
    std::cout << "PASS: audit-api\n";
    return 0;
}
