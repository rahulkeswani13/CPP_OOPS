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


// TODO: fix the "reseat" misconception. The checks below assert what someone
// who believes `nick = beta` rebinds the nickname would expect: alpha left
// at 1. Run it, watch it fail, then rewrite the checks to state the truth:
// assignment writes THROUGH the nickname into alpha, and nick still names
// alpha afterwards.
void run_reseat_myth() {
    int alpha{1};
    int beta{2};
    int& nick = alpha;  // nickname for alpha
    const int* const home = &alpha;

    nick = beta;  // what does this line really do?

    require((alpha) == (1), "reseat-myth", "nick now names beta, so alpha should be untouched at 1");
    require((beta) == (2), "reseat-myth", "beta is only read, so it stays 2");
    require(&nick == &beta, "reseat-myth", "nick should have been reseated to name beta");
    require(home == &alpha, "reseat-myth", "sanity: home still points at alpha");
}


int main() {
    run_reseat_myth();
    std::cout << "PASS: reseat-myth\n";
    return 0;
}
