// Wrong repair: deleted moves "for safety", which breaks relocation.
// Run: c++ -std=c++20 -Wall -Wextra -Wpedantic practice/copy-move/rule-of-zero/wrong-deletes-moves.cpp -o /tmp/cmz-no-moves && /tmp/cmz-no-moves
// Compiles cleanly, then fails its checks: the record answers the
// compile-time move question with false, so growing containers and transfer
// sites lose the move path the Rule of Zero promised.
#include <cstdlib>
#include <iostream>
#include <string>
#include <type_traits>
#include <utility>
#include <vector>

void require(bool condition, const char* exercise, const char* message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

struct ParcelRecord {
    int weight{0};
    std::string tag{"S"};
    std::vector<int> stops{};
    // Explicit build shape (declaring moves ends aggregate initialization,
    // so construction is spelled out with defaults).
    ParcelRecord(int w = 0, std::string t = "S", std::vector<int> s = {})
        : weight{w}, tag{std::move(t)}, stops{std::move(s)} {}
    ParcelRecord(const ParcelRecord&) = default;
    ParcelRecord& operator=(const ParcelRecord&) = default;
    // WRONG: deleting the moves "for safety" refuses every transfer. Copies
    // still work, so small tests pass while relocation and handoff silently
    // lose the move path. The Rule-of-Zero record keeps both.
    ParcelRecord(ParcelRecord&&) = delete;
    ParcelRecord& operator=(ParcelRecord&&) = delete;
    int fee() const {
        if (weight <= 0) {
            return 0;
        } else if (weight <= 5) {
            return 4;
        }
        return 9;
    }
    int express_fee() const { return fee() * 2; }
};

void run_rule_of_zero() {
    require(std::is_copy_constructible_v<ParcelRecord>, "rule-of-zero", "the record should stay copyable through its members");
    require(std::is_move_constructible_v<ParcelRecord>, "rule-of-zero", "the record should stay movable through its members");
    require(ParcelRecord{}.weight == 0, "rule-of-zero", "default build must weigh 0");
    require(ParcelRecord{0}.fee() == 0, "rule-of-zero", "weight 0 is not shippable, fee must be 0");
    require(ParcelRecord{5}.fee() == 4, "rule-of-zero", "weight 5 is still inside the middle band, fee must be 4");
    require(ParcelRecord{6}.fee() == 9, "rule-of-zero", "weight 6 leaves the middle band, fee must be 9");
    require(ParcelRecord{6}.express_fee() == 18, "rule-of-zero", "express doubles the band price");

    ParcelRecord original{6, "L", {1, 2}};
    ParcelRecord twin{original};
    twin.tag += "!";
    twin.stops.push_back(3);
    require(twin.tag == "L!", "rule-of-zero", "the copy should carry the tag forward");
    require(original.tag == "L", "rule-of-zero", "editing the copy must not touch the original tag");
    require(original.stops.size() == 2, "rule-of-zero", "editing the copy must not touch the original stops");

    ParcelRecord assigned;
    assigned = original;
    require(assigned.stops.size() == 2, "rule-of-zero", "copy assignment should carry every stop");
    assigned = assigned;
    require(assigned.weight == 6 && assigned.tag == "L", "rule-of-zero", "self-assignment should keep every member");
    require(assigned.stops.size() == 2, "rule-of-zero", "self-assignment should keep the stops");
}

int main() {
    run_rule_of_zero();
    std::cout << "PASS: rule-of-zero\n";
    return 0;
}
