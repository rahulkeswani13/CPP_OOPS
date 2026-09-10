#include <compare>
#include <cstdlib>
#include <iostream>
#include <sstream>
#include <string>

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
    explicit Money(long long cents = 0) : cents_{cents < 0 ? 0 : cents} {}
    long long cents() const { return cents_; }
    // Wrong repair: += replaces instead of adding. It compiles and even
    // chains, but every sum silently equals its right side.
    Money& operator+=(const Money& other) {
        cents_ = other.cents_;
        return *this;
    }
    bool operator==(const Money&) const = default;
    auto operator<=>(const Money&) const = default;
    friend std::ostream& operator<<(std::ostream& out, const Money& money);
private:
    long long cents_{0};
};

Money operator+(Money left, const Money& right) {
    left += right;
    return left;
}

std::ostream& operator<<(std::ostream& out, const Money& money) {
    const long long all{money.cents_};
    out << all / 100 << '.';
    const long long rest{all % 100};
    if (rest < 10) {
        out << '0';
    }
    return out << rest;
}

std::string show(const Money& money) {
    std::ostringstream out;
    out << money;
    return out.str();
}

void run_money_core() {
    Money rate{parcels::fee(5) * 100};
    Money heavy{parcels::fee(6) * 100};
    Money sum = rate + heavy;
    require(sum.cents() == 1300, "money-core", "400 + 900 must total 1300 cents");
    require(show(sum) == "13.00", "money-core", "the printed sum matches the computed sum");
}

int main() {
    run_money_core();
    std::cout << "PASS: money-core\n";
    return 0;
}
