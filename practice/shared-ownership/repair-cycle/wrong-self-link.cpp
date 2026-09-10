// INTENTIONALLY WRONG — do not copy this fix. It repoints b's owning link at
// b itself instead of weakening it. Self-ownership still keeps both nodes
// alive after the outside owners release, so nothing is destroyed.

#include <cstdlib>
#include <iostream>
#include <memory>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

struct Node {
    std::string name;
    std::shared_ptr<Node> partner;
    static inline int destroyed{0};
    explicit Node(std::string label) : name(std::move(label)) {}
    ~Node() { ++destroyed; }
    std::string partner_name() const { return partner->name; }
};

void run_repair_cycle() {
    Node::destroyed = 0;
    auto a = std::make_shared<Node>("alpha");
    auto b = std::make_shared<Node>("beta");
    a->partner = b;
    b->partner = b; // WRONG: self-ownership is still ownership; the pair never reaches zero
    require(a->partner_name() == "beta", "repair-cycle", "a must reach b through the link");
    a.reset();
    b.reset();
    require(Node::destroyed == 2, "repair-cycle", "both nodes must be destroyed after both owners release");
}

int main() {
    run_repair_cycle();
    std::cout << "PASS: repair-cycle\n";
    return 0;
}
