// Plausible-but-wrong: -1 sentinel stands in for absence.
// Compiles cleanly; the absence check exits nonzero at runtime.
#include <cstdlib>
#include <iostream>
#include <optional>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

bool lookup_fee(int weight, int& out) {
    if (weight < 0) {
        return false;
    }
    out = (weight == 0) ? 0 : (weight <= 5 ? 4 : 9);
    return true;
}

std::optional<int> optional_fee(int weight) {
    if (weight < 0) {
        return -1;  // WRONG: sentinel instead of std::nullopt
    }
    return (weight == 0) ? 0 : (weight <= 5 ? 4 : 9);
}

void run_status_optional() {
    require(optional_fee(6).value_or(-1) == 9, "status-optional", "present optional must read 9");
    require(!optional_fee(-2).has_value(), "status-optional", "negative weight must be absent, not a sentinel");
}

int main() {
    run_status_optional();
    std::cout << "PASS: status-optional\n";
    return 0;
}
