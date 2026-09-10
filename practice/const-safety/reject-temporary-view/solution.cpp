#include <cstdlib>
#include <iostream>
#include <string>
#include <string_view>
#include <type_traits>
#include <utility>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// Repair: the deleted && overload joins overload resolution and wins for
// temporaries, turning a lifetime defect into a compile refusal. Named
// owners still take the view door. The stored view of a dead temporary
// would be undefined behavior, so no such read is executed anywhere here.
int lookup(std::string_view name) {
    if (name == "small") {
        return 4;
    }
    if (name == "large") {
        return 9;
    }
    return 0;
}
// Text literals take this exact-match door, so they never meet the deleted
// overload below.
int lookup(const char* name) { return lookup(std::string_view{name}); }
int lookup(std::string&&) = delete;

[[maybe_unused]] auto probe_lookup = [](auto&& arg) -> decltype(lookup(std::forward<decltype(arg)>(arg))) {
    return lookup(std::forward<decltype(arg)>(arg));
};

void run_reject_temporary_view() {
    std::string owner{"small"};
    require(lookup(owner) == 4, "reject-temporary-view", "named owners must keep working");
    require(lookup("large") == 9, "reject-temporary-view", "text literals must keep working");
    require(
        std::is_invocable_v<decltype(probe_lookup), std::string&>,
        "reject-temporary-view",
        "kept strings must stay accepted"
    );
    require(
        !std::is_invocable_v<decltype(probe_lookup), std::string>,
        "reject-temporary-view",
        "temporaries must be refused at compile time"
    );
}

int main() {
    run_reject_temporary_view();
    std::cout << "PASS: reject-temporary-view\n";
    return 0;
}
