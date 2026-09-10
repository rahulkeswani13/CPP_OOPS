#include <cstdlib>
#include <iostream>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

struct Trace {
    char name;
    std::string& log;
    Trace(char n, std::string& l) : name{n}, log{l} { log = log + name; }
    ~Trace() { log = log + static_cast<char>(name + 32); }
};

// TODO: the log must spell AB at construction and ABba overall. The members
// below are declared second-before-first, so declaration order builds B
// before A whatever the initializer list text claims.
struct Kit {
    Trace second;
    Trace first;
    Kit(std::string& l) : first{'A', l}, second{'B', l} {}
};

void run_lifetime_log() {
    std::string log;
    {
        Kit k{log};
        require(log == "AB", "lifetime-log", "members must construct in declaration order");
    }
    require(log == "ABba", "lifetime-log", "members must destroy in reverse order");
}

int main() {
    run_lifetime_log();
    std::cout << "PASS: lifetime-log\n";
    return 0;
}
