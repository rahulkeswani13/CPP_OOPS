// INTENTIONALLY WRONG — do not copy this fix. It clamps negatives to 1
// instead of the documented 0, so Parcel{-2} weighs 1 and every downstream
// band price shifts. A normalization policy must be stated once and applied
// on every path; a second guess in one constructor is a second policy.

#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

class Parcel {
public:
    int weight_{0};
    Parcel() : Parcel{0} {}
    explicit Parcel(int w) : weight_{w < 0 ? 1 : w} {}  // WRONG: policy says 0
    int fee() const {
        if (weight_ <= 0) {
            return 0;
        } else if (weight_ <= 5) {
            return 4;
        }
        return 9;
    }
    int express_fee() const { return fee() * 2; }
};

void run_validated_parcel() {
    require(Parcel{}.weight_ == 0, "validated-parcel", "default build must weigh 0");
    require(Parcel{-2}.weight_ == 0, "validated-parcel", "negative weight must normalize to 0");
    require(Parcel{0}.fee() == 0, "validated-parcel", "weight 0 is not shippable, fee must be 0");
    require(Parcel{1}.fee() == 4, "validated-parcel", "weight 1 lands in the middle band, fee must be 4");
    require(Parcel{5}.fee() == 4, "validated-parcel", "weight 5 is still inside the middle band, fee must be 4");
    require(Parcel{6}.fee() == 9, "validated-parcel", "weight 6 leaves the middle band, fee must be 9");
    require(Parcel{6}.express_fee() == 18, "validated-parcel", "express doubles the band price");
}

int main() {
    run_validated_parcel();
    std::cout << "PASS: validated-parcel\n";
    return 0;
}
