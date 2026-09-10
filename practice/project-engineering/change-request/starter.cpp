#include "catalog.hpp"

#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// TODO: the unseen change — print an express-fee column beside the fee
// column, plus an express total line, without touching any price,
// signature, or old check below. Expectations for the new column come from
// the brief (express doubles: 0, 8, 18, totaling 26). Then rebuild clean:
// rm -rf build, cmake -S . -B build, cmake --build build.
int main() {
    std::cout << "fee 0: " << parcels::fee(0) << '\n';
    std::cout << "fee 5: " << parcels::fee(5) << '\n';
    std::cout << "fee 6: " << parcels::fee(6) << '\n';
    const int total = parcels::fee(0) + parcels::fee(5) + parcels::fee(6);
    std::cout << "total: " << total << '\n';
    require(total == 13, "change-request", "weights 0, 5, 6 must total 13");
    std::cout << "PASS: change-request\n";
    return 0;
}
