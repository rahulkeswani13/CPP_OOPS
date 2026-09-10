#include "wrong-decl.hpp"

// WRONG second unit: includes the same body-carrying header, so it compiles
// a second definition of parcels::fee. Linking this object with the
// wrong-main object must fail.
int double_fee(int weight) {
    return 2 * parcels::fee(weight);
}
