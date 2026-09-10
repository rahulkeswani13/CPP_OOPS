#include <compare>
#include <cstdlib>
#include <iostream>
#include <string>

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
    // Wrong repair: == compares whole dollars only. It compiles, but 400
    // and 409 cents count as equal while ordering still separates them.
    bool operator==(const Money& other) const { return cents_ / 100 == other.cents_ / 100; }
    auto operator<=>(const Money&) const = default;
private:
    long long cents_{0};
};

void run_money_compare() {
    Money mid{400};
    Money near{409};
    require(mid == Money{400}, "money-compare", "identical counts compare ==");
    require(!(mid == near), "money-compare", "400 and 409 cents are different amounts");
    require((mid < near) && !(near < mid), "money-compare", "400 orders strictly before 409");
}

int main() {
    run_money_compare();
    std::cout << "PASS: money-compare\n";
    return 0;
}
