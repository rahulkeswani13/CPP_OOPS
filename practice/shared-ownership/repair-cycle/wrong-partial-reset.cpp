// INTENTIONALLY WRONG — do not copy this fix. It keeps the shared_ptr cycle
// and resets only one outside owner, claiming one release is enough. Each
// node is still held alive by its partner, so nothing is destroyed.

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
    b->partner = a;
    require(a->partner_name() == "beta", "repair-cycle", "a must reach b through the link");
    require(b->partner_name() == "alpha", "repair-cycle", "b must reach a through the link");
    a.reset(); // WRONG: one reset cannot break mutual ownership; b still holds a and a still holds b
    require(Node::destroyed == 2, "repair-cycle", "both nodes must be destroyed after both owners release");
}

int main() {
    run_repair_cycle();
    std::cout << "PASS: repair-cycle\n";
    return 0;
}
