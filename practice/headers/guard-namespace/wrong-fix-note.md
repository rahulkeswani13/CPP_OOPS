# Why the using-directive wrong fix has no runtime check here

A tempting repair keeps the global names and appends `using namespace parcels;`
to a repaired header so old call sites compile unchanged. That variant compiles,
links, and passes every price check, so no `wrong-*.cpp` file can catch it at
runtime: the defect is pollution, not behavior. Every file including the header
silently imports the whole namespace, and the next identical name anywhere in
those files collides far from the line that caused it.

Review rule instead of runtime check: no header in this exercise may contain a
using-directive. The reference repair (`parcels.hpp`, `rates.hpp`) qualifies
every name as `parcels::fee` and `parcels::express_fee`, and `solution.cpp`
calls only qualified names. A reviewer confirms the fix by searching the
headers for `using namespace` and finding nothing.
