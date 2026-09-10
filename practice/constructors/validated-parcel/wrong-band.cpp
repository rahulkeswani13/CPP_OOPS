// INTENTIONALLY WRONG — do not copy this fix. It prices the middle band with
// strict <, so weight 5 (still inside the band) costs 9. Boundary inputs,
// not middle ones, expose a threshold defect: weights 1 and 6 still pass.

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
    explicit Parcel(int w) : weight_{w < 0 ? 0 : w} {}
    int fee() const {
        if (weight_ <= 0) {
            return 0;
        } else if (weight_ < 5) {  // WRONG: weight 5 slips into the top band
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
