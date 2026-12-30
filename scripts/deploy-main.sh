#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

node "${script_dir}/adsense-readiness-check.js"
node "${script_dir}/validate-seo.js"
bash "${script_dir}/check-wheel-release.sh"

exec "${script_dir}/git-with-live-vscode-auth.sh" push origin main "$@"
