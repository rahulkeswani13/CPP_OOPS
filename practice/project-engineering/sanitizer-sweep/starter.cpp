#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

namespace parcels {

int fee(int weight) {
    if (weight <= 0) {
        return 0;
    }
    if (weight <= 5) {
        return 4;
    }
    return 9;
}

int express_fee(int weight) {
    return 2 * fee(weight);
}

}  // namespace parcels

// TODO: sweep this defined program under sanitizers and write the
// purpose-and-limits statement below (one sentence of purpose, one of
// limits). Build commands:
//
// c++ -std=c++20 -Wall -Wextra -Wpedantic \
//   practice/project-engineering/sanitizer-sweep/starter.cpp -o /tmp/cpp-oops-projeng-sweep-starter
// c++ -std=c++20 -Wall -Wextra -Wpedantic -fsanitize=address,undefined \
//   practice/project-engineering/sanitizer-sweep/starter.cpp -o /tmp/cpp-oops-projeng-sweep-starter-asan
//
// PURPOSE: ...
// LIMITS: ...
void run_sanitizer_sweep() {
    require(parcels::fee(0) == 0, "sanitizer-sweep", "weight 0 must cost 0");
    require(parcels::fee(5) == 4, "sanitizer-sweep", "weight 5 must cost 4");
    require(parcels::fee(6) == 9, "sanitizer-sweep", "weight 6 must cost 9");
    require(parcels::express_fee(6) == 18, "sanitizer-sweep", "express of 6 must cost 18");
    const int total = parcels::fee(0) + parcels::fee(5) + parcels::fee(6);
    require(total == 13, "sanitizer-sweep", "weights 0, 5, 6 must total 13");
}

int main() {
    run_sanitizer_sweep();
    std::cout << "PASS: sanitizer-sweep\n";
    return 0;
}
