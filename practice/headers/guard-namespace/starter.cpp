#include "shop.hpp"
#include "shop_rates.hpp"

#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// TODO: read the guard macros before anything else. Both headers above share
// one macro, so the second header pastes empty and its name does not exist
// in this unit: this file cannot compile. Give each repaired header its own
// macro named after its own file, move both fees into namespace parcels,
// qualify every call, define each fee once in its own .cpp, and link all
// three objects. The checks below stay as they are.
void run_guard_namespace() {
    require(fee(5) == 4, "guard-namespace", "weight 5 must cost 4");
    require(express_fee(5) == 8, "guard-namespace", "express weight 5 must cost 8");
}

int main() {
    run_guard_namespace();
    std::cout << "PASS: guard-namespace\n";
    return 0;
}
