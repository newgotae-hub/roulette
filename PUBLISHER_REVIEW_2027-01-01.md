# Publisher placement review · 2027-01-01

Baseline: `963520e91`. This is an engineering review. Neither the checks nor the internal 400-unit minimum determine Google's policy decision.

## Placement and data flow

- The mini-game directory consisted largely of navigation cards. Its score also included digits and decorative game tiles. The directory now has no advertising loader, placement or publisher meta across all 18 locales. Links, game pages, localization and analytics remain available.
- 30 tool pages per language remain eligible for one labeled guide slot. Do not start the external ad script when there is no placement, it has no usable width or the browser sends Global Privacy Control. Verify slot behavior with the offline fixture in `scripts/check-guide-slot.js`. This does not configure Auto ads or account-level controls.
- The advertising disclosure on the About and Privacy pages describes cookie access, web beacons, IP address use, ad selection and measurement, and the GPC behavior. Existing links to ad settings remain available. GPC is not a consent manager. Verify the certified CMP and consent withdrawal in the actual service area before using personalized advertising in the EEA, UK or Switzerland.
- The 16 local QA HTML fixtures have a robots noindex directive. They should remain free of ad code. This directive does not restrict access.

## Content and verification

The seven specialty wheels used the same prize walkthrough and entrant example as the main wheel. Removed these repetitions while keeping file handling, sharing, duplicate weight rules and privacy answers. Added worked examples specific to the active wheel, including two successive draws with replacement, equal entries for attendees, breaks between prompts and contrast on solid poster colors. The color calculation uses [WCAG relative luminance](https://www.w3.org/TR/WCAG22/#dfn-relative-luminance). It does not rate text on photographs.

- `node scripts/check-tool-comparisons.js` checks 522 pages, localized labels, computed values and stable output.
- `node scripts/adsense-readiness-check.js` checks the tool allowlist, gallery, trust surfaces, guide links, loader, ad-free pages and QA fixtures. The 1,026 sitemap URLs and internal file references were also checked against the generated site.
- Local Chrome previews used simulated placeholders and no third-party requests. Checked the 30 tools at 320, 360 and 1280 pixels with Arabic, Korean and rotating locales. Rechecked the seven specialty wheels, dice and coins at 360, 390 and 768 pixels. Simulated GPC on six tools and opened all 18 privacy pages. No ad impression or click tests.
- Keep existing contact and attribution links working. Spot-check current license terms when changing icons, fonts or the optional 3D models. Live ad creatives, geographic consent behavior, policy-center messages and approval require separate verification.

## Policy references

[Site review](https://support.google.com/adsense/answer/12176698) · [Original content and navigation](https://support.google.com/adsense/answer/7299563) · [Publisher policies](https://support.google.com/adsense/answer/10502938) · [Program policies](https://support.google.com/adsense/answer/48182) · [Placement](https://support.google.com/adsense/answer/1346295) · [Consent requirements](https://support.google.com/adsense/answer/13554116)
