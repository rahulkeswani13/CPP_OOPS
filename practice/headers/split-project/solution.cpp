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

// Reference split: main includes the header first, calls qualified names,
// and links against the single definitions in calc.cpp.
void run_split_project() {
    require(parcels::fee(0) == 0, "split-project", "weight 0 must cost 0");
    require(parcels::fee(1) == 4, "split-project", "weight 1 must cost 4");
    require(parcels::fee(5) == 4, "split-project", "weight 5 must cost 4");
    require(parcels::fee(6) == 9, "split-project", "weight 6 must cost 9");
    require(parcels::tag_for(parcels::Size::Small) == 'S', "split-project", "Small must map to S");
    require(parcels::tag_for(parcels::Size::Large) == 'L', "split-project", "Large must map to L");
}

int main() {
    run_split_project();
    std::cout << "PASS: split-project\n";
    return 0;
}
