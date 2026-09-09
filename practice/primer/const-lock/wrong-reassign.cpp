
#include <iostream>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}


// Plausible-but-wrong: copies the locked box into a changeable box, edits the
// copy, and believes the const original followed along. It cannot: const
// locks the original, and the copy is a separate box.
void run_const_lock() {
    const int seat{42};
    int working{seat};
    working = 99;
    require((working) == (99), "const-lock", "the copy itself did change");
    require((seat) == (99), "const-lock", "editing the copy edits the const (it does not)");
}


int main() {
    run_const_lock();
    std::cout << "PASS: const-lock\n";
    return 0;
}
