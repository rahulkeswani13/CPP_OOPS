#include "catalog.hpp"

namespace parcels {

int fee(int weight) {
    if (weight <= 0) {
        return 0;
    }
    if (weight <= 5) {
        return 4;
    }
    return 9;
}

int express_fee(int weight) {
    return 2 * fee(weight);
}

}  // namespace parcels
