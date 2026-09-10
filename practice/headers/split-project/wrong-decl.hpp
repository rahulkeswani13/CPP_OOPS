#ifndef CPP_OOPS_HEADERS_SPLIT_WRONG_DECL_HPP
#define CPP_OOPS_HEADERS_SPLIT_WRONG_DECL_HPP

// WRONG support header: the fee body sits in the header without inline, so
// every translation unit that includes it compiles its own definition.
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

}  // namespace parcels

#endif
