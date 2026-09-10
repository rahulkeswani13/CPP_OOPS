#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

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

// TODO: split this monolith without changing any price. Declare fee and
// express_fee in catalog.hpp inside namespace parcels, define them once in
// catalog.cpp, leave main in its own file including the header first, and
// describe the build in CMakeLists.txt. Build with cmake -S . -B build plus
// cmake --build build. The checks below stay as they are and must still
// pass after the split.
void run_cmake_build() {
    require(fee(0) == 0, "cmake-build", "weight 0 must cost 0");
    require(fee(5) == 4, "cmake-build", "weight 5 must cost 4");
    require(fee(6) == 9, "cmake-build", "weight 6 must cost 9");
    require(express_fee(5) == 8, "cmake-build", "express must double the price");
    const int total = fee(0) + fee(5) + fee(6);
    require(total == 13, "cmake-build", "three parcels must total 13");
}

int main() {
    run_cmake_build();
    std::cout << "PASS: cmake-build\n";
    return 0;
}
