// Wrong repair: project-c-service. The observer keeps its borrow past the
// owner's scope. The staleness is caught here by an explicit generation
// check: real code would be undefined behavior, so the defect is simulated
// with integers and never executed. Compiles cleanly, exits nonzero.
#include <iostream>
#include <memory>

namespace track {
int live{0};
void reset() { live = 0; }
} // namespace track

struct FeeService {
    int markup{0};
    FeeService() { ++track::live; }
    ~FeeService() { --track::live; }
    FeeService(const FeeService&) = delete;
    FeeService& operator=(const FeeService&) = delete;
    int quote(int weight) const {
        if (weight <= 0) {
            return markup;
        }
        return (weight <= 5 ? 4 : 9) + markup;
    }
};

namespace check {
int failures{0};
void require(bool cond, const char* msg) {
    if (!cond) {
        std::cerr << "FAIL: project-c-service: " << msg << '\n';
        ++failures;
    }
}
int finish() {
    if (failures == 0) {
        std::cout << "PASS: project-c-service\n";
        return 0;
    }
    return 1;
}
} // namespace check

int main() {
    track::reset();
    int owner_epoch{0};
    int observed_epoch{-1};
    int observed_quote{-1};
    {
        auto svc = std::make_unique<FeeService>();
        ++owner_epoch; // owner generation 1: the borrow below is tied to it
        observed_epoch = owner_epoch;
        observed_quote = svc->quote(6);
    } // owner frees here; generation 1 is gone
    ++owner_epoch; // generation 2: a later, unrelated owner could reuse the seat
    check::require(observed_quote == 9, "observer must have read 9 while live");
    // wrong: the observer's borrow outlived its owner, caught by generation.
    check::require(
        observed_epoch == owner_epoch, "observer borrow must not outlive its owner");
    return check::finish();
}
