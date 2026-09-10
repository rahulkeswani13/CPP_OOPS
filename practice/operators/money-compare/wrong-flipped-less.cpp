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
    bool operator==(const Money&) const = default;
    // Wrong repair: < hand-written backwards. It compiles, but the order it
    // reports is the reverse of what == and every client expects.
    bool operator<(const Money& other) const { return cents_ > other.cents_; }
private:
    long long cents_{0};
};

void run_money_compare() {
    Money low{0};
    Money mid{400};
    Money high{900};
    require(low < mid, "money-compare", "0 cents orders before 400 cents");
    require(!(mid < low), "money-compare", "400 cents does not order before 0");
    require((mid < high) && !(high < mid), "money-compare", "400 orders strictly before 900");
}

int main() {
    run_money_compare();
    std::cout << "PASS: money-compare\n";
    return 0;
}
