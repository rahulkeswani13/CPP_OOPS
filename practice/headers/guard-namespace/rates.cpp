#include "rates.hpp"

#include "parcels.hpp"

namespace parcels {

int express_fee(int weight) {
    return 2 * fee(weight);
}

}  // namespace parcels
