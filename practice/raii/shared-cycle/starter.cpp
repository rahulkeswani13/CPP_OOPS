#include "../support/checks.hpp"
#include "../support/fake_resource.hpp"

#include <iostream>
#include <memory>
#include <stdexcept>
#include <string_view>

namespace {

using raii_practice::FakeResource;

struct Node {
    FakeResource::Handle handle_ = FakeResource::invalid;
    std::shared_ptr<Node> peer_;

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

void test_shared_back_edge() {
    FakeResource::reset();
    std::shared_ptr<Node> first = std::make_shared<Node>("first");
    std::shared_ptr<Node> second = std::make_shared<Node>("second");
    // TODO: break the ownership cycle. Two shared edges keep both nodes alive
    // forever; decide which direction owns and which only observes.
    first->peer_ = second;
    second->peer_ = first;
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{2},
        "both nodes should hold live handles while linked");
    raii_practice::checks::equal(
        first.use_count(), 2L, "the first node is shared with its peer");
    raii_practice::checks::equal(
        second.use_count(), 2L, "the second node is shared with its peer");
    first.reset();
    second.reset();
}

void run_shared_cycle() {
    test_shared_back_edge();

    raii_practice::checks::equal(
        FakeResource::successful_releases(), std::size_t{2},
        "dropping both locals should destroy both nodes");
    raii_practice::checks::equal(
        FakeResource::live_count(), std::size_t{0},
        "no handle should outlive its node");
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
