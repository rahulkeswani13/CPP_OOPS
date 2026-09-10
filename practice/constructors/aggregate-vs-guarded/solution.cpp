#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// Plain bundle: no constructors, no invariant. Whatever braces the caller
// writes become the members, in order.
struct Bundle {
    int weight;
    int fee;
};

// Repair: the guard owns its pricing. Negatives normalize to 0 at
// construction; fees follow 0 for non-positive, 4 up to and including 5,
// 9 above. The bundle is left alone: inert data needs no guard.
class Parcel {
public:
    int weight_{0};
    Parcel() : Parcel{0} {}
    explicit Parcel(int w) : weight_{w < 0 ? 0 : w} {}
    int fee() const {
        if (weight_ <= 0) {
            return 0;
        } else if (weight_ <= 5) {
            return 4;
        }
        return 9;
    }
};

void run_aggregate_vs_guarded() {
    Bundle raw{6, 4};
    require(raw.fee == 4, "aggregate-vs-guarded", "bundle keeps whatever braces it is given");
    require(Parcel{6}.fee() == 9, "aggregate-vs-guarded", "guard must price weight 6 at 9");
    require(Parcel{5}.fee() == 4, "aggregate-vs-guarded", "guard must price weight 5 at 4");
    require(Parcel{0}.fee() == 0, "aggregate-vs-guarded", "guard must price weight 0 at 0");
    require(Parcel{-2}.weight_ == 0, "aggregate-vs-guarded", "guard must normalize negatives to 0");
}

int main() {
    run_aggregate_vs_guarded();
    std::cout << "PASS: aggregate-vs-guarded\n";
    return 0;
}
