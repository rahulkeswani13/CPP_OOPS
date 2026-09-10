#include <iostream>

// Plausible-but-wrong reasoning, cast as a program so the verifier can reject
// it: "the work ran green a thousand times, therefore no schedule can fail."
// Repeated timing observes one schedule per run; it proves nothing about the
// schedules that were not observed. Race freedom needs the written ordering
// proof (see ORDERING_PROOF.md), never a run count.
int main() {
    const int observed_green_runs{1000};
    const bool proof_written{false};
    if (observed_green_runs >= 1000 && !proof_written) {
        std::cerr << "FAIL: ordering-proof: 1000 green runs cannot prove race freedom; write the ordering proof\n";
        return 1;
    }
    std::cout << "PASS: ordering-proof\n";
    return 0;
}
