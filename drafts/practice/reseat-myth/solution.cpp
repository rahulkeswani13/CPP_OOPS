#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}


// Primer-local checks (plain functions only): report and exit, with no exceptions.


// Truth: `nick = beta` writes THROUGH the nickname into alpha. A reference
// is bound once, at birth, and can never be reseated — unlike a pointer,
// which is shown below for contrast (pointers: L4).
void run_reseat_myth() {
    int alpha{1};
    int beta{2};
    int& nick = alpha;  // nickname for alpha, forever
    const int* const home = &alpha;

    nick = beta;  // writes through: alpha becomes 2; nick still names alpha

    require((alpha) == (2), "reseat-myth", "nick = beta writes through: alpha should become 2");
    require((beta) == (2), "reseat-myth", "beta is only read, so it stays 2");
    require(&nick == &alpha, "reseat-myth", "nick still names alpha; references never rebind");
    require(&nick == home, "reseat-myth", "nick's address never moved");

    // Contrast: pointers DO reseat.
    int* ptr = &alpha;
    ptr = &beta;
    require(ptr == &beta, "reseat-myth", "a pointer can be reseated to name beta");
    require((*ptr) == (2), "reseat-myth", "through the reseated pointer we now see beta");
}


int main() {
    run_reseat_myth();
    std::cout << "PASS: reseat-myth\n";
    return 0;
}
