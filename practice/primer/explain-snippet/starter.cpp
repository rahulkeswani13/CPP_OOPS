#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}






// The 8-line snippet under test. Trace it by hand BEFORE running:
//   int total{3};                          // box holding 3
//   const int limit{5};                    // locked box holding 5
//   int& nick = total;                     // nickname for total
//   nick = nick + 2;                       // writes through: total becomes 5
//   bool done = (total == limit);          // 5 == 5
//   std::string label = done ? "ready" : "waiting";
//
// TODO: the expectations below trace it wrong (total stuck at 3, "waiting").
// Fix the expected values to match your hand trace.
void run_explain_snippet() {
    int total{3};
    const int limit{5};
    int& nick = total;
    nick = nick + 2;
    const bool done = (total == limit);
    const std::string label = done ? "ready" : "waiting";

    require((total) == (3), "explain-snippet", "total should still be 3: nick is just a copy");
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
