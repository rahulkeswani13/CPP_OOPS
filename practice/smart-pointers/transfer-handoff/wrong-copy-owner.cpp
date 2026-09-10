// Wrong repair: transfer-handoff. Copies the owner instead of moving it.
// EXPECT-COMPILE-FAIL: the compiler must refuse this file; it is never run.
#include <iostream>
#include <memory>

namespace track {
int live{0};
} // namespace track

struct FeeBox {
    int fee;
    explicit FeeBox(int f) : fee(f) { ++track::live; }
    ~FeeBox() { --track::live; }
    FeeBox(const FeeBox&) = delete;
    FeeBox& operator=(const FeeBox&) = delete;
};

void stock(std::unique_ptr<FeeBox> box) {
    std::cout << box->fee << '\n';
}

int main() {
    auto p = std::make_unique<FeeBox>(41);
    stock(p); // wrong: copy an exclusive owner; the compiler must refuse
}
