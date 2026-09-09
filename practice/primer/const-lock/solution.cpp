
#include <iostream>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}


void run_const_lock() {
    // A const box is locked after init: read it all you like, never rewrite it.
    const int seat{42};
    require((seat) == (42), "const-lock", "locked box holds 42");

    // Reading a const box into new boxes is fine.
    const int doubled{seat * 2};
    require((doubled) == (84), "const-lock", "42 * 2 should be 84");

    const int copy{seat};
    require((copy) == (42), "const-lock", "copy of locked box is 42");

    // `const int x{...}; x = ...;` refuses to compile -- the lock is enforced
    // by the compiler, not at run time.
    require((seat) == (copy), "const-lock", "original still 42 after copying");
}


int main() {
    run_const_lock();
    std::cout << "PASS: const-lock\n";
    return 0;
}
