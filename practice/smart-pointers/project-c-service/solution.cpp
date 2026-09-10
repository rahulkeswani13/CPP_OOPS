// Solution: project-c-service. Owned service; deterministic failures leave a
// whole state and exactly-once cleanup.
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
    FeeService() {
        ++track::live;
        ++track::made;
    }
    ~FeeService() {
        --track::live;
        ++track::freed;
    }
    FeeService(const FeeService&) = delete;
    FeeService& operator=(const FeeService&) = delete;
    int quote(int weight) const { return parcels::fee(weight) + markup; }
    void update(int next, bool fail) {
        if (fail) {
            throw std::runtime_error{"update failed"};
        }
        markup = next; // commit only after validation succeeds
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

std::unique_ptr<FeeService> acquire(bool fail) {
    if (fail) {
        throw std::runtime_error{"acquire failed"};
    }
    return std::make_unique<FeeService>();
}

int observed(const FeeService& svc, int weight) {
    return svc.quote(weight); // observer: borrows, never owns
}

void test_bands() {
    auto svc = acquire(false);
    check::require(svc->quote(0) == 0, "weight 0 must quote 0");
    check::require(svc->quote(5) == 4, "weight 5 must quote 4");
    check::require(svc->quote(6) == 9, "weight 6 must quote 9");
    check::require(
        parcels::express_fee(6) == 18, "express must double the base price");
    check::require(observed(*svc, 6) == 9, "observer must read through the owner");
}

void test_acquire_failure_builds_nothing() {
    track::reset();
    bool threw{false};
    try {
        acquire(true);
    } catch (const std::runtime_error&) {
        threw = true;
    }
    check::require(threw, "failed acquisition must throw");
    check::require(track::live == 0, "failed acquisition must build nothing");
}

void test_updates_commit_or_hold() {
    track::reset();
    {
        auto svc = acquire(false);
        svc->update(7, false);
        check::require(svc->quote(6) == 16, "clean update must apply the markup");
        bool threw{false};
        try {
            svc->update(99, true);
        } catch (const std::runtime_error&) {
            threw = true;
        }
        check::require(threw, "failing update must throw");
        check::require(svc->quote(6) == 16, "failed update must keep the old markup");
    }
    check::require(track::live == 0, "teardown must leave no live service");
    check::require(
        track::made == 1 && track::freed == 1, "one service needs one release");
}

int main() {
    test_bands();
    test_acquire_failure_builds_nothing();
    test_updates_commit_or_hold();
    return check::finish();
}
