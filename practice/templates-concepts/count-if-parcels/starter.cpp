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

} // namespace parcels

// TODO: count the elements where pred returns true. The test below is
// inverted, so the counter reports the non-matching parcels instead.
// Fix the test; keep the iterator walk and the predicate borrow as they are.
template <typename It, typename Pred>
int count_if_matching(It begin, It end, Pred pred) {
    int count{0};
    for (auto it = begin; it != end; ++it) {
        if (!pred(*it)) {
            count = count + 1;
        }
    }
    return count;
}

void run_count_if_parcels() {
    const std::vector<int> weights{0, 5, 6, 5, 6, 0};
    const auto price_is = [](int price) {
        return [price](int weight) { return parcels::fee(weight) == price; };
    };
    require(count_if_matching(weights.begin(), weights.end(), price_is(9)) == 2,
        "count-if-parcels", "two parcels cost 9 in the fixture");
    require(count_if_matching(weights.begin(), weights.end(), price_is(4)) == 2,
        "count-if-parcels", "two parcels cost 4 in the fixture");
    require(count_if_matching(weights.begin(), weights.end(), price_is(0)) == 2,
        "count-if-parcels", "two parcels cost 0 in the fixture");
    const std::vector<int> empty;
    require(count_if_matching(empty.begin(), empty.end(), price_is(9)) == 0,
        "count-if-parcels", "empty storage counts 0");
    const std::vector<int> dupes{6, 6, 6};
    require(count_if_matching(dupes.begin(), dupes.end(), price_is(9)) == 3,
        "count-if-parcels", "duplicates each count");
    std::vector<int> many(1000, 6);
    require(count_if_matching(many.begin(), many.end(), price_is(9)) == 1000,
        "count-if-parcels", "large storage counts 1000");
}

int main() {
    run_count_if_parcels();
    std::cout << "PASS: count-if-parcels\n";
    return 0;
}
