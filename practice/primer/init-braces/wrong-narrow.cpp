
#include <iostream>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}


// Plausible-but-wrong: copy-init silently narrows and the repair below
// believes the fraction survived. Braces would have refused to compile
// `int narrowed{2.75};`; the silent copy compiles and loses data.
void run_init_braces() {
    const double fraction = 2.75;
    require((fraction) == (2.75), "init-braces", "fraction starts exact");

    const int narrowed = fraction;
    require((narrowed) == (2.75), "init-braces", "narrowing keeps the fraction (it does not)");
}


int main() {
    run_init_braces();
    std::cout << "PASS: init-braces\n";
    return 0;
}
