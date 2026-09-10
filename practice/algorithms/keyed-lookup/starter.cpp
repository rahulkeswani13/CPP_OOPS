#include <cstdlib>
#include <iostream>
#include <map>
#include <string>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

// Defect: presence is probed with idx[sku], which inserts a phantom row on
// every miss. Switch the probe to find; keep the checks.
int lookup_position(std::map<std::string, int>& idx, const std::string& sku) {
    if (idx[sku] >= 0) {
        return idx[sku];
    }
    return -1;
}

void run_keyed_lookup() {
    std::map<std::string, int> idx{{"rope", 0}, {"tent", 1}};
    require(lookup_position(idx, "rope") == 0, "keyed-lookup", "rope sits at position 0");
    require(lookup_position(idx, "lamp") == -1, "keyed-lookup", "a missing key must report -1");
    require(idx.size() == 2, "keyed-lookup", "probing must never insert");
    require(idx.find("lamp") == idx.end(), "keyed-lookup", "a miss must leave no row behind");
    require(lookup_position(idx, "tent") == 1, "keyed-lookup", "tent sits at position 1");
    std::cout << "PASS: keyed-lookup\n";
}

int main() {
    run_keyed_lookup();
    return 0;
}
