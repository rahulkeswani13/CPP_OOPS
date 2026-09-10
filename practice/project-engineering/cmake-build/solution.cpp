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

// Reference split: main includes the header first, calls qualified names,
// and links against the single definitions in catalog.cpp.
void run_cmake_build() {
    require(parcels::fee(0) == 0, "cmake-build", "weight 0 must cost 0");
    require(parcels::fee(5) == 4, "cmake-build", "weight 5 must cost 4");
    require(parcels::fee(6) == 9, "cmake-build", "weight 6 must cost 9");
    require(parcels::express_fee(5) == 8, "cmake-build", "express must double the price");
    const int total = parcels::fee(0) + parcels::fee(5) + parcels::fee(6);
    require(total == 13, "cmake-build", "three parcels must total 13");
}

int main() {
    run_cmake_build();
    std::cout << "PASS: cmake-build\n";
    return 0;
}
