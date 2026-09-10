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
    // Starter defect: implicit constructor plus member-only +. Cents hop
    // silently (int and double both convert), while a left-side amount can
    // never convert. Mark the constructor explicit and move + to symmetric
    // free overloads; the checks stay as they are.
    Money(long long cents = 0) : cents_{cents < 0 ? 0 : cents} {}
    long long cents() const { return cents_; }
    Money& operator+=(const Money& other) {
        cents_ += other.cents_;
        return *this;
    }
    Money operator+(const Money& other) const {
        return Money{cents_ + other.cents_};
    }
    bool operator==(const Money&) const = default;
    auto operator<=>(const Money&) const = default;
private:
    long long cents_{0};
};

void run_conversion_guard() {
    Money m{parcels::fee(5) * 100};
    Money a = m + Money{200};
    require(a.cents() == 600, "conversion-guard", "400 + 200 totals 600 cents");
    require(!std::is_convertible_v<int, Money>, "conversion-guard", "cents stay explicit: no silent int hop");
    require(!std::is_convertible_v<double, Money>, "conversion-guard", "cents stay explicit: no silent double hop");
    require(std::is_constructible_v<Money, long long>, "conversion-guard", "brace construction still works");
}

int main() {
    run_conversion_guard();
    std::cout << "PASS: conversion-guard\n";
    return 0;
}
