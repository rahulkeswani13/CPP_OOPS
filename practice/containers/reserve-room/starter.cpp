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

// Defect: resize(8) adds eight empty labels instead of booking empty room,
// so the buffer claims to hold labels it never received. Book room without
// adding elements; keep the checks.
void book_room(std::vector<std::string>& labels) {
    labels.resize(8);
}

int label_count(const std::vector<std::string>& labels) {
    return static_cast<int>(labels.size());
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
