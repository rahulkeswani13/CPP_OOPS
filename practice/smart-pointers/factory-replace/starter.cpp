// Starter: factory-replace. Legacy raw-pointer factory with a leaking road.
// Fix: return an owning pointer and free on every road. Do not touch the checks.
#include <iostream>
#include <memory>
#include <stdexcept>

namespace track {
int live{0};
void reset() { live = 0; }
} // namespace track

struct FeeBox {
    int fee;
    explicit FeeBox(int f) : fee(f) { ++track::live; }
    ~FeeBox() { --track::live; }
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

// Legacy shape: ownership by convention, manual delete on every road.
FeeBox* make_fee_raw(int weight) {
    FeeBox* box = new FeeBox(band_fee(weight));
    if (weight < 0) {
        return nullptr; // defect: the freshly built box is lost here
    }
    return box;
}

void test_bands() {
    FeeBox* a = make_fee_raw(0);
    check::require(a != nullptr && a->fee == 0, "weight 0 must answer fee 0");
    delete a;
    FeeBox* b = make_fee_raw(5);
    check::require(b != nullptr && b->fee == 4, "weight 5 must answer fee 4");
    delete b;
    FeeBox* c = make_fee_raw(6);
    check::require(c != nullptr && c->fee == 9, "weight 6 must answer fee 9");
    delete c;
}

void test_negative_leaves_no_box() {
    track::reset();
    FeeBox* p = make_fee_raw(-3);
    check::require(p == nullptr, "negative weight must answer no box");
    check::require(track::live == 0, "negative road must leave no live box");
    delete p;
}

void test_scope_exit_frees() {
    track::reset();
    {
        FeeBox* p = make_fee_raw(6);
        check::require(p != nullptr && p->fee == 9, "weight 6 must answer fee 9");
        delete p; // every road must remember this line by hand
    }
    check::require(track::live == 0, "scope exit must leave no live box");
}

int main() {
    test_bands();
    test_negative_leaves_no_box();
    test_scope_exit_frees();
    return check::finish();
}
