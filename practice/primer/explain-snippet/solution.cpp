#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}






// The 8-line snippet under test. Defended choices:
// - `{}` init: a narrowing value could not sneak into total or limit.
// - `const` on limit: the compiler stops any later `limit = ...` mutation,
//   so `limit == 5` can be relied on below (reassignment would not compile).
// - reference over pointer for nick: the alias must never be null and must
//   never reseat, so a nickname states that contract; `&nick == &total`
//   throughout is the proof.
void run_explain_snippet() {
    int total{3};
    const int limit{5};
    int& nick = total;
    nick = nick + 2;
    const bool done = (total == limit);
    const std::string label = done ? "ready" : "waiting";

    require((total) == (5), "explain-snippet", "nick = nick + 2 writes through: total becomes 5");
    require((limit) == (5), "explain-snippet", "limit is locked at 5 by const");
    require(done, "explain-snippet", "5 == 5, so done should be true");
    require((label) == (std::string("ready")), "explain-snippet", "done means label is ready");
    require(&nick == &total, "explain-snippet", "nick never reseated: still a nickname for total");
}


int main() {
    run_explain_snippet();
    std::cout << "PASS: explain-snippet\n";
    return 0;
}
