// Starter: project-c-service. Raw-pointer service with a leaking failure road
// and an update that corrupts before validating. Fix: own it, prepare aside.
// Do not touch the checks.
#include <iostream>
#include <stdexcept>

namespace track {
int live{0};
void reset() { live = 0; }
} // namespace track

namespace parcels {
int fee(int weight) {
    if (weight <= 0) {
        return 0;
    }
    return weight <= 5 ? 4 : 9;
}
int express_fee(int weight) {
    return fee(weight) * 2;
}
} // namespace parcels

struct FeeService {
    int markup{0};
    FeeService() { ++track::live; }
    ~FeeService() { --track::live; }
    FeeService(const FeeService&) = delete;
    FeeService& operator=(const FeeService&) = delete;
    int quote(int weight) const { return parcels::fee(weight) + markup; }
    // defect: assigns before validating, so failure corrupts the live state.
    void update(int next, bool fail) {
        markup = next;
        if (fail) {
            throw std::runtime_error{"update failed"};
        }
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

FeeService* acquire_raw(bool fail) {
    FeeService* svc = new FeeService();
    if (fail) {
        return nullptr; // defect: the freshly built service is lost here
    }
    return svc;
}

void test_bands() {
    FeeService* svc = acquire_raw(false);
    check::require(svc != nullptr, "clean acquisition must answer a service");
    check::require(svc->quote(0) == 0, "weight 0 must quote 0");
    check::require(svc->quote(5) == 4, "weight 5 must quote 4");
    check::require(svc->quote(6) == 9, "weight 6 must quote 9");
    check::require(
        parcels::express_fee(6) == 18, "express must double the base price");
    delete svc;
}

void test_acquire_failure_frees() {
    track::reset();
    FeeService* svc = acquire_raw(true);
    check::require(svc == nullptr, "failed acquisition must answer no service");
    check::require(track::live == 0, "failed acquisition must free its service");
    delete svc;
}

void test_failed_update_keeps_markup() {
    track::reset();
    FeeService* svc = acquire_raw(false);
    bool threw{false};
    try {
        svc->update(7, true);
    } catch (const std::runtime_error&) {
        threw = true;
    }
    check::require(threw, "failing update must throw");
    check::require(svc->quote(6) == 9, "failed update must keep the old markup");
    delete svc;
    check::require(track::live == 0, "teardown must leave no live service");
}

int main() {
    test_bands();
    test_acquire_failure_frees();
    test_failed_update_keeps_markup();
    return check::finish();
}
