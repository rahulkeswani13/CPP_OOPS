#include "parcels.hpp"
#include "rates.hpp"

#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// Reference repair: unique guard per header, both fees inside namespace
// parcels, qualified call sites, each fee defined once. Including the two
// headers in either order compiles; all three objects link.
void run_guard_namespace() {
    require(parcels::fee(0) == 0, "guard-namespace", "weight 0 must cost 0");
    require(parcels::fee(5) == 4, "guard-namespace", "weight 5 must cost 4");
    require(parcels::fee(6) == 9, "guard-namespace", "weight 6 must cost 9");
    require(parcels::express_fee(0) == 0, "guard-namespace", "express weight 0 must cost 0");
    require(parcels::express_fee(5) == 8, "guard-namespace", "express weight 5 must cost 8");
    require(parcels::express_fee(6) == 18, "guard-namespace", "express weight 6 must cost 18");
}

int main() {
    run_guard_namespace();
    std::cout << "PASS: guard-namespace\n";
    return 0;
}
