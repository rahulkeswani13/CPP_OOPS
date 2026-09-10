// Plausible-but-wrong: both acquisitions are raw pointers released only by
// a destructor that never runs on the failing path. Compiles cleanly.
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

int raw_allocs{0};

struct Session {
    int* first;
    int* second;
    bool& done;
    Session(bool fail, bool& done) : first{new int{1}}, second{nullptr}, done{done} {
        ++raw_allocs;
        second = new int{2};  // WRONG: unowned; the throw below strands both
        ++raw_allocs;
        if (fail) {
            throw std::runtime_error{"auth"};
        }
        done = true;
    }
    ~Session() {
        delete first;
        delete second;
        raw_allocs -= 2;
    }
};

bool members_cleaned(bool fail) {
    raw_allocs = 0;
    bool done{false};
    try {
        Session session{fail, done};
    } catch (const std::runtime_error&) {
    }
    return raw_allocs == 0;
}

void run_ctor_unwind() {
    require(members_cleaned(false), "ctor-unwind", "success path must balance every acquisition");
    require(members_cleaned(true), "ctor-unwind", "failing path must balance every acquisition");
}

int main() {
    run_ctor_unwind();
    std::cout << "PASS: ctor-unwind\n";
    return 0;
}
