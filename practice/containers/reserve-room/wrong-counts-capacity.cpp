#include <cstdlib>
#include <iostream>
#include <string>
#include <vector>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// Plausible-but-wrong: the booking is fixed, but the count reads capacity
// (room) instead of size (labels held), so three labels report eight.
// Compiles cleanly, exits nonzero at runtime.
void book_room(std::vector<std::string>& labels) {
    labels.reserve(8);
}

int label_count(const std::vector<std::string>& labels) {
    return static_cast<int>(labels.capacity());
}

void run_reserve_room() {
    std::vector<std::string> labels{};
    book_room(labels);
    require(labels.size() == 0, "reserve-room", "booking room adds no labels");
    require(labels.capacity() >= 8, "reserve-room", "room fits at least 8");
    labels.push_back("rope");
    labels.push_back("tent");
    labels.push_back("stove");
    require(label_count(labels) == 3, "reserve-room", "three pushes count 3");
    require(labels[0] == "rope", "reserve-room", "first label kept");
    require(labels[2] == "stove", "reserve-room", "third label kept");
    std::cout << "PASS: reserve-room\n";
}

int main() {
    run_reserve_room();
    return 0;
}
