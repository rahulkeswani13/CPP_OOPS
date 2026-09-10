#ifndef CPP_OOPS_HEADERS_SPLIT_CALC_HPP
#define CPP_OOPS_HEADERS_SPLIT_CALC_HPP

namespace parcels {

enum class Size { Small, Large };

int fee(int weight);
char tag_for(Size size);

}  // namespace parcels

#endif
