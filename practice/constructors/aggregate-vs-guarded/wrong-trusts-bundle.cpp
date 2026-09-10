// INTENTIONALLY WRONG — do not copy this fix. It builds the guard from the
// bundle's stored fee instead of pricing the weight, so a wrong bundle (fee
// 4 for weight 6) defeats the guard. A guard that trusts unchecked input
// keeps no invariant; it must compute from validated state.

#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

struct Bundle {
    int weight;
    int fee;
};

class Parcel {
public:
    int weight_{0};
    int fee_{0};
    Parcel() : Parcel{Bundle{0, 0}} {}
    explicit Parcel(Bundle b) : weight_{b.weight < 0 ? 0 : b.weight}, fee_{b.fee} {}  // WRONG: trusts bundle
    int fee() const { return fee_; }
};

void run_aggregate_vs_guarded() {
    Bundle raw{6, 4};
    require(raw.fee == 4, "aggregate-vs-guarded", "bundle keeps whatever braces it is given");
    require(Parcel{Bundle{6, 4}}.fee() == 9, "aggregate-vs-guarded", "guard must price weight 6 at 9");
    require(Parcel{Bundle{5, 4}}.fee() == 4, "aggregate-vs-guarded", "guard must price weight 5 at 4");
    require(Parcel{Bundle{0, 0}}.fee() == 0, "aggregate-vs-guarded", "guard must price weight 0 at 0");
    require(Parcel{Bundle{-2, 0}}.weight_ == 0, "aggregate-vs-guarded", "guard must normalize negatives to 0");
}

int main() {
    run_aggregate_vs_guarded();
    std::cout << "PASS: aggregate-vs-guarded\n";
    return 0;
}
