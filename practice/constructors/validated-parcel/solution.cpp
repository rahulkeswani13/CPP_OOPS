#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// Normalization policy: negative weights normalize to 0 at construction.
// Fees follow the fixed bands: 0 for non-positive, 4 up to and including 5,
// 9 above; express doubles the band price.
class Parcel {
public:
    int weight_{0};
    Parcel() : Parcel{0} {}
    explicit Parcel(int w) : weight_{norm(w)} {}
    static int norm(int w) { return w < 0 ? 0 : w; }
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
