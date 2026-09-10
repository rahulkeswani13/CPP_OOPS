// Plausible-but-wrong: the only "reader" mutates. Compiles cleanly; two
// identical reads disagree, so the check below exits nonzero.
#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

class Item {
    int qty_{4};
public:
    int qty() {  // missing const, and it takes one off the shelf per call
        qty_ = qty_ - 1;
        return qty_;
    }
};

void run_validated_item() {
    Item shelf{};
    int first = shelf.qty();
    int second = shelf.qty();
    require(first == second, "validated-item", "reading stock twice must report the same count");
    std::cout << "PASS: validated-item\n";
}

int main() {
    run_validated_item();
}
