#include <cstdlib>
#include <iostream>
#include <memory>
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
    std::string tag() const { return "pricer"; }
    virtual ~Pricer() = default;
};

struct ExpressPricer : Pricer {
    // TODO: the express quote doubles the band fee, so weight 5 must cost 8
    // and weight 6 must cost 18. The flat surcharge below is the defect: fix
    // the arithmetic and keep the signature (const + override) exactly.
    int quote(int weight) const override {
        return Pricer::quote(weight) + 2;
    }
    std::string tag() const { return "express"; }
};

void run_dispatch_trace() {
    ExpressPricer e;
    const Pricer& r = e;
    const Pricer* p = &e;
    require(r.quote(0) == 0, "dispatch-trace", "weight 0 ships for 0 through a base reference");
    require(r.quote(5) == 8, "dispatch-trace", "weight 5 doubles band 4 to 8 through a base reference");
    require(r.quote(6) == 18, "dispatch-trace", "weight 6 doubles band 9 to 18 through a base reference");
    require(p->quote(6) == 18, "dispatch-trace", "weight 6 doubles band 9 to 18 through a base pointer");
    require(r.tag() == "pricer", "dispatch-trace", "non-virtual tag follows the declared Pricer type");
    auto owned = std::make_unique<ExpressPricer>();
    const Pricer& borrowed = *owned;
    require(borrowed.quote(6) == 18, "dispatch-trace", "a borrow from an owning pointer still dispatches");
}

int main() {
    run_dispatch_trace();
    std::cout << "PASS: dispatch-trace\n";
    return 0;
}
