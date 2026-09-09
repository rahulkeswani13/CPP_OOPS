#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}






// WRONG: the "nickname is a copy" reading — `nick = nick + 2` is imagined to
// change only nick, leaving total at 3. Assignment through a reference always
// writes through, so the first check fails.
void run_explain_snippet() {
    int total{3};
    const int limit{5};
    int& nick = total;
    nick = nick + 2;
    const bool done = (total == limit);
    const std::string label = done ? "ready" : "waiting";

    require((total) == (3), "explain-snippet", "nick is a separate copy, so total stays 3");
    require((limit) == (5), "explain-snippet", "limit is locked at 5");
    require(!done, "explain-snippet", "3 != 5, so done should be false");
    require((label) == (std::string("waiting")), "explain-snippet", "not done means label is waiting");
    require(&nick == &total, "explain-snippet", "nick is a nickname for total");
}


int main() {
    run_explain_snippet();
    std::cout << "PASS: explain-snippet\n";
    return 0;
}
