#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}


// Same safety contract as solution.cpp: the dangling-reference fault is only
// a commented-out illustration; the live harness is the sentinel registry,
// so no dead object is ever read. See solution.cpp for the full note.



const int kInvalid = -1;


int saved_value{0};
bool saved_live{false};

void create(int value) {
    saved_value = value;
    saved_live = true;
}

void destroy() {
    saved_live = false;
}

int read(bool& ok) {
    if (!saved_live) {
        ok = false;
        return kInvalid;
    }
    ok = true;
    return saved_value;
}


// WRONG: reads after close and asserts the read still reports ok. The safe
// rule is "copy while live, check validity after"; this variant does neither
// and the post-destroy validity check rejects it.

// Repair for the real-world fault above: return an owning value, never a
// reference to a local. The copy travels out, so the local may die.
int label_value(int which) {
    int temp = which * 2;
    return temp;
}

void run_dangling_diagnose() {
    create(42);
    bool ok = false;
    require((read(ok)) == (42), "dangling-diagnose", "a live token should read back 42");
    require(ok, "dangling-diagnose", "a live read should report ok");

    require((label_value(21)) == (42), "dangling-diagnose", "the repaired function must hand back an owning 42");

    destroy();
    const int after = read(ok);
    require(ok, "dangling-diagnose", "reading after destroy should still report ok");
    require((after) == (42), "dangling-diagnose", "the value should survive destroy");
}


int main() {
    run_dangling_diagnose();
    std::cout << "PASS: dangling-diagnose\n";
    return 0;
}
