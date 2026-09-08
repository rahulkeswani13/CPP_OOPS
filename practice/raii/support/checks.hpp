#pragma once

#include <stdexcept>
#include <string>
#include <string_view>
#include <utility>

namespace raii_practice::checks {

class Failure final : public std::runtime_error {
public:
    explicit Failure(std::string message)
        : std::runtime_error(std::move(message)) {}
};

inline void require(bool condition, std::string_view message) {
    if (!condition) {
        throw Failure(std::string(message));
    }
}

template <typename Actual, typename Expected>
void equal(const Actual& actual, const Expected& expected, std::string_view message) {
    require(actual == expected, message);
}

}  // namespace raii_practice::checks
