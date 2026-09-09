#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}






// WRONG: arithmetic slip — traces `nick = nick + 2` from a misremembered
// start of 4 instead of 3, expecting total 6. The first check fails.
void run_explain_snippet() {
    int total{3};
    const int limit{5};
    int& nick = total;
    nick = nick + 2;
    const bool done = (total == limit);
    const std::string label = done ? "ready" : "waiting";

    require((total) == (6), "explain-snippet", "starting from 4, nick + 2 should make 6");
    require((limit) == (5), "explain-snippet", "limit is locked at 5");
    require(!done, "explain-snippet", "6 != 5, so done should be false");
    require((label) == (std::string("waiting")), "explain-snippet", "not done means label is waiting");
    require(&nick == &total, "explain-snippet", "nick is a nickname for total");
}


int main() {
    run_explain_snippet();
    std::cout << "PASS: explain-snippet\n";
    return 0;
}
