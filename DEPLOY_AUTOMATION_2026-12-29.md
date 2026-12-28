# GitHub Pages deployment checks, 2026-12-29

## Release from main

Use `bash scripts/release-main.sh -m "Describe the change" -- path/to/file FIX_LOG.md` for a reviewed set of paths with a clean index. The PowerShell equivalent is `scripts/release-main.ps1`. For an already committed change use `bash scripts/deploy-main.sh`. Keep the existing sitemap, advertising, localization and SEO checks. Follow AGENTS.md for the authenticated Git wrapper and dated fix notes.

## Why retries failed

Seven previous attempts reported no matching upload at deployment time. A short propagation delay is plausible, but the logs do not prove it. In [run 52409957252](https://github.com/newgotae-hub/roulette/actions/runs/52409957252), the first attempt reached the deployment API and received HTTP 500. Its retry left two uploads named github-pages. The deployment action could no longer choose one.

Both [upload](https://github.com/actions/upload-pages-artifact/blob/v3/action.yml) and [deployment](https://github.com/actions/deploy-pages/blob/v4/action.yml) now use the run ID and attempt number. A bounded check compares the uploaded ID and name with the public run metadata. If that public endpoint cannot confirm the item, the action still performs its own mandatory lookup. No token permissions changed.

## Verification

1. Confirm the run is for the current main SHA. Look for a Ready line with the exact artifact ID and name, then a successful deployment. The [first corrected run](https://github.com/newgotae-hub/roulette/actions/runs/52411529503) used github-pages-52411529503-1.
2. Check the Cloudflare Pages result separately. Compare the HTML and versioned scripts at https://randomly-pick.com/ with the release and test a draw. A green Pages job alone does not verify the public domain.
3. The GitHub project URL is under /roulette/. Root-relative assets there resolve outside that prefix. Use the production domain for functional testing. A project-path mirror would need its own routing strategy.
4. If a deployment API error persists, record its status, request ID and SHA. Only retry a current release. Never redeploy a superseded commit to resolve an old notification.
