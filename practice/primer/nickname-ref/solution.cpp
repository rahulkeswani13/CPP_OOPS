
#include <iostream>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}


void run_nickname_ref() {
    int original{10};
    int& nick{original};  // nick is a nickname (alias) for original.
    require((nick) == (10), "nickname-ref", "nickname reads 10");

    nick = 20;  // writes through the nickname.
    require((original) == (20), "nickname-ref", "write via nickname lands in original");
    require((nick) == (20), "nickname-ref", "nickname reads 20");
    require(
        &nick == &original, "nickname-ref", "nickname shares the original's address");
    // `int& r;` refuses to compile: a nickname must bind at birth and
    // cannot be reseated onto a different box later.
}


int main() {
    run_nickname_ref();
    std::cout << "PASS: nickname-ref\n";
    return 0;
}
