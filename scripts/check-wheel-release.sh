#!/usr/bin/env bash
# Run the same checks locally and before the Pages artifact is created.
set -euo pipefail
cd "$(dirname "$0")/.."
node scripts/check-seo-report.js
bash scripts/seo-report.sh --strict
for check in paste-insert columns weighted wheel-ring wheel-actions wheel-file wheel-library wheel-invite weighted-invite tool-previews draw-presets guide-slot; do
  echo "Checking $check"
  node "scripts/check-$check.js"
done
