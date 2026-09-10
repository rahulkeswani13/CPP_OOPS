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


// TODO: fix the "reseat" misconception. The checks below assert what someone
// who believes `ref = beta` reseats the reference would expect: alpha left
// at 1. Run it, watch it fail, then rewrite the checks to state the truth:
// assignment writes THROUGH the reference into alpha, and ref still names
// alpha afterwards.
void run_reseat_myth() {
    int alpha{1};
    int beta{2};
    int& ref = alpha;  // reference for alpha
    const int* const home = &alpha;

    ref = beta;  // what does this line really do?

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
