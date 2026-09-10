// Plausible-but-wrong: commits everything without validating, so a negative
// price lands in the live cart. Compiles cleanly, exits nonzero at runtime.
#include <cstdlib>
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

struct Cart {
    std::vector<int> prices;
};

void apply_batch(Cart& cart, const std::vector<int>& batch) {
    std::vector<int> next = cart.prices;
    for (int price : batch) {
        next.push_back(price);  // WRONG: no validation, negatives land
    }
    cart.prices.swap(next);
}

bool same(const std::vector<int>& a, const std::vector<int>& b) {
    return a == b;
}

bool valid(const Cart& cart) {
    for (int price : cart.prices) {
        if (price < 0) {
            return false;
        }
    }
    return true;
}

void run_commit_update() {
    Cart cart{{4}};
    apply_batch(cart, {9, -1, 4});
    require(valid(cart), "commit-update", "live cart must never hold a negative price");
    require(same(cart.prices, {4}), "commit-update", "failed batch must leave the cart exactly as before");
}

int main() {
    run_commit_update();
    std::cout << "PASS: commit-update\n";
    return 0;
}
