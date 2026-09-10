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

struct Anchor {
    static int made;
    static int freed;
    static void reset() { made = 0; freed = 0; }
    Anchor() { ++made; }
    Anchor(const Anchor&) { ++made; }
    Anchor& operator=(const Anchor&) { return *this; }
    ~Anchor() { ++freed; }
};

int Anchor::made{0};
int Anchor::freed{0};
int raw_allocs{0};

// TODO: every acquisition needs a member owner from the moment it succeeds.
// The raw second step below strands one allocation when the body throws.
struct Session {
    Anchor first;
    std::vector<int> second;
    int* raw;
    bool& done;
    Session(bool fail, bool& done) : first{}, second{1, 2}, raw{nullptr}, done{done} {
        raw = new int[4];
        ++raw_allocs;  // BUG: unowned from here until a destructor that never runs
        if (fail) {
            throw std::runtime_error{"auth"};
        }
        delete[] raw;
        raw = nullptr;
        --raw_allocs;
        done = true;
    }
    ~Session() {
        delete[] raw;
        if (raw != nullptr) {
            --raw_allocs;
        }
    }
};

bool members_cleaned(bool fail) {
    Anchor::reset();
    raw_allocs = 0;
    bool done{false};
    try {
        Session session{fail, done};
    } catch (const std::runtime_error&) {
    }
    return Anchor::made == Anchor::freed && raw_allocs == 0;
}

bool completes(bool fail) {
    Anchor::reset();
    raw_allocs = 0;
    bool done{false};
    try {
        Session session{fail, done};
    } catch (const std::runtime_error&) {
    }
    return done;
}

void run_ctor_unwind() {
    require(members_cleaned(true), "ctor-unwind", "failing path must balance every acquisition");
    require(members_cleaned(false), "ctor-unwind", "success path must balance every acquisition");
    require(!completes(true), "ctor-unwind", "thrown body must never mark itself complete");
    require(completes(false), "ctor-unwind", "clean body must mark itself complete");
}

int main() {
    run_ctor_unwind();
    std::cout << "PASS: ctor-unwind\n";
    return 0;
}
