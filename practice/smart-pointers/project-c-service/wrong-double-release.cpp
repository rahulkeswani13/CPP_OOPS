// Wrong repair: project-c-service. Releases the handoff and deletes it by
// hand beside the owner, so cleanup no longer runs through the owner exactly
// once. Compiles cleanly, exits nonzero at runtime.
#include <iostream>
#include <memory>

namespace track {
int live{0};
int owner_releases{0};
int manual_deletes{0};
void reset() {
    live = 0;
    owner_releases = 0;
    manual_deletes = 0;
}
} // namespace track

struct FeeService {
    int markup{0};
    FeeService() { ++track::live; }
    ~FeeService() {
        --track::live;
        ++track::owner_releases;
    }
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
    {
        auto svc = std::make_unique<FeeService>();
        check::require(svc->quote(6) == 9, "weight 6 must quote 9");
        FeeService* raw = svc.release(); // wrong: duty taken, then done by hand
        delete raw;                      // beside-the-owner delete, not through it
        ++track::manual_deletes;
    }
    check::require(track::live == 0, "teardown must leave no live service");
    check::require(
        track::owner_releases == 1, "cleanup must run through the owner once");
    check::require(
        track::manual_deletes == 0, "no beside-the-owner delete may appear");
    return check::finish();
}
