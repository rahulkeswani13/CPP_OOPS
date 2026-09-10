#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

enum class Size { Small, Large };

int fee(int weight) {
    if (weight <= 0) {
        return 0;
    }
    if (weight <= 5) {
        return 4;
    }
    return 9;
}

char tag_for(Size size) {
    switch (size) {
        case Size::Small:
            return 'S';
        case Size::Large:
            return 'L';
    }
    return '?';
}

// TODO: split this monolith without changing any price or glyph. Declare fee
// and tag_for in calc.hpp inside namespace parcels, define them once in
// calc.cpp, and leave main in its own file including the header first. Build
// with one compile per .cpp file, then a link. The checks below stay as they
// are and must still pass after the split.
void run_split_project() {
    require(fee(0) == 0, "split-project", "weight 0 must cost 0");
    require(fee(1) == 4, "split-project", "weight 1 must cost 4");
    require(fee(5) == 4, "split-project", "weight 5 must cost 4");
    require(fee(6) == 9, "split-project", "weight 6 must cost 9");
    require(tag_for(Size::Small) == 'S', "split-project", "Small must map to S");
    require(tag_for(Size::Large) == 'L', "split-project", "Large must map to L");
}

int main() {
    run_split_project();
    std::cout << "PASS: split-project\n";
    return 0;
}
