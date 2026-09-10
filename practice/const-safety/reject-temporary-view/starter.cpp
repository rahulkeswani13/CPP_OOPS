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

// A string_view is a non-owning text view: it must not outlive its owner.
// std::is_invocable_v asks the compile-time question "would this call
// compile for these argument types". std::forward passes an argument along
// keeping its value category (kept versus expiring).
int lookup(std::string_view name) {
    if (name == "small") {
        return 4;
    }
    if (name == "large") {
        return 9;
    }
    return 0;
}
// Text literals take this exact-match door.
int lookup(const char* name) { return lookup(std::string_view{name}); }

// TODO: a temporary binds silently today. Refuse it at compile time with a
// deleted overload, so misuse fails to build instead of dangling at runtime.
[[maybe_unused]] auto probe_lookup = [](auto&& arg) -> decltype(lookup(std::forward<decltype(arg)>(arg))) {
    return lookup(std::forward<decltype(arg)>(arg));
};

void run_reject_temporary_view() {
    std::string owner{"small"};
    require(lookup(owner) == 4, "reject-temporary-view", "named owners must keep working");
    require(lookup("large") == 9, "reject-temporary-view", "text literals must keep working");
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
