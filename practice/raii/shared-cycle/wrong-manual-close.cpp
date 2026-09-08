// INTENTIONALLY WRONG — do not copy this fix. It demonstrates the trap of
// "fixing" a cycle by releasing the resources by hand: the fake handles are
// cleaned up, but the strong cycle still keeps both Node objects alive
// forever. Manual cleanup treats the symptom (live handles) while the disease
// (leaked owners) survives. The live-object count below rejects it.
#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <memory>
#include <string_view>

namespace {

using raii_practice::FakeResource;

struct Node {
    FakeResource::Handle handle_ = FakeResource::invalid;
    std::shared_ptr<Node> peer_;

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

    void close() {
        if (handle_ != FakeResource::invalid) {
            FakeResource::release(handle_, "manual close");
            handle_ = FakeResource::invalid;
        }
    }
};

void run_shared_cycle() {
    FakeResource::reset();
    Node::live_nodes = 0;
    std::shared_ptr<Node> first = std::make_shared<Node>("first");
    std::shared_ptr<Node> second = std::make_shared<Node>("second");
    first->peer_ = second;
    second->peer_ = first;
    // WRONG: closing the handles by hand while the strong cycle still owns
    // the objects. The registry looks clean, but both nodes leak.
    first->close();
    second->close();
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "the manual close released both handles");
    first.reset();
    second.reset();
    raii_practice::checks::equal(
        Node::live_nodes, 0,
        "dropping the locals should destroy both nodes, not strand them");
    raii_practice::checks::equal(
        FakeResource::duplicate_release_count(), std::size_t{0},
        "the pair should release each handle once");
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
