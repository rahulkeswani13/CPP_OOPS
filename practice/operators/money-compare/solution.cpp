#include <algorithm>
#include <compare>
#include <cstdlib>
#include <iostream>
#include <string>
#include <vector>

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
    // Repair: default == with <=> together. One declaration keeps equality
    // and every rewritten ordering (<, >, <=, >=, !=) consistent, so client
    // algorithms like sort and find agree about what "same" means.
    bool operator==(const Money&) const = default;
    auto operator<=>(const Money&) const = default;
private:
    long long cents_{0};
};

void run_money_compare() {
    Money low{0};
    Money mid{400};
    Money mid_again{400};
    Money high{900};
    require(low < mid, "money-compare", "0 cents orders before 400 cents");
    require(!(mid < low), "money-compare", "400 cents does not order before 0");
    require(!(mid < mid), "money-compare", "ordering is irreflexive: no value orders before itself");
    require(mid == mid_again, "money-compare", "equal counts compare ==");
    require(!(mid < mid_again) && !(mid_again < mid), "money-compare", "equal values order neither way");
    require((mid < high) && !(high < mid), "money-compare", "400 orders strictly before 900");
    require(mid != high, "money-compare", "unequal counts compare !=");
    // Client algorithm proof: a fee table sorts ascending, equals land
    // adjacent and ==, and find locates the middle band.
    std::vector<Money> table{Money{900}, Money{400}, Money{400}, Money{0}};
    std::sort(table.begin(), table.end());
    require(table.size() == 4, "money-compare", "sorting keeps all four fees");
    require(table[0] == low && table[1] == mid, "money-compare", "sorted table starts 0, 400");
    require(table[2] == mid_again && table[3] == high, "money-compare", "sorted table ends 400, 900");
    const auto found = std::find(table.begin(), table.end(), Money{400});
    require(found != table.end(), "money-compare", "find locates the 400-cent fee");
}

int main() {
    run_money_compare();
    std::cout << "PASS: money-compare\n";
    return 0;
}
