#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

struct Pricer {
    virtual int quote(int weight) const {
        if (weight <= 0) return 0;
        if (weight <= 5) return 4;
        return 9;
    }
    // Plausible-but-wrong: marking the non-varying helper virtual "for
    // flexibility" while the real defects stay: the double overload below
    // still hides the base quote, and no override checks anything.
    virtual std::string helper_tag() const { return "pricer"; }
    virtual std::string receipt_for(int weight) const {
        return "base:" + std::to_string(quote(weight));
    }
    virtual ~Pricer() = default;
};

struct ExpressPricer : Pricer {
    int quote(double weight) const {
        (void)weight;
        return 99;
    }
    std::string receipt_for(int weight) const override {
        return "express:" + std::to_string(2 * Pricer::quote(weight));
    }
};

std::string take_receipt(const Pricer& p, int weight) {
    return p.receipt_for(weight);
}

void run_slicing_signatures() {
    ExpressPricer e;
    const Pricer& r = e;
    require(r.quote(6) == 18, "slicing-signatures", "base handle quotes weight 6 at 18");
    require(r.receipt_for(6) == "express:18", "slicing-signatures", "base handle receipts weight 6 as express:18");
    require(e.quote(6) == 18, "slicing-signatures", "derived handle quotes weight 6 at 18");
    require(take_receipt(e, 5) == "express:8", "slicing-signatures", "receipt boundary keeps weight 5 at express:8");
    require(take_receipt(e, 0) == "express:0", "slicing-signatures", "receipt boundary keeps weight 0 at express:0");
}

int main() {
    run_slicing_signatures();
    std::cout << "PASS: slicing-signatures\n";
    return 0;
}
