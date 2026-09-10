#include "calc.hpp"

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

char tag_for(Size size) {
    switch (size) {
        case Size::Small:
            return 'S';
        case Size::Large:
            return 'L';
    }
    return '?';
}

}  // namespace parcels
