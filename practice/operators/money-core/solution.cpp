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
int express_fee(int weight) {
    return fee(weight) * 2;
}
}  // namespace parcels

class Money {
public:
    explicit Money(long long cents = 0) : cents_{cents < 0 ? 0 : cents} {}
    long long cents() const { return cents_; }
    // Repair: the single mutating core. Returns the mutated object itself so
    // chains like till += fee += tip thread one object through both calls.
    Money& operator+=(const Money& other) {
        cents_ += other.cents_;
        return *this;
    }
    bool operator==(const Money&) const = default;
    auto operator<=>(const Money&) const = default;
    friend std::ostream& operator<<(std::ostream& out, const Money& money);
private:
    long long cents_{0};
};

// Repair: derived free + built on the core. The left copy carries the sum;
// both operands are only borrowed, so either side converts identically.
Money operator+(Money left, const Money& right) {
    left += right;
    return left;
}

// Repair: narrowed friend printer. Returns the stream so insertions chain,
// and pads the cent remainder to two digits so 400 prints as 4.00.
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
    require(rate.cents() == 400, "money-core", "weight 5 prices 4 dollars, 400 cents");
    require(heavy.cents() == 900, "money-core", "weight 6 prices 9 dollars, 900 cents");
    Money sum = rate + heavy;
    require(sum.cents() == 1300, "money-core", "400 + 900 must total 1300 cents");
    require(rate.cents() == 400, "money-core", "plain + leaves the left operand unchanged");
    require(heavy.cents() == 900, "money-core", "plain + leaves the right operand unchanged");
    Money till{0};
    Money fee{parcels::fee(0) * 100};
    Money tip{parcels::fee(5) * 100};
    till += fee += tip;
    require(fee.cents() == 400, "money-core", "chained += updates the inner fee first");
    require(till.cents() == 400, "money-core", "chained += feeds the inner result outward");
    require(show(rate) == "4.00", "money-core", "insertion prints dollars and two cent digits");
    require(show(Money{parcels::express_fee(6) * 100}) == "18.00", "money-core", "express weight 6 prints 18.00");
}

int main() {
    run_money_core();
    std::cout << "PASS: money-core\n";
    return 0;
}
