
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}


void run_string_bool() {
    const std::string word{"ada"};
    require((word) == (std::string{"ada"}), "string-bool", "word holds ada");
    // TODO: predict the length of "ada" by hand, then fix the expected value.
    require((word.size()) == (std::size_t{4}), "string-bool", "ada has length ???");
    require((word.empty()) == (false), "string-bool", "non-empty string is not empty");

    const bool flag{true};
    require((flag) == (true), "string-bool", "flag is true");

    const bool is_ada{word == "ada"};
    require((is_ada) == (true), "string-bool", "word == ada is true");
}


int main() {
    run_string_bool();
    std::cout << "PASS: string-bool\n";
    return 0;
}
