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


// WRONG: the classic "rebind" reading — `ref = beta` is imagined to move the
// reference from alpha to beta, leaving alpha at 1. It does not: alpha becomes
// 2, and the very first check fails.
void run_reseat_myth() {
    int alpha{1};
    int beta{2};
    int& ref = alpha;
    const int* const home = &alpha;

    ref = beta;

    require((alpha) == (1), "reseat-proof", "ref now names beta, so alpha should be untouched at 1");
    require((beta) == (2), "reseat-proof", "beta is only read, so it stays 2");
    require(&ref == &beta, "reseat-proof", "ref should have been reseated to name beta");
    require(home == &alpha, "reseat-proof", "sanity: home still points at alpha");
}


int main() {
    run_reseat_myth();
    std::cout << "PASS: reseat-proof\n";
    return 0;
}
