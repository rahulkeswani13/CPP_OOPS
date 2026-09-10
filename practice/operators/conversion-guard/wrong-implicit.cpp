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

class Money {
public:
    // Wrong repair: "fixes" left-side amounts by dropping explicit instead
    // of adding free overloads. It compiles, but silent hops return: int and
    // double both convert without a word at the call site.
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
    Money m{400};
    Money a = Money{200} + m;
    require(a.cents() == 600, "conversion-guard", "spelled-out cents add on the left");
    require(!std::is_convertible_v<int, Money>, "conversion-guard", "cents stay explicit: no silent int hop");
    require(!std::is_convertible_v<double, Money>, "conversion-guard", "cents stay explicit: no silent double hop");
}

int main() {
    run_conversion_guard();
    std::cout << "PASS: conversion-guard\n";
    return 0;
}
