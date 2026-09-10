#include <iostream>

// Plausible-but-wrong: calls parcels::fee with no declaration above the use.
// The header was never included, so this unit is refused at the compile
// stage. The repair is #include "catalog.hpp" first, not linking harder.
int main() {
    std::cout << parcels::fee(6) << '\n';
    return 0;
}
