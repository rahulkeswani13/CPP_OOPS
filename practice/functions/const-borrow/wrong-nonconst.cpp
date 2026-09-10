#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// WRONG: adds const to the return type instead of the parameter. The callers
// are still turned away: a locked variable and a temporary cannot bind to a
// writable borrow no matter what the function hands back. Const belongs on
// the borrow, not on the answer.
const bool long_enough(std::string& tag) {
    return tag.size() >= 2;
}

void run_const_borrow() {
    std::string flex{"v2-long"};
    require(long_enough(flex), "const-borrow", "v2-long has 7 characters, must count as long");
    const std::string fixed{"v1"};
    require(long_enough(fixed), "const-borrow", "a locked variable must bind to a read-only borrow");
    require(long_enough("v2-long"), "const-borrow", "a temporary must bind to a read-only borrow");
    require(!long_enough("x"), "const-borrow", "a one-character temporary must count as short");
}

int main() {
    run_const_borrow();
    std::cout << "PASS: const-borrow\n";
    return 0;
}
