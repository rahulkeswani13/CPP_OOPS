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

// Repair: failure travels in the return value, absence as std::nullopt.
bool lookup_fee(int weight, int& out) {
    if (weight < 0) {
        return false;
    }
    out = (weight == 0) ? 0 : (weight <= 5 ? 4 : 9);
    return true;
}

std::optional<int> optional_fee(int weight) {
    if (weight < 0) {
        return std::nullopt;
    }
    return (weight == 0) ? 0 : (weight <= 5 ? 4 : 9);
}

void run_status_optional() {
    int out{0};
    require(lookup_fee(0, out) && out == 0, "status-optional", "weight 0 must report success with fee 0");
    require(lookup_fee(5, out) && out == 4, "status-optional", "weight 5 must report success with fee 4");
    require(lookup_fee(6, out) && out == 9, "status-optional", "weight 6 must report success with fee 9");
    int untouched{123};
    require(!lookup_fee(-2, untouched), "status-optional", "negative weight must report failure");
    require(untouched == 123, "status-optional", "failed lookup must leave the output untouched");
    require(optional_fee(6).value_or(-1) == 9, "status-optional", "present optional must read 9");
    require(!optional_fee(-2).has_value(), "status-optional", "negative weight must be absent, not a sentinel");
}

int main() {
    run_status_optional();
    std::cout << "PASS: status-optional\n";
    return 0;
}
