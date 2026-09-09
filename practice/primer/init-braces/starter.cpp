
#include <iostream>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}


void run_init_braces() {
    // Braced init names the exact box and value; braces refuse narrowing.
    const int apples{4};
    const int oranges{3};
    const int total{apples + oranges};
    // TODO: predict the total by hand, then fix the expected value below.
    require((total) == (8), "init-braces", "4 + 3 should be ???");

    const int doubled{apples * 2};
    require((doubled) == (8), "init-braces", "4 * 2 should be 8");

    // Fractional values must stay in a double box: `int x{2.75};` refuses
    // to compile (narrowing), so keep the fraction where it fits.
    const double measure{2.75};
    require((measure) == (2.75), "init-braces", "fraction stays exact in double");

    const int again{total};
    require((again) == (7), "init-braces", "copying an int with braces stays 7");
}


int main() {
    run_init_braces();
    std::cout << "PASS: init-braces\n";
    return 0;
}
