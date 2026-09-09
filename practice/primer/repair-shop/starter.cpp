#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

int add(int a, int b) {
    return a + b;
}

// TODO: three defects stand between this starter and a green run. Work the
// README experiments in order: (1) restore the refused brace initialization, explain
// the refusal, and repair the declaration honestly; (2) reproduce the scope refusal
// and explain it; (3) trace the running program, predict its tag, and repair
// the overwrite. Fill the README error table as you go.
int main() {
    const std::string name{"ada"};
    int subtotal{add(19, 5)};   // 24
    int total(subtotal + 0.5);  // DEFECT 1: parens dodge the narrowing refusal (24)
    int fee{5};                 // packing fee (experiment 2 moves this declaration)
    total = total + fee;        // 29
    total = fee;                // DEFECT 3: overwrites the total (prints 5, want 29)
    require(total == 29, "repair-shop", "expected the repaired bill 29");
    require(name == "ada", "repair-shop", "expected the shop tag for ada");
    std::cout << name << ": " << total << '\n';
    std::cout << "PASS: repair-shop\n";
    return 0;
}
