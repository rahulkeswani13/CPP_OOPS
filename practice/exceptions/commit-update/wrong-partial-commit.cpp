// Plausible-but-wrong: prepares aside, then commits element by element with
// validation late, so a mid-commit throw still strands half the batch.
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
        next.push_back(price);
    }
    for (std::size_t i = cart.prices.size(); i < next.size(); ++i) {
        if (next[i] < 0) {
            throw std::invalid_argument{"bad price"};  // WRONG: live cart already moved
        }
        cart.prices.push_back(next[i]);
    }
}

bool same(const std::vector<int>& a, const std::vector<int>& b) {
    return a == b;
}

void run_commit_update() {
    Cart cart{{4}};
    try {
        apply_batch(cart, {9, -1, 4});
        require(false, "commit-update", "bad batch must throw invalid_argument");
    } catch (const std::invalid_argument&) {
    }
    require(same(cart.prices, {4}), "commit-update", "failed batch must leave the cart exactly as before");
    apply_batch(cart, {9, 4});
    require(same(cart.prices, {4, 9, 4}), "commit-update", "clean batch must land in full, in order");
}

int main() {
    run_commit_update();
    std::cout << "PASS: commit-update\n";
    return 0;
}
