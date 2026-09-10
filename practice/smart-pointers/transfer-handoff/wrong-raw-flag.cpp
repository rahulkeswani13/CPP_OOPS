// Wrong repair: transfer-handoff. Carries ownership as a raw pointer plus a
// boolean flag, and the "keep sharing" road never frees. Compiles cleanly,
// exits nonzero at runtime.
#include <iostream>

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

// Wrong: ownership travels as a flag the compiler cannot check.
void stock_raw(FeeBox* box, bool owned) {
    stocked_fee = box->fee;
    if (owned) {
        delete box;
    }
}

int main() {
    track::reset();
    stocked_fee = -1;
    {
        FeeBox* p = new FeeBox(41);
        stock_raw(p, false); // wrong: "keep sharing" frees nothing, owns nothing
        check::require(stocked_fee == 41, "sink must observe fee 41");
        check::require(track::live == 0, "handoff must leave no live box");
    }
    return check::finish();
}
