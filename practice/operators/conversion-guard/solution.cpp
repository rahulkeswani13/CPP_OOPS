#include <compare>
#include <cstdlib>
#include <iostream>
#include <string>
#include <type_traits>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

namespace parcels {
int fee(int weight) {
    if (weight <= 0) {
        return 0;
    } else if (weight <= 5) {
        return 4;
    } else {
        return 9;
    }
}
}  // namespace parcels

class Money {
public:
    // Repair: explicit blocks every silent hop (int and double alike) while
    // brace construction keeps working. Amounts are always spelled aloud.
    explicit Money(long long cents = 0) : cents_{cents < 0 ? 0 : cents} {}
    long long cents() const { return cents_; }
    Money& operator+=(const Money& other) {
        cents_ += other.cents_;
        return *this;
    }
    bool operator==(const Money&) const = default;
    auto operator<=>(const Money&) const = default;
private:
    long long cents_{0};
};

// Repair: one symmetric family of free overloads over the += core. A plain
// cent count converts identically on either side because the caller spells
// Money{...} inside the body, never through a silent hop.
Money operator+(Money left, const Money& right) {
    left += right;
    return left;
}
Money operator+(Money left, long long cents) {
    left += Money{cents};
    return left;
}
Money operator+(long long cents, Money right) {
    right += Money{cents};
    return right;
}

void run_conversion_guard() {
    Money m{parcels::fee(5) * 100};
    Money a = m + Money{200};
    Money b = Money{200} + m;
    Money c = m + 200;
    Money d = 200 + m;
    require(a.cents() == 600, "conversion-guard", "Money + Money totals 600 cents");
    require(b.cents() == 600, "conversion-guard", "spelled-out cents add on the left too");
    require(c.cents() == 600, "conversion-guard", "plain cents add on the right");
    require(d.cents() == 600, "conversion-guard", "plain cents add on the left");
    require(!std::is_convertible_v<int, Money>, "conversion-guard", "cents stay explicit: no silent int hop");
    require(!std::is_convertible_v<double, Money>, "conversion-guard", "cents stay explicit: no silent double hop");
    require(std::is_constructible_v<Money, long long>, "conversion-guard", "brace construction still works");
}

int main() {
    run_conversion_guard();
    std::cout << "PASS: conversion-guard\n";
    return 0;
}
