#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}


// Local checks (plain functions only): report and exit, with no exceptions.


// Truth: `ref = beta` writes THROUGH the reference into alpha. A reference
// is bound once, at birth, and can never be reseated — unlike a pointer,
// which is shown below for contrast (pointers: L4).
void run_reseat_myth() {
    int alpha{1};
    int beta{2};
    int& ref = alpha;  // reference for alpha, forever
    const int* const home = &alpha;

    ref = beta;  // writes through: alpha becomes 2; ref still names alpha

    require((alpha) == (2), "reseat-proof", "ref = beta writes through: alpha should become 2");
    require((beta) == (2), "reseat-proof", "beta is only read, so it stays 2");
    require(&ref == &alpha, "reseat-proof", "ref still names alpha; references never rebind");
    require(&ref == home, "reseat-proof", "ref's address never moved");

    // Contrast: pointers DO reseat.
    int* ptr = &alpha;
    ptr = &beta;
    require(ptr == &beta, "reseat-proof", "a pointer can be reseated to name beta");
    require((*ptr) == (2), "reseat-proof", "through the reseated pointer we now see beta");
}


int main() {
    run_reseat_myth();
    std::cout << "PASS: reseat-proof\n";
    return 0;
}
