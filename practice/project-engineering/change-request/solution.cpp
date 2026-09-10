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

// Reference change: the express column sits beside the fee column. Every
// old line, price, and check below is untouched; the new lines and new
// checks cover only the added column. catalog.hpp and catalog.cpp changed
// not at all.
int main() {
    std::cout << "fee 0: " << parcels::fee(0) << '\n';
    std::cout << "fee 5: " << parcels::fee(5) << '\n';
    std::cout << "fee 6: " << parcels::fee(6) << '\n';
    const int total = parcels::fee(0) + parcels::fee(5) + parcels::fee(6);
    std::cout << "total: " << total << '\n';
    std::cout << "express 0: " << parcels::express_fee(0) << '\n';
    std::cout << "express 5: " << parcels::express_fee(5) << '\n';
    std::cout << "express 6: " << parcels::express_fee(6) << '\n';
    const int express_total =
        parcels::express_fee(0) + parcels::express_fee(5) + parcels::express_fee(6);
    std::cout << "express total: " << express_total << '\n';
    require(total == 13, "change-request", "weights 0, 5, 6 must total 13");
    require(parcels::express_fee(0) == 0, "change-request", "express of 0 must cost 0");
    require(parcels::express_fee(5) == 8, "change-request", "express of 5 must cost 8");
    require(parcels::express_fee(6) == 18, "change-request", "express of 6 must cost 18");
    require(express_total == 26, "change-request", "express weights 0, 5, 6 must total 26");
    std::cout << "PASS: change-request\n";
    return 0;
}
