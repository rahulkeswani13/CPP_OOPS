#!/usr/bin/env bash
# Fast local gate: the checks that catch most regressions in about a minute.
# Deliberately excludes the compile sweep — use check-all.sh for that.
set -euo pipefail
cd "$(dirname "$0")/.."

npm test
npm run validate
for topic in primer raii control-flow functions headers oop-thinking constructors \
             containers algorithms exceptions smart-pointers copy-move shared-ownership \
             polymorphism operators templates-concepts const-safety solid-patterns \
             project-engineering threads; do
  npx --no-install tsx "scripts/validate-${topic}-curriculum.ts"
done
npx tsx scripts/check-snippet-sources.ts
npm run coverage:check
npx --no-install tsx scripts/validate-lab-recipes.ts
npx tsc -b
npm run build
npm run test:e2e
echo "check:fast OK"
