#include <cmath>
#include <cstdlib>
#include <iostream>
#include <limits>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}




// Repair: check explicitly, then cast. Braces {} refuse to narrow, so the
// honest fix says out loud what the cast is allowed to drop (nothing).
// Rejection is reported with a false return; out is assigned only on success.
bool try_narrow(double value, int& out) {
    if (std::isnan(value)) {
        return false;
    }
    double whole = 0.0;
    if (std::modf(value, &whole) != 0.0) {
        return false;
    }
    const double low = static_cast<double>((std::numeric_limits<int>::min)());
    const double high = static_cast<double>((std::numeric_limits<int>::max)());
    if (value < low || value > high) {
        return false;
    }
    out = static_cast<int>(value);
    return true;
}

void run_narrowing_fix() {
    int out{0};
    require(try_narrow(3.0, out), "narrowing-fix", "a whole value 3.0 should be accepted");
    require((out) == (3), "narrowing-fix", "a whole value 3.0 should narrow to 3");
    require(try_narrow(-2.0, out), "narrowing-fix", "a whole value -2.0 should be accepted");
    require((out) == (-2), "narrowing-fix", "a whole value -2.0 should narrow to -2");
    require(!try_narrow(3.7, out), "narrowing-fix", "3.7 has a fractional part and must be rejected, not truncated to 3");
    require(!try_narrow(1.0e20, out), "narrowing-fix", "1.0e20 does not fit in an int and must be rejected");
}


int main() {
    run_narrowing_fix();
    std::cout << "PASS: narrowing-fix\n";
    return 0;
}
