// Plausible-but-wrong: catches the failure inside the constructor and
// continues with a broken invariant. Compiles cleanly, exits nonzero.
#include <cstdlib>
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

struct Session {
    std::vector<int> store;
    bool& done;
    bool authenticated{true};
    Session(bool fail, bool& done) : store{1, 2}, done{done} {
        try {
            if (fail) {
                throw std::runtime_error{"auth"};
            }
        } catch (const std::runtime_error&) {
            authenticated = false;  // WRONG: half-built object lives on, broken
        }
        done = true;
    }
};

void run_ctor_unwind() {
    bool done{false};
    Session session{true, done};
    require(!done, "ctor-unwind", "failed authentication must never complete construction");
    require(session.authenticated, "ctor-unwind", "unreachable when completion is honest");
}

int main() {
    run_ctor_unwind();
    std::cout << "PASS: ctor-unwind\n";
    return 0;
}
