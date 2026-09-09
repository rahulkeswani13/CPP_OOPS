// INTENTIONALLY WRONG — do not copy this fix. It demonstrates the trap of
// silencing the braces {} narrowing refusal by switching to parens (): the
// code now compiles, but 3.7 silently truncates to 3, so the fractional-part
// check below rejects it at runtime.

#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}




// Plausible-but-wrong "fix": parens () narrow without asking, unlike braces,
// and success is reported without checking.
bool try_narrow(double value, int& out) {
    int count(value);  // WRONG: compiles, but drops the fraction silently
    out = count;
    return true;
}

void run_narrowing_fix() {
    int out{0};
    require(try_narrow(3.0, out), "narrowing-fix", "a whole value 3.0 should be accepted");
    require((out) == (3), "narrowing-fix", "a whole value 3.0 should narrow to 3");
    require(!try_narrow(3.7, out), "narrowing-fix", "3.7 has a fractional part and must be rejected, not truncated to 3");
}


int main() {
    run_narrowing_fix();
    std::cout << "PASS: narrowing-fix\n";
    return 0;
}
