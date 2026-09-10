// Wrong repair: factory-replace. Takes the release handoff for a quick look
// and never frees it. Compiles cleanly, exits nonzero at runtime.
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

std::unique_ptr<FeeBox> make_fee(int weight) {
    if (weight < 0) {
        throw std::invalid_argument{"negative weight"};
    }
    return std::make_unique<FeeBox>(weight <= 5 ? 4 : 9);
}

int main() {
    track::reset();
    {
        auto p = make_fee(6);
        FeeBox* raw = p.release(); // wrong: handoff taken, freeing never planned
        check::require(raw->fee == 9, "released box must still read 9");
        check::require(p == nullptr, "release must empty the owner");
        // missing: delete raw — the duty release handed over is dropped
        check::require(track::live == 0, "a detached handoff must still be freed");
    }
    return check::finish();
}
