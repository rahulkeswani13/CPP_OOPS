#include "shop_rates.hpp"
#include "shop.hpp"

#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// WRONG: swapping the include order instead of fixing the shared macro. Now
// shop.hpp pastes empty and fee does not exist in this unit: still refused
// at the compile stage. Order never repairs a shared guard; only a unique
// macro per header does.
void run_guard_namespace() {
    require(fee(5) == 4, "guard-namespace", "weight 5 must cost 4");
    require(express_fee(5) == 8, "guard-namespace", "express weight 5 must cost 8");
}

int main() {
    run_guard_namespace();
    std::cout << "PASS: guard-namespace\n";
    return 0;
}
