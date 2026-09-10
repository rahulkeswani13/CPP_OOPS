// Solution: transfer-handoff. One visible move, empty source, single free.
#include <iostream>
#include <memory>
#include <utility>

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
int held_while_stocked{-1};

void stock(std::unique_ptr<FeeBox> box) {
    stocked_fee = box->fee;
    held_while_stocked = track::live;
}

int main() {
    track::reset();
    stocked_fee = -1;
    held_while_stocked = -1;
    {
        auto p = std::make_unique<FeeBox>(41);
        stock(std::move(p)); // visible handoff: ownership walks to the sink
        check::require(p == nullptr, "moved-from source must read empty");
        check::require(stocked_fee == 41, "sink must observe fee 41");
        check::require(
            held_while_stocked == 1, "one owner must keep one box live");
    }
    check::require(track::live == 0, "sink return must free the box");
    check::require(
        track::made == 1 && track::freed == 1, "one handoff needs one release");
    return check::finish();
}
