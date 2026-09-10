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
Money operator+(Money left, const Money& right) {
    left += right;
    return left;
}

// Wrong repair: the one-sided cent overload was added but its body forgets
// to add. It compiles, and Money + Money still works, but plain cents on
// the right silently vanish.
Money operator+(Money left, long long /*cents*/) {
    return left;
}

void run_conversion_guard() {
    Money m{400};
    Money a = m + Money{200};
    require(a.cents() == 600, "conversion-guard", "Money + Money totals 600 cents");
    Money c = m + 200;
    require(c.cents() == 600, "conversion-guard", "plain cents add on the right");
    require(!std::is_convertible_v<int, Money>, "conversion-guard", "cents stay explicit: no silent int hop");
}

int main() {
    run_conversion_guard();
    std::cout << "PASS: conversion-guard\n";
    return 0;
}
