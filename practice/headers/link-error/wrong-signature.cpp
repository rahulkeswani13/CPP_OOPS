#include "calc.hpp"

// WRONG: defining fee_for for a different parameter type adds a second
// overload instead of the promised body. This unit compiles cleanly, but the
// declared parcels::fee_for(int) stays undefined, so linking it with the
// solution object must still fail at the link stage.
namespace parcels {

int fee_for(double weight) {
    if (weight <= 0.0) {
        return 0;
    }
    if (weight <= 5.0) {
        return 4;
    }
    return 9;
}

}  // namespace parcels
