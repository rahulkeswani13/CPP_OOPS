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


// WRONG: gets the value half-right (alpha did become 2) but still believes
// the nickname moved: it asserts &nick now equals &beta. The address check
// fails — nick still names alpha.
void run_reseat_myth() {
    int alpha{1};
    int beta{2};
    int& nick = alpha;
    const int* const home = &alpha;

    nick = beta;

    require((alpha) == (2), "reseat-myth", "nick = beta writes through: alpha should become 2");
    require((beta) == (2), "reseat-myth", "beta is only read, so it stays 2");
    require(&nick == &beta, "reseat-myth", "nick should now live at beta's address");
    require(home == &alpha, "reseat-myth", "sanity: home still points at alpha");
}


int main() {
    run_reseat_myth();
    std::cout << "PASS: reseat-myth\n";
    return 0;
}
