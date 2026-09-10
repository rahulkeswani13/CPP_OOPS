#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}


// ILLUSTRATION ONLY — the real-world fault behind this exercise. It is kept
// commented out so no dangling reference is ever formed, read, or executed:
//
//   const int& label_of(int which) {
//       int temp = which * 2;  // local box, destroyed when we return
//       return temp;           // DANGLING: the caller reads destroyed memory
//   }
//
// Reading that reference would be undefined behavior: it may look right in a
// demo and break later. So this exercise NEVER does that. Instead the fault
// is simulated with a tiny counted registry: destroying a token marks
// it dead, and reading a
// dead token reports "invalid" through a sentinel instead of touching dead
// storage. No file in this directory ever reads a dead object.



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

// Safe read: a dead token reports invalid through the sentinel. Dead storage
// is never touched — the live flag is checked first.
int read(bool& ok) {
    if (!saved_live) {
        ok = false;
        return kInvalid;
    }
    ok = true;
    return saved_value;
}


// Repair: take your copy while the token is live; after destroy, accept the
// invalid report instead of reading the dead value. That is the safe version
// of "do not read a reference after its local is gone".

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

    const int copy_while_live = read(ok);
    require(ok, "dangling-diagnose", "the copy must be taken while the token is live");
    require((copy_while_live) == (42), "dangling-diagnose", "the copy taken while live should be 42");

    destroy();
    const int after = read(ok);
    require(!ok, "dangling-diagnose", "reading after destroy must report invalid, not ok");
    require((after) == (kInvalid), "dangling-diagnose", "a dead token must report the invalid sentinel");
    require((copy_while_live) == (42), "dangling-diagnose", "the earlier copy survives; the token does not");
}


int main() {
    run_dangling_diagnose();
    std::cout << "PASS: dangling-diagnose\n";
    return 0;
}
