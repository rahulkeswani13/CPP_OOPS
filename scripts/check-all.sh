#!/usr/bin/env bash
# Full local gate: everything, including the ~10 minute C++ compile sweep.
set -euo pipefail
cd "$(dirname "$0")/.."

bash scripts/check-fast.sh
for file in scripts/verify-*-practice.ts scripts/verify-*-snippets.ts; do
  echo "== ${file}"
  npx --no-install tsx "${file}"
done
echo "check:all OK"
