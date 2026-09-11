#!/usr/bin/env bash
# Install the local pre-push hook (replaces CI; nothing is pushed broken).
set -euo pipefail
cd "$(dirname "$0")/.."
hook=".git/hooks/pre-push"
printf '#!/usr/bin/env bash\nset -e\ncd "$(git rev-parse --show-toplevel)"\nbash scripts/check-fast.sh\n' > "${hook}"
chmod +x "${hook}"
echo "installed ${hook} -> scripts/check-fast.sh"
