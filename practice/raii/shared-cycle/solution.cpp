#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <memory>
#include <stdexcept>
#include <string_view>

namespace {

using raii_practice::FakeResource;

// A node owns one fake handle. The child edge owns; the parent back edge
// borrows. A weak_ptr observes without keeping the object alive, so the
// parent/child pair can point at each other without leaking.
struct Node {
    FakeResource::Handle handle_ = FakeResource::invalid;
    std::shared_ptr<Node> child_;
    std::weak_ptr<Node> parent_;

    static inline int live_nodes = 0;

    explicit Node(std::string_view label)
        : handle_(FakeResource::acquire_or_throw(label)) {
        ++live_nodes;
    }

    ~Node() noexcept {
        if (handle_ != FakeResource::invalid) {
            FakeResource::release(handle_, "Node");
        }
        --live_nodes;
    }

    Node(const Node&) = delete;
    Node& operator=(const Node&) = delete;
};

void test_weak_back_edge_breaks_the_cycle() {
    FakeResource::reset();
    Node::live_nodes = 0;
    std::weak_ptr<Node> observed;
    {
        auto parent = std::make_shared<Node>("parent");
        auto child = std::make_shared<Node>("child");
        parent->child_ = child;
        child->parent_ = parent;
        observed = child;
        raii_practice::checks::equal(
            FakeResource::live_count(), std::size_t{2},
            "both nodes should hold live handles while linked");
        raii_practice::checks::equal(
            parent.use_count(), 1L,
            "the parent is owned only by its local: the back edge is weak");
        raii_practice::checks::equal(
            child.use_count(), 2L,
            "the child is owned by its local plus the parent edge");
        raii_practice::checks::require(
            !child->parent_.expired(),
            "the back edge should observe a live parent");
        raii_practice::checks::require(
            child->parent_.lock() == parent,
            "locking the back edge should reach the parent");
    }
    raii_practice::checks::equal(
        Node::live_nodes, 0, "both nodes should be destroyed with their locals");
    raii_practice::checks::require(
        observed.expired(), "the weak edge should expire with the child");
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{2},
        "both handles should release exactly once");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "no handle should outlive its node");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "the pair should release each handle once");
}

void test_parent_edge_owns_while_back_edge_borrows() {
    FakeResource::reset();
    Node::live_nodes = 0;
    {
        auto parent = std::make_shared<Node>("parent");
        parent->child_ = std::make_shared<Node>("child");
        parent->child_->parent_ = parent;
        raii_practice::checks::equal(
            Node::live_nodes, 2, "both nodes should be alive while linked");
        parent->child_.reset();
        raii_practice::checks::equal(
            Node::live_nodes, 1,
            "dropping the only owning edge should destroy the child");
        raii_practice::checks::equal(
            FakeResource::live_count(), std::size_t{1},
            "only the parent handle should remain live");
    }
    raii_practice::checks::equal(
        Node::live_nodes, 0, "the parent should die with its local");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "no handle should outlive its node");
}

void test_node_acquisition_failure() {
    FakeResource::reset();
    Node::live_nodes = 0;
    FakeResource::fail_next_acquire();
    bool construction_failed = false;
    try {
        auto node = std::make_shared<Node>("expected-failure");
        (void)node;
    } catch (const std::runtime_error&) {
        construction_failed = true;
    }
    raii_practice::checks::require(
        construction_failed, "a failed node acquisition should throw");
    raii_practice::checks::equal(
        Node::live_nodes, 0, "a failed node should leave no object behind");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "a failed node should leave no live handle");
    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{0},
        "a failed node must not release anything");
}

void run_shared_cycle() {
    test_weak_back_edge_breaks_the_cycle();
    test_parent_edge_owns_while_back_edge_borrows();
    test_node_acquisition_failure();
}

}  // namespace

int main() {
    try {
        run_shared_cycle();
        std::cout << "PASS: shared-cycle\n";
        return 0;
    } catch (const std::exception& error) {
        std::cerr << "FAIL: shared-cycle: " << error.what() << '\n';
        return 1;
    }
}
