#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// TODO: every constructor path must establish the invariant (weight is never
// negative) and price the 0/4/9 bands. The body assignment below normalizes
// nothing, so negative weights survive construction.
class Parcel {
public:
    int weight_{0};
    Parcel() { weight_ = 0; }
    explicit Parcel(int w) { weight_ = w; }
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
