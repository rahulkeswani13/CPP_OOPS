// INTENTIONALLY WRONG — do not copy this fix. It demonstrates the trap of
// using weak_ptr for the OWNING edge: a weak pointer observes but never keeps
// its target alive, so the child created in the inner scope is destroyed the
// moment the temporary shared_ptr dies. Ownership and observation are
// different jobs. The lock check below rejects the dangling edge.
#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <memory>
#include <string_view>

namespace {

using raii_practice::FakeResource;

struct Node {
    FakeResource::Handle handle_ = FakeResource::invalid;
    // WRONG: this is the edge that must own the child. A weak edge here
    // observes a child nobody owns, so the child dies immediately.
    std::weak_ptr<Node> child_;

    explicit Node(std::string_view label)
        : handle_(FakeResource::acquire_or_throw(label)) {}

    ~Node() noexcept {
        if (handle_ != FakeResource::invalid) {
            FakeResource::release(handle_, "Node");
        }
    }

    Node(const Node&) = delete;
    Node& operator=(const Node&) = delete;
};

void run_shared_cycle() {
    FakeResource::reset();
    auto parent = std::make_shared<Node>("parent");
    {
        parent->child_ = std::make_shared<Node>("child");
        raii_practice::checks::equal(
            FakeResource::live_count(), std::size_t{2},
            "both nodes should hold live handles while linked");
    }
    raii_practice::checks::require(
        !parent->child_.expired(),
        "the child edge should keep the child alive past the inner scope");
    auto locked = parent->child_.lock();
    raii_practice::checks::require(
        locked != nullptr, "locking the child edge should reach the child");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{2},
        "both handles should still be live");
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
