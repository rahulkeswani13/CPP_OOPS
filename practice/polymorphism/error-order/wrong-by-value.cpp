#include <cstdlib>
#include <iostream>
#include <stdexcept>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

struct ParcelError : std::runtime_error {
    ParcelError(const std::string& m) : std::runtime_error(m) {}
    virtual int code() const { return 1; }
    virtual ~ParcelError() = default;
};

struct OverweightError : ParcelError {
    OverweightError(const std::string& m) : ParcelError(m) {}
    int code() const override { return 2; }
};

int band_fee(int weight) {
    if (weight <= 0) return 0;
    if (weight <= 5) return 4;
    return 9;
}

void ship(int weight) {
    if (weight <= 0) throw ParcelError{"empty"};
    if (weight > 5) throw OverweightError{"too heavy"};
}

// Plausible-but-wrong: a single base-typed handler catching by value. The
// message survives the copy while the dynamic type does not, so the
// overweight code still slices down to the base answer.
std::string classify(int weight) {
    try {
        ship(weight);
    } catch (ParcelError e) {
        return "parcel:" + std::to_string(e.code());
    }
    return "ok:" + std::to_string(band_fee(weight));
}

void run_error_order() {
    require(classify(6) == "over:2", "error-order", "weight 6 diagnoses overweight with code 2");
    require(classify(0) == "parcel:1", "error-order", "weight 0 diagnoses empty with code 1");
    require(classify(5) == "ok:4", "error-order", "weight 5 ships at band fee 4");
    require(classify(1) == "ok:4", "error-order", "weight 1 ships at band fee 4");
}

int main() {
    run_error_order();
    std::cout << "PASS: error-order\n";
    return 0;
}
