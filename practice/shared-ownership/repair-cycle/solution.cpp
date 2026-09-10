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
    // Repair: the partner link watches instead of owning. One weakened link
    // is enough: outside owners are then the only owners, so releasing them
    // destroys both nodes.
    std::weak_ptr<Node> partner;
    static inline int destroyed{0};
    explicit Node(std::string label) : name(std::move(label)) {}
    ~Node() { ++destroyed; }
    // Repair: a weak link cannot be visited directly. Lock it per visit and
    // check the lock; the partner is alive at every visit below.
    std::string partner_name() const {
        if (auto locked = partner.lock()) {
            return locked->name;
        }
        return "<gone>";
    }
};

void run_repair_cycle() {
    Node::destroyed = 0;
    auto a = std::make_shared<Node>("alpha");
    auto b = std::make_shared<Node>("beta");
    a->partner = b;
    b->partner = a;
    require(a->partner_name() == "beta", "repair-cycle", "a must reach b through the link");
    require(b->partner_name() == "alpha", "repair-cycle", "b must reach a through the link");
    a.reset();
    b.reset();
    require(Node::destroyed == 2, "repair-cycle", "both nodes must be destroyed after both owners release");
}

int main() {
    run_repair_cycle();
    std::cout << "PASS: repair-cycle\n";
    return 0;
}
