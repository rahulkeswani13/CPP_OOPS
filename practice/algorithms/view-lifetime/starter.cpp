#include <cstdlib>
#include <iostream>
#include <string>
#include <string_view>
#include <vector>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// Defect: the hand-rolled slice starts at offset 1, dropping each name's
// first character ("eorder:tent"). Borrow with string_view over the live
// names and fix the slice; keep the checks.
std::string reorder_label(std::string_view name) {
    const std::string prefix{"reorder:"};
    std::string out{prefix};
    out += name.substr(1);
    return out;
}

void run_view_lifetime() {
    const std::vector<std::string> names{"rope", "tent"};
    require(reorder_label(names[0]) == "reorder:rope", "view-lifetime", "rope labels fully");
    require(reorder_label(names[1]) == "reorder:tent", "view-lifetime", "tent labels fully");
    const std::vector<std::string> empty{};
    require(empty.empty(), "view-lifetime", "an empty owner needs no labels");
    std::cout << "PASS: view-lifetime\n";
}

int main() {
    run_view_lifetime();
    return 0;
}
