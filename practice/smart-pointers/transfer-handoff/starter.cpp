// Starter: transfer-handoff. Moves into the sink, then keeps treating the
// source as live. Fix: acknowledge the handoff. Do not touch the checks.
#include <iostream>
#include <memory>
#include <utility>

namespace track {
int live{0};
int freed{0};
void reset() {
    live = 0;
    freed = 0;
}
} // namespace track

struct FeeBox {
    int fee;
    explicit FeeBox(int f) : fee(f) { ++track::live; }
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
        std::cerr << "FAIL: transfer-handoff: " << msg << '\n';
        ++failures;
    }
}
int finish() {
    if (failures == 0) {
        std::cout << "PASS: transfer-handoff\n";
        return 0;
    }
    return 1;
}
} // namespace check

int stocked_fee{-1};

void stock(std::unique_ptr<FeeBox> box) {
    stocked_fee = box->fee;
}

int main() {
    track::reset();
    stocked_fee = -1;
    auto p = std::make_unique<FeeBox>(41);
    stock(std::move(p));
    check::require(stocked_fee == 41, "sink must observe fee 41");
    // defect: the caller moved p away, then asserts the move copied instead.
    check::require(p != nullptr, "caller still owns the box after stocking");
    return check::finish();
}
