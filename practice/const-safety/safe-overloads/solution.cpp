#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// Repair: caller constness picks the door (const& reads, & writes), and the
// & mark keeps temporaries out of the mutating door. Counters prove the pick.
struct Label {
    std::string text{"parcel"};
    mutable int reads{0};
    mutable int writes{0};
    const std::string& get() const & {
        reads = reads + 1;
        return text;
    }
    std::string& get() & {
        writes = writes + 1;
        return text;
    }
};

void run_safe_overloads() {
    Label l;
    const Label& view = l;
    const std::string& lent = view.get();
    require(lent == "parcel", "safe-overloads", "the read door must lend parcel");
    require(l.reads == 1, "safe-overloads", "one const read must take the read door");
    require(l.writes == 0, "safe-overloads", "no read may take the write door");
    std::string& slot = l.get();
    slot = "express";
    require(l.writes == 1, "safe-overloads", "one plain edit must take the write door");
    require(view.get() == "express", "safe-overloads", "the read door must see the edit");
    require(l.reads == 2, "safe-overloads", "the second const read must take the read door");
}

int main() {
    run_safe_overloads();
    std::cout << "PASS: safe-overloads\n";
    return 0;
}
