
#include <iostream>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}


// Plausible-but-wrong: declares a copy (`int nick = original;`) instead of
// a nickname (`int& nick{original};`), writes to the copy, and believes the
// original followed. A copy is a separate box; only a reference aliases.
void run_nickname_ref() {
    int original{10};
    int nick = original;
    nick = 20;
    require((nick) == (20), "nickname-ref", "the copy itself did change");
    require((original) == (20), "nickname-ref", "copy edits the original (it does not)");
}


int main() {
    run_nickname_ref();
    std::cout << "PASS: nickname-ref\n";
    return 0;
}
