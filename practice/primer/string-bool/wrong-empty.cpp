
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}


// Plausible-but-wrong: confuses "has characters" with empty(). A non-empty
// string reports empty() == false; asserting true fails the check.
void run_string_bool() {
    const std::string word{"ada"};
    require((word) == (std::string{"ada"}), "string-bool", "word holds ada");
    require((word.empty()) == (true), "string-bool", "non-empty string reports empty (it does not)");
}


int main() {
    run_string_bool();
    std::cout << "PASS: string-bool\n";
    return 0;
}
