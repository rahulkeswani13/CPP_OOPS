#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// Plausible-but-wrong: both doors hand out mutation. The const door escapes,
// so const borrowers rewrite the label while the counters look honest.
struct Label {
    std::string text{"parcel"};
    mutable int reads{0};
    mutable int writes{0};
    std::string& get() const {
        reads = reads + 1;
        return const_cast<std::string&>(text);
    }
    std::string& get() {
        writes = writes + 1;
        return text;
    }
};

void run_safe_overloads() {
    Label l;
    const Label& view = l;
    view.get() = "express";
    require(l.text == "parcel", "safe-overloads", "const borrowers must not rewrite the label");
}

int main() {
    run_safe_overloads();
    std::cout << "PASS: safe-overloads\n";
    return 0;
}
