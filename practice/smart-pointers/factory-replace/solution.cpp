// Solution: factory-replace. Owning factory; every road frees exactly once.
#include <iostream>
#include <memory>
#include <stdexcept>

namespace track {
int live{0};
int made{0};
int freed{0};
void reset() {
    live = 0;
    made = 0;
    freed = 0;
}
} // namespace track

struct FeeBox {
    int fee;
    explicit FeeBox(int f) : fee(f) {
        ++track::live;
        ++track::made;
    }
    ~FeeBox() {
        --track::live;
        ++track::freed;
    }
    FeeBox(const FeeBox&) = delete;
    FeeBox& operator=(const FeeBox&) = delete;
};

namespace check {
int failures{0};
void require(bool cond, const char* msg) {
    if (!cond) {
        std::cerr << "FAIL: factory-replace: " << msg << '\n';
        ++failures;
    }
}
int finish() {
    if (failures == 0) {
        std::cout << "PASS: factory-replace\n";
        return 0;
    }
    return 1;
}
} // namespace check

int band_fee(int weight) {
    if (weight <= 0) {
        return 0;
    }
    return weight <= 5 ? 4 : 9;
}

std::unique_ptr<FeeBox> make_fee(int weight) {
    if (weight < 0) {
        throw std::invalid_argument{"negative weight"};
    }
    return std::make_unique<FeeBox>(band_fee(weight));
}

void test_bands() {
    auto a = make_fee(0);
    check::require(a->fee == 0, "weight 0 must answer fee 0");
    auto b = make_fee(5);
    check::require(b->fee == 4, "weight 5 must answer fee 4");
    auto c = make_fee(6);
    check::require(c->fee == 9, "weight 6 must answer fee 9");
}

void test_negative_throws_without_owner() {
    track::reset();
    bool threw{false};
    try {
        make_fee(-3);
    } catch (const std::invalid_argument&) {
        threw = true;
    }
    check::require(threw, "negative weight must throw");
    check::require(track::live == 0, "failed acquisition must leave no live box");
}

void test_scope_exit_frees_once() {
    track::reset();
    {
        auto p = make_fee(6);
        check::require(p->fee == 9, "weight 6 must answer fee 9");
        check::require(track::live == 1, "one owner must keep one box live");
    }
    check::require(track::live == 0, "scope exit must free the box");
    check::require(
        track::made == 1 && track::freed == 1, "one acquisition needs one release");
}

int main() {
    test_bands();
    test_negative_throws_without_owner();
    test_scope_exit_frees_once();
    return check::finish();
}
