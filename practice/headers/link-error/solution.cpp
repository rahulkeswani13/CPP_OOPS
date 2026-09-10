#include "calc.hpp"

#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// Reference repair: the same calls as the starter, linked with the single
// definition in calc.cpp. Compile each unit, link both objects, run.
void run_link_error() {
    require(parcels::fee_for(0) == 0, "link-error", "weight 0 must cost 0");
    require(parcels::fee_for(5) == 4, "link-error", "weight 5 must cost 4");
    require(parcels::fee_for(6) == 9, "link-error", "weight 6 must cost 9");
}

int main() {
    run_link_error();
    std::cout << "PASS: link-error\n";
    return 0;
}
