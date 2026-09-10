// Wrong repair: factory-replace. Keeps hand-written new plus manual delete,
// and a throwing validation step skips the release. Compiles cleanly, exits
// nonzero at runtime.
#include <iostream>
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

void validate(bool fail) {
    if (fail) {
        throw std::runtime_error{"validation failed"};
    }
}

int serve(bool fail) {
    FeeBox* box = new FeeBox(9);
    validate(fail); // wrong: when this throws, the delete below never runs
    int out{box->fee};
    delete box;
    return out;
}

int main() {
    track::reset();
    check::require(serve(false) == 9, "clean road must answer fee 9");
    check::require(track::live == 0, "clean road must free its box");
    bool threw{false};
    try {
        serve(true);
    } catch (const std::runtime_error&) {
        threw = true;
    }
    check::require(threw, "failing road must throw");
    check::require(track::live == 0, "throwing road must still free its box");
    return check::finish();
}
