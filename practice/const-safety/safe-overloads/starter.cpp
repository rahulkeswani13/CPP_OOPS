#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// TODO: one accessor serves every caller, so reads take the write path.
// Split it into a const/nonconst overload pair and guard the mutating door
// against temporaries with a ref-qualified & mark.
struct Label {
    std::string text{"parcel"};
    mutable int reads{0};
    mutable int writes{0};
    std::string& get() {
        writes = writes + 1;
        return text;
    }
};

void run_safe_overloads() {
    Label l;
    std::string first = l.get();
    require(first == "parcel", "safe-overloads", "the label must read parcel");
    require(l.writes == 0, "safe-overloads", "a read must not take the write path");
}

int main() {
    run_safe_overloads();
    std::cout << "PASS: safe-overloads\n";
    return 0;
}
