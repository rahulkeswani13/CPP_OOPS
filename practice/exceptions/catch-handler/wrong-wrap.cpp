// Plausible-but-wrong: wraps the caught error in a fresh one.
// Compiles cleanly; the relay check exits nonzero at runtime.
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

void fire(int kind) {
    if (kind == 1) {
        throw std::invalid_argument{"no band"};
    }
    if (kind == 2) {
        throw std::runtime_error{"bad weight"};
    }
    throw kind;
}

int handle(int kind) {
    try {
        fire(kind);
    } catch (const std::invalid_argument&) {
        return 1;
    } catch (const std::runtime_error&) {
        return 2;
    } catch (...) {
        return 3;
    }
    return 0;
}

bool relayed(int kind) {
    try {
        try {
            fire(kind);
        } catch (const std::invalid_argument&) {
            throw std::runtime_error{"wrapped"};  // WRONG: fresh error, cause lost
        }
    } catch (const std::invalid_argument&) {
        return true;
    } catch (...) {
        return false;
    }
    return false;
}

void run_catch_handler() {
    require(handle(1) == 1, "catch-handler", "invalid argument must answer 1");
    require(handle(2) == 2, "catch-handler", "runtime error must answer 2");
    require(handle(3) == 3, "catch-handler", "unknown kind must answer 3");
    require(relayed(1), "catch-handler", "relayed must re-signal the same error outward");
}

int main() {
    run_catch_handler();
    std::cout << "PASS: catch-handler\n";
    return 0;
}
