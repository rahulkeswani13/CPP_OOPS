#include "wrong-decl.hpp"

#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// WRONG: pasting the fee body through the header felt like sharing, but this
// unit and wrong-extra.cpp now each define parcels::fee. Both compile; the
// link must fail on the duplicate definition.
void run_split_project() {
    require(parcels::fee(5) == 4, "split-project", "weight 5 must cost 4");
    require(parcels::fee(6) == 9, "split-project", "weight 6 must cost 9");
}

int main() {
    run_split_project();
    std::cout << "PASS: split-project\n";
    return 0;
}
