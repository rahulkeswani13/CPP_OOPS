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

// TODO: read the stage before repairing. This unit compiles: the declaration
// above announces everything the calls need. But no unit defines
// parcels::fee_for, so linking this object alone must fail. Define the fee
// bands once in calc.cpp (0, then 4 through weight 5, then 9), link both
// objects, and run. The checks below stay as they are.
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
