# Wheel release checks, 2026-12-31

Use the existing release wrapper from the repository root with a clean index. Include only reviewed changes. When the working tree contains unrelated edits, isolate the release first.

```bash
bash scripts/check-wheel-release.sh
bash scripts/release-main.sh -m "Describe the reviewed change" -- path/to/reviewed-file
```

Replace the sample path with actual paths. Omit the path arguments only in an isolated checkout where all changes belong to this release. The wrapper generates the sitemaps, runs the existing preflight, commits, and calls `scripts/deploy-main.sh`. For a previously committed change use `bash scripts/deploy-main.sh`. Use `scripts/git-with-live-vscode-auth.sh` for other authenticated Git operations.

Both the push wrapper and the existing Pages job run `scripts/check-wheel-release.sh`. It now also checks ordinary and weighted invitation encoding, language routing, private defaults, the localized preview assets, number draw presets and explicit ad positions. A failed check stops the release. Reproduce locally with `node scripts/check-<name>.js`, repair the source and regenerate only the affected output before retrying. The command, permissions, dependencies and workflow triggers are unchanged.

The scripted checks do not open a browser. Before releasing UI changes, paste a synthetic Excel roster, inspect the displayed weights, open the share link in a fresh tab, confirm nothing changes until acceptance, and check an existing draw remains intact. Check the published URL and the workflows for the exact pushed commit.
