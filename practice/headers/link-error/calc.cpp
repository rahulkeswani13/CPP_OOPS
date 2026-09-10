#include "calc.hpp"

namespace parcels {

int fee_for(int weight) {
    if (weight <= 0) {
        return 0;
    }
    if (weight <= 5) {
        return 4;
    }
    return 9;
}

}  // namespace parcels
