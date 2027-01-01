# Fix Log

This file is the required running log for completed repository fixes.

How to use it:

- Add one dated entry for every completed fix.
- Keep each entry short.
- If deeper notes exist, link the detailed document.

## 2026-12-31

### Personal wheel links and private handoff

- Preview a style, add a title and entries separately, or share a saved wheel without replacing the active draw. Exclude history and private shelf labels. Remove invitation fragments before loading third-party scripts, then validate the payload before preview. Keep drafts intact when a new invitation arrives.
- Keep exact decimal weights, duplicate tickets, leading zeros and country labels. Preview the selected Excel columns and their chances before applying. Carry valid links across language changes and protect stale tabs.
- Add larger QR views, local result images with explicit visibility choices, and static link images for 12 tools in all 18 languages. Track page-level invitation actions without participant values.
- Add a shortcut from each of the nine wheel guides and keep keyboard focus visible after creating a link. Reserve space for the toolbar, language suggestion and wheel during startup. Restore missing ad anchors and keep controls clear when an ad slot is empty.
- Keep manual copy instructions and successful clipboard confirmations available when a QR request fails.

### Classroom and event tools

- Offer 100 localized prompts per language, with topic, pin, copy and wheel transfer. Keep the existing challenge wheel URL.
- Bring the number draw within reach on small screens, show remaining numbers, undo a number pool reset and load only the current locale on new pages. Preserve cached-page fallback and remove unused external icon requests.
- Keep dice count and results visible on phones. Fix winner-sheet transfers from Excel, quoted CSV and live draws, including prize labels, filtered print and export.
- Let the existing reading layout handle classroom and event instructions. Avoid a second card border and padding on every row.

### Release checks

- Run the invitation, preview, number preset and ad placement tests in the [existing release checks](DEPLOY_AUTOMATION_2026-12-31.md). No workflow or permission changes.

### Event pickup and classroom rotation guides

- Added 18 localized checklists for 60 guests and 23 students, linked to printable tickets and seating charts. Updated the outdated ticket-range script stamp on all 18 ticket pages.
- Verified all 36 guides without affiliate links or shopping prompts. Run node scripts/check-guide-operations.js to check the guide links and controls.

### Make it easier to return to a saved wheel and split groups by size

- Added an optional maximum-size calculator to team setup in all 18 languages. Preview the sizes and explicitly apply the suggested team count within the existing 2–12 team limit. No change to the shuffle, score balancing or saved roster format.
- Updated team and number draw search copy, English wheel heading and description, quick links to numbered wheels, and instructions for repeat 6/45 draws. Kept the existing routes, English title, and QR destinations.
- The home wheel distinguishes saving from opening a saved list. Keyboard focus moves to the most recent entry only after the visitor opens the library with an empty list. No new data is stored or sent.
- Check generated pages with node scripts/check-draw-start.js. Use an Excel list of 23 players with a limit of four and check for five teams of four and one of three. Save a duplicate name, reload and confirm no private name is visible before opening the library.

### Keep original numbers when excluding tickets in the draw planner

- Updated the existing tool guide, guide index and draw shortcuts in all 18 languages. The mobile planner places the draw actions above the explanation. The search menu retains the original group-size keywords for the other planning modes.
- The planner now uses the shared ticket parser for omitted numbers and ranges. The remaining tickets determine the odds, winner limit and list sent to the wheel or number picker. A pasted roster takes precedence over numeric exclusions. No names or skipped numbers enter links.
- Expanded check-chooser with overlapping ranges, localized digits, invalid counts, one-time handoffs and localized shortcut checks. No new routes or changes to draw randomness, ad settings or analytics.

## 2026-12-30

### Add localized word games to the existing challenge wheel

- Added three language-specific word starters and 36 prompts for drawing or acting in each of 18 languages. Home and student pages link to the two sections. The challenge URL, default sets, timer, existing share links and drawing engine stay in place.
- The new copy buttons share only a localized, public section link. The list editor asks before replacing custom entries, keeps the result history and does not report an Excel paste.
- Run `node scripts/check-word-rounds.js` to check the published lists, previews and links. Compared 54 pages with a fresh build. An existing country-wheel stylesheet stamp difference on 18 protected pages is unchanged. Tested all six choices on 21 Chrome viewports plus keyboard draws and timed answers in four languages.

### Restore the original neutral wheel controls

- Restored the pre-cb3239bc0 wheel stylesheet and its 126 version references at the owner’s request. Keep the restrained navy buttons, fine borders, white space and existing typography as the baseline. No script, country page or drawing behavior changed.

### Clarify wheel controls without changing draw behavior

- Applied the visual hierarchy in the [Toss reference](https://www.getdesign.kr/services/toss/llms.txt) (Dec 29 via [use-design-md](https://github.com/CaesiumY/ko-design-md)). Reused Randomly Pick's focus blue for spin and retry, a lighter fill for Excel and quieter export controls. The field edge now contrasts 3.10 to 1 against the field, up from 1.26 to 1.
- Kept the existing logo, Pretendard, wheel palettes and responsive grid. A fixed finance-style footer would cover the wheel. The reference's brighter blue reduced white text contrast. No outside font, artwork or text was copied.
- Compared 24 Chrome layouts before and after and checked 7 extra cases for long trial labels. Both empty and populated states passed. Verified Excel duplicates, saved lists, keyboard draws, forced colors, reduced motion and four multi-spin layouts. Refreshed only wheel CSS references in 126 documents across 18 languages. Left the separate country-wheel files untouched.

### Share the existing ladder and number draw link resolver

- Use one locale-aware resolver in RLTUtils. Preserve explicit language links, unrelated routes, fragments and other query keys. Stamp both scripts and verify their order on the 36 pages. Keep checking the shared function for accidental language query parameters.
- Matched all 3,888 old and new URL cases across 18 languages. Six isolated Chrome runs reached a result in Korean, English and Arabic. Ladder, draw state, preset, ticket, record and team paste checks passed.

### Keep the prize and intermediate winner visible together

- Restrict the hidden status to non-result text while a prize is present. Keep the same live region, timing, draws, layout and stop control. Remove three overridden declarations. Refresh only the CSS query on 126 pages, leaving the 18 country pages with a pending separate edit untouched.
- Chrome revealed 0/6 intermediate winners before, 6/6 on the same desktop, phone and tablet after. Across 18 languages, 20 runs with synthetic entries produced 60 records and all 40 intermediate results were visible. Initial control, dial and history geometry stayed the same on the three comparison screens.

### Fail closed on metadata errors and gate Pages on wheel regressions

- Replace the missing ripgrep pipeline with Node checks for every published route, including Korean. Share head parsing and route discovery with the local SEO validator. Use the same seven wheel checks before push and before Pages upload.
- In an isolated 18-language fixture the previous strict command returned 0 with two missing tags. The replacement stopped with 1 and identified both paths. With Node absent it stopped with 127. All 1,026 published pages, 18 localized wheel sets, baseline Excel, weight, dial, session, sharing and ad checks passed on the clean release snapshot.

### Carry an unchanged public list of numbers across a language switch after a draw

- Keep the next draw number when the last row is deleted individually. Carry explicit public range provenance only in the tab language packet. Rebuild the canonical range and require the correct home route, every ticket in order and no exclusions before offering it for sharing. Saved lists and manual entries of the same digits stay private.
- Reproduced in three languages. After the change, 90 language transfers, 108 spins and 1,518 browser checks passed, with 60 range QR previews and 30 private cases. Added language and file regressions for all 18 locales. Core, localization, SEO, analytics and ad checks passed.

### Copy HEX and RGB directly from the color wheel reference

- Keep the twelve named colors readable without JavaScript. Give every code its own 44px action, a success indicator and an inline selectable fallback if writing fails. Return focus to the actual palette opener and preserve pinned colors. No roster, draw or new analytics fields involved.
- Checked 18 languages on 320, 820 and 1366px browser views, including denied and stale clipboard promises, five-color locks and PNG rendering. Followed up the RTL viewport origin with three individual Arabic layout and menu tests. Verified the 432 references and existing wheel, SEO, analytics and ad checks.

### Keep public number ranges intact through sharing and embedding

- Re-sharing a received number wheel used to point to the empty homepage. Only approved ascending number links and plain ranges made in the home range dialog can produce a range URL, QR or embed. Never derive one from a typed list. Clear it on roster edits or exclusions, refuse to interrupt a draw or replace private entries on fragment navigation, and preserve leading zeroes across 18 languages.
- Keep existing tool and preset QR files. Render numeric range QR codes locally on demand with the MIT-licensed Project Nayuki QR Code generator. Source blob e2ef90b2eede8b3ce36fc03dc21d9e4f66b06fdd, origin and license in assets/js/wheel-qr.js. No third-party requests or new analytics data. Refresh the shared loader revision while preserving canonical/alternate tags and all other page copy.
- 90 QR round trips with OpenCV. Chrome passed 1326 assertions across 72 wheel scenarios, with 18 embeds and 18 language changes, and 162 assertions on 18 other entry points without the hidden team QA header. Node checked ranges, source limits, existing draws, 20520 unchanged language and canonical tags, analytics, ad readiness and SEO.

### Match each private language transfer to its wheel and public fragment

- Canceling a locale navigation left a 90-second window in which a different wheel in that locale could take over the old roster. Bind the one-use packet to the requested path and fragment, discard it on mismatches, and keep separate Back restoration and saved files unchanged. No query parameters or new tracking.
- Reproduced all 6 wrong restores on an interrupted language switch before this change. Chrome checked 36 matching navigations and 36 interrupted paths across all 18 languages with 504 assertions. The file suite now includes 756 destination combinations in addition to the existing session checks. Wheel, Excel, SEO, analytics and ad readiness tests passed.

### Load only the current wheel language at startup

- Read wheel control labels and sample names from the localized page instead of shipping and splitting parallel dictionaries in the shared script. Keep a fallback for older cached pages. The embed generator now uses the same source and all 18 widgets remain byte-identical.
- Across 144 existing pages the combined normalized HTML, wheel JS and wheel CSS were 4974 to 5172 bytes smaller under Node gzip than 5e457ad1c before staging the localized labels. These are file comparisons, not field timings.
- Chrome: 36 responsive views, 756 label and interaction checks, 18 samples and 18 spins. Wheel, Excel, language, SEO, analytics and ad readiness checks passed.

### Show the actual exclusion rule before a mobile spin

- Keep auto-exclude by the roster on handsets. Name the one-ticket rule only for repeated entries with weighting enabled, preserve the setting, keyboard focus and existing draw behavior across widths, and keep native switch rendering in forced colors.
- Use the existing mobile nav for the alternate-language suggestion to protect the wheel height. Stage the per-locale display strings and check all 144 wheel pages against their sample data.
- Chrome checked 72 responsive layouts, 30 width changes, 18 weighted draws, 18 additional 320x568 views, 306 language-prompt pairs and 18 live dismiss or language-switch actions with synthetic lists. Wheel, language, SEO, analytics and ads checks passed.

### Reuse counts when laying out repeated entries

- Reserve adjacent sectors from the roster counts, retaining exact source indices and single-ticket exclusions. Reuse the counts for preview and draw setup. Skip canvas width reads on the dense numeric scale where no name size is needed.
- 5,498 synthetic rosters and 266,953 tickets matched the former grouping and indices. Chrome: 57 spins, 1,779 checks over 18 locales and three 10,000-row inputs. File, ring, paste, prizes, SEO, ad and event checks passed. No change to the sampler or paint radius.

### Keep personally entered wheels private when they match a built-in set

- Track explicitly chosen presets by roster identity. Protect identical manual, pasted, file and saved lists from implicit replacement, reset, changed languages or showing a name by default on a result image. Carry only settings and sound to the matching translated public route in a one-use tab handoff.
- Chrome: 72 language routes with 1,073 checks and 72 additional runs with 1,307 privacy and settings checks. Five former failures now pass all 76 assertions. Meal switch 780 checks. Validated preset, file, ticket, ring, transfer, GA4, ad readiness, local search and SEO checks.

### Keep the latest 100 results in place for long draws

- Prepend one winner and drop the oldest visible row when the same first page is still open. Rebuild on search, paging, undo and empty histories. Cache common wheel labels once per page.
- Chrome: 500 checks across 18 languages and 49 draws, plus 130 on matched desktop, tablet and phone runs. Four repeated updates over 100 records created 4 rows instead of 400. Verified detail, undo, search and the 10,000th draw. Ring, files, Excel, prizes, GA4, localized pages, SEO and ad readiness passed.

### Preview one-line Excel text and distinguish adding from replacing

- The paste button can review space, pipe and other ambiguous breaks before inserting a single line. Keep a cell intact by default for a space or pipe. When appending, report the resulting distinct and ticket counts, and do not change the old list until confirmation.
- Keep real Excel tables and rows literal. Align manual fullwidth and Arabic semicolons in parsing and position lookup. Empty, duplicate, undo, stale input, multiple column and no-name analytic checks passed.
- Chrome covered 36 layouts across 18 languages (3,456 assertions) and 272 checks for existing preview behavior. Rebuilt stale assets, checked all shared references and verified that the other 450 pages changed only their paste version reference.

### Protect keyboard scrolling and in-progress draws

- Handle only a plain, unconsumed Space on the page when the spin button is visible at its center. Leave native controls, typing, held keys, Shift+Space, composition, dialogs and off-screen wheels alone.
- Keep the same tab on the wheel during an active draw when a tool or logo is pressed. Preserve modified clicks and ordinary roster handoffs once the result is ready. Add regression checks for keys and transfer routes.
- Chrome reproduced accidental starts and unblocked tool links before the change. 619 assertions passed over 32 scenarios, plus 60 checks on six real local journeys from spin to team, seating or party. Rebuilt assets and verified localized pages, draw paths, SEO, analytics and ad readiness.

### Carry classroom counts to a student draw and link suitable wheels by task

- The classroom calculator can open student draw setup with bounded class size and first-lesson count. No pupil names, automatic draw or new storage. Reject malformed input, honor existing transfers and restore, and consume the counts once.
- Add number and yes/no wheel links to the task list, keeping all existing destinations and reducing repeated buttons. Update both localized exercises and keep the original article URLs and metadata.
- 36 localized guide paths, 891 browser assertions plus 341 boundary, accessibility and navigation checks. All 504 prior page-destination pairs retained with 54 new localized links. Student, roster, draw, analytics, ad and SEO checks passed.

### Keep the multi-spin setup until the roster or draw changes

- Show distinct entries alongside weighted tickets and clarify whole-name elimination. The primary action confirms the valid total, including tiers pasted from Excel. Closing setup preserves inputs in this page only. Eligibility changes and draws discard the draft.
- Keep long action labels and titles readable on narrow screens. On desktop the suggested count is selected for keyboard editing. No change to the sampler, ticket counts, colors or tracking.
- Chrome: 36 combinations over all 18 locales at 320px and selected 390/820/1280px layouts, 1,098 checks including stop, resume, prize order, restore and reset. Static, ticket, prize, paste, XLSX, analytics, SEO and ad readiness checks passed.

## 2026-12-29

### Align wheel return counts with visible use

- Wait for the first visible tab before recording wheel_visit. Recheck visibility after the cross-tab lock and use the existing fixed activity signals to refresh the 30-minute inactivity window. Keep milestones once per document, the 90-day horizon and all privacy and QA exclusions. No new identifiers, event names or payload fields.
- Reproduced an unseen-tab false visit. Added multiple-listener coverage for 162 routes and verified 1,728 feature cases. In Chrome the real spin and weekly menu events passed 216 checks against an offline tag stub in all languages. In 1,026 HTML files and two generators only the version of the shared language loader changed.

### Show lunch and dinner choices directly on the food wheel

- Name both starter lunch sets and add a direct dinner or lunch switch next to Excel. Use dish and restaurant prompts, keep shared set numbers stable, allow applying an example, and avoid repeating dinner counts in the five-day menu.
- All 90 preset and embed pools keep their previous order. Chrome passed 2,916 checks at 36 language/width combinations including 320px, focus, cancellation, swap and five-day results. Wheel, localized SEO, analytics and ad readiness checks passed.

### Download one past wheel result by its original draw number

- Reopen a single winner from the log and render a local PNG, even for multi-spin and imported records. Start each past result masked and keep prize, time and other entries out of the image. Add the draw number to both preview and filename, balance long labels and clear the image on close. Retain public color and country details on the live award.
- Chrome checked 2,248 conditions across all 18 languages and seven public tools, including image bytes, private state, copied values, focus return and phone layouts. Wheel, localized assets, SEO, analytics and ad readiness scripts passed.

### Show effective counts on save and protect edited wheels on the way home

- Show distinct names or choices and the effective number of tickets in file dialogs. Reuse those counts for the saved list. Keep every source row in the file and preview three distinct entries. Clarify the French and Italian preview cancellation label.
- Guard the logo, Wheel tab and All tools route back to the name wheel when a user has a list or results on a preset page. Preserve direct navigation for untouched presets and new tabs. Exercised the relevant paths in Chrome in all 18 locales, including eligibility after imports, the original source rows, active-spin and open-result checks. Added summary assertions to the session-file test.

### Start tablet draws with roster and wheel in view, narrow exports while searching

- Show the editor and wheel side by side at 631–960 CSS px with a full-width winners list beneath. Use a magnifier for wheel-only view, separate the clear and export controls and give Excel paste a 44px target. Preserve desktop and phone reading order.
- A new winner search now defaults to copying, exporting and managing just its matches. The copy action shows the selected row count. Users can explicitly include all rows, and clearing the query restores the full list. Previously a search with zero hits could still copy everyone by default.
- Verified all 18 locales in Chrome including tablet positions, switching widths and 11 draws with ten full rows, empty and cleared searches. Checked copy, CSV, XLSX and claims with matches from 221 records. Wheel, localization, shared asset, SEO, analytics and ad-readiness checks passed.

### Review ambiguous pasted lists before changing the wheel

- For whole-list pastes of a single comma or semicolon list with compound names, preview the proposed entries first. The clipboard button can also keep a single literal cell. Keep real spreadsheet tables, partial insertions, manual typing, per-ticket weighting, cancellation and undo intact. Localize the one-entry option and counts for 18 locales. The shared paste helper changes only its asset version on 450 pages outside the eight wheel routes.
- Verified in browser with synthetic names and clipboard events at 320px in 18 locales, plus 820px and 1366px samples. Checked 234 manual separator, 252 undo and 162 insertion assertions. Checked canonical and alternate links, translations, shared assets, analytics, ad readiness, wheel labels, roster transfers and tickets.

### Keep prior winners visible after a filtered deletion and a completed draw

- Rebuild the history panel whenever a new winner clears a filter. A no-results message was being reused as a winner row. Accept validated history-only return snapshots after the last automatic exclusion, without relaxing the entry, age, path or language checks.
- Reproduced both failures with fictional rosters in the browser. Verified filtered redraws across 18 locales and 390, 820 and 1366 px (162 assertions), and restored an exhausted roster after a weighted-wheel visit in Korean, English and Arabic. Added a regression to check-wheel-actions. File, ring and transfer checks passed.

### Keep roster IDs out of the weighted wheel’s automatic selection

- A two-column sheet headed Number and Name could give 1 and 9 ten and ninety percent. Honor localized identifier and entry-count headings, still allow manual overrides and preserve the two-column format without headings.
- Checked 54 browser imports across 18 languages (432 assertions). Replayed the original defect with equal odds for IDs and 60%/40% for 3/2 entries. Weighted, header, paste, transfer, build, SEO and ad readiness checks passed.

### Preview and repair Excel weights before choosing a wheel

- An invalid weight previously left only an unlabeled ordinary apply action. Show editable weights and per-row odds, focus the preview on the first invalid item, and distinguish the unweighted action. Retain explicit replacement and confirm before leaving a draw history. Restore the prior wheel on supported Back navigation.
- Checked 162 browser views in 18 languages with 7,938 assertions, plus six real draw and return paths in five languages and blocked storage. The column, paste, transfer, file, wheel, library, build, SEO and ad readiness checks passed.

### Let hosts run charades and drawing rounds from the challenge wheel

- Keep the original 12 challenges and both six-item selections. Add 12 distinct charades and 12 drawing prompts per language. Preserve the old links and QR codes. Let a host preview each list and apply it without spinning, or share the new built-in choices directly. Add a local optional 30 or 60 second clock on single draws and manually advanced rounds that hides the prompt until the host returns. Pause, resume, restart and expiry never draw or write history.
- Wrap built-in clues at word boundaries on the main and embedded challenge wheel. Keep personal names, sector geometry, colors to the edge, weighting, and spin behavior intact. Contain confetti within its own clipped layer so it cannot widen the result dialog. Rebalance narrow answer headings and leave room for Close.
- Checked 36 mobile/desktop canvas views (4,861 checks), 18 phone countdown runs, six private landscape cases, five two-turn games and an actual expiry and restart. Checked the longest drawing prompts across all 18 languages during the effect, plus 24 typed and pasted name draws on phone and desktop. Counted the browser scrollbar on its actual side for RTL frames.
- Decoded 378 public QR destinations, with 342 existing matrices byte-for-byte preserved. All 126 pages passed 6,552 link, widget and privacy assertions. Reviewed generated changes outside the 18 challenge pages against the prior version. Shared search data and versioned loaders were refreshed. Passed all 11 page generators, 1,026 localized page checks, wheel, analytics, SEO and ad readiness tests.

### Explain the distinct-name limit before a series and correct an excessive count in one action

- The series dialog disabled Start without an explanation when four tickets represented three names and the host requested four winners. Show the ticket count and current maximum together, associate errors with the input, and offer a correction that returns focus to the count. The organizer still starts the draw explicitly. Prize plans keep their typed values and show the requested total versus availability, with invalid fields identified.
- Use item-specific count, pause and removal language on the six non-person wheels. Keep names for the main wheel and student picker. Preserve ticket weights, winner selection, exact wheel edge, result history, saved lists and the original spin timings.
- Verified 144 pages at 320 px and 36 additional phone and desktop views across 18 languages. Checked localized digits, a one-name list, 1,200 entries, tab-separated prizes, invalid counts and keyboard recovery. Four actual three-winner runs in Korean, English, Japanese and Arabic retained all four tickets on restore with history intact. Retested all eight Korean variants after tightening the mobile wording. Compared the 144 generated pages against the base, allowing only three versioned assets and the series strings. Wheel, file, prizes, language, search, SEO and ad readiness checks passed.

### Find seven purpose wheels from All tools and align the localized home entry points

- Searching All tools for Korean meal and country wheels previously returned no match. Expose the seven existing destinations in a separate group, index localized task labels and preserve unsaved wheel inputs when navigation is canceled. Keep the horizontal tabs and the 18 language paths. Refresh stale weighted tool search labels.
- Separate Japanese name draws from the two-choice wheel, revise six home titles using observed search terms, align localized metadata and point to the actual single or multi-spin control after pasting. Move embedded wheel text clear of the pointer without changing edge paint or hit geometry.
- Verified 7,344 browser checks on 108 search views, 7,002 on 180 entry views, and 1,872 on 144 embedded wheels (pointer, edge and actual result). Manually exercised Korean keyboard and Arabic mobile navigation. Reviewed all 756 generated pages, 18 widgets and six localized manifest descriptions. All generator checks, menu, app, languages, analytics, wheel, SEO and ad tests passed.

### Report distinct wheel names and tickets separately across 18 languages

- In a 10-row sample containing seven names, the wheel used the correct 10 tickets but described 10 people. Show both totals in the same header, accessible wheel name, status, and separator preview. Preserve the text field label, odds, repeat filter and existing drawing behavior.
- Verified 16,848 browser assertions across 216 localized views. Compared weighted vs deduplicated odds and restored canvas output, batch limit, repeated entries and class absences. All 144 HTML edits are local asset versions only. Ring, actions, file, library, analytics, ad, SEO and asset checks passed.

### Handle class absences separately from drawn names in 18 student pickers

- Search by name or number and skip matching rows as a group. The open tab holds absences separately from automatic winner removals. Rejoining restores eligible tickets only, preserves remaining order and keeps history. Editing the list or reloading clears those marks. Public links and named saves do not include parked rows.
- Checked 54 views at 320, 390 and 1280 px (3,402 assertions), 18 real single draws (306), four series (68), and duplicate and exhausted roster recovery in four languages (80). Inspected compact Japanese and RTL Arabic. Shared library, session file, drawing, analytics, SEO, asset and ad checks passed. Only the 18 student pages changed copy.

### Separate successful wheel actions from real draws in GA4

- Count the first successful public-link copy, native share handoff, roster paste/save/open, completed trial, menu creation/copy, palette creation/color copy and country-list application per document. Scope signals to their wheel, handle delayed tag loading and keep the existing opt-out, QA and visit window. No user content or extra local identifiers are attached. Update all 18 privacy notices.
- Verified with 1,728 isolated analytics checks across 162 wheel paths, 630 browser assertions on 72 action screens including failure and cancel paths, plus 144 across 18 silent demo runs. No synthetic GA hits. Checked all 1,026 generated page diffs, shared assets, localized pages, wheel ring/actions/library, SEO and ad readiness.

### Plan five weekday meals, change just one day, and read Arabic wheels right to left

- Generate distinct Monday–Friday menus from the current list or a built-in lunch, dinner or combined pool. Sample without replacement with the existing random source. Keep other weekdays when swapping one dish. Give actionable feedback for fewer than five options, and allow reordering when all five are used. A manual selection field preserves line breaks when clipboard access fails. No account, tracking of dishes, automatic persistence or changes to the original wheel and its results.
- Correct document direction across eight Arabic wheel pages. Mirror the editor and results while preserving canvas orientation, explicit numeric ranges, and two-letter country codes.
- Checked 54 menu views and 2,700 browser assertions. Checked the Arabic layout in 32 views and 1,448 assertions including rim pixels and dialogs, and reran all 150 Arabic menu assertions after the direction change. Verified generated pages, catalog, assets, wheel actions and SEO checks.

### Move from odds to the weighted editor without losing the source on Back

- Expose the weighted wheel in the desktop shortcut row and add a localized action under the odds table. Transfer all eligible sectors with their ticket weights, even when filtering the table. Show local limits and storage failures inline. Ask before leaving a draw with results, with Cancel focused.
- A regular transfer has a fresh result log. On supported browsers a same-tab Back to the original Navigation API entry can restore the source roster, order, settings, original results, exclusion checkpoint and pending series. Return data is one-use, validated and scoped to the matched history entry, language and path. No private state in links, browser history state, analytics or permanent storage. Oversized drafts, blocked storage and unsupported browsers cannot guarantee Back restoration. Keep the export warning.
- Verified 1,494 browser assertions in 72 views for clipboard, search, duplicates, blocked storage and Back. A further 792 checks over 36 views cover cancel, protected history, no inherited results and return. Tested an actual spin with exclusion, Back and full restoration of the six original tickets. Ran weighted, wheel file, actions, ring, assets, analytics, SEO and ad layout checks.

### Choose individual countries or combine continents on the country wheel

- Keep continent presets, and add an on-demand editor for the existing 195 entries. Search in the current language or use a two-letter country code, include or remove regions, and preview the count. Explicit apply preserves draw settings. Draft edits never affect the wheel, and non-preset selections stay out of shared URLs.
- Show equal per-country odds only for a unique set of known countries. Changes after a draw or manual entry still require confirmation. Lock selection during a spin. Load the editor and its styles only on country pages.
- Verified 1,836 browser assertions on 54 views across 18 locales at 320, 390, 1280 px. Checked a real 91-country spin, automatic exclusion, history and restore. Checked generated assets, catalog, wheel rim, SEO and ad placement guardrails.

### Edit the current number range and compare starter odds

- Opening the editor on the 1–10 wheel previously proposed 1–30, even for the copied link. The number and student wheels now start from the selected range. A range created in the current tab can be revised before the first draw. Applying other entries removes that shortcut. Prefixes, exclusions and previous winners stay out of generated URLs.
- Added localized guidance and a comparison of per-choice odds on the number and yes/no wheels. Applying a row focuses the wheel without spinning it and asks before replacing a custom list. The mobile editor stays alongside the Excel action.
- Verified 1,872 range checks and 1,476 preset checks across 18 languages on desktop and phones, including a padded 007–035 range with four omissions, cancellation and unchanged pasted names. Wheel tests, SEO, export and sharing checks passed.

### Restore full-color sectors under the wheel names

- The renderer used the label spacing radius as the end of the paint, leaving a white annulus behind the names. The home wheel, seven purpose wheels and their public embeds now carry each sector color to the rim. Name positions, grouped entries, probabilities and the spin curve stay the same.
- Select light or dark text for each swatch. Keep displaced label hit targets while respecting unequal sector widths when tapping the rim. Added canvas radius and outer ticket checks to `node scripts/check-wheel-ring.js`.

### Find a saved wheel or reopen a local draw file from My wheels

- The first screen now links to the file panel from My wheels, even with an empty roster. File imports still require a preview and explicit confirmation. The original file panel remains available below the results.
- Four or more locally saved wheels reveal a title filter that normalizes case and full-width text. Saved rows distinguish unique entries from repeated tickets. Names and file contents stay out of the URL. Only the open library shows saved titles.
- Fixed focus when removing the last match. Verified 1,458 browser checks across 54 desktop and phone cases in 18 languages, including invalid input, cancel, recovery with history, search and return focus. Paste, file, ring and spreadsheet regression tests also passed.

### Generate and keep individual HEX colors on the color wheel

- The color generator offered only twelve fixed names. Its HEX control now draws five distinct 24-bit RGB colors in the browser. Visitors can lock individual colors, redraw the rest, copy HEX or RGB and export a labeled PNG. Closing the palette keeps the choices on the current page without touching the wheel entries or results.
- Added localized controls and examples on the existing 18 color-wheel pages. Only those pages load the two new assets. The regular three-column wheel, its twelve named colors, Excel paste and draw logic are unchanged.
- Tested 320, 390 and 1280 pixel layouts, keyboard focus after Escape, copy fallback, retained colors and the actual pixel values in exported PNGs. The catalog check covers asset scope, five swatches and localized labels.

### Keep the selected public wheel when sharing

- Selecting dinner previously copied the general food wheel link and embedded the first lunch list. The public link, native share, address bar, QR image and embedded wheel now carry the same numbered choice across seven tools and 18 languages. Edited lists return to the base link. Shared URLs never contain typed entries, query parameters or winners.
- The isolated widget uses the selected list for both its first spin and refills. The sharing dialog names the destination even after a private edit. The other public tools keep their original links.
- Run `python scripts/public-qr.py --presets` after changing the available groups, then `node scripts/check-sharing.js` and rebuild the shared assets and search pages. The offline reader decoded all 342 extra QR destinations. The catalog and sharing checks cover the embedded lists and the 954 existing canonical links.

### Measure repeat wheel visits and tailor localized tools to search intent

- Across 18 locales, count one visit per wheel type after a 30-minute gap and flag returns within 90 days. Use one bounded, browser-local timestamp map after the analytics library loads. Respect privacy controls, unavailable storage and QA routes. The new GA4 event carries the fixed tool group and two counters only. Document the behavior in each privacy notice.
- Refine localized titles for food, student, country, color, challenge and weighted wheels. Preserve shared preset numbers. Add six dinner choices per language, copyable RGB values alongside HEX, and two-letter country codes with continent names. Put use-specific examples ahead of a disclosure for the existing general wheel instructions.
- Verify routing and telemetry in isolated clocks, including reloads, language changes, expiry and disabled storage. Check generated catalogs, pointer results, the Excel path, sharing, mobile layouts, localized titles and SEO. Keep private keyword exports and analytics results out of the deployment.

### Seven purpose wheels with private reuse and sharing

- Add yes/no, numbers, meals, students, colors, countries and challenges to each of the 18 wheel homes. Build 126 canonical pages with 432 selectable pools, reciprocal locale links, public QR codes, guide handouts and isolated tool counts. The main wheel still resolves the final pointer and accepts Excel input.
- Add named, opt-in browser saves of entries and settings, recent order, deletion, palette previews, masked result image previews and public-only sandboxed embeds. Disclose local saves in each privacy page. Keep private lists, titles and results out of links and measurement events.
- Run `node scripts/build-search-pages.js`, `node scripts/check-wheel-library.js`, the wheel, language, analytics, QR, search and ad-readiness checks. Browser checks covered 144 pages (3,834 assertions), 18 embedded color wheels and a separate close/reopen flow. Short phones reserve space for the locale hint and the full spin button.

### First spin and shareable number wheels

- Show a localized eight-name practice wheel on first use. Keep its result outside the roster, history, exclusions, file exports and real draw events. Restore the normal action and instructions on entry.
- Offer a copyable, locale-specific link for consecutive short numbers only, preserving leading zeroes. Ignore malformed fragments and hide the link for prefixes, omitted numbers and previous-winner filters. No participant names or results go into URLs.
- Verified in 18 languages with 396 trial and real-list checks and 234 number-link checks.

### Isolate Pages retries and resume paused spins across languages

- [Deployment procedure and failure evidence](DEPLOY_AUTOMATION_2026-12-29.md)

- Use a unique upload and deploy name per run attempt, with bounded public metadata checks and unchanged permissions. Restore the recent series using live history references, validating original roster and prize tiers on same-tab language changes only.

### Reveal a single spin without drawing again

- Offer an optional localized reveal on the active single spin. Keep normal easing, launch speed and endpoint, exclude series and reduced motion, and test repeated clicks and stale frames.

### Combine exported claim sheets without importing headings

- Recognize each workbook language and honor repeated header rows only when explicitly skipped for simple codes. Show the original Excel row on invalid input. Test all 324 language pairs.

### Filter claim sheets and export all matching rows

- Add exact lookup and repeated-code filters with undo and language continuity. Keep full Excel separate from filtered Excel and reuse the print selection across pages.

### Use concrete roster and numbered wheel examples

- Describe names with spaces and a 26-entry wheel in each locale using the actual controls.

### Preview separators before changing a typed roster

- Choose line breaks, commas or spaces, preview and undo. Keep pasted spreadsheet cells and duplicate counts intact.

### Handle local digits in regular draws

- Use the same digit conversion for wheel series and number draw counts as for prize tiers. Preserve keyboard arrows and reject invalid counts. Accept Thai and Devanagari weights in the weighted wheel.

### Find a classroom seat in either orientation

- Find namesakes and follow the same student through swaps and shuffles. Number mode clears name search and only matches displayed numbers. Exclude search from print and stored data.

### Fill a blank wheel with numbered entries

- Use the shared ticket range rules, including exclusions and exact winner codes. Only offer this action on an empty roster. Extend the localized regression checks for ranges, series resume and prize controls.

### Identify incorrect ticket rows in pasted tables

- Show source row numbers for duplicate numbers and missing fields, including blank and repeated header rows. Do not echo private names in errors.

### Stagger crowded wheel labels without changing the pointer

- Give 48–165 groups alternating outer label lanes and use measured label hit boxes. Preserve the start button on short screens. Keep the hint off the names.

### Match a complete name, prize or ticket code

- Keep partial search as default. Exact search avoids counting 17 and 007 as 7 in wheel and number records, including per-round copies.

### Resume an interrupted wheel series

- Retain prizes, earlier winners and the original roster during repeated stops in the same page. Hide resume after a roster change or another draw.

### Keep existing jobs during Excel paste and isolate personal schedules

- Replace only selected roles, checkpoint before pasting and keep swaps on same-size edits. Print, CSV and workbook views can now be limited to one roster ID, with zero-duty and RTL layouts.

### Show a concrete four-winner example

- Match the two tier controls to the visible multi-spin guide in all 18 languages.

### Allocate prizes during wheel series

- Optional tiers, spreadsheet import, locale-aware counts, prize filtering, workbook and ledger exports. Winners remain determined at the pointer on each spin.

### Add a wheel-only view for shared displays

- Move the active dial into a native dialog while leaving the roster editor and past records outside. Keep the same spin, pointer and series controls, and restore the layout after device rotation.

### Export classroom jobs as a three-sheet workbook

- Include a dated roster, counts and a filterable list by name in Excel. Keep team members private and preserve manual swaps when correcting an invalid day count.

### Keep selected classmates apart during classroom shuffles

- Apply optional pair exclusions alongside locked seats, aisles and prior-seat rules. Keep pairs out of numbered displays, print and saved files. Verify 2,048 additional room cases against enumeration.

### Exclude the exact winning row on the weighted wheel

- Offer an explicit post-spin action to zero only the selected row. Keep the original recorded odds and restore the weight and pointer on undo. Leave at least one active entry.

### Export matching rounds from number draw history

- Let organizers opt into all winners of matching rounds in Excel, CSV and prize claims. Show the selected winner count, support small prize plans and keep private names out of search and public records.

### Keep number draw rounds consistent across files and claim sheets

- Retain the issued round on each result across deletion, search, resume and undo. Use that number for public and private workbook sheets, CSV and prize claims while keeping eligibility independent.

### Keep original wheel draw numbers when individual records are removed

- Persist draw numbers and the latest issued number across filtered exports, winner sheets, locale changes and session files. Read legacy files, validate order, and handle full reset and undo separately from a deletion.

### Find the original wheel entry from its odds row

- Select an exact source range without rewriting the list. Navigate repeated appearances even when duplicates are suppressed, keep the controls in view and skip ambiguous source mappings.

### Correct tournament labels without resetting scores

- Use a numbered editor after play starts in brackets, leagues and group stages. Validate spreadsheet rows before applying, preserve roster identities and results, and allow one-step undo in all 18 locales.

### Add multi-sheet workbooks for tournaments

- Export bracket fixtures, round robin tables and group-stage results on dedicated localized sheets. Keep team names as text, blank scores empty and team member rosters private.

### Review revealed ladder paths without a second draw

- Open a compact read-only diagram from a revealed name or result. Show both column positions, names, the actual path and original reveal time. Navigate revealed routes only with localized buttons or arrow keys.

### Keep finished races on deliberate locale changes

- Recover completed simulations once in the same tab using the original start slots and seed. Require identical arrival IDs, times and lanes before showing them. Preserve winner counts and custom prize labels.

### Choose a winner cutoff before ranked races

- Mark the first N ranked entries from actual simulation results and carry only those entries to the claim sheet. Retain the cutoff on replay and include the marks in exports. Default ranking-only output is unchanged.

### Keep distinguishing ticket suffixes on the weighted dial

- Fit weighted labels to the available arc and viewport, retaining grapheme clusters and ticket suffixes. Keep full names in details and results.

### Search inside large number draw rounds

- Carry a matching ticket search into the round dialog. Display and copy only matching codes, including the manual clipboard fallback, without modifying any stored results.

### Search and page number draw history

- Show at most 100 rounds at once and search ticket values or prizes across pages. Preserve round identity, undo and complete exports without exposing private directory names.

### Offer one-time removal of a winning name

- Show the matching ticket count in the single-spin result and allow removing all matching entries. Keep one-ticket auto-removal, series rules and roster restore unchanged.

### Export matching wheel results across history pages

- Keep all results as the default and add an explicit matches-only option for copy, XLSX, CSV and claim sheets. Retain draw numbers and disable empty filtered exports.

### Keep prize claim progress during language changes

- Carry the ledger, pending edits, filters, page and undo through a one-time same-tab transfer. Stay on the current page if storage is blocked.

### Send weighted wheel winners to prize records

- Transfer finished draws in order, omitting participant drafts and weights. Reuse the same-tab handoff and check all 198 localized entry points.

### Print filtered prize claims

- Print the complete filtered result across ledger pages with a signature column and no unrelated draft or controls. Preserve the existing all-rows XLSX action.

### Replay the second half of the alpine marble race

- Follow the biggest position gain from the split, breaking ties by the finish order. Reuse the original simulation inputs and fixed steps, seek in short frame slices, restore the spectator choice and skip extra motion for reduced-motion users. No changes to physics, rankings or the other games.

### Recover completed races after an accidental roster paste

- Return the prior roster, quotas, original row IDs, spectator choice and completed simulation references in memory only. Undo does not play another round or emit start or result events. Drop it on edits, game changes and new starts.

### Keep short mobile wheel labels readable

- Fit short outer names near 12 CSS pixels on compact screens, backing off on longer labels to avoid extra horizontal compression. Keep desktop font, dial size and pointer mechanics unchanged.

### Export weighted winners as a separate Excel sheet

- Provide a history-only workbook with original weights, totals and numeric percentages. Preserve leading zeros and formula-like labels as text, even after subsequent edits. Read direction from the Arabic main element for sheets and detail navigation.

### Reopen the latest series from wheel history

- Reopen the latest intact batch for copying and workbook export without restoring an old roster. Hide the shortcut if its history loses a record and recover it on undo. Pass only validated batch offsets during an in-tab language switch. Exported session files stay unchanged.

### Undo an accidental spreadsheet replacement on a revealed ladder

- Keep a one-step in-tab checkpoint when pasted entrants or prizes clear a ladder. Return to the same routes and reveal state with the existing undo button or Ctrl/Cmd+Z. Discard the checkpoint on another edit or new ladder.

### Keep new names when appending differently shaped spreadsheets

- End a multi-column block before a names-only range. Detect repeated column headings and new ID/name tables without turning headings or class numbers into players or ratings. Preserve empty name cells in score tables.

### Make dense wheels readable while reducing redraw work

- Add a clockwise group index scale above 165 distinct names. Keep full ticket precision inside the wheel, inspect indexed entries on its rim, and avoid rendering subpixel wedges individually. Skip duplicate grouping for unique entries. Check both marks and ticket positions at multiple rotations.

### Keep the main wheel aligned after a language switch

- Validate the last single result against the pointer before restoring the stopped angle. For an excluded winner keep the announcement on the remaining wheel. Restore the banner on undo of its exact history entry. Never use a saved file to supply an angle.

### Restore the weighted winner and dial together

- Keep the completed angle only in undo and locale transitions, validating the pointer against the last record before display. Reset on edits. Fit ten single-line results on narrow screens and prepend each new record without rebuilding the list.

### Inspect weighted sectors without spinning

- Read the visible slice at its rotated location and browse all nonzero entries, including subpixel slices. Show the full label, source row, exact weights and current probability. The keyboard-accessible list starts at the pointer. Keep the draw engine unchanged.

### Restore the previous lineup after pasting over a team roster

- Add a single undo action for spreadsheet pastes, including Ctrl/Cmd+Z in the input. Restore the prior roster, assigned teams and match scores in memory only. A new edit or draw drops the checkpoint. Share localized paste labels with the wheel.

### Undo the last applied team edit

- Let the host revert the most recent rename and player exchange from the results panel. Remap later match scores by participant ID and discard the undo point on a new draw. No names or scores go into browser storage for undo.

### Keep the active tool open when reselecting it in the header

- Avoid a reload or an unintended handoff when activating the current tab, toolbox entry, home logo on the wheel, or the current language. Keep focus on menu triggers and leave other destinations and modified clicks alone.

### Undo an accidental number pool reset before the next draw

- Keep one tab-local checkpoint of used IDs, the visible result, its prize and sort mode. Both reset controls can undo the reset. A fresh draw, roster replacement, mode switch or prize plan invalidates it. It never saves a linked name directory.

### Undo the last paste into an existing wheel roster

- Restore the original separators, literal Excel cells and pre-paste exclusion checkpoint via the roster button or Ctrl/Cmd+Z in the field. Keep one in-memory change only and discard it on editing, reset, imports and spin start.

### Read neighbouring wheel sectors without pixel-perfect taps

- Tapping a sector or an outer name opens previous and next controls in wheel order. Search and duplicate filtering exit the sector view. Prompt on small rendered labels and leave spin positions, eligibility and history unchanged.

### Keep weighted draw results safe while correcting a draft

- Both invalid fields on a line are marked and the error links to the first one. History-only CSV stays available during corrections and after clearing entries. Same-tab language switches preserve drafts, trial settings and results without loosening saved-file validation.

### Preserve grouped ticket counts on the way to the weighted wheel

- A repeated label now becomes a single weighted row in first-seen order. Apply the 200-item limit to distinct eligible names and guard the 10,000 weight cap. Keep explicitly weighted Excel rows separate.

### Keep the original wheel list across mixed draw sessions

- A series no longer overwrites prior exclusions. Its report can restore only that series, while the roster restore control recovers the full original list. Explicit list edits still invalidate the checkpoint.

### Find older wheel winners without mounting the entire file

- Keep ten visible winners, offer name search above ten and navigate 100-result ranges in long histories. Retain original draw indices, undo focus and full exports. Clear the search on the next draw or file load.

### Copy scoreboard standings to three spreadsheet columns

- Use the same rank, team and numeric score rows as the Excel workbook. Guard text cells, provide selectable text when automatic copy fails and ignore late responses from a closed results dialog.

### Rename imported teams from an Excel column without losing members

- Bracket, round robin and group stage keep team membership when all names are pasted in order. Protect empty cells, show the required row count and require an explicit choice to discard the member lists. Focusing a team name no longer consumes an undo step. Existing match locks remain in place.

### Copy race and group results as two consistent columns

- Use the same tab-separated labels and outcomes on the clipboard and in a selectable fallback. Protect formula-like labels and double quotes, and clear stale feedback on a new run. Checked all 126 localized entry points and replay parity.

### Preview pasted prize and stall counts before replacing game settings

- Reuse the ladder’s localized two-column parser in the bus and market editors. Validate counts, lengths and limits, show the entire draft, and leave current settings intact on cancellation. No changes to physics. Checked 292 game UI cases, 198 ladder cases, 60 simulations and their replays.

### Paste outcome names and counts into the ladder allocation dialog

- Read two Excel columns in the draft editor, support localized reversed headings and repeated headers, and allow undo before applying. Reject invalid or duplicate rows visibly. Reopen in entry order while the actual ladder stays shuffled. Checked 198 import cases, 270 recovery cases and 57,330 route traces.

### Keep the spin control inside a short portrait viewport

- Trim 15 px of vertical whitespace on short portrait screens with a language suggestion and a two-line title. Keep all type, dial and hit sizes unchanged. Checked 18 languages at 8 viewport sizes with duplicate names in the editor.

### Prevent score exports from silently dropping invalid values

- When scores are included, return to the first malformed match score even if its editor was collapsed. Keep blank values optional, accept zero and allow names-only sharing. Checked 180 error and recovery cases and 144 sharing/privacy checks in 18 locales.

### Locate invalid and repeated ticket IDs in pasted lists

- Jump to the exact editor line and select an invalid code, then step through the others. Repeated tickets remain valid and can be inspected without changing the list. Select only the first excess ID past 10,000. Checked 18 languages with blank lines, emoji, multiple errors and duplicate values.

### Match a distributed PDF batch to Excel and the draw

- For runs over 1,000 tickets, opt in to sending just the selected PDF batch to Excel and the number picker. The full list remains the default. Update both counts on page changes, reset on roster edits and start the selected workbook at page 1. Checked transfers and export inputs in all 18 locales.

### Offer a host-controlled pause between consecutive spins

- Keep automatic play as the default. When selected, show the current winner and position until the host continues or finishes. Escape ends with the results so far. Both paths share the same physical spin and name exclusion logic. Verified 18 locales, guarded double activation, partial reports, restoration, default play and a real-motion keyboard exit.

### Inspect repeated roster names before a spin

- Open the duplicate count to see just repeated names and their original frequencies next to the eligible share. Toggling the filter or searching does not edit the roster or the odds. Tested both duplicate rules, search, reset and 320 px fit in all 18 languages.

### Fit numbered wheel labels to available space

- Measure the actual type before shortening long labels with a numeric ending. Keep short names and reserved labels separate, retain leading zeros, and slightly lift the label cap only on the narrowest dials. Verified 216 numbered-label checks and 108 mixed-language rosters across all 18 locales.

### Preview wheel names and odds under the pointer

- Hover or hold to read a crowded label and its combined share, without moving the wheel. Keep the full odds table on a short tap and preserve touch scrolling. Close previews on spin, edit, cancel, blur or Escape. Checked 396 browser assertions across 18 locales, 35,106 hit tests and the 320 px layout.

### Read and copy any previous number draw

- Bound each preview to two lines with the draw count and time. Open a private-directory-free list of public ticket labels for the selected round and copy that round alone, with spreadsheet quoting and a manual fallback. Verified delete and undo, both clipboard paths, 1,000 results at 320 px in all languages and a 10,000-result draw.

### Page large number draws without changing the draw or exports

- Render up to 120 current results per range with localized previous, next and direct range selection. Open the large display at that range, keep the selection across edits to the next quantity, and keep whole-result copy, ledger and sorting intact. Verified all 10,000 results across 84 ranges and 18 localized interfaces.

### Detect localized weighted headers before removing repeated titles

- The main wheel now passes its specific two-column heading detector to the Excel chooser before previewing repeated headers. Keep genuine repeated entries, allow the skip switch to restore every row, and test both column orders in 18 languages.

### Read and copy an individual winner without scrolling inside a row

- Keep ten rows visible and open long names in a masked detail dialog with the original time and position. Copy just one name, retain spreadsheet formula guards and restore keyboard focus when closed. Passed 162 detail, 486 history and 432 full-column checks.

### Preview Excel match scores before applying to teams

- Paste one column from the focused member within one team, or match two columns by unique name across teams. Reject missing, ambiguous or excess rows atomically. A masked, localized preview shows prior and new scores. 414 mobile checks passed. Refresh the shared weighted engine asset stamp on 18 wheel homepages.

### Review weighted Excel imports before replacing entries

- Flag missing names, invalid weights, identical columns and over-limit imports before applying changes. Preserve source line numbers, omit repeated headers only when requested, and support optional appending with undo in all 18 languages. Verified 234 mobile checks and 49,824 pointer cases.

### Clear and undo number draw records independently of the pool

- Confirm bulk deletion with the number of rounds. Allow multiple undos even after new draws, preserving order, export state and remaining eligibility. Verified 198 assertions across 18 languages and three viewport widths.

### Finish number draws on the first reveal click

- Interrupt the active suction or inter-ball wait on reveal. A second click in the same gesture cannot draw another ticket. Keep repeated intentional quick draws and ignore held Enter. 110 browser checks passed. First reveal in the slow preset went from 716 ms to 12–20 ms locally.

### Continue dice games across languages

- Rebuild scores from completed rolls on a one-use same-tab language change. Preserve held dice and match locks, count only rerolled faces, exclude held rounds from the probability chart and keep export names opt-in. Passed 342 browser checks and series replay validation.

### Preserve coin results on a language switch

- Keep counts, toss duration, the last coin faces, inputs and observed history on same-tab language changes. Rebuild statistics only after the deferred chart is ready, never emit another toss and keep names out of exports by default. Verified 252 browser assertions.

### Keep wheel restoration available after language selection

- Transfer the in-memory roster checkpoint and settings for empty lists through the one-use locale switch. Downloaded files never include the checkpoint. Verified 180 browser assertions and round-trip file checks across all locales.

### Resume bingo drafts and the selected card after language changes

- Restore unfinished settings, the active card and validated undo steps through the existing one-time tab transfer. Localize unplayed examples and preserve the actual words in started games. Verified 360 checks across all locales.

### Keep existing bingo words when pasting more cells

- Enable the shared roster insertion path for word bingo. Preserve prior cells, allow selected-range replacement and label the optional whole-list replacement in every language. All 18 baseline appends failed before the change. All 234 follow-up browser assertions passed.

### Inspect a wheel slice without spinning

- Open the full name, ticket count and odds by pressing a sector or its displaced outer label. Show a short hint on dense wheels in 18 locales. Verified 35,106 target positions and 270 mobile checks with no change to the winner selection.

### Restore the wheel roster after exclusions

- Offer Restore list beside Excel paste after manual, automatic or series exclusions. Keep ticket order, duplicates and draw history, forget the snapshot on roster edits and describe the action in all 18 languages. Checked 252 mobile assertions and 193,140 pointer entries.

### Recover short seating charts without moving fixed desks

- Offer the next fitting room size when students are waiting. Keep blocked seats, fixed assignments, privacy mode and rotation, support undo, and explain the 120-seat limit in all 18 locales.

### Team sharing defaults

- Copy only team titles and names by default, and leave score columns empty in CSV. Offer explicit opt-in for scores. When clipboard access is denied, select the actual text instead of reporting success.

### Read local team scores

- Read full-width, Arabic, Persian, Devanagari and Thai digits in score cells. Recognize grouped decimals and flag malformed match scores in 18 languages instead of merging separators into an unintended number.

### Keep team scores across setting changes

- Reselecting the team count keeps the current lineup. Returning to the same settings before a new draw restores aliases, exchanges and match scores in memory. Clear this on roster edits and confirm scored rerolls before recording a start.

### Quoted Excel cells for two players

- Keep line breaks inside a quoted spreadsheet cell with the same player, decode doubled quotes, and preserve the other side on a one-cell edit. Test horizontal and vertical pairs in 18 languages.

### Coin winner placement

- Keep the parity and optional winning name with the toss counts, clear stale counts between tosses, and prevent long player names from moving the mobile action. Keep result events numeric only.

### Ladder copy fallback

- Keep revealed names and results in two columns when clipboard permission is unavailable. Quote embedded quotes, guard spreadsheet formulas and clear stale selections. Localize copy status and reuse the ladder dictionary for undo.

### Undo a ladder edit

- Restore the last clear, trim or auto-fill including literal sheet cells, revealed routes and progress. Drop the in-memory undo when a new draw is made or the roster changes.

### Pause hidden number drums

- Stop scheduling canvas frames when the drum is offscreen or the tab is hidden. Refresh when it returns or motion preferences change. Leave selection and result timers independent.

### Instant draw rendering

- Reuse unchanged number history rows, render the final board directly on a synchronous draw, and keep the lock for animated draws and early reveal. Verified undo after a later draw in 18 languages.

### Repeated spreadsheet headers

- When skipping a recognized header, skip exact repeated copies across pasted tables and explain the option in 18 languages. Preserve ordinary repeated entrants, support restoring all rows, and sync the column picker cache key.

### Clear and recover wheel history

- Confirm clearing the result log separately from the roster. Undo successive row removals and a full clear in the same tab, keeping subsequent draws and removing stale winner text. Forget undo data on import.

### Inspect next-spin odds

- Open the active count to search grouped names, eligible tickets and next-spin probabilities in 18 languages. Search does not change odds or expose a saved list. Sync the shared German file size warning on number draw.

### Winner copy instructions

- Distinguish the current series from the full history in 18 guides. Use consistent informal German in the file dialog and instructions.

### Number result column

- Add a column copy option for multiple visible labels in the selected order, with formula escaping and manual selection when clipboard access fails. Keep the comma list and private lookup separate.

### Small-screen wheel

- Reveal a clipped wheel and pointer on a single spin without moving a fully visible dial. Checked four phone sizes across 18 locales.

### Series results

- Copy only the current series from its report, including when stopped early. Keep the full history copy separate. Recover from fractional winner counts with the next or previous integer.

### Copy wheel winners

- Copy the current history as a single column in draw order, preserving repeat entries and guarding spreadsheet formulas. Offer selected text if clipboard access is unavailable. Keep Excel and CSV and match the two card headings in all 18 locales.

### Tournament roster additions

- In brackets, round robins and group stages, allow spreadsheet rows to be added or inserted at the selection. Offer full replacement in the column picker. Keep existing score confirmation and undo paths. Release the temporary preview data after the column dialog closes and refresh shared event script references.

### Seating chart additions

- Keep existing students and pinned seats when adding spreadsheet entries or editing a selected range. Allow explicit replacement, grow the room for additions and restore the prior layout with Undo. Preserve the list if clipboard access falls back to keyboard paste.

### Team rosters from multiple tables

- Recognize repeated table headers, including reversed name and score columns, and compute missing scores from all blocks. Add missing local header forms and regression cases for literal names and IDs.

### Mixed ladder lists

- Parse manual names and prize quantities on both sides of an Excel insertion. Keep each imported cell literal, including commas, spaces and parentheses, and preserve duplicate counts.

### Dice result action

- Ignore trailing clicks from the reveal gesture and repeated Enter keydowns. Keep independent quick rolls immediate and preserve held dice.

### Coin toss reveal

- Let the existing action reveal the current toss in all 18 languages. Keep the sampled faces, locked inputs and single history entry. Ignore key auto-repeat and extra clicks in the same multi-click gesture.

### Number draw history

- Reveal the newest row after a successful draw when the history panel was scrolled to older results. Keep the page position and the existing undo behavior.

### Similar long wheel names

- Retain final numbers and distinguish identical abbreviations using the differing middle characters. Keep complete names for the results, exports and selection. Respect grapheme boundaries when supported.

### Inserting spreadsheet entries

- Preserve manually separated entries on both sides of a pasted range and literal spaces in spreadsheet cells. Add insertion tests. Sync the paste asset across 468 pages and refresh the core references in both shared page generators.

### Outer wheel labels

- Space neighboring labels around the outer ring and connect displaced names to narrow slices. Keep repeated entries, winning angles and the 16-to-17 entry disc size stable. Add circular spacing and pointer regression checks.

### Grouped roulette entries

- Explain the odds by entry count across 18 locales. Distinguish removing one winning entry from excluding the whole name in a series. Keep the example, result dialog and FAQ aligned.

## 2026-12-28

### Wheel label spacing

- Move names outside the colored sectors, remove count suffixes and fit smaller type to each wedge. Preserve grouped weights and pointer mapping.

### Group repeated names on the wheel

- Draw one proportional sector with a count for repeated names. Map the pointer back to the original ticket for removal, preserving input order and per-ticket odds.

### Roulette winner history

- Show ten complete rows before scrolling on desktop and mobile. Retain older draws and the full export in all 18 languages.

### Restore Duck Rapids and Night Market

- Restore the open river, original five pin rows and full-stall rebound from 94102f108. Keep the new Snow Run, Last Bus and Ring Escape finishes across all 18 locales.

### Physical finish bottlenecks in all five picker games

- Add two midcourse chutes and a 760-unit winding run after a shared spring gate in Snow Run. Narrow the bus boarding ramp, stall entrances, duck channel and final moving ring. Keep actual crossings, capacity rules and replay order. Version the shared scripts on all 18 locales. Check walls, early escapes and replay in scripts/check-marble.js --wide and scripts/check-party-races.js.

### Snow Run final pass

- Retire Wobble Bridge, keep the random-order worksheet and route, and lead the five-game picker with Snow Run in 18 locales. Add moving bumpers, a spinner, a shifting bottleneck and acceleration strips before the finish. Check real finishes and replay order with scripts/check-marble.js --wide.

### Dice rolls and repeat play

- Add instant rolls, skip, sound controls and mobile count buttons in 18 locales. Clear stale totals on count changes. Mark kept dice in free play and exports, count fresh faces only and compare full rolls with theoretical odds. Odd/even matches always roll all dice.

### Number draw FAQ follow-up

- Use a zero-padded 007 to 12 example in all 18 locales, leaving the separate 101–150 worked example to cover ticket exclusions. Test that the displayed range contains six values ending at 012.
- Verified the localized HTML against the draw dictionary, the range test, and search metadata.

### Direct number ranges and a large results view

- Draw from two inclusive endpoints (0 through 999999, up to 10,000 values). Preserve leading zeros on tickets and in draw files. Keep numeric winners excluded across formatting changes. Show a count adjustment when fewer entries remain than requested.
- Add a keyboard-accessible large results view in the selected order, 12 per page. Use public results only. Keep the Excel roster and prize workflows, simplify the empty screen, and align the history tools.
- Checked 18 locales at 12 viewport sizes with synthetic tickets, including masked names, file restore and paging. Exercised ordinary and quick draws on a phone layout. Added regression coverage for localized digits, padding, invalid ranges and file validation.

### Multi-spin draws and wheel instructions

- Keep the three-column wheel, paste handling and single-spin controls. Run multi-spin rounds on the same decelerating wheel. Remove matching names after each win, finish the current spin on stop, and let users restore the roster or export just this series.
- Show the name under the pointer during standard motion for 30 or more entries. Replace unrelated ladder instructions and repeated FAQ copy with wheel-specific guidance in all 18 locales.
- Tested 216 viewport and locale combinations and 162 spins in a browser with synthetic rosters, including duplicate names, result order, export rows, stop, restore and single-spin behavior. Checked normal motion on desktop and mobile widths and ran the multilingual regression matrix with reduced motion.

### Searchable tool menu and practical guides

- Link the eight guide utilities from All tools in all 18 locales. Match localized titles and common Korean names without reading rosters. Support keyboard selection, Escape and narrow right-to-left screens.
- Replace guide numbers and repetitive links with a guide index link and tool names. Simplify the reading layout and replace the About page’s generic feature list with an example of using teams in a bracket.

### Tool workspaces and navigation

- Remove the classic Games tab in all 18 locales and keep the game URLs and draw games available. Check both menu groups and the ordered tabs.
- Align input panels, focus states, help sections and related links across the 13 remaining tools and seven draw pages. Keep print styles separate. Shorten team setup and score instructions, retain the spreadsheet examples, and explain coin and dice odds with worked examples.

### Wheel feedback and drawing tool guides

- Simplify reading sections on the wheel, number draw and ladder in all 18 locales. Associate empty-list feedback with the input, separate export controls and explain duplicate slices after removal. Preserve selection and spin mechanics.

### Wheel result and final draw

- Show remaining slices or repeat eligibility in the result dialog for all 18 locales. Keep the final winner visible, link directly to history on completion, restore keyboard focus and fit long results on short screens. Preserve spin timing and exclusion rules.

## 2026-12-27

### Wheel duplicate entries and odds

- Show extra or ignored entries after paste and settings changes. Replace the outdated dynamic explanation with a static FAQ on launch speed, equal slices and single-slice removal in all 18 locales.

### Ladder participant navigation and outcome labels

- Support arrow, Home and End navigation with clear keyboard focus and taller touch controls. Label completed participants with their revealed result and preserve unrevealed labels across 18 locales.

### Recover accidental draw history deletions

- Add localized single-step undo with keyboard focus restoration, numbered delete controls and larger targets. Lock edits while drawing, discard undo on session import, and leave eligible numbers and prize progress unchanged.

### Wheel history during repeated draws

- Prepend only the newest winner during consecutive draws and show the latest result at the top. Rebuild indices on deletion, undo or import without replaying the new winner animation. Increase delete and undo touch targets to 44px in 18 locales.

### Native keyboard actions in nine games

- Leave browser shortcuts, IME composition, form fields, links and native button activation alone across 18 languages. Retain game movement keys while play controls are focused.

### Minesweeper board controls

- Keep native cells in a named button group, avoid stealing shortcuts from navigation and other controls, and show compact flag and mine symbols with localized accessible names. Apply number colors only to revealed cells, strengthen focus and respect reduced motion across all 18 locales.

### Memory Match keyboard and concealed faces

- Handle key events once instead of twice on cards. Respect other controls and browser shortcuts. Expose a named button group with numbered cards and only announce the currently visible face in all 18 locales.

### Keyboard seating navigation

- Arrow keys move between available desks in the displayed direction without wrapping. Escape cancels a pending swap. Preserve native Tab and activation, with a visible focus outline in 18 locales.

### Bracket controls in 18 locales

- Preserve 44px match targets on short touch laptops and landscape tablets, distinguish keyboard focus and presses, and disable match transitions for reduced motion.

### Team preview and paper roster boundaries

- Mark team starts in previews and printouts without relying on color. Repeat column headers on paper, prefer keeping the first two members together and isolate signed numeric cells in RTL. Keep scores opt-in and spreadsheet order unchanged.

### Scoreboard readability across 18 locales

- Isolate signed scores in RTL, reserve space for negative totals on compact screens, and keep keyboard focus inside score controls. Add row guides and stronger print rules that also work without background ink.

### Wheel, coin and dice finishing pass in 18 languages

- Put the roster and Excel paste before the wheel on compact phones. Keep the existing three-column desktop workspace, neutral palette, pointer and gradual slowdown. Undo a history deletion without changing the draw pool. Ignore empty starts in usage metrics.
- Draw the coin and die locally on first use. Load the optional original GLB themes only on request. Both tools accept two spreadsheet cells, keep names out of downloads by default, and export XLSX or CSV. Deleting or restoring a coin result updates the observed distribution without a new toss.
- Update the translated paste guidance, export instructions and FAQ. Preserve editorial sections and guide links on copy refresh. Check the actual locale destinations on both tools and keep the shared language selector.
- Browser verification covered 216 wheel layouts, 504 coin and dice layouts, 108 automated accessibility scans, local file contents, interrupted animation and missing optional models. See scripts/check-chance-stage.js and progress.md.

### Preserve the reading position when a guide ad is empty

- Keep the reserved height while readers are at or past an unfilled unit. Remove the label immediately and release the space once the slot is below the viewport, including a jump to the top. Leave filled and Google-optimized units alone. Inset the narrow team guide slot on both RTL and LTR screens.
- Stamp the shared loader across all 432 eligible URLs. Make the standalone party and gallery generators preserve localized metadata and avoid duplicate loader tags on regeneration.
- Passed 40 local checks including the offline publisher lifecycle and per-page loader checks. Previewed 432 pages at six widths using local placeholders with no ad or analytics scripts. No overlap or early placement. All 432 late no-fill simulations preserved the reading position and released the empty area after a scroll back to the top.

### Follow team swaps and changes to a tied score

- In all 18 languages, keep four teams in view on wider laptops and offer direct team jumps on a long list. Preserve participant numbers, ratings and focus through swaps and undo. Reserve space for fractional averages so a new line cannot displace the next tap.
- Keep the score controls stationary while showing the latest points, changed ranks and timer expiry. Only the changed labels animate, for at most 300 ms. Reduced motion, background tabs and unavailable animation APIs keep immediate text feedback.
- Checked 216 team editor layouts, 48 additional Arabic and Italian layouts, and 1,584 actions across 180 team and scoreboard layouts. The tested targets stayed at least 44 CSS pixels wide and tall. Added scripts/check-feedback.js to exercise interrupted and disabled animations.

### Three runnable classroom and event examples with a printable run sheet

- Added a 32-person team quiz, 30-speaker lesson and 50-ticket prize draw to the 18 guides and matching tools. Open fresh examples without overwriting a saved list. Share only an allowlisted preset and locale, never a live roster or result.
- Keep the active action near the start on phones and short laptops. Show five short winning ticket codes together, with leading zeros intact. Longer labels still wrap in the list. Keep the prize exit away from the draw controls.
- Export A4 or Letter with localized instructions, full-row links and sharp QR codes. Checked the actual 36 browser PDFs, decoded all 108 codes, and compared links and annotation text. Verified 54 complete examples and 108 share dialogs across 360 browser layouts, plus a saved draw resumed at 49 and finished with 41 remaining.

### Live team scoreboard for quizzes and games

- Added /team-scoreboard/ in 18 languages with a stationary 2–12 team board, quick points, direct corrections, competition ranks, undo with an audit trail, round timer, projection mode, local resume files, printable standings and a two-sheet Excel export.
- Team Generator passes only the current team labels through a 90-second same-tab transfer. Keep the next actions visible after a draw on short laptop screens. A direct spreadsheet import selects the team column and skips an optional header.
- Added all 18 pages to navigation, printable QR sheets, sharing, sitemaps, publisher checks and payload-free GA4 milestones. No student list or source score enters the scoreboard.
- Verified 6,600 scoring steps, 198 label-only transfers, 18 workbook variants and 90 browser layouts. Checked a 32-person Excel paste, four groups of eight, six rounds, a corrected shared lead at 12 points, all 16 workbook entries and the saved-game round trip.

### Keep search trails, sharing previews and live copy in the same language

- Name the site once on the domain home. Use the visible localized headings and real parent pages for 864 distinct trails, with no duplicate home step. Match existing FAQs to their on-page text and remove obsolete English service lists. No ratings were added.
- Clarify Excel and CSV exports in 18 wheel introductions and FAQs. Keep the team, ladder and coin previews aligned with the page after scripts load. Preserve the original wheel title, layout and spin.
- Track significant page updates by route in scripts/sitemap-dates.json, with optional per-URL dates. All 882 pages received structured data updates on this release. Regenerating a sitemap alone never changes dates.
- Added release checks for all public pages and made the game gallery build repeatable. Checked 126 running pages at 320 px, all 270 game outputs, 18 languages, workbook and list transfers, analytics and ad readiness.

### Presentation timings, attendance and Excel reports

- Accept changeovers down to a second in the chooser and presentation timer. Add a runnable 30-person class with one fixed speaker, 50-second talks and 20-second gaps. Keep old whole-minute session files readable.
- Let the host mark absent source rows, restore late speakers at the end and undo changes. Preserve completed and started turns, the running order and pause position. The attendance list stays local; only active rows appear in the timetable, printout, CSV and two-sheet Excel export.
- Tested 10,000 schedules and 157,056 chooser combinations. Checked 18 mobile layouts, the 30-person and 29-person Excel files, cross-language reopen, late arrival, duplicate names, keyboard entries, locale pages, SEO and ad readiness.

### Number draw shortcuts and visible dice formats

- Keep the 6 of 45 default and expose 1 of 30 and 1 of 100 as range settings. Editing a range keeps earlier winners excluded. Place the localized Excel/list tab next to its inputs and ticket and prize actions together below them.
- Replace the dice format menu with a keyboard-operable native radio group. Keep free rolls as the default, lock a match through its final roll and leave results in the ledger when changing format.
- Verified both tools at 320 px in all 18 languages, plus the draw controls at 1024 × 768. Checked prize-to-regular transitions, exclusion retention, 108 preset changes, 278 completed dice sequences, localization, exports, analytics, SEO and ad readiness. The draft test now checks the separate dice controller and its inclusion in each language.

### Measure action starts and successful list handoffs without sending user data

- Count a first explicit tool action separately from the first result on all 15 tools. Count successful list imports on the 11 receiving tools after validating or applying a transfer. Loading a saved session, changing language or showing a starter layout is not a transfer.
- Retain only a fixed set of early signal names until the asynchronous tag handler is ready. No clipboard text, route parameters, names, scores, results or filenames are added. Recheck the opt-out flags for later actions and refresh the notice in all 18 languages.
- Simulated all 882 sitemap pages offline, including 270 start/result routes and 198 import routes. Tested early and repeated signals, local and QA exclusions, GPC, disabled analytics, sanitized addresses and unreadable event payloads. Added a shared asset reference check for generated and legacy pages.

### Wheel exports and optional same-tab transfers

- Added a real Excel workbook with five winner-ledger columns alongside the existing CSV download in all 18 languages. Entry labels, including leading zeroes and formula-shaped text, stay text.
- The two links below the classic wheel carry its active list to the weighted wheel or presentation order. A recognized weights column opens a separate, explicit path. On a nonempty list it requires the replace choice. Overflow never silently truncates a roster. Names stay out of URLs and analytics.
- Verified 324 ledger language pairs, both column orders in 18 locales, 400 transfer sizes, mobile navigation in all 18 locales, a browser XLSX/CSV round-trip, duplicate handling and the append/replace flow. Spin physics, deceleration and the original three-column layout are unchanged.

### Resume a draw without returning past winners

- Keep each mode's previous winners out when a host edits, reorders, temporarily clears or switches lists. Reset explicitly restores eligibility without deleting the record. Generating a fresh ticket range honors the host's own exclusion choice.
- Add a local JSON save and open dialog in the draw history for all 18 languages. Preview counts before replacement and recover the active pool, prior draws, remaining prize tiers and settings. Linked names are opt-in. Directly typed text stays readable. No future results are stored.
- scripts/check-draw-file.js covers 5,150 eligibility cases, 43 invalid states and 10,000 winners. Tested real files, cancellation, all languages at 320px, and a Korean draw resumed in English without picking the same ticket twice.

### Keep names off the public lucky draw

- The optional two-column Excel import pairs a unique ticket with a name. Preserve leading zeros and separate entries with the same name. Require a column choice for missing or ambiguous ticket headings, and block duplicate tickets and incomplete pairs.
- Keep linked names out of the draw display, copied results, CSV, and prize ledger. Save linked winners on a separate host-only sheet in the Excel export, with a visible notice. Avoid sharing the screen while selecting columns.
- Updated all 18 languages and added scripts/check-ticket-names.js. Confirmed reversed columns on 320px screens for all languages, 10,000 entries, public export parity, and text-only spreadsheet cells in a real download.

### Dice games on phones and shared roll handling

- Free rolls and the original three-dimensional model stay available. An optional odd/even match ends at 2, 3 or 5 wins. The names accept two Excel cells, the current result sits beside the roll button and an explicit restart keeps the earlier log.
- One controller now locks all 18 versions while a roll is in flight, reads just the current language and displays pip faces if the remote renderer cannot load. The same final values drive the totals, match, probability exercise and the analytics milestone. The site sends no player labels with that event.
- Tested the 278 possible match endings, 720 free rolls and localized workbook and CSV output in `node scripts/check-dice-series.js`. Checked 18 narrow browser layouts, Arabic and German names, disabled controls, the renderer fallback, and a real three-round export.

### Keep the install action off the wheel, draw controls and ads

- Moved home-screen and bookmark help into the all-tools menu on the wheel, number draw and ladder. The native install prompt requires an explicit click and only appears if the browser offers it. Keyboard, mobile and Safari instructions are in each page language. No offline caching, service worker or saved roster is involved.
- Added 18 language manifests with one site identity, a localized start page and four same-origin destinations per language. Rendered the existing brand mark to app and touch sizes with an optional, reproducible build step.
- Verified 54 pages, 72 shortcut destinations, 144 simulated device and install outcomes, standalone hiding, four PNG sizes and 18 browser layouts at 320 px. Confirmed the close action returns focus to All tools. No operating system installation was requested during testing.

### Draw one prize at a time without returning winning tickets

- Added a prize editor to the existing number and custom-list draw in all 18 languages. It accepts 1–40 prize names and counts, including two columns copied from Excel. Changing remaining prizes preserves previous winners. The current pool stays locked, and the last group stops the draw until the host returns to ordinary mode. Neither opening the editor nor applying the plan selects a ticket.
- Added a winner sheet and a per-round sheet to the Excel export. Passed prizes to the existing claim ledger. Kept ordinary CSV grouped by round, and made prize CSV one row per winner. Aligned initial labels, translated missing Brazilian Portuguese controls and corrected the save FAQ. Fixed long Japanese titles and showed the next prize on the mobile draw button.
- Verified 9,000 plan sizes, 24 invalid inputs, all 324 language pairs for ledger imports and 18 workbooks. In a browser checked 18 narrow layouts, regular and animated draws, changing a prize partway through, completed-plan lockout and ordinary draws without restoring winners. Compared an actual three-tier draw of 8 tickets against Excel, CSV and the claim page, including leading zeros and text resembling formulas.

### Time a marble race on a downhill snow course

- Added an original 2–60 player race at /marble-race/ and in the game switcher. Rotating arms, glancing hits from snowballs and ice bumpers change trajectories. Older sections gradually open and the final gate stays active. Only actual interpolated crossings at 120 simulation steps per second produce a rank. Neither the camera nor a replay chooses a winner.
- Added split times, changes in rank, hit counts, participant tracking and a worked split-time example in all 18 languages. Kept spreadsheet column selection, transfer to presentation order, shared QR links, consent settings and replay behavior. Added native Excel output alongside CSV to all six draw games. Updated their menus and setup guides.
- Tested 200 seeded races with 4,640 arrivals, including 15 replays with camera changes. All six games passed 72 runs and 72 replays. Checked mobile layout in all 18 languages, direct spreadsheet downloads, namesakes, camera switching and real transfer to a speaking schedule. Decoded 810 local QR destinations for the updated sitemap.

### Carry a classroom seating chart across lessons without uploading the roster

- Added optional rules to move every unlocked student and avoid repeat horizontal neighbors. Each rule uses the visible chart, including occupied and empty desks. If the bounded search finds no solution it keeps the current plan, explains the conflict and does not log a shuffle.
- Added private chart files and name-free room templates with validation, roster numbers, namesake labels, Excel column and ID selection, and a two-sheet workbook with a chart and a sortable list. Kept CSV and print. Number mode hides the input and names in both exports and print, disables named file downloads and stays on across language changes.
- Updated all 18 versions and guide text. Verified 24,358 shuffles including 22,928 comparisons with an independent small-room enumerator, 738 file round trips, 72 workbook combinations and existing worksheet consumers. Tested the six-column mobile layout at 320 px in every language. Opened both real XLSX downloads and checked the CSV, anonymous export, invalid-file recovery, fixed places and language switching.

### Count the first completed tool action without reading the result

- Added one GA4 tool_result milestone per document to the 15 existing analytics-enabled tools. Count a finished draw, a published ladder route, a generated assignment, a bracket or schedule action, or ticket export or transfer. A tool visit, loading a saved draft, opening an input and clicking the two team sample shortcuts do not produce this event on their own. The event is an action indicator, not a completed tournament or proof of a successful print.
- Retained existing analytics scope, opt-outs and game event names. The new handler uses the public tool identifier only and never reads event data, inputs or results. Explained it on all 18 privacy pages.
- Verified all sitemap routes with stubbed tags. Across 270 localized tool pages, five repeated signals produced one event. Throwing event payloads, URL queries, referrers, GPC, local tests and opt-out settings were checked without sending synthetic traffic.

### Printable classroom and event QR posters in the guide hub

- Added editable classroom, raffle, sports and game posters with four practical examples on the existing guide hubs. Choose one to four destinations, change the heading, switch languages, preview the layout and save a PNG or a single A4 or US Letter PDF.
- Built the handout in the browser using verified QR matrices. Vector QR blocks and link annotations use fixed public destinations, never a roster, result, typed heading, query or fragment. Existing articles, language links and local settings are retained.
- Checked 774 localized destinations, 144 layouts and 15,480 tile placements. Tested all 18 mobile hubs and validated nine downloaded files with a separate QR reader and PDF parser. All 27 codes and 18 clickable links matched. Reviewed rendered Korean, Arabic and Italian sheets.

### Choose a tool from real group sizes and start with the same list

- Added a calculator to the existing tool comparison guide in all 18 languages. Six activities show the actual draw chance, group sizes, unique partner meetings, desk layout, speaking time or competition counts. The visitor can take numbers or literal Excel cells to one of eight tools.
- Accepted single-use inputs in the wheel, number draw, team builder, seating chart, partner schedule and presentation timer. Existing brackets and leagues also accept the list. Protected saved team drafts from incoming lists, kept language transfers in the same tab and flagged identical draw entries before a name can be lost.
- Checked 146,456 configurations and all localized pages. Tested eight destinations in the browser, 108 mobile combinations at 320 px, Korean and Arabic language changes, spreadsheet IDs, saved-list recovery and the existing SEO and ad-readiness checks.

### Share only the public link to a tool, game or guide

- Added a small header control to copy the current language's canonical address, show a scannable QR code, save a PNG and open native sharing where supported. The four informational pages in each language have no control. No names, scores, query values or URL fragments enter the shared address.
- The share dialog and local QR data load on request. No third-party QR API is used. After adding a route, regenerate sitemaps, run python scripts/public-qr.py and node scripts/check-sharing.js, then refresh versioned language references. Use --check on each script for validation.
- Independently decoded 792 QR codes and three downloaded PNGs. Checked mobile controls, the compact landscape dialog and clipboard pastes in 18 languages. An initial read in a background browser returned an earlier clipboard value, which did not recur on the complete pass. No external message was sent. Tool, language, SEO and ad-readiness checks passed.

### Classroom partner rotations without repeat meetings

- The existing classroom guide now builds a plan for 2 to 200 people. Paste Excel columns or pass the original list from the team generator. Ratings and match scores stay behind. The previous classroom example remains available.
- A rotating observer or a three-person group covers odd attendance. Each trio reserves three distinct pairs. Extending a plan retains earlier partners. Show one round, one person's schedule or list numbers only, with a presentation timer.
- Excel and print use the chosen scope. A schedule over 500 data rows starts with the current round selected. A deliberate language switch can carry the current plan once in the same tab for 90 seconds.
- Verified 398 size and rule combinations, 34,948 rounds and 2,343,196 distinct connections within plans. Tested 18 narrow layouts, team import, the timer, an extended plan, and four workbook downloads including round 199 for 200 people. Ran the existing tool, SEO, analytics and ad-readiness checks.

### Edit team assignments and export a roster in 18 languages

- Organizers can name teams and exchange two players with undo, before confirming. Match scores follow player IDs, including on a language switch in the same tab. Updated names reach tournament tools. The group-stage link requires four teams.
- Replaced the old rating heuristic with bounded, size-aware starts and a two-pointer exchange search. The goal is to reduce differences in average ratings, without promising an optimum.
- Added a print and .xlsx preview. Scores are opt-in. Missing ratings stay blank in the workbook. Numeric cells are opt-in per column, while names stay text. CSV labels use the actual team name and protect formula-like text.
- Checked 1,092 synthetic rosters, all 18 mobile editors, a language change followed by a bracket handoff, public and scored Excel downloads and CSV. Ran the existing tool, SEO, analytics and ad-readiness checks.

### Keep ladder rosters when choosing presets and set custom prize counts

- Presets now reuse the entered names. The 18 localized editors assign counts for each label, fill the remaining slots, respect literal spreadsheet cells and flag duplicate names. Increased the ladder limit to 40 with disjoint rungs. A reveal uses the existing paths, including after restoring a saved draft.
- Added an instant reveal, a result-only print layout, an Excel workbook and a prize log picker that starts with the remaining category unchecked. Only revealed matches can be exported. Added a project README with a sample roster, privacy notes, direct tool links and preview checks.
- Verified 2,730 ladders and 57,330 routes by independently applying each rung, 702 localized allocations, all 18 mobile editors, saved partial results, the 40-person layout and the downloaded Excel file. Checked record transfer, paste, drafts, bracket, raffle, metadata and ad readiness.

### Print numbered raffle tickets from the draw roster

- Added a localized ticket designer in all 18 languages. It accepts numeric ranges with exclusions and pasted spreadsheet columns. A tear-off stub carries the same code as the receipt. Both A4 and Letter hold ten tickets per sheet.
- Kept rendering in the browser, limited each PDF to 1,000 tickets and made the full Excel list and the full draw handoff explicit. The number picker opens the designer in a separate tab without replacing an active drawing.
- Checked 410,290 ticket placements, 520 storage transfers, 18 mobile layouts, printable multilingual samples, a 100-page PDF with both copies of each of 1,000 codes and the text cells in a downloaded spreadsheet. Validated 864 localized pages and the ad-enabled page checks.

### Save a wheel list or resume an event on another device

- Added a secondary Save or open action below the original wheel. Export the active list or include previous winners in a local JSON file. Preview counts before replacing data. Restored settings do not override local sound, choose a future result, or change spin timing.
- Carry the current list, settings, mute flag and winner log through explicit same-tab language changes once for up to 90 seconds. No automatic long-term storage of names. Added guidance and warnings in 18 languages.
- Checked 360 settings combinations, file limits, 10,000 entries, expired handoffs, all 18 mobile dialogs and the existing Excel checks. A browser round trip with duplicate IDs, spaces, slashes, automatic exclusion and a language change preserved the remaining entries and history. An invalid file and cancelling the preview both left the initial list intact.

### Fix first-paint translations on lottery and ladder pages

- Render mobile and accessible lottery reset text, both automatic ladder buttons, the participant count and progress in the selected language before scripts run. Reused the existing runtime dictionaries. Rewrote a mixed-script sentence in the Korean classroom guide.
- Added a script-level language sanity check across 846 routes and 18,719 attributes. It detects mismatched scripts, not all translation errors. Verified the 36 mobile views and existing ticket, draft and analytics checks.

### Compare raffle odds for multiple tickets

- Added a ticket calculator and example to all 18 versions of the fair draw guide. Show at least one, zero, one and multiple wins, the mean and minimum draws for a chosen probability under two ticket rules. Whole-winner exclusion is explicitly outside the model.
- Preserved the one-ticket exercise. Added localized links, guide cards and initial HTML results. Very rare and very likely outcomes stay distinct from impossibility and certainty.
- Checked 23,408 small combinations against independent formulas and 880 boundary cases. Reviewed 18 mobile layouts at 320px, empty and excessive input, thresholds, and a 0.01% boundary in the browser.

### Keep QA traffic out of production statistics

- Consolidated the legacy Google tags into the production-only language loader. The same 630 localized tool and game pages retain GA4. QA, local visits, GPC and unresolved language redirects no longer run those tags.
- Restricted the existing GTM container to the original six tools after a masked body is parsed on query-free pages. Disclosed the existing Clarity integration in all 18 privacy notices. Left ad placement, publisher ID and ad consent settings unchanged.
- Checked all 846 routes with mocked tags, observed zero external ad or measurement script elements on eight representative local pages, and dry-ran all 18 legacy team outputs.

### Preserve language destinations and make local rosters opt-in

- Stop legacy tool link rewriting from changing language links. Reproduced all team-generator language choices pointing to the current language on the live site. Tested 1,944 rendered destinations across six localized tools after the fix.
- Team and ladder drafts stay off by default. Keep prior saves behind explicit open or delete actions. One-time language transfers expire after 90 seconds. Avoid overwrites across tabs and keep unrelated browser data. Updated the about and privacy text in all 18 locales.
- Tested dismissal, restoration, deletion, unavailable storage and stale tabs, roster handoffs, and 36 narrow layouts.

### Review existing teams one exchange at a time

- Import teams from the generator or Excel, compare means or totals, lock players and preview the best single exchange before applying it. Missing ratings are not silently filled in. Keep duplicate identities on handoff and preserve original row numbers in an XLSX export.
- Tested 93,154 eligible exchanges across 1,540 plans, 18 mobile layouts, a downloaded workbook and both competition handoffs. Only the team and participant labels continue to the tournament.

### Turn the raffle checklist into a printable schedule

- Add prize tiers, alternate counts, a localized host script and earliest/latest finish times with midnight rollover. Support Excel paste, edits, undo, XLSX export and a print view including the existing checks.
- Link the planning and collection tools through the guides directory in all 18 languages. Tested 4,320 timing cases, a real exported workbook, shortages and narrow screens.

### Add a prize collection tracker to 18 winner record guides

- Transfer draw rounds, exact ticket codes and available prizes from the wheel, number picker and Last Bus in the same tab. Keep repeated entries, filter claims, undo edits and export all rows as a local text-only XLSX workbook.
- Verified the three live controls locally, a downloaded workbook, 324 language pairs, the 20,000-row limit and all 18 mobile layouts. The new activity uses the existing guide URL.

### Support issued ticket ranges in all 18 number pickers

- Preview up to 10,000 tickets with prefixes, leading zeros, missing ranges and optional exact exclusions from this tab. Indicate duplicate Excel rows before and after applying the list.
- Keep the current draw when skipping the remaining animation. Use linear-time sampling without replacement and fix narrow German controls.
- Tested 6,000 ranges, every draw path for seven tickets, a 10,000-ticket run, redraws and 18 mobile layouts.

## 2026-12-26

### Give each party game its own worked example

- Replaced repeated classroom text on 90 game pages with individual guides, including prize seats, stall sizes, close races, comebacks and reversed escape order. Keep the overview on the hub.
- Render examples in static HTML and isolate interactive changes from live rosters. Verified 7,442 calculations, all 90 examples on a 320px layout, and separation from the ad preview.

### Follow up on live results in all five party games

- Show measured finishes, gaps, midpoint changes and falls. Add half speed and repeatable playback. Preserve unique source rows when drawing again without winners, with a restore option.
- Send market teams to brackets or duty charts and order games to speaking schedules. Keep the 60-person result list scrollable without stretching the stage. Transfer only on the selected same-tab action.
- Checked 60 runs and replays, 48 before/after bridge runs, numbered duplicate names, team and order transfers, and mobile results across all 18 locales.

### Group draws, standings and cross-group playoffs

- Created a group-stage planner for 4 to 64 entrants in 18 languages, with team and spreadsheet input, optional seeded or manual placement, shared courts, group filters, score tracking, explicit ties, printable views, CSV and local resume files. The bracket receives the qualifiers, members and next available kickoff.
- Checked 1,155 draws and 835,644 fixture placements, including 1,869 tied tables, byes and opposite halves. Tested the 12-team example and 16-person team transfer in the browser, all 72 narrow-screen views, save/restore and six qualifiers with two byes.

### Class duty planner in all 18 languages

- Added spreadsheet and team import, editable duty columns, date exclusions, school weeks, a continuing rotation, conflict checks for swaps, per-job counts, single-day display, print, local JSON and CSV. Added links from the class guide, team results and tool menu.
- Tested 1,572 roster/job combinations across 160,716 schedule prefixes, leap days, carry-over, invalid saves and exchanges. Verified a 24-student, four-job rotation, team transfer, local save/reopen, CSV quoting and narrow screens across all locales.

### Select the right spreadsheet column in established draw tools

- Kept simple lists and horizontal strips immediate. Tables and labeled columns now have a local, masked preview with header, optional identifier, duplicate count, replacement and cancel controls. The wheel, number picker, both ladder lists and party games choose a sensible initial field by context. Team score import retains its existing rules.
- Added locale-aware dialog generation, versioned the paste assets and covered all 162 destinations in a static check. Tested actual pastes with leading zeros, a missing name, duplicate entries, spaces and commas, prizes, labels, cancellation and mobile layout in all 18 languages.

### A practical tournament-format guide with live estimates

- Published an original worked guide in all 18 languages. It compares time, games, rounds, minimum courts and the longest slot that fits a given booking, then opens the chosen schedule with numbered sample teams. Spreadsheet replacement keeps the league settings.
- Added contextual links from the guide hubs, related articles and actual schedules, plus localized canonical, alternate and sitemap entries. Guide pages retain their existing ad-free reading layout.
- Checked 3,968 estimates against the bracket and round-robin engines. At 320px all locales fit. In-browser checks covered a six-minute live adjustment, an eight-team Excel replacement ending at 10:24 and a six-team draw crossing midnight.

### Add an editable court schedule to the knockout bracket

- Switch between the live bracket and a timed match list. Set the start, courts, changeover-inclusive intervals and rest. Skip byes and optionally play bronze first. Enter scores from either view, keep settings on language changes and continue using older saved files.
- The active view controls CSV and printing. Verified 8,128 schedules, translated mobile rendering, saved state, language changes and previous-format input. Chrome print preview showed all eight sample matches on one page and all 128 large-event matches over seven pages with repeated headers and next-day times.

### Keep key tabs visible and group the complete directory

- Preserve impression order, current tool and full labels on desktop as fonts and available width change. Mobile retains swipe navigation and the active tab. The tools button opens localized groups for draws, tournaments and the classroom, with keyboard and right-to-left handling.
- Added a directory check covering every localized menu destination. Verified the 14 links, open menu and current indicator at 320 px and 951 px in 18 languages, and sent 12 spreadsheet names to four teams and then a bracket using the new menu.

### Compare exact dice and coin probabilities with actual rolls

- Added localized probability calculators, example problems and accessible interactive distributions to all 36 existing dice and coin pages. Use exact, lower or upper tails and apply the count back to the live tool.
- Track observations in memory per count and export numeric trial and outcome columns for spreadsheet use. No participant labels are included.
- Verified 1,896 probability comparisons and direct enumeration, mobile rendering across all languages, actual throws, count switching and a 21-of-36 CSV round trip.

### Weighted wheel and probability experiment

- Added a separate weighted wheel in 18 languages with explicit Excel column mapping, editable decimal weights, a slow stop and winner lookup under a fixed pointer. The regular wheel keeps its design and spin behavior.
- Added per-choice odds for independent spins and an isolated 1,000-spin classroom experiment, plus local snapshots, history with original odds, export and print. Contained the rotating canvas so it cannot widen a narrow page.
- Verified 49,824 spin endpoints, headers, duplicate names, zero and decimal weights, input validation, a file round trip and 18 mobile layouts. The experiment count totaled 1,000 without adding real drawings.

### Presentation order and speaker timer

- Added an 18-language speaker schedule with Excel input and direct team import, locked slots, a time budget with changeovers, an enlarged timer, recorded elapsed times, print, CSV and paused local restore.
- Fixed ambiguous trailing numbers in Team Generator. Preserve names such as Group 07 by default and offer an explicit checkbox for space-separated ratings. Keep TSV ratings, headings, and explicit separators.
- Checked 4,000 schedules, parser fixtures, timed turns and overtime, double undo, file restore, class and team transfers, and all 18 small-screen layouts. Verified that all 16 distinct names survived both transfers.

### Bingo cards and caller

- Added 18 localized bingo pages with Excel word grids, 30-word animal examples, number ranges, custom sizes, free centers, line targets and caller controls. Print two unmarked cards per A4 sheet or keep a local game file for another session.
- Checked 2,400 cards for repeated layouts, legal ranges, line counts and state restoration. Tested a 25-card class with duplicate words, multiple winners, undo and save/reopen in the browser. Reviewed 18 mobile layouts and adapted long words to taller cells.

### Round robin and playoff draw

- Published localized single- and double-round-robin schedules, venue times, standings and a seeded transfer to the knockout bracket. Require an explicit selection for a shared qualification cutoff.
- Added an all-tools menu so people can reach every tool when the tab bar overflows. Kept the existing order and same-tab roster transfer.
- Checked 992 plans and the full flow from teams through scores and a shared playoff cutoff to the bracket. Verified local JSON resume and CSV contents.

### Tournament brackets and team handoff

- Added single-elimination brackets for 2–128 entrants in all 18 locales, with Excel column selection, seeding, byes, score corrections, optional bronze match, print, CSV and local save/resume.
- Linked the current team draw to the bracket without transferring ratings or scores. Updated the same-tab data notice, navigation, sitemaps and GA4 page checks.
- Added bracket-engine regression checks for 508 tournament configurations including changes to earlier winners and ties.

### Classroom seating charts

- Added 18 localized seating charts with Excel column selection, fixed and unavailable desks, print and CSV. Included the tool in navigation, related links, analytics and sitemaps.

### Korean home and language discovery

- The Korean root could render the English URL on a fresh visit. Offer a language switch instead of redirecting based on browser locale. Keep deliberate preferences, explicit language parameters and localized URLs. Added routing regression checks and refreshed script references.

### Navigation by search impressions

- Reordered the shared tool tabs across locales by the last 30 days of Naver impressions through Dec 24. The game library now comes before party draws in both headers. Kept existing URL, label and roster handoff mappings.

### Quiet tool surfaces and legible wheel

- Restored a neutral wheel with a dark center, larger labels and a lighter dial. Keep the four optional color palettes and remember the palette number only. Preserve the slow finish and Excel paste workflow.
- Simplified navigation, control colors and number balls while retaining distinct game artwork. Refresh stylesheet and wheel/number script references from file contents in the existing localized page builder.
- Checked wheel layouts in all 18 languages at 320 and 992px, Korean desktop spins and mobile layout, list paste, exclusion, theme persistence, and a six-number draw. SEO, ad readiness and analytics checks passed.

### Search and independent party draws

- Added five standalone physics draws per locale with linked controls, roster handoff, translated examples, alternate URLs, sitemap coverage and privacy-filtered analytics. The original hub still supports hash navigation.
- Updated the titles and headings of seven tools in 18 languages, aligned wheel and number introductions with their controls, and preserved the custom list title. Added a site icon and social preview for previously missing pages.
- Run `node scripts/build-search-pages.js` after localization, then regenerate sitemaps. Verify with `node scripts/build-search-pages.js --check`, `node scripts/check-game-analytics.js` and `bash scripts/seo-report.sh --strict`.

### Game analytics

- Added GA4 after language resolution for all game and team pages. Existing wheel, number, ladder, coin and dice tags are unchanged.
- Count the first mini-game interaction per page and party starts, completions and replays. Only fixed action and game identifiers enter these events. Strip query strings, fragments and referring paths from configured page information.
- Run `node scripts/check-game-analytics.js` to check all 594 sitemap routes without sending data. The physics regression suite also passed 96 rounds.

### Bing Webmaster Tools

- Added the site ownership meta tag to the root homepage while preserving the Naver verification tag.

## 2026-12-24

### Search language and returning visitors

- Matched all 594 page alternates to the XML sitemaps. Set English as x-default on all 33 routes, rewrote the home search snippets in 18 languages and filled missing app descriptions. The SEO audit now checks each localized set before release.
- Centralized language startup. A direct visit to the bare homepage uses the saved choice, the first supported browser language or English. Localized addresses and links with a referrer keep their own language. A dismissible prompt opens the equivalent page, including the selected party game.
- Removed automatic preference writes on page load. Tested search referrals, direct visits, return visits, region variants, storage restrictions, selection and dismissal, plus Excel import and 144 mocked ad placements.

### Roulette slowdown

- Updated both wheel asset URLs on all 18 homepages so visitors with the previous four-hour cached version get the new spin on reload.
- Removed the reversal toggle, pause, reverse kick and rebound from the wheel in all 18 languages. Forward speed now eases smoothly to zero, with the final eighth of travel spread across the second half of the chosen duration. The fixed pointer determines the winner.
- Checked 2, 4 and 10 second runs, 72 localized layouts, Excel paste, winner exclusion, CSV export and the offline wheel.

### Publisher content and usability

- Replaced duplicated English article bodies in 16 translations with localized worked examples. All 18 languages now include six task-specific examples, including a CSV sample, class rotation and probability comparisons. Added a release check for missing examples.
- Replaced generic ladder and number draw steps with role assignments and an incomplete ticket series. Corrected ladder instructions for Excel names with spaces.
- Added playable strategy exercises for 14 games, game selection guidance and an eight-person worked example for the physics draws across 18 languages.
- Updated the localized about, privacy, terms and contact pages with storage, ad choices, result handling and reporting instructions.
- Checked 595 HTML files, browser-tested the 126 guide pages and verified single placements on 144 eligible pages with mocked ads. These checks do not determine Google's review outcome.

## 2026-12-23

### Production ad integration

- Linked the publisher’s responsive display unit on the six tools, party draws and game library in 18 languages. Added publisher verification metadata. Kept individual arcade boards, local previews and the offline download free of live ad requests.
- Added localized footer links, content checks for all 144 eligible pages and handling for failed or unfilled units. The browser tests intercept the ad script and do not generate impressions. Google controls site approval and delivery.

### Game languages, gate wheel and Ring Escape

- Extended five draws and fourteen mini-games to 18 locales. Updated the language picker, in-game text, Excel controls, localized navigation, ad labels, alternate links and sitemaps. Preserved custom rosters when changing languages on the party page in the same tab.
- Replaced the space game with a flag race using the existing URL. Added survival and triple-ring rules. Extended Last Bus and kept a spinning water wheel at the entrance.
- Fixed Connect Four daily openings, replaced raw Boolean and puzzle identifiers in Solitaire and Sudoku, and localized sequence speed labels. Word Swipe keeps its English target words.
- Verified the 270 library/game pages in Chromium, 90 localized draws and three ranking options per locale. Corrected Japanese wrapping and desktop game selector overlap. See [implementation notes](RENEWAL_2026-12-23.md).

### Physical draws and reversals

- Changed bus, market and duck results to register finish crossings during a 120 Hz simulation. Added Wobble Bridge and Orbit. Skip advances the remaining steps. Replay restores only the starting conditions.
- Added custom bus awards in finishing order, editable market names and capacities, and live results with arrival times in CSV. Full stalls bounce subsequent marbles away.
- Reworked both wheel modes to select the final pointer segment. Added an optional reversal with drag, kickback and rebound, enabled by default.
- Verified five games at 320, 390 and 1440 pixels, 2 and 60 entrants, custom quotas, replay timings and CSV. Fixed a trap between the bus rails and pins. No production release.

### Spreadsheet paste and three party draws

- Restored the desktop wheel's visible left roster and settings, central wheel and right history. Pasted cells retain spaces and punctuation. The roster can pass once to teams or party games in the same tab.
- Added clipboard buttons and keyboard paste handling for the wheel, ladder inputs, custom draw, team generator and party games. Fixed team headers, empty names, numeric name suffixes and score column handling.
- Added Last Bus, Night Market and Duck Rapids at `/party/` and `/en/party/`. Each round uses one shuffled list, with replay, result copy and CSV export. Tested Korean and English screens, off-line play and the 2–60 player limits.

### Randomly Pick local redesign

- Unified the six localized tools, guides and information pages. Rebuilt the wheel and fixed pending names, duplicate handling, draw locking, CSV export and roster transfer to teams.
- Improved ladder recovery and result exports, bounded the visual ball count for large number pools, and corrected team controls and coin and dice results.
- Made number draw, coin and dice follow the current locale URL even when another language was previously saved in the same browser.
- Kept the existing game edits, refreshed the launcher and 14 games in both languages, and fixed daily puzzle, touch and localized text issues.
- Repaired guide alternates, removed unreliable sitemap dates, and prepared a disabled guide ad slot with a localhost preview. No release or publisher account change.
- See [implementation and verification notes](RENEWAL_2026-12-23.md).

## 2026-03-22

### Korean webgame quality recovery for Solitaire Mini, Memory Match, Connect Four, and the Games launcher

- Rebuilt the Korean `games/solitaire-mini/`, `games/memory-match/`, and `games/connect-four/` pages with clean UTF-8 copy so the first-play surfaces, onboarding text, and restart/replay actions no longer ship with mojibake or broken labels.
- Restored the locale-copy runtime wiring for `games-solitaire-mini`, `games-connect-four`, `games-minesweeper`, and tightened `games-memory-match` so Korean HUD labels, directional controls, and card names stay localized instead of falling back to broken or English strings.
- Kept the Games hub pair ship-safe in launcher form, with the Korean hub copy rebuilt and the English hub staying aligned on the same compact `Home` + `Games` launcher structure.
- Detailed notes: [WEBGAMES_KO_QUALITY_RECOVERY_2026-03-22.md](WEBGAMES_KO_QUALITY_RECOVERY_2026-03-22.md)

### Games hub simplified into a launcher and restart entry points promoted

- Reduced `games/index.html` and `en/games/index.html` to a launcher-style Games hub with only `Home` and `Games` in the top nav, a compact heading, and the live game card grid instead of the older hero, lineup, and note-heavy layout.
- Promoted quicker replay entry points on the weaker-feeling game pages by wiring top-action restart controls for `Bubble Pop`, `Memory Match`, and `Reaction Tap`, so replay is easier to hit on mobile without scrolling back to deeper controls.
- Detailed notes: [GAMES_HUB_LAUNCHER_REPLAY_PASS_2026-03-22.md](GAMES_HUB_LAUNCHER_REPLAY_PASS_2026-03-22.md)

### Shared release surfaces updated for the 14-game wave

- Added `sudoku-mini` to the shared release-surface game lists so sitemap generation, SEO validation, and AdSense readiness checks all recognize it as a published game.
- Documented the current wave in [WEBGAMES_14_GAME_WAVE_2026-03-22.md](C:/Users/newgo/OneDrive/바탕 화면/코딩프로젝트/코덱스/랜덤리픽/WEBGAMES_14_GAME_WAVE_2026-03-22.md), including the new `sudoku-mini` release plus the recent Connect Four daily-mode, Snake/Reaction polish, and QA-group improvements.

### Release automation one-shot path documented

- Documented the new `scripts/release-main.sh` and `scripts/release-main.ps1` release wrappers so future deploys can stage, commit, validate, and hand off to the existing push path in one command.
- Clarified that `scripts/deploy-main.sh` remains the underlying deployment push path and the source of the repo's authenticated git push behavior.
- Detailed notes: [DEPLOY_AUTOMATION_2026-03-22.md](DEPLOY_AUTOMATION_2026-03-22.md)

### Reusable webgame scaffold helper added

- Replaced the placeholder scaffold script with a reusable generator for new webgame routes, assets, and QA fixtures.
- Made the helper safe by default: it skips existing files unless `--force` is passed and supports `--dry-run` preview mode.
- Added usage/help output and a small QA contract convention so future game subagents can generate consistent starter files quickly.

## 2026-03-22

### Webgames subagent operating model documented

- Added a durable operating model for future webgame work so the Lead can split hub, game, QA, and release responsibilities across subagents without creating file conflicts.
- Grounded the playbook in the repo?셲 actual webgame paths and release tools: `games/`, `en/games/`, `assets/js`, `assets/css`, `assets/qa/webgames`, `scripts/qa-webgames.js`, and `scripts/deploy-main.sh`.
- Linked the release playbook to the existing Games hub and Snake/Number Merge rollout pattern so future game work can reuse the same QA and deploy loop.
- Detailed notes: [WEBGAMES_SUBAGENT_OPERATING_MODEL_2026-03-22.md](C:/Users/newgo/OneDrive/바탕 화면/코딩프로젝트/코덱스/랜덤리픽/WEBGAMES_SUBAGENT_OPERATING_MODEL_2026-03-22.md)

### Snake refit for lighter Randomly Pick tone

- Softened the Snake shell so it reads like a tab inside Randomly Pick instead of a separate neon microsite, with lighter backgrounds, calmer typography, and less standalone branding.
- Refined the page copy in both Korean and English to be more practical and editorial, while keeping the gameplay loop, target score, and site navigation intact.
- Preserved the Snake QA contract hooks and updated the HUD/status flow so the game still exposes the same review-friendly runtime signals.
- Validated the JavaScript syntax, Snake QA scenarios, SEO, AdSense readiness, and diff cleanliness after the tone pass.

### Korean Snake HUD and utility copy localized

- Removed the remaining English HUD labels and helper copy from the Korean Snake page so the stat row, board label, directional aria labels, and usage copy now read naturally in Korean.
- Left the English Snake page untouched so the locale split stays clean and predictable.
- Re-ran the Snake QA flow plus SEO and AdSense checks after the copy cleanup to confirm the page still passes review gates.

### Korean Snake shell labels localized

- Localized the visible Korean-page shell labels that were still in English, including the top nav, eyebrow, and mobile hint/section framing so the page now reads consistently as a Korean route.
- Preserved the English Snake page as-is and kept the same QA/runtime hooks and gameplay behavior.
- Re-ran the focused Snake QA, SEO, AdSense, and diff checks after the shell copy update.

### Korean Snake runtime copy fallbacks removed

- Added the missing localized runtime copy keys on the Korean Snake page so the mobile hint, running tag, and collision statuses no longer fall back to English after JS boot.
- Mirrored the same runtime keys on the English Snake page so both locale blocks stay explicit and the shared Snake runtime no longer depends on defaults for those fields.
- Re-ran the focused Snake QA, SEO, AdSense, and diff checks after the runtime-copy fix.

### Webgames QA flow added for Snake

- Added a lightweight browser QA runner for the Games hub that validates Snake on both the Korean and English routes without a manual full-playthrough.
- Added a local fallback contract harness plus scenario fixtures under `assets/qa/webgames/`, and taught the runner to record deterministic snapshots and screenshots in `test-results/webgames/`.
- Added the minimal runtime hook aliases needed for the real Snake page to satisfy the QA contract cleanly.
- Detailed notes: [WEBGAMES_QA_FLOW_2026-03-22.md](/home/user/roulette/WEBGAMES_QA_FLOW_2026-03-22.md)

### Snake launched as the first real Games hub title

- Replaced the Games hub starter placeholder with a real first playable title: Snake.
- Added localized `/games/snake/` and `/en/games/snake/` pages that host the existing Snake runtime, plus updated the hub cards and CTAs so Snake is the first primary action.
- Updated sitemap generation so the new hub and game routes are published and indexable.
- Verified the runtime with a browser QA loop, including movement, pause/resume, wall-collision game over, and restart behavior.
- Detailed notes: [GAMES_SNAKE_ROLLOUT_2026-03-22.md](/home/user/roulette/GAMES_SNAKE_ROLLOUT_2026-03-22.md)

### Games hub entrypoint added

- Added a new top-level `Games` tab to the main home navigation and created `/games/` plus `/en/games/` as a starter dashboard for selecting quick games later.
- Updated sitemap generation so the new hub pages are recognized and published in the sitemap outputs.
- Re-synced `team-generator` locale pages, then re-ran SEO and AdSense readiness checks to confirm the deploy path stayed clear.
- Detailed notes: [GAMES_HUB_ROLLOUT_2026-03-22.md](/home/user/roulette/GAMES_HUB_ROLLOUT_2026-03-22.md)

### Team-generator placeholder drift resynced

- Regenerated all localized `team-generator` pages from the shared i18n source so the `#roster-input` placeholder once again matches `rosterPlaceholder` across every locale.
- Re-ran `scripts/validate-seo.js` after the sync and confirmed the deploy blocker is clear again.

## 2026-03-18

### All-language rollout of lower-page game editorials

- Extended the lower-page editorial blocks for wheel, number-picker, ladder, coin-flip, dice, and team-generator pages to every supported locale instead of keeping the richer treatment only on Korean and English surfaces.
- Regenerated 108 localized tool surfaces from the shared editorial source so each language now exposes tool-fit guidance, misuse cases, operator checks, and common trust-breaking mistakes below the interactive UI.
- Re-ran localized legal-link normalization, sitemap generation, AdSense readiness checks, and SEO validation after the full locale rollout.
- Detailed notes: [ADSENSE_ALL_LANGUAGE_GAME_PAGE_EDITORIAL_ROLLOUT_2026-03-18.md](/home/user/roulette/ADSENSE_ALL_LANGUAGE_GAME_PAGE_EDITORIAL_ROLLOUT_2026-03-18.md)

### Game-page editorial expansion below the interactive tools

- Added lower-page editorial sections to the Korean and English wheel, number-picker, ladder, coin-flip, dice, and team-generator pages so each page now explains fit, misuse cases, pre-run checks, and common trust-breaking mistakes.
- Centralized the new Korean/English copy in `scripts/tool-editorial-copy.js` and extended the HTML sync scripts so the sections are regenerated instead of hand-edited page by page.
- Hardened `scripts/static-localize-html.js` meta replacement so malformed localized meta tags are normalized during regeneration instead of accumulating duplicated fragments.
- Re-synced legal footer labels and revalidated the rollout after regeneration.
- Detailed notes: [ADSENSE_GAME_PAGE_EDITORIAL_EXPANSION_2026-03-18.md](/home/user/roulette/ADSENSE_GAME_PAGE_EDITORIAL_EXPANSION_2026-03-18.md)

### AdSense multilingual guide rollout and locale guide-hub promotion

- Added localized guide hubs and six localized guide pages for every supported non-Korean locale so guide discovery no longer depends on English-only routing outside Korean.
- Generated locale guide articles with localized summaries plus embedded English reference sections, and linked each locale hub/article back to the matching localized policy pages.
- Switched localized homepage/tool guide panels from `/en/guides/` to each locale's own `/[locale]/guides/` hub.
- Extended sitemap generation and AdSense readiness checks so the full multilingual guide set is required before deployment.
- Re-synced localized legal footer labels after regeneration and revalidated the expanded site.
- Detailed notes: [ADSENSE_MULTILINGUAL_GUIDE_ROLLOUT_2026-03-18.md](/home/user/roulette/ADSENSE_MULTILINGUAL_GUIDE_ROLLOUT_2026-03-18.md)

### AdSense low-value-content response across guides, tool pages, and localized discovery

- Added three new original Korean/English guide pairs covering tool selection, classroom usage, and balanced team generation.
- Expanded the Korean and English home/about/guide-hub pages with stronger editorial, trust, and tool-selection content.
- Rewrote the Korean `luckydraw`, `ladder`, `coinflip`, and `dice` lower-page sections around tool-specific use cases instead of generic repeated copy.
- Extended localized tool pages to expose an English guide hub and localized About/Privacy/Contact links so non-Korean surfaces also point to substantive content.
- Updated the sitemap generator and AdSense readiness checks to require the expanded guide set and visible guide-hub links before deployment.
- Detailed notes: [ADSENSE_LOW_VALUE_CONTENT_RESPONSE_2026-03-18.md](/home/user/roulette/ADSENSE_LOW_VALUE_CONTENT_RESPONSE_2026-03-18.md)

## 2026-03-12

### SEO query canonicalization and indexing cleanup

- Fixed duplicate `?lang=` URL generation from tool-page language sync logic.
- Hardened tool-page query normalization so invalid `lang` values are stripped instead of producing broken paths.
- Added cleanup patches for legal pages and `/about/` so stale query URLs normalize to canonical paths.
- Extended SEO validation to fail on regression patterns.
- Deployed to `main` with commit `eca7bfe`.
- Detailed notes: [SEO_INDEXING_FOLLOWUP.md](/home/user/roulette/SEO_INDEXING_FOLLOWUP.md)

## 2026-03-15

### Team generator page for random and balanced team splits

- Added `/team-generator/` with Excel-friendly roster parsing for `name / score` style input, configurable team count, pure random splits, and score-balanced team assignment.
- Added copy and CSV export for generated team rosters.
- Updated `about/` copy and sitemap generation so the new tool is documented and indexable.

### Team generator summary switched to per-team averages

- Changed the team generator result summary to show per-team average score values instead of total-score gap when comparing uneven team sizes.
- Updated team cards so score mode emphasizes team average first and keeps total score as secondary context.

### Header tabs unified and Korean team label refined

- Added the `/team-generator/` tab to the headers of the main tool pages across locales so the same top-level navigation is exposed everywhere.
- Updated Korean-facing labels from `??쒕꼫?덉씠?? to `? ?섎늻湲? in the header and team page copy.
- Adjusted the team page summary to show both team averages and team totals together.

### Team split localization and header routing rollout

- Extended the shared tool-page header and language-toggle routing so `/team-generator/` follows the same locale switching rules as the other game pages.
- Added localized `/team-generator/` pages for all supported languages with matching header navigation, alternate links, and translated team split copy.
- Added `assets/js/team-generator-i18n.js`, updated sitemap generation to index the localized team split routes, and refreshed the generated sitemap files.

### Team generator missing-score averaging and copy cleanup

- Changed balanced team scoring so participants without an entered score are assigned the average of the provided scores instead of `0`.
- Updated the team generator UI, warnings, and copied text to explain average-score substitution for missing entries.
- Removed explicit "team size differs by at most 1" copy from the Korean team generator page.

### Team split header parity with other game pages

- Added the desktop fullscreen button and focus hint to every localized `/team-generator/` page so its top header matches the other game pages.
- Reused the same locale-specific fullscreen labels already used on the existing tools, including fullscreen exit text wiring in `assets/js/team-generator.js`.
- Added the missing mobile language-toggle `aria-label` values on the localized team split pages so the header controls now line up with the other tool pages.
- Detailed notes: [TEAM_SPLIT_HEADER_PARITY_FOLLOWUP.md](/home/user/roulette/TEAM_SPLIT_HEADER_PARITY_FOLLOWUP.md)

### Team generator shuffle action for result variations

- Added a dedicated shuffle action to the team split result toolbar across localized team-generator pages.
- Wired random-mode shuffle to reshuffle assignments and balanced-mode shuffle to swap nearby members while keeping team sizes fixed and score balance disruption minimal.

### Korean team split hero copy simplified

- Updated the Korean `/team-generator/` hero title to `? ?섎늻湲?(?쒕뜡/洹좏삎)` and simplified the supporting description.
- Removed the duplicate default results-intro sentence on the Korean page and hid the empty result meta block until generated results need to show mode-specific guidance.

### Team split script cache-busting for stale localized copy

- Added version query parameters to `team-generator` script includes across all localized team split pages.
- This forces browsers to fetch the updated `team-generator-i18n.js` and `team-generator.js` files instead of reusing stale cached copies that could reapply old text after deployment.

### Team split controls simplified and fullscreen workspace tightened

- Removed the roster helper note and the sample/clear helper buttons from the team split input panel, and moved the shuffle action next to the main generate button.
- Added fullscreen-specific workspace layout rules so the hero and guide sections are hidden while the controls and results panels fit the viewport more tightly.
- Updated fullscreen behavior to jump directly to the team split workspace after entering fullscreen and refreshed the team split script URLs again to force clients onto the new layout logic.
- Increased the team split roster textarea height after compacting the top control area so the freed space goes back into the main input field in both normal and fullscreen layouts.

### Dice and coin 3D runtime pinned to a stable `model-viewer` build

- Confirmed the team-split rollout and later favicon-related work did not change the dice/coin roll logic; both pages had been loading `model-viewer` from an unversioned CDN URL since the original GLB integration on `2026-03-02`.
- Pinned every root and localized dice/coin page to `@google/model-viewer@3.5.0` so the uploaded `dice.glb` and `stylized_pirate_coin.glb` no longer depend on whichever runtime version unpkg serves at request time.
- Kept the existing `model-viewer`-based 3D motion path and GLB asset references instead of adding another wrapper-animation workaround.
- Detailed notes: [DICE_COIN_MOTION_ROOT_CAUSE_2026-03-15.md](/home/user/roulette/DICE_COIN_MOTION_ROOT_CAUSE_2026-03-15.md)

### Dice and coin 3D runtime guardrail and recovery runbook

- Extended the dice/coin root-cause note with explicit prevention rules and a step-by-step recovery runbook for future regressions.
- Added a deployment validator guard in [scripts/validate-seo.js](/home/user/roulette/scripts/validate-seo.js) so deploys now fail if any dice/coin page drops the pinned `model-viewer` URL or its required GLB asset reference.
- Detailed notes: [DICE_COIN_MOTION_ROOT_CAUSE_2026-03-15.md](/home/user/roulette/DICE_COIN_MOTION_ROOT_CAUSE_2026-03-15.md)

### Dice and coin headers restored to full tab parity

- Restored the missing `? ?섎늻湲? / `Team Split` tab to every localized `dice` and `coinflip` page in both desktop and mobile headers.
- Re-aligned the dice/coin header routing regex so those pages once again treat `team-generator` as a first-class tool path during locale switching and local link normalization.
- Re-validated all 108 localized tool pages so every main game header now exposes exactly one desktop `nav-team` tab and one mobile `mnav-team` tab.

### Team split top controls compressed further

- Further compressed the top control cluster by reducing card padding, label sizes, quick team-count buttons, and summary stat box height so the mode/team-count/participant block takes less vertical space before the roster input.

### Korean team split stat copy and team-count spacing polish

- Changed the Korean stat note from `Excel ????洹몃?濡?蹂듭궗` to `?묒??뚯씪 洹몃?濡?蹂듭궗`.
- Changed the Korean mode summary from `?쒕뜡 / 諛몃윴?? to `?쒕뜡 / 洹좏삎`.
- Reworked the team-count quick buttons into a fixed five-column row beside the numeric input so the `2` through `6` buttons fill the remaining width more evenly instead of ending awkwardly after `6`.

### Korean team split hero copy line break and cache refresh

- Changed the Korean hero description to add `?묒??뚯씪?먯꽌 洹몃?濡?蹂듭궗遺숈뿬?ｌ쑝?몄슂!` on the next line under the main random/balanced explanation.
- Added `whitespace-pre-line` to the hero description so the newline renders visibly instead of collapsing into one paragraph.
- Refreshed the shared `team-generator` script version across every localized page so browsers fetch the updated Korean i18n copy immediately.

### Team split missing-score copy aligned with average scoring

- Replaced remaining team-generator UI copy that still said blank scores are treated as `0` so it now explains that missing scores use the average of the entered scores.
- Fixed the broken Korean newline inside `assets/js/team-generator-i18n.js` so the localized team-generator bundle parses correctly again.
- Refreshed the shared `team-generator` script version across every localized page so stale cached `0`-score copy is invalidated after deployment.

### 2026-03-15 - Team split roster textarea enlarged

- Increased the team-generator roster textarea height across all localized pages so the left input panel uses more of the available vertical space in normal view.
- Raised the fullscreen roster textarea clamp as well so the expanded layout keeps the larger input area instead of shrinking back too aggressively.

### 2026-03-15 - Team split normal-mode roster textarea reduced

- Reduced the normal team-generator roster textarea height across all localized pages so the default layout no longer pushes the input panel too far below the fold.
- Kept the larger fullscreen roster clamp unchanged, since that expanded layout was already using the extra vertical space correctly.

### 2026-03-15 - Team split result header simplified and shuffle removed

- Removed the separate shuffle action from the team-generator input panel and widened the main generate button to a single full-width primary action.
- Collapsed the result header across all localized team-generator pages so only the title plus `?ㅼ떆 諛곗젙` / copy / CSV actions remain above the team cards.
- Removed the extra result intro, warning block, and MODE / TEAM SIZE / TEAM AVG / TEAM TOTAL summary strip to cut the empty vertical space above the results.

### 2026-03-15 - Team split fullscreen restored after cache mismatch

- Restored the team-generator fullscreen button by bumping the shared team-generator script asset version across all localized pages.
- Root cause: the previous deploy changed the team-generator result markup but kept the same JS cache key, so browsers could reuse an older bundle that crashed during initialization before fullscreen wiring was attached.

### Dice and coin reduced-motion animation fallback now keeps visible motion

- Identified that both dice and coin pages were skipping their animation loops entirely when `prefers-reduced-motion` was active, which made the motion appear missing.
- Replaced that instant-result fallback with a shorter and lower-intensity animation path across all localized dice and coin pages.
- Updated the Korean reduced-motion note so it now explains that motion becomes shorter and simpler instead of disappearing.
- Root-cause notes: [DICE_COIN_MOTION_ROOT_CAUSE_2026-03-15.md](/home/user/roulette/DICE_COIN_MOTION_ROOT_CAUSE_2026-03-15.md)

### Dice and coin visible rotation moved to shell transforms

- Reworked the dice and coin roll animation so the visible motion is driven by the outer shell transform instead of relying on repeated inner `model-viewer` orientation updates.
- Added wrapper transform helpers and 3D shell styling across all localized dice and coin pages so users can see the roll/flip motion again while keeping the final recorded face consistent.
- Updated the root-cause note to capture the deeper rendering issue in addition to the reduced-motion shortcut.

### Dice and coin motion restored by rolling back to the last known-good build

- Reverted the dice and coin pages to the exact `2026-03-12` implementation from commit `eca7bfe`, per user request to restore the previously working 3D animation code instead of layering on more fixes.
- This rollback removed the later reduced-motion and shell-transform motion experiments from all localized dice and coin pages.
- Updated the investigation note to mark the shell-transform workaround as superseded and record that the final production resolution was a rollback.

### 2026-03-15 - Dice and coin Korean root pages keep 3D model rotation in reduced-motion environments

- Confirmed the rejected shell-transform workaround is no longer present in the Korean root dice and coin pages, so the live roll/flip path stays on the uploaded 3D `model-viewer` assets instead of rotating a flat wrapper.
- Removed the Korean root pages' instant-result `prefers-reduced-motion` shortcut so `/dice/` and `/coinflip/` still run the existing 3D orientation animation path, using shorter timing instead of skipping the roll/flip entirely.
- Hid the outdated reduced-motion note on those root pages because it no longer matches the live behavior.
- Root-cause notes: [DICE_COIN_MOTION_ROOT_CAUSE_2026-03-15.md](/home/user/roulette/DICE_COIN_MOTION_ROOT_CAUSE_2026-03-15.md)

### 2026-03-15 - Multilingual footer fallback and legal-link parity tightened

- Reused the vetted team-generator locale wording to normalize static footer fallback labels for Terms, Privacy, About, and Contact across the multilingual home, lucky-draw, ladder, coin-flip, and dice pages.
- Extended `scripts/sync-legal-links.js` so localized footer labels and locale-aware legal links can be regenerated consistently instead of drifting page by page.
- Extended `scripts/sync-team-generator-locales.js` so localized team-generator pages now ship the correct static legal-link hrefs as well, instead of relying on runtime rewriting.
- Extended `scripts/validate-seo.js` to fail if any localized tool or team-generator page drifts on footer fallback text or locale-aware legal hrefs.

### 2026-03-15 - AdSense approval pass reduced script noise and added English support content

- Disabled site-wide Userback auto-loading for approval review by removing the `userback` mode from deployed HTML pages and stopping the shared third-party loader from booting the widget on idle.
- Added an English guide hub and three English long-form guide pages so the English-first surface now has original explanatory content beyond the interactive tools themselves.
- Strengthened the existing Korean guide pages with `hreflang` pairing and direct links to About, Privacy, Terms, and Contact so trust signals are visible on guide pages too.
- Added an English guide-links block to the English homepage and updated the sitemap generator so the new English guide pages are indexed and discoverable.
- Extended `scripts/adsense-readiness-check.js` and `scripts/deploy-main.sh` so deploys now fail if Userback auto-load returns, if the English guide set disappears, if homepages lose guide-hub links, or if guide pages lose trust links.
- Detailed notes: [ADSENSE_APPROVAL_PASS_2026-03-15.md](/home/user/roulette/ADSENSE_APPROVAL_PASS_2026-03-15.md)

### 2026-03-15 - Trust surface hardened for AdSense review and operator clarity

- Reversed the shared footer-contact interception so `臾몄쓽` / `Contact` links now remain direct contact/legal routes instead of opening Userback first on plain left-click.
- Replaced the footer operator Instagram links across the deployed HTML pages with the internal `/about/` page so operator identity and policy links stay on-site.
- Expanded the generated contact and privacy pages in Korean, English, Japanese, Simplified Chinese, and Traditional Chinese with operator identification, direct policy links, browser-storage disclosure, and consent-region wording for EEA, UK, and Switzerland traffic.
- Expanded `/about/` with explicit operator/publisher information, browser-local processing notes, advertising/cookie disclosures, and direct links to contact, privacy, and terms.
- Extended `scripts/validate-seo.js` so deploys fail if footer operator links regress back to Instagram, if footer contact is intercepted again, or if the strengthened about/contact/privacy trust signals disappear.
- Detailed notes: [ADSENSE_TRUST_SURFACE_HARDENING_2026-03-15.md](/home/user/roulette/ADSENSE_TRUST_SURFACE_HARDENING_2026-03-15.md)

### Footer contact links now open Userback first

- Updated the shared third-party loader so footer `臾몄쓽?섍린` / `Contact` links open the Userback widget on plain left-click before falling back to the existing contact page.
- Added lazy Userback loading for pages that did not previously boot the widget, while keeping modifier-click and other default link behaviors intact.

### English SEO growth pass for homepage, lucky draw, and team generator

- Switched the homepage `x-default` signal to the English homepage in the HTML and generated sitemap so the English locale is the default fallback for acquisition.
- Rewrote the English homepage, lucky-draw page, and team-generator page around stronger English search terms such as `Wheel of Names`, `Random Number Generator`, and `Random Team Generator`.
- Added structured data to the English team-generator page and filled missing `SoftwareApplication` descriptions on the English homepage and lucky-draw page.
- Extended the SEO validator to fail if the new English-first `x-default`, core English title targets, or English team-generator structured data regress.
- Detailed notes: [ENGLISH_SEO_GROWTH_2026-03-15.md](/home/user/roulette/ENGLISH_SEO_GROWTH_2026-03-15.md)

### Public sitemap endpoint standardized to `sitemap.xml`

- Confirmed live `https://randomly-pick.com/sitemap.xml` and `https://randomly-pick.com/sitemap-index.xml` currently return byte-identical XML, so the issue was not malformed sitemap content.
- Standardized the public crawler-facing sitemap directive in `robots.txt` to `https://randomly-pick.com/sitemap.xml`, since that is the URL Search Console is accepting reliably.
- Extended the SEO validator so future deploys fail if `robots.txt` stops advertising `https://randomly-pick.com/sitemap.xml`.

### 2026-03-15 - Team-generator locale pages resynced and guarded against translation drift

- Repaired the shared team-generator locale bundle so bad locale values such as the Japanese mixed-language stat label and the Traditional Chinese example-title drift were removed.
- Added shared locale keys for localized example headers and language-toggle aria labels, and extended the runtime i18n apply path to keep those fields synced on load.
- Added `scripts/sync-team-generator-locales.js` and used it to resync all 18 team-generator locale pages so visible static HTML no longer falls back to stale English copy.
- Extended `scripts/validate-seo.js` so future deploys fail if team-generator locale HTML drifts from the shared bundle or if obvious English static copy returns on non-English pages.
- Detailed notes: [TEAM_GENERATOR_TRANSLATION_AUDIT_2026-03-15.md](/home/user/roulette/TEAM_GENERATOR_TRANSLATION_AUDIT_2026-03-15.md)

### 2026-03-15 - English SEO copy refreshed for wheel, lucky draw, ladder, dice, and coin flip

- Updated the English coin-flip title across all embedded English locale copies from `Coin a Flip!` to the final user-approved phrasing `Flip a Coin! Heads or Tails`, and tightened the validator to catch casing regressions.
- Expanded the English dice hero copy and duplicated English dice metadata so the page now targets online dice-roller use cases such as board games, classrooms, tabletop RPGs, giveaways, and quick random decisions.
- Reworked the English homepage hero and metadata to emphasize `Wheel of Names`, `Lucky Draw`, and `Random Name Picker` together for stronger English acquisition coverage.
- Renamed the English lucky-draw hero toward `Lucky Draw`, strengthened its metadata and explainer copy for random number, name-picking, raffle, and custom-list intent, and aligned the shared English boot title.
- Added a visible two-line English ladder description plus stronger ladder metadata for giveaway, classroom, random-team, and matchup intent, and extended the validator to guard the new English ladder and dice copy.

### 2026-03-15 - Added full repository handoff TXT for future Codex sessions

- Added `CODEX_HANDOFF_2026-03-15.txt` at the repository root with a detailed handoff covering the product structure, page inventory, code organization, recent major fixes, deployment rules, SEO/i18n architecture, and subsystem-specific cautions.
- Recorded the current deployed commit, validation/deploy workflow, key documentation files, and the main recovery rules for team-generator and dice/coin 3D motion so future agents can continue work without re-discovering recent root causes.

### 2026-03-15 - Expanded multilingual legal coverage and normalized locale wording

- Expanded localized `about`, `contact`, `privacy`, and `terms` generation to all supported locales and updated sitemap generation so the full multilingual legal set is published consistently.
- Added shared multilingual legal/footer constants and translation data, then resynced static footer links, inline tool locale bundles, team-generator locale data, and generated legal pages so non-Korean locales no longer drift between HTML and JS.
- Corrected the most visible awkward locale labels and wording, including Spanish `T챕rminos del servicio`, Turkish `Hakk캇m캇zda` / `Kullan캇m Ko힊ullar캇` / `Gizlilik Politikas캇`, Dutch `Over ons`, and Dutch navigation `Teams verdelen`, while also reducing forced English phrasing in localized `about` copy for multiple non-English locales.
- Broadened the SEO validator so localized consent-region wording such as `EEE`, `EWR`, `?葵?`, `碼???慢?馬 碼?碼?魔巒碼膜?馬 碼?粒?邈?磨?馬`, `VK`, `?밤궎??, and `캅svi챌re` are accepted, and restored the shared `const DICE_GLB_URL = '/dice.glb';` constant to every dice locale page so the full validation pass can complete.
- Detailed notes: [MULTILINGUAL_LEGAL_LOCALE_AUDIT_2026-03-15.md](/home/user/roulette/MULTILINGUAL_LEGAL_LOCALE_AUDIT_2026-03-15.md)

### 2026-03-15 - Coinflip / dice copy localized and made tool-specific for AdSense review

- Added `scripts/coin-dice-copy-data.js` and `scripts/sync-coin-dice-copy.js` so coinflip / dice hero subtitles, guide cards, lower explainer blocks, and bottom related-tools nav can be synced safely across all 36 locale pages from one source.
- Replaced the old generic raffle-style `How to Use` / FAQ copy on coinflip and dice pages with tool-specific guidance covering multi-coin / multi-dice usage, local browser processing, history export, and practical use cases such as classroom activities, games, tie-breaks, and quick random decisions.
- Localized the bottom post-script related-tools block in every coinflip / dice page, including the visible heading and `aria-label`, so non-English pages no longer show an English `Related tools` fallback.
- Extended `scripts/adsense-readiness-check.js` to fail if coinflip / dice pages regress back to generic draw-copy or if non-English pages reintroduce the English related-tools footer.
- Detailed notes: [COIN_DICE_ADSENSE_CONTENT_PASS_2026-03-15.md](/home/user/roulette/COIN_DICE_ADSENSE_CONTENT_PASS_2026-03-15.md)

### 2026-03-16 - Safe AdSense QA pass for localized language fallback and review response prep

- Added `scripts/sync-main-tool-locale-fallbacks.js` and used it to resync all 90 main tool pages (`/`, `luckydraw`, `ladder`, `coinflip`, `dice` across locales) so non-English static HTML no longer falls back to English-only language-menu labels, search placeholders, trigger `aria-label`s, flag metadata, or bottom related-tools headings.
- Updated `assets/js/lotto.js` and `assets/js/ladder.js` so the runtime language menu also localizes the trigger `aria-label`, keeping hydrated UI aligned with the static fallback.
- Extended `scripts/adsense-readiness-check.js` so deploys now fail if non-English main tool pages reintroduce `LANGUAGE`, `Search language`, `Change language`, or English `Related tools`.
- Added a short approval/rejection response playbook and documented the intentionally untouched areas to keep review-period changes low risk.
- Detailed notes: [ADSENSE_SAFE_QA_AND_REVIEW_PLAYBOOK_2026-03-16.md](/home/user/roulette/ADSENSE_SAFE_QA_AND_REVIEW_PLAYBOOK_2026-03-16.md)

### 2026-03-16 - Team split result scoreboard and winner calculation

- Added a `?먯닔?낅젰` action next to `?ㅼ떆 諛곗젙` in the team-generator result toolbar and wired it to a per-team score entry panel.
- Added live winner calculation so partial entry shows the current leader, complete entry shows the winner or a first-place tie, and leading teams are highlighted in the result cards.
- Included entered team scores and winner status in copied text / CSV exports, and refreshed the shared team-generator script version across all localized pages so browsers fetch the new scoreboard logic.

### 2026-03-16 - Team split score entry switched to per-player averages

- Reworked `?먯닔?낅젰` so it now sits to the left of `?ㅼ떆 諛곗젙` and opens per-player score inputs directly inside each team card instead of taking one score per team.
- Changed team result scoring to use the average of the individually entered player scores as the deciding team score, while also showing each team's entered-score total and input progress.
- Changed winner calculation so the summary and card highlight activate only after all player scores are entered, and refreshed the shared team-generator script version again to invalidate the earlier per-team-score bundle.

### 2026-03-16 - Team split score editor moved below cards

- Moved the per-player score inputs out of the main result cards into a separate score-entry panel rendered below the team cards so the original result card height stays stable.
- Hid the old roster-score badges from the main cards while score-entry mode is active, and reused the right-side score slot inside the lower score-entry cards for the new per-player score inputs.
- Kept team average and total updates live in the main result cards while typing in the lower score-entry panel.
- Refreshed the shared team-generator script version again so browsers do not reuse the earlier in-card score-editor bundle.

### 2026-03-16 - Team split score inputs returned to the member rows

- Removed the separate lower score-entry card grid and moved score entry back into the existing team result cards so each member row can be edited directly on the right side.
- Reused the member-row right slot for the live per-player score input while score-entry mode is open, then keeps the team average and total summary updating in place as values change.
- Refreshed the shared team-generator script version again so browsers fetch the restored inline score-entry behavior immediately.

### 2026-03-16 - Team split inline score inputs compacted to two columns

- Changed the inline per-player score-entry layout so score-input mode now places two member cards per row inside each team result card instead of stacking one person per line.
- Tightened the inline member-row spacing and score-input width so the two-column layout uses less vertical space while still keeping live team average and total updates visible.
- Refreshed the shared team-generator script version again so browsers fetch the compact two-column inline score-entry layout immediately.

### 2026-03-16 - Team split member cards keep two-column layout before score entry

- Changed the team-result member layout so each team card now starts in the same two-column member grid used by score-entry mode, instead of switching from one column to two columns after `?먯닔?낅젰`.
- Locked the member-row spacing and text sizing to the same compact layout in both normal and score-entry states so pressing `?먯닔?낅젰` no longer causes the team card layout to jump.
- Refreshed the shared team-generator script version again so browsers fetch the always-two-column member layout immediately.

### 2026-03-16 - Team split score entry now opens with no extra header panel

- Removed the extra `????먯닔 ?낅젰` guidance/status box that had been inserted above the result cards when score-entry mode opened.
- Kept score-entry mode fully inline so pressing `?먯닔?낅젰` now only swaps the member-row right side into number inputs without moving the surrounding result layout.
- Refreshed the shared team-generator script version again so browsers fetch the no-header inline score-entry behavior immediately.

### 2026-03-16 - Team split score entry no longer changes card height

- Fixed each member row to the same height in normal mode and score-entry mode by reserving a constant right-side score slot.
- Reserved the team-card summary and winner-pill space so pressing `?먯닔?낅젰` no longer makes the card grow slightly before scores are entered.
- Simplified the match-score summary line to average plus total only, avoiding progress text wrapping that could stretch the card.

### 2026-03-16 - Team split score entry translations filled for all locales

- Replaced the non-Korean score-entry runtime fallback so each supported locale now shows localized score-entry labels, placeholders, winner states, and export text.
- Kept the score-entry UI behavior unchanged while removing the remaining English-only strings from non-English team-generator pages.
- Refreshed the shared team-generator script version again so browsers fetch the updated locale strings immediately.

### 2026-03-16 - Team generator local QA mode for score-entry screenshots

- Added a `?qa=1` local QA mode for `team-generator` pages that skips remote GTM, Tailwind CDN, Iconify, and Google Fonts in favor of a dedicated local QA stylesheet.
- Added a deterministic `?qa_autofill=1&qa_case=score-entry` flow so local screenshots can render the same generated teams and member score-entry state across all locales.
- Added a locale screenshot script to capture all team-generator QA pages from a local static server and refreshed the shared asset version again.

### 2026-03-16 - Team generator locale QA switched to deterministic DOM audit

- Replaced the unstable screenshot-only locale verification path with a Chromium DevTools WebSocket DOM audit in `scripts/qa-team-generator-locales.js`.
- Added a local QA harness plus `qa_headless=1` handling so score-entry UI state can be checked without remote assets or render-dependent layout churn, while localized static labels are verified from each locale HTML source.
- Wrote the latest 18-locale audit results to `test-results/team-generator-local-qa-dom/manifest.json` and `test-results/team-generator-local-qa-dom/summary.txt`, and refreshed the shared team-generator locale asset block so local QA pages honor the headless flag.

### 2026-03-16 - Team generator hero copy updated for all locales

- Updated the main `heroBody` copy in all 18 team-generator locales so the description now explains random-only input, score-balanced input, Excel paste support, and post-match winner detection from individual score entry.
- Matched the runtime `resultMetaDefault` message to the same feature explanation across all locales, and refreshed the Korean fallback in `assets/js/team-generator.js` to stay consistent if localized config is unavailable.
- Extended `scripts/qa-team-generator-locales.js` to verify the localized `hero-body` source text and the runtime `resultMetaDefault` message in addition to the existing score-entry audit.

### 2026-03-17 - Team generator results panel now surfaces score-entry flow in all locales

- Added an always-visible `resultsIntro` line beside the team-results heading so every locale now explains that score entry reveals team average, total, and the winner before any teams are generated.
- Reworked the empty-state copy into a two-step flow with preserved line breaks, making the core path explicit: generate teams first, then enter post-match player scores to decide the winner.
- Extended `scripts/sync-team-generator-locales.js` and `scripts/qa-team-generator-locales.js` so the new results-panel structure is synced across all 18 locale pages, while QA now validates the static localized copy from each HTML source and the dynamic score-entry UI from the local harness.
- Detailed notes: [TEAM_GENERATOR_SCORE_ENTRY_TRACKING_2026-03.md](/home/user/roulette/TEAM_GENERATOR_SCORE_ENTRY_TRACKING_2026-03.md)

### 2026-03-17 - Team generator results intro removed and inline score slot aligned

- Removed the duplicated `resultsIntro` guidance line from the team-results header, cleared the synced `resultsIntro` markup from all locale pages and the QA harness, and kept the score-entry explanation only in the two-step empty state.
- Refined the inline member-row score slot so score badges and score inputs share the same clearer fixed-width pill, centered numerals, and steadier padding instead of the smaller awkward right-side box.
- Updated `scripts/qa-team-generator-locales.js` so locale QA now fails if any `results-intro` markup comes back, refreshed the team-generator asset version to `20260317-team-results-clean2`, and re-ran the 18-locale DOM audit plus AdSense/SEO validation.
- Detailed notes: [TEAM_GENERATOR_SCORE_ENTRY_TRACKING_2026-03.md](/home/user/roulette/TEAM_GENERATOR_SCORE_ENTRY_TRACKING_2026-03.md)

### 2026-03-17 - Team generator guide section expanded for team battle flow

- Reworked the `?ъ슜 諛⑸쾿` list so it now explains the full flow after team generation: open `?먯닔?낅젰`, enter each member's post-match score, and use the live average/total update to identify the winning team.
- Added a new guide card under the how-to list that frames the page as a lightweight team battle scoreboard, with a three-step explanation for creating teams, entering personal scores, and checking the winner.
- Localized the expanded guide copy for all 18 team-generator locales, updated locale sync and QA so the new guide IDs are validated from each locale HTML source, and refreshed the shared asset version to `20260317-team-results-guide1`.
- Detailed notes: [TEAM_GENERATOR_SCORE_ENTRY_TRACKING_2026-03.md](/home/user/roulette/TEAM_GENERATOR_SCORE_ENTRY_TRACKING_2026-03.md)

### 2026-03-17 - Team generator guide section layout refined for cleaner spacing

- Rebuilt the upper guide area into a tighter two-column editorial layout: the how-to flow now sits in six compact step cards, while the battle guide and input examples stack in a separate right column.
- Removed the awkward extra whitespace caused by the older plain list plus loose card stack, tightened the example-card spacing, and added subtle separators/background treatment so the section feels more deliberate without leaving the existing site design language.
- Resynced all 18 locale pages with the new guide layout, refreshed the shared asset version to `20260317-team-results-guide2`, and reran the locale DOM audit plus AdSense/SEO validation.
- Detailed notes: [TEAM_GENERATOR_SCORE_ENTRY_TRACKING_2026-03.md](/home/user/roulette/TEAM_GENERATOR_SCORE_ENTRY_TRACKING_2026-03.md)

### 2026-03-17 - Team generator score-entry history consolidated for traceability

- Added [TEAM_GENERATOR_SCORE_ENTRY_TRACKING_2026-03.md](/home/user/roulette/TEAM_GENERATOR_SCORE_ENTRY_TRACKING_2026-03.md) as the single history index for score-entry, winner calculation, locale rollout, QA, and results-panel guidance work.
- Recorded the related commit chain from `7087d1e` through `99bd65c`, the files that must be updated together, the latest QA artifact paths, and the repeatable validation/deploy workflow for future follow-up changes.

### 2026-03-18 - Game pages hardened with direct guide links and visible review signals

- Added `scripts/tool-editorial-meta.js` and extended the lower-page editorial blocks so every major game page now surfaces direct localized guide links plus a visible `Reviewed and updated: 2026-03-18` style trust signal.
- Extended both `scripts/static-localize-html.js` and `scripts/sync-team-generator-locales.js` so the same editorial treatment now covers Korean root pages and all localized `team-generator` pages alongside the other game tools.
- Re-ran static page generation, legal-link sync, sitemap generation, and AdSense/SEO verification; the post-change readiness audit now reports `minimum content units: 1151` on the thinnest ad-enabled page.
- Detailed notes: [ADSENSE_REVIEW_SIGNAL_HARDENING_2026-03-18.md](/home/user/roulette/ADSENSE_REVIEW_SIGNAL_HARDENING_2026-03-18.md)

### 2026-03-22 - Webgames QA flow extended for Number Merge and current Snake v1.1

- Added hook-driven QA fixtures for `number-merge` and `number-merge-en` under `assets/qa/webgames/`, plus a matching fallback contract harness so the scenario can be validated before any future route drift.
- Updated `assets/qa/webgames/README.md` and `WEBGAMES_QA_FLOW_2026-03-22.md` to document the new Number Merge scenario contract alongside the existing Snake flow.
- Ran browser QA against the current local Snake routes and the live Number Merge routes; Snake passed on both locales, while Number Merge currently fails the reset contract because the final reset snapshot does not match the boot snapshot.

### 2026-03-22 - Snake v1.1 QA contract prepared for mode/timer/bonus validation

- Extended `scripts/qa-webgames.js` so scenarios can assert parsed `render_game_to_text()` fields, including required keys, type checks, and allowed values.
- Added `snake-v11.qa.json` and `snake-v11-en.qa.json` so the next Snake pass can verify `mode`, `timeLeft` or `timer`, and bonus state without touching the product pages.
- Added `snake-v11-contract.html` as a deterministic QA fallback harness and updated the webgames QA notes so the new contract is documented for the next worker handoff.

### 2026-03-22 - Webgames release checklist documented for repeatable QA and deploy flow

- Added [WEBGAMES_RELEASE_CHECKLIST_2026-03-22.md](/home/user/roulette/WEBGAMES_RELEASE_CHECKLIST_2026-03-22.md) as the lightweight release checklist for future game launches, including worker responsibilities, required screenshots, exclusions, and the release-worker command order.
- Linked the checklist from `assets/qa/webgames/README.md` so QA and release workers can reach it from the existing webgames fixture area.

### 2026-03-22 - Snake v1.1 shipped with modes, bonus apple, and mobile polish

- Added a small Snake mode system with `Classic`, `Timed`, and `Wrap` chips so the game feels less one-note while staying easy to validate.
- Added a deterministic bonus-apple reward loop, compact mode/reward/timer HUD badges, and a calmer mobile control treatment so the page feels more complete without becoming a separate microsite.
- Kept the QA hooks intact and simplified `render_game_to_text()` so reset comparisons stay deterministic while still exposing mode, timer/timeLeft, and bonus state for review automation.

### 2026-03-22 - Snake v1.1 QA contract serialized for parsed mode/timer/bonus checks

- Switched `render_game_to_text()` to a JSON payload so the QA runner can parse `mode`, `timeLeft`/`timer`, and bonus state directly on boot and after bursts.
- Preserved the visible HUD and gameplay behavior while making the serialized state contract deterministic for both the Korean and English Snake routes.
- Re-ran the v1.1 QA scenarios on `/games/snake/` and `/en/games/snake/` after the serialization change; both passed.

### 2026-03-22 - Number Merge shipped as the second Games title

- Added `/games/number-merge/` and `/en/games/number-merge/` as a first-party tile-merge puzzle with keyboard, swipe, undo, local best tracking, and editorial help sections that match the existing Randomly Pick tone.
- Added shared `games-number-merge` JS/CSS assets plus deterministic QA hooks so the release runner can validate both locales without relying on manual play.
- Updated the Games hubs, QA fixtures, and sitemap generation so the new title ships as part of the current Games expansion instead of as an orphaned page.

### 2026-03-22 - Webgames parallel workflow and scaffold support documented

- Added `.gitignore` exclusions for `.playwright-cli/` and `test-results/` so webgame QA artifacts stay out of release commits by default.
- Added the subagent operating model, release checklist, and parallel roadmap notes so future workers can split game production, QA, and release tasks without rediscovering the process.
- Added `scripts/scaffold-webgame.js` as the dry-run-friendly starter for new Games entries, and linked the updated workflow from the existing webgames QA notes.

### 2026-03-22 - Brick Breaker published on the Games hubs and release path

- Promoted `Brick Breaker` from a queued card to a live playable Games title on both `games/index.html` and `en/games/index.html`, so the hub now surfaces three playable cards instead of two plus a placeholder.
- Added the Korean and English Brick Breaker routes to sitemap generation and widened SEO validation so the published game trio (`Snake`, `Number Merge`, `Brick Breaker`) is checked consistently during release.
- Added [GAMES_BRICK_BREAKER_ROLLOUT_2026-03-22.md](/home/user/roulette/GAMES_BRICK_BREAKER_ROLLOUT_2026-03-22.md) as the short rollout note for integration scope and release checks.

### 2026-03-22 - Arcade and reflex feel pass tightened restart flow, feedback, and mobile immediacy

- Upgraded the current arcade/reflex slice without touching the hub or release surfaces: `Snake` now supports instant direction-led restarts after failure, `Brick Breaker` restarts cleanly from board taps and adds stronger hit/life haptics, and `Bubble Pop` now pays out a clearer board-clear bonus while letting finished rounds restart directly from the board.
- Tuned the reaction-heavy games for quicker app-like feel: `Reaction Tap` now shortens fast-hit feedback windows and adds clearer haptic states, `Sequence Flash` adds a one-use per round replay cue through the main action button, and `Memory Match` now supports faster post-clear replay flow with stronger match/miss pulses.
- Verified the six touched runtimes with `node --check`, strict webgame QA for `snake-v11`, `brick-breaker`, `bubble-pop`, `reaction-tap`, `sequence-flash`, and `memory-match`, plus `git diff --check` before deploy.

### 2026-03-22 - Games mobile and app-webview defaults tightened across hub, titles, and scaffold

- Tightened the Games hubs for phones with `viewport-fit=cover`, safe-area-aware shell padding, and quicker mobile access to the live game cards so the tab feels less top-heavy inside an app webview.
- Carried the same mobile-first baseline into the current game trio (`Snake`, `Number Merge`, `Brick Breaker`) and their QA/docs updates so tap targets, touch behavior, and narrow-shell layout are part of the release bar instead of a later polish pass.
- Updated the scaffold and webgames workflow docs so new titles inherit the same app-webview-safe defaults from the start; rollout notes live in [GAMES_MOBILE_APP_WEBVIEW_PASS_2026-03-22.md](/home/user/roulette/GAMES_MOBILE_APP_WEBVIEW_PASS_2026-03-22.md).

### 2026-03-22 - Games hub restored for the full 10-title lineup

- Restored the deleted English hub page at `en/games/index.html` and re-synced both Games hubs so they present the full 10-title lineup with the same practical Randomly Pick tone.
- Updated `scripts/validate-seo.js` so the expanded game routes are recognized in published-page validation and localized footer checks, keeping the new live game set inside the shared release contract.
- Added [WEBGAMES_10_GAME_HUB_RELEASE_2026-03-22.md](/home/user/roulette/WEBGAMES_10_GAME_HUB_RELEASE_2026-03-22.md) as the short rollout note for this integration pass.

### 2026-03-22 - Shared release surfaces widened for the 13-game local wave

- Extended `scripts/generate-sitemaps.js` and `scripts/validate-seo.js` so `connect-four`, `solitaire-mini`, and `word-swipe` are treated as published Games routes alongside the earlier 10-title set.
- Added lightweight release-file presence checks to `scripts/adsense-readiness-check.js` so both locale HTML routes and runtime assets for the 13 local games stay inside the shared release contract.
- Added [WEBGAMES_13_GAME_WAVE_2026-03-22.md](/home/user/roulette/WEBGAMES_13_GAME_WAVE_2026-03-22.md) as the rollout note for this metadata/docs pass.

### 2026-03-22 - Connect Four, Solitaire Mini, and Word Swipe released as Games titles 11-13

- Shipped the Korean and English product pages, runtimes, and QA fixtures for `connect-four`, `solitaire-mini`, and `word-swipe`, and kept the Games hubs aligned with the now-live 13-title lineup.
- Ran strict QA on all six new locale routes, regenerated sitemaps, and passed both `validate-seo.js` and `adsense-readiness-check.js` before deploy.
- Updated the Games-specific trust-link validation so release checks match the actual Games site-link structure instead of the older tool-footer-id contract; rollout details live in [WEBGAMES_13_GAME_WAVE_2026-03-22.md](/home/user/roulette/WEBGAMES_13_GAME_WAVE_2026-03-22.md).

### 2026-03-22 - Gameplay quality pass documented for the current live wave

- Captured the current quality wave in [WEBGAMES_GAMEPLAY_QUALITY_PASS_2026-03-22.md](/home/user/roulette/WEBGAMES_GAMEPLAY_QUALITY_PASS_2026-03-22.md), covering Memory Match daily/first-play polish, Bubble Pop interaction and chain feedback, Color Lines KO cleanup with daily/replay tuning, Word Swipe puzzle depth and clarity, and the shared QA perf/visual probes now used by the release lane.
- Kept the note release-oriented so future workers can trace what shipped without needing to rediscover the per-game feel improvements or the shared webgame QA expectations.

### 2026-03-22 - Games hub simplified into a launcher and weak replay entry points promoted

- Simplified `games/index.html` and `en/games/index.html` into launcher-style hubs with only `Home` and `Games` in the top nav, a compact heading, and the live game card grid instead of the older hero, lineup, and note-heavy layout.
- Promoted replay/restart entry points for the weaker-feeling game pages by wiring quick actions into the top hero actions for `Bubble Pop`, `Memory Match`, and `Reaction Tap`, so mobile users can immediately restart without scrolling back to in-panel toolbars.
- Added [GAMES_HUB_LAUNCHER_REPLAY_PASS_2026-03-22.md](/home/user/roulette/GAMES_HUB_LAUNCHER_REPLAY_PASS_2026-03-22.md) as the short rollout note for the launcher simplification and replay-entry polish pass.

### 2026-03-22 - Games quality recovery pass focused on Solitaire Mini and launcher clarity

- Reworked the Korean and English Games hubs into cleaner launcher-style dashboards with empty left/right rail shells so future banner placements have structure without turning the hub into a separate ad-heavy microsite.
- Rebuilt the Korean Solitaire Mini surface so the copy, CTA order, and button labels are readable again, and repaired the runtime enough for strict KO/EN webgame QA to pass instead of shipping a broken-looking card page.
- Kept only the ship-safe gameplay polish from this wave: faster Snake restart flow, Brick Breaker last-life aim/paddle help, Bubble Pop recommendation feedback, and Reaction Tap score bonus tuning; rollout details live in [WEBGAMES_QUALITY_RECOVERY_PASS_2026-03-22.md](/home/user/roulette/WEBGAMES_QUALITY_RECOVERY_PASS_2026-03-22.md).

### 2026-03-22 - Arcade shell recovery and feel pass for Snake, Brick Breaker, Bubble Pop, Reaction Tap, and Sequence Flash

- Repaired the Korean and English page shells for `snake`, `brick-breaker`, `bubble-pop`, `reaction-tap`, and `sequence-flash` so broken locale text and malformed inline scripts no longer block runtime boot or strict webgame QA.
- Kept the gameplay-side polish from this pass focused on hand-feel and repeat loops: quicker Snake steering/restart flow, Brick Breaker combo and serve feel, Bubble Pop move refund on large clears, Reaction Tap pressed-state feedback, and Sequence Flash input flash/haptic clarity.
- Re-ran focused validation with `node --check`, strict KO/EN `qa-webgames` scenarios for all five games, `validate-seo.js`, and `adsense-readiness-check.js` before deploy.

### 2026-12-31 · Duplicate tickets in the fair draw guide
- Explain first-spin odds with A, A, B, C and how to distinguish namesakes. All 18 original calculator sections matched before inserting the expandable example.
- Local Chrome passed 18/18 locales, alternating 360, 768 and 1366 px widths. Opened the example, checked lab overflow, localized wheel link and both 4-person, 1-prize outputs (25%). This calculator assumes one ticket per person. Release pending.

### 2026-12-31 · Entry codes in winner records
- Link to the local wheel for alphanumeric codes. Copy only the Excel code column without the heading. Original sample table and CSV retained. Local Chrome 18/18 checked wheel href, CSV A007 and section overflow at alternating 360/768/1366 widths. No automatic transfer. Release pending.

### 2026-12-31 · Equal turns for unequal teams
- Added a four-team presentation example to the balanced team guide with a local wheel link. Each team gets one entry regardless of size. Chrome 18/18 passed disclosure, wheel href, overflow and 23-person 4-team split (6/6/6/5) at alternating 360/768/1366 widths. Release pending.

### 2027-01-01 · Everyday wheel choices
- Added lunch selection and drawing color to the existing task list, linking directly to localized food and color wheels. All 36 destination files exist. Updated exact chooser path and label expectations. check-chooser passed 157056 plans in 18 languages. Local Chrome verified both visible links and section width across 18 locales at alternating 360/768/1366 widths. Release pending.

### 2027-01-01 · Raffle timing example
- Distinguish the five-prize walkthrough from the four-winner planner defaults. One row with five winners and one alternate, 10 seconds to call and 30 to respond. Schedule engine verified 14:03:20 to 14:04:00 from 14:00. 36 operations checks and 4320 schedule plans passed. Local Chrome 18/18 verified new timing text and section width at alternating 360/768/1366 px. Release pending.

### 2027-01-01 · Absence and roster numbers
- Classroom guide explains why to start with 24 and mark 7 absent instead of losing number 24. Original calculator and link preserved across 18 generated pages. check-partners passed 398 layouts, 34948 rounds and 18 locales. Browser and release pending.

### 2027-01-01 · Attendance walkthrough verification
- Chrome exposed a setup dialog before attendance. Added instructions to dismiss it without drawing. Passed all 18 locales from guide to wheel at alternating 360/768/1366 widths. Clicked close, marked 7 absent, applied and verified the exact 23 remaining numbers including 24. Release pending.

### 2027-01-01 · Paper bracket bye draw
- Added a two-bye example and localized wheel links to the six-team bracket explanation. Verified 3968 estimates and generator syntax. Chrome followed all 18 links to the local wheel participant field (DOM) and checked paragraph width at alternating 360/768/1366 px. No changes to scheduling. Release pending.

### 2027-01-01 · Localized guide regression checks
- Run node scripts/check-guide-examples.js after rebuilding guides. Verified 126 rendered examples across seven guide families and their linked local tools and canonicals. In-memory wrong-language link, duplicate, changed entry code and missing block all rejected. No changes to CI. Release pending.

### 2027-01-01 · Second-draw odds
- Explain why a missed first draw leaves 2 of 9 vs 2 of 10 before the formula. Verified 23408 cases and 880 limits via check-fair, plus localized demo button, visible text and paragraph width in Chrome for 18 locales at rotating 360/768/1366 widths. Release pending.

### 2027-01-01 · Reweighting after removing an activity
- Added the 0/3/2 example to the weighted wheel. Chrome changed the quiz weight from 5 to 0 in 18 locales, confirming 0%, 60%, 40% and guide width at alternating 360/768/1366. check-weighted passed 49824 pointer checks and localized Excel recognition. Release pending.

### 2027-01-01 · Five-day menu swap requirements
- Explained why swapping a single day requires a sixth distinct option. Local Chrome 18/18 verified five unique meals, hidden swaps with five, and only Wednesday changed with six. Checked paragraph fit at alternating 360/768/1366 px. Release pending.

### 2027-01-01 · Yes/no wheel lunch example
- Contrasted one entry per dish with a 2:1 split in one merged sector. Chrome verified localized paragraph fit and two choices / three tickets for repeated synthetic entries across 18 locales at alternating 360/768/1366 widths. Release pending.

### 2027-01-01 · Poster palette exercise
- Replaced generic color instructions with a single-color replacement exercise. Chrome 18/18 checked paragraph fit, locked four of five, regenerated only the fifth, and confirmed the selected HEX and RGB values agree. Alternating 360/768/1366 widths. Clipboard write not tested. Release pending.

### 2027-01-01 · Travel shortlist by country code
- Added KR/JP/BR selection and a reminder to save history before switching lists. Chrome 18/18 tested paragraph fit, clear, three code searches, selection and apply resulting in three entries at alternating 360/768/1366 widths. No real or saved lists used. Release pending.

### 2027-01-01 · Two-round challenge example
- Added a 30-second mime and 60-second drawing format, including when to hide and reveal prompts. Local Chrome checked text fit across 18 locales at rotating 360/768/1366 widths. KO, EN and AR tested a mime spin, both timer buttons, pause and return to result under reduced motion. No full countdown wait. Release pending.

### 2027-01-01 · Leading zeros and excluded numbers
- Isolated 012, 020-022 left-to-right and explained first-draw 4% and the next 24 equal slices after removal. Local Chrome 18/18 verified paragraph text, width and extracted example; production ticket-range parser returned the exact 25 padded tickets from 007 through 035. Release pending.

### 2027-01-01 · Namesakes in student attendance
- Replaced abstract advice with a localized Excel cell example. Local Chrome verified 18/18 student-picker guides and distinct numbered names: marking -07 absent kept -16. Unnumbered duplicates excluded together in KO/AR/HI. Tested via direct roster input, not desktop Excel. Release pending.

### 2027-01-01 · Explain what a shared wheel preserves
- Exposed the localized snapshot warning before sharing across 9 wheels x 18 languages using existing copy. Previously visible only inside the sharing flow. Passed check-wheel-invite (144 pages), check-weighted-invite (18 pages), and Chrome main guide visibility and fit at alternating 360/768/1366 widths for 18 locales. Release pending.

### 2027-01-01 · Wheel content release checks
- Extended check-guide-examples.js to cover the 162 wheel pages, all share warnings, per-tool examples, menu limits and number direction. 126 guide + 162 wheel checks passed. In-memory AR range, EN meal and KO sharing regressions correctly failed. build-search-pages.js --check exited 0. Release pending.

### 2027-01-01 · Preserve localized examples on rebuild
- Extended the existing guide refresh path to fair draws, winner records and team sizes. Verified stale replacement and unchanged second pass in 54 pages without rewriting surrounding article text. Added stale-content cases to check-guide-examples.js; all 126 guides and 162 wheel checks passed. Release pending.

### 2027-01-01 · QR handout to personal wheel instructions
- Added an in-language link beside the tool-only QR privacy note to the wheel sharing instructions, without modifying exported QR content. check-kit passed 936 codes, 144 layouts, 18720 placements, 144 PDFs. Chrome followed 18/18 links to #wd-guide. Strict y >= 0 initially flagged fractional rounding in JA (-0.14 px); all offsets rounded to zero and KO/EN/JA hit tests reached the heading. Release pending.

### 2027-01-01 · Guard handout QR destinations
- Added checks for exactly one localized wheel instructions link, matching heading at its destination, and separation from QR data. Missing link and missing target both failed in isolated fixtures. check-kit passed 18 locales, 936 codes, 144 layouts, 18720 placements and 144 PDFs. Release pending.

### 2027-01-01 · Reachable example disclosures
- Measured 25px targets with zero separation on the team calculator in KO/EN/AR. Scoped the two new guide disclosures to a minimum 44px target with 12px separation. Chrome checked all 36 instances for size, focus outline, fit and Enter/Space open-close at alternating 360/768/1366 widths. Release pending.

### 2027-01-01 · Stable first-render probability
- Default 12 entries / 3 prizes with replacement showed 22.97% in the article then 22.975% after JavaScript ran. Matched the generator to existing calculator precision and formula. Chrome 18/18 confirmed exact localized text after changing draws to 2 then back to 3. Added independent initial odds check. Release pending.

### 2027-01-01 · Compact team-size preview for large groups
- At 320px and 125% text, 100 teams of 100 previously printed 597 characters in a 1243px result. Grouped repeated team sizes above ten teams with localized labels, preserving small lists and the previous order. Updated script versions and guide refresh. Chrome 18/18 checked 10000/100, 1001/100 (two groups 73–110px), invalid 23/100 and recovery to 23/4. Guide checks passed. Release pending.

### 2027-01-01 · Regenerate QR guide links safely
- Full build-search-pages --check exposed a missing base binding in the QR guide generator despite correct rendered files. Used prefix(lang) in the template. Added 18 in-memory regeneration cases to check-kit. Build check, kit and partner tests, git diff --check and validate-seo (1027 HTML, 57 complete language sets) passed. No deployment yet.

### 2027-01-01 · Verify group summaries against one-by-one assignment
- Compared the rendered team calculator with a separate round-robin counter in Chrome for 93 cases per locale (1674 cases). Added placeholder and calculator asset version assertions. Rejected both stale asset and repeated size token in memory. Release pending.

### 2027-01-01 · Keep roster numbers across the team handoff
- Print preview showed #4 and #1 for two identical names, but the balance checker relabeled those same students #6 and #12. Forward the original participant IDs only in the existing short-lived same-tab transfer to the balance checker. Verify ID shape and permutation, tolerate legacy payloads without IDs and keep bracket transfer free of ratings and ID arrays.
- Added a failing unsorted-ID fixture, invalid IDs, legacy transfer, lock, swap and reimport checks. check-balance passed 1540 plans/93154 unlocked pairs, team editor and clipboard checks passed. Local Chrome 18/18 from team-generator at alternating 320/390/768/1366 CSS pixels: checked 12 synthetic members, print-media DOM with and without scores against preview, private default on reopen, consumed session data, name/number/score associations, locked team, swap and undo. Native print dialog intercepted; physical printer not tested. Release pending.

### 2027-01-01 · Mobile balance score and lock controls
- A 72px input on 320px screens cropped -1000000 and -987654.32 by 14 and 28px. Raised its minimum width to 108px and wrapped the existing 22px checkbox in a 44px or larger label. All 18 locales at 320px had zero clipping for -1000000, 1000000, -987654.32 and 999999.95, no page overflow, and exact lock/unlock via edge tap then Space. Very long names wrap. Before and after screenshots in ../reach/team-balance-{pre,post}-ko-320.png. Release pending.

### 2027-01-01 · Shared localized team scores and A4 checks
- Reproduced divergent ratings for the same cells: 1,250 became 1250 vs 1.25 in KO, 0,125 became 125 vs 0.125 in FR, and the balance worksheet rejected grouped decimals and Hindi/Thai digits. Added one shared score parser for the two tools, preserving per-tool bounds and scientific notation for balance only. A single ambiguous comma follows page decimal conventions, 0,125 stays fractional and ordinary dot decimals remain valid for round trips. Kept the percent display convention.
- The two fixtures failed before the fix. Browser comparison passed for 18 localized TSV inputs on both tools. Added formatter round trips, catching and fixing an Arabic leading directional mark. Team clipboard, balance, editor, draw-start, scoreboard and guide checks passed.
- Chrome A4 PDF from captured print DOM for 103 synthetic participants in KO/EN/AR produced 5 pages per run with 101 distinct test labels plus both duplicate rows. KO excluded all scores; EN/AR included all 103 on explicit opt-in. EN page regions visually checked. Native printer not tested. Release pending.

### 2027-01-01 · Fix localized team locks and recover from Excel errors
- Fullwidth, Hindi, Thai and Arabic 1 were rejected by the lock column even when accepted as scores. A typo there triggered unrelated team count advice. Normalize digits before strict flag validation. Invalid rows now identify the original spreadsheet row and field, keep both the pasted sheet and prior teams, and refocus the field with an accessible error.
- Verified a failing fullwidth fixture first. Chrome in 18 languages at widths 320, 390, 768 and 1366 checked localized flags, 36 bad lock/score rows after a header and blank line, error clearance on edit, retry and 18 undo operations. Balance, clipboard, editor, guide regeneration and whitespace checks passed. Release pending.

### 2027-01-01 · Keep unsupported transfers on the source roster
- A rating of ±1,000,001 or a 301-character name opened an empty balance checker and lost the current view. Share eligibility checks with the worksheet. Before staging any roster or leaving the generator, report the original list number, field and supported range in the selected language. No name or score in the notice. Added short, field-specific hints in all 18 languages, also used for worksheet corrections.
- New negative fixture first reproduced the invalid navigation. Chrome checked all 18 languages, 36 bad transfers with no writes or navigation, unchanged input/results and enabled exports, and 18 accepted transfers at 300 characters and ±1,000,000. Rechecked 36 worksheet errors and successful corrections with undo. Template check caught stylesheet order after an isolated refresh; restored the original order and confirmed build-search-pages --check, SEO (1027 HTML), git diff --check and KO/EN/AR smoke. No change to limits or original export eligibility. Release pending.

### 2027-01-01 · Preserve a pasted draft when trying the balance example
- At 360px, trying the sample erased the unapplied spreadsheet, reset its header checkbox and left no undo. Sample mode now keeps the sheet and header choice, including while locking, swapping or undoing. Only applying a valid import consumes the sheet.
- Expanded the existing explanation in 18 languages. With a 90-point player locked, swap 80/55 and then 70/65 to get both averages to 70. An initial browser expectation of a final 3.33 gap after the first swap was wrong; the live tool found the second pair. Covered both pairs and the locked player in check-balance. Chrome verified the full sequence, original draft, apply, blank score and real zero at rotating 320/390/768/1366 widths in 18 locales.
- Corrected the Korean suggestion that people with missing scores are randomly placed and replaced a generic paragraph in the other 17 articles. A worked 80, 60, blank example explains temporary imputation, explicit zero, the no-score fallback and the stricter existing-team worksheet. Browser confirmed 18/18 cases with the generator using 70 and preserving the blank on transfer. Release pending.

### 2027-01-01 · Missing score notices and Traditional Chinese labels
- Replaced ambiguous notices such as "1 participants" with count-safe explanations of the temporary score in all 18 languages. Matched the Korean fallback. Corrected Simplified Chinese in the zh-TW team navigation, live hints, result and copied labels. Check both static text and runtime messages and guard the versioned locale bundle.
- Chrome tested 72 assignments in 18 languages: all blank, explicit zero, one missing and two missing. Verified original blanks in 18 subsequent worksheet handoffs, all seven corrected zh-TW first-view strings, no leftover placeholders and no horizontal overflow. Team editor, clipboard, balance, draft, draw-start, local search, build-search-pages --check, SEO (1027 HTML) and git diff --check passed. Release pending.

### 2027-01-01 · Open a team-number wheel from the team-size calculator
- Before: choosing five teams still linked to the blank home wheel with instructions for four letters. The existing team-order example now follows the chosen 2–100 teams via the built-in #wheel-1-N range, showing the exact numbers before opening a new tab. No roster, membership, score or participant count goes in the link. Invalid counts and one-team plans remove the link. Kept the wheel’s existing manual auto-exclusion switch and documented it in all 18 languages.
- Added a failing default range assertion first. Chrome in 18 locales checked 2/4/5/8/12/100-team cases at 320–1366px, 90 invalid or single-team cases, correct language and roster in a separate tab without an opener, and original sheet intact. KO used the switch and three real spins with four teams, leaving exactly one. Guide, ticket (6000 ranges), partner, operations, ad placement, rebuild, SEO (1027 HTML), whitespace checks passed. Release pending.

### 2027-01-01 · Protect browser printing of a completed team list
- With the 12-person export preview open and scores off, browser Print produced three pages containing the raw roster, repeated controls and 17 occurrences of the test score suffix. The in-app print button had a separate path. Browser beforeprint now prepares the same full team list, with ratings and match scores only if explicitly selected in the currently open dialog. Closed dialogs cannot carry an opt-in into later prints. afterprint clears the temporary table.
- Chrome A4 output with scores off now has one page, 12 rows and zero test scores. Twelve PDFs covered KO/EN/AR before opening, in preview without and with scores, and after closing. EN included all 103 records on five pages. RTL text extraction split hyphenated IDs; verified unique IDs and visually confirmed the rendered Arabic page. Also checked 90 print-event cases in 18 locales, including the button route. Added a Node fixture that rejected the old print path. No physical printer or operating-system dialog test. Release pending.

### 2027-01-01 · Disambiguate names on team score entry
- Six namesakes produced six identical match inputs, accessible names and Excel review captions. Shared the balance checker's row labels through TeamPlan. Match fields, the result list and positional paste review use the original list number for repeated names. Canonically equivalent Unicode spellings are recognized without changing the original cells. Names wrap rather than hiding the suffix; raw records, workbook names, IDs and scoring rules stay intact.
- Added tests for composed and decomposed text, a literal suffix collision and reordered players. Chrome 18 locales checked six namesakes each, rejected an ambiguous two-column paste, reviewed and applied a three-score column, swapped members, compared all 108 raw preview rows and transferred to the balance checker. No horizontal overflow at the sampled 320/390/768/1366 widths. Release pending.

### 2027-01-01 · Paste a team workbook back into the balance worksheet
- A three-column export with numeric names silently mapped list numbers to names and the name 007 to a rating of 7. A five-column export was rejected. Recognize the generator’s own header in any of the 18 locales and keep the original row IDs, literal names and optional ratings. Match scores never count as ratings or locks. Repeated or invalid positions report the row and retain the source and previous teams. Ordinary headerless team/name/score/lock imports are unchanged.
- Gave the header-row instructions and number error in every language. Added a failing fixture first, now passing 108 header variations (3/4/5 columns, header skip on/off, 18 languages). Chrome captured 36 generated Excel files in memory, verified ZIP integrity and parsed worksheet cells. All 54 TSV reimports into the live local form passed (18 unscored, 18 rated, 18 other-language headers); another 18 duplicate-ID cases preserved drafts and teams. No native Excel instance or real data used.
- Team editor, clipboard, 1540 swap plans, scoreboard, guide exercises, drafts, draw entry, rebuild, SEO (1027 HTML) and diff checks passed. Pre-release production team-editor.js?v=c8ff71283a still matched 714ecd7dc and had no browser print guard. Release pending.

### 2027-01-01 · Read the site's own translated spreadsheet labels
- Before: the generator dropped ratings from Japanese, Spanish and Russian team exports (six variants). German and Russian examples lost scores, and Turkish İsim became an extra participant. Added the four missing score labels and folded the Turkish dotted I only in header matching. Participant spellings are unchanged.
- New tests cover 72 example, team and balance sheet variants, including scoreless exports, leading-zero names and real zeros. Chrome pasted the on-page example plus both exported header formats in 18 locales (54 runs), then checked the team preview against the source names and ratings. Match scores and lock columns stayed separate. Editor, balance and clipboard tests passed. Release pending.

### 2027-01-01 · Keep drafts off paper and separate repeated claim codes
- Chrome print-to-PDF included raw unapplied spreadsheet values on the team, balance and winner-record pages. Scoped print rules now omit these inputs. The same three KO PDFs no longer contain any synthetic name, code or score markers.
- Loading sample winners while typing or pasting erased the draft and its header choice, even after Undo. Disable the sample while text is present. On a rejected import, keep the spreadsheet, describe the error to assistive technology and focus the field. Mark duplicate codes by their original ledger row so prize, status and delete controls can be distinguished even within one draw.
- Local Chrome in 18 languages checked sample and undo, disabled sample guard, invalid paste and correction, 162 distinct controls across repeated and unique codes, and 18 filtered print sheets showing only the chosen record with the draft intact. Record CLI (324 language pairs, 5184 wheel import paths), guide, team and whitespace checks passed. Release pending.

### 2027-01-01 · What changes after a repeated name wins
- The fairness guide explained A's first spin in A, A, B, C but did not show the second spin. Added a folded example in all 18 locales using the live remove-one and remove-all labels. The three remaining lists give 50%, about 33.3% or 0% for A next. No changes to draws, lists or tracking.
- Verified the three actual KO wheel outcomes after A won in Chrome, including automatic exclusion and removing both A tickets. The new guide assertion first failed on the absent table. The keyboard and calculator checks covered all 18 pages and 54 layouts (320/768/1366px). Improved Korean wrapping after reviewing the 320px capture and checked 27 layouts again. Release pending.

### 2027-01-01 · Keep Turkish and Arabic percentage cells in team scores
- Reproduced with Chrome's localized 80%, 0%, 12.5% and −12.25%. Both languages lost all four scores in team preview and rejected row one in the balance sheet. The shared parser now accepts the Turkish leading percent sign after a sign, and Arabic direction marks around a percent suffix. This still uses the displayed points and leaves the decimal-point convention unchanged.
- The new CLI fixture failed on Arabic 0% before the fix. Added 108 localized formatted cells and malformed cases including embedded direction marks and doubled percent signs. Chrome read 144 ratings in 18 languages across both tools and rejected 18 invalid pastes without losing the draft or an existing team lock. No real worksheet or account data. Release pending.

### 2027-01-01 · Reopen saved team balance sheets with their locks
- All 18 languages rejected their own four-column balance file as an invalid score on row 1 unless the header skip box was checked. The balance sheet now recognizes an exact localized team/name/score/lock heading on its own or across languages. Kept the team generator's separate column order and the manual header option. The paste hint explains which file keeps locks and which file omits match results.
- Added a regression that initially failed on the KO header and tests for literal names, malformed lock values and original row numbers. In isolated Chrome, generated 18 Excel workbooks with a locked player, a swap and two namesakes, checked ZIP integrity and worksheet cells, then pasted the cells back via 36 local and cross-language imports. All 36 follow-up swaps and undos kept the lock and identities. All 18 invalid imports preserved the current teams and input and focused the error. 320 to 1366px. No native Excel session. Release pending.

### 2027-01-01 · Undo an Excel paste without losing the source cells
- At 320px the first balance paste had no undo, and the winner ledger erased the original 55 characters and header choice on undo. Keyboard focus landed on the document body on both add and undo. Balance and ledger now restore the input, header choice and previous rows together. An intervening draft takes priority. The one-step paste backup stays in the current page's memory, separate from language transfers and exports.
- Winner entry now focuses the first new row after the input closes. Tab reaches that row's prize without forcing a mobile keyboard open. In Chrome across 18 languages and four sampled widths, checked 36 first pastes, 36 replacements, 36 newer drafts, 36 next edits, 36 checks for the ignored header in browser storage and 18 keyboard paths. Restored the original 55/54 characters in the two KO examples. Release pending.

### 2027-01-01 · Keep the full prize status visible
- Nine locales had a selected status wider than the filter in 16 of 162 Chrome layout checks. On Italian at 481px only “Nessuna ris…” fit a 120px column. Let the existing grid reserve the select's intrinsic width (165px in this case), keeping the single-column phone layout.
- Verified 18 languages at 320/481/540/755/756/768/820/1024/1366px. No shortfall for any status, row selector or search hint, and no document overflow. Release pending.

### 2027-01-01 · Point out mistyped ratings before team assignment
- A two-column paste with “8O” and one intentionally empty cell counted two missing scores without identifying the typo. A recognized score heading now triggers a localized warning for nonempty, nonnumeric ratings. Both the form and the result identify the first affected list positions, never echoing raw input. Correcting the cell clears the warning. The mean used for team formation and blank export fields are unchanged.
- Added a failing parser fixture for reordered blocks, empty names, accepted zeros, plain name grids and wheel transfers. In Chrome all 18 languages flagged position 2, showed the same result notice, left both missing values blank in Excel preview, and cleared the warning on correction. Checked four invalid cells, names-only input and mobile fit. Release pending.

### 2027-01-01 · Preflight the localized wheel and clipboard release
- A full rehearsal caught a stop at check-wheel-library.js for /number-wheel/. The old assertion searched for an uninterrupted string even after the numeric range gained a left-to-right bdi. The gate now checks one exact escaped paragraph including the range markup and still requires the probability heading. No change to workflow, publishing or page code.
- Evaluated the same assertion against 36 real examples and 144 rejected in-memory mutations (missing, duplicated, script-only examples, incorrect direction or changed numbers). Library checks passed for 126 wheels, 504 sets and 18 widgets. Invite, weighted invite, social preview, preset and ad placement checks passed. No push was attempted during rehearsal.
- Chrome combined a synthetic paste error, restoration by Ctrl+Z or the undo button, rating and match-score preview, and private printing in all 18 locales. All 216 preview rows returned with the scores intact and 216 print rows had no scores. Localized page, build consistency, guide, team, record, format and QR checks passed. No new URLs, advertising services or analytics changes.

### 2027-01-01 · Draw several sets from the existing number picker
- Added a shortcut and a self-contained number form to all 18 /luckydraw/ pages. The 6/45 and classroom examples use the shared ticket pool and random index. The pool resets for independent sets or runs once across the whole draw. Missing numbers accept spreadsheet rows, tabs and ranges. A failed validation returns focus to the affected input and retains the last successful draw.
- Home links and localized descriptions now surface the task at the existing URLs. Kept titles, canonical URLs, ad placement, the original draw history and the main wheel unchanged. Reused the existing payload-free tool_start and tool_result signals for a valid draw, with the same first-event-per-document limit. No extra tag, list or range is passed to analytics.
- Added scripts/check-number-sets.js for small-pool enumeration, choice limits, local digits, invalid ranges, negatives, link targets and localized markup. Checked 72 focus cases across 18 locales in Chrome, a multiline exclusion with 25 remaining numbers, and the distinct numbering direction in Arabic. Compared all 18 Excel exports with the rendered rows by reading the generated spreadsheet XML and checking ZIP integrity. Clipboard tests used a stub for success and denial.

### 2027-01-01 · Start a food or party wheel from the tool guide
- Added four public presets to each localized tool guide, with a home shortcut, candidate counts and two genuine examples from each list. Presets open independently with no opener or visitor data. No new indexable paths or duplicate catalogs.
- The guide checks compare links and preview text with the target data. Chrome opened all 72 links and verified the resulting rosters against each preset. The 18 classroom guides reference the same updated guide stylesheet.

### 2027-01-01 · Match home wheel and dice landing pages to the tasks they support
- Kept the localized wheel headings and URLs. Set the home search and share text after specialty pages are built so Excel import, prize quantities and result exports are described only where supported. Synchronized the six runtime title/description fields with the static head. Preserved titles that already matched the search task.
- Added a worked example for a sum of 10 or more on two dice. Keyboard-accessible controls compare exactly 7, at least 10 and exactly 12 using the existing probability worksheet. The roll count changes only if the visitor explicitly applies it. No changes to draw selection, analytics, ads or stored lists.
- Verified 36 localized pages and 54 worksheet selections in isolated Chrome, including Arabic and narrow screens. Completed a wheel spin and dice roll in Korean, English and Arabic. Compared 36 original H1s, canonicals and language alternates and changed only their corresponding sitemap dates. Added checks for dice example markup and localized metadata. Search performance remains unmeasured after rollout.

## 2027-01-01 — Name and lunch wheels, mobile paste, separate classroom schedules

- Localized the 12-name home example and the shortcut to the 12-item lunch wheel. The existing guide can load the same sample without replacing a list or exclusions. It puts the wheel first for eligible single-winner lists and moves focus to the next action. Compact embeds and specialist demos retain their original samples.
- Improved small-screen clipboard hints, library and customization hit areas without adding home fields. Kept the three-column desktop layout and the existing drawing engine.
- Added previewable cleaning, lunch rotation and exam supervision presets to classroom-jobs only. Invalid group sizes cannot generate a partial lunch schedule. Undo and manual edits remain available.
- Verified local Chrome across 18 locales for sample, menu, handoff and duty flows plus Korean synthetic spreadsheet paste and draw. Checked localized builds, sitemap references, chooser plans and schedule invariants.
- The release check now verifies the exact 12-name home list including its original eight entries, and independently checks the compact eight-name list against its existing source on widgets and specialist pages.

## 2027-01-01 — Home wheel controls and list instructions

- Omit the repeated subtitle from the home screen. Use one localized row-format hint for the visible list and its accessible description. The paste button still names Excel. Preserve the purpose-specific guidance on standalone wheels, empty results, errors and draw settings.
- Align the main compact actions to a 44px minimum target, with shared action color, press and keyboard focus states. A 16px outer radius and half-size field corners suit the wide gutters. Enable squircle corners only when supported.
- Checked all 18 home languages at 320, 390, 768, 1024 and 1366px, with mirrored layout checks in Arabic. Tested keyboard sample entry, repeated names, spin results, library and lunch wheel in Korean, English and Arabic. A synthetic two-column sheet preserved two tickets for Alpha and one for Beta after resizing.

## 2027-01-01 — Tool workspaces and worked examples
- Simplified first-use controls on 29 draw and planning tools in 18 locales. Hide empty team counters and the idle coin prompt, keeping results, errors, spreadsheet actions and print layouts. No changes to the home wheel or ad placements.
- Generate one localized comparison per tool in static HTML before the existing guide. Examples use fixed inputs, never roster data. Keep the coin and dice stylesheet order stable during regeneration.
- Verified 522 pages with `node scripts/check-tool-comparisons.js`, including mathematical cases, locale coverage, stable markup and asset versions. Checked 87 Chrome layouts at 320, 390 and 1366 px plus tablet flows with synthetic inputs.

## 2027-01-01 — Tool advertising boundaries and editorial review
- Excluded the game directory from ads, marked local QA fixtures noindex and blocked script loading without a usable guide slot or when GPC is active. Updated advertising disclosures in 18 languages.
- Replaced repetitive material on 126 specialty wheels with targeted examples, corrected exact percentage notation and added coverage for arithmetic, contrast, placement and privacy.
- [Scope, checks, policy references and remaining account-side checks](PUBLISHER_REVIEW_2027-01-01.md).

## 2027-01-01 — Header navigation and public link feedback
- Close each menu when focus leaves its controls. On narrow screens keep the focused tab visible across resizes. Give the header actions, language choices and share dialog controls 44px targets.
- Keep the close button reachable and reveal copy feedback inside the dialog. Preserve the selected URL for manual copying and give expanded embed code the full width on short screens.
- Accept the two templates that interpolate the versioned language loader. Continue checking the concrete asset URL on every rendered page. Four invalid fixtures failed as expected.
- Checked 65 responsive layouts and 18 localized keyboard and share flows in Chrome. Decoded 18 on-screen QR images with synthetic names in the editor. The public links contained only their canonical page URLs.

## 2027-01-02 — Number draw probability example
- Connect the existing three-winner comparison to the ticket calculator with a fixed 30-person example in 18 languages. Compare the chance of winning at least once with and without replacement. No roster or history travels with the link.
- Checked the math, localized links and example reset in all 18 locales with synthetic data and Chrome.

## 2027-01-02 — Comparing two and three dice
- Added a localized three-dice exercise for exactly 10 and at least 10 to the existing distribution calculator. The live dice count is unchanged until the user applies it. Checked 90 example clicks in 18 languages at 320px.

## 2027-01-02 — Direct meal wheel choices
- Group lunch, dinner and all meals under the localized food wheel heading below the home tool. Use the same public presets as the wheel in separate tabs, keeping the active roster intact. Verified all 54 destinations and 18 mobile launches with synthetic rosters.

## 2027-01-02 — Consistent name wheel example
- Start the chooser with 12 entries to match the localized 12-name tutorial and sample. Show the single-winner fraction next to the home guide link, independently of live user data. Checked 18 localized launches and edits from one to three winners.

## 2027-01-02 — Batch draw context
- Keep the eligible number count and cross-row repetition rule with the completed batch, including print and keyboard descriptions. Tested exclusions, switching presets, and an invalid next draw in 18 locales.

- Hide the 6/45 tutorial on printouts so it cannot be mistaken for the current batch rules. Omit the unused batch panel on print in browsers with :has support. Checked screen and print styles in 18 languages.

## 2027-01-02 — Numerical example for missing entries
- Replaced the generic tool comparison introduction with an example using the live chooser controls. Excluding numbers 4 and 8 leaves 10 of 12 eligible. Three winners give each remaining entry a 30% chance. Verified exclusion and restoration in all 18 languages.

- 2027-01-02 · Multi-row draw exclusions now identify an out-of-range number or reversed interval in the error message. Other pasted cells stay out of the message. Checked recovery across 18 locales.

- 2027-01-02 · Replaced generic tool advice with a uniform 2–12 draw versus two dice. Linked the worked example to the local calculator and verified 7 and 12 across 18 languages.

- 2027-01-02 · Corrected the tool chooser’s duplicate-name advice. Explain first-spin odds with duplicate entries on and off, plus separate IDs for namesakes. Matched all three cases to the wheel in 18 locales.

- 2027-01-02 · Made the range and Excel mode buttons at least 44px tall and equal in height when a translated label wraps. Checked both directions in all 18 languages at 320px.

- 2027-01-02 · Number draw’s 101–150 example now opens the chooser with the 48 eligible tickets, leaving out 120 and 135. Verified the 3/48 calculation and transfer back to number draw in 18 languages.

- 2027-01-02 · Open the wheel and number draw probability examples in separate tabs. Localized accessible names announce the new tab. Verified unsaved results and rosters survive all 54 example visits.

- 2027-01-02 · The shared probability chart now takes one Tab stop instead of up to 61 on dice and 21 on coins. Arrow keys and Home/End move focus without recalculating. Enter or Space selects a value.

- 2027-01-02 · Increased the touch targets for pasting, editing and following examples in the tool chooser and odds calculator. Checked 396 visible controls and links across 18 locales at 320px.

- 2027-01-02 · Replaced a generic fair draw introduction with the minimum draws for a 50% chance when holding one of 30 tickets. Compared the 15th, 20th and 21st draws in each locale against the interactive calculator.

- 2027-01-02 · The chooser explains why its wheel option disappears for multiple winners or over 60 eligible entries. Removed the redundant hint when the wheel button is visible. The wheel itself and its limits are unchanged.

- 2027-01-02 · Added 36 localized share previews for the chooser and fair-draw guides using public headings and fixed illustrations only. The existing offline renderer accepts --guides. Checked preview metadata, dimensions and unique URLs.

- 2027-01-02 · Kept Chinese wheel and probability terms together in four guide previews. Added a duplicate-image check and confirmed it rejects a simulated wrong-language image.

- 2027-01-02 · Home now offers to save a loaded sample and no longer offers to save a separators-only input. Use the wheel’s existing entry state without reading the roster. Confirmed named lists can still be reopened.

- 2027-01-02 · The chooser and number draw ticket dialog no longer repeat arbitrary pasted text in exclusion errors. Preserve the offending numeric range and leave the original input editable. Tested 36 localized correction paths.

- 2027-01-02 · If the ticket script fails to load, the chooser still opens its 48-ticket example. Disable affected actions with a localized recovery message instead of ignoring exclusions or silently failing. Tested blocked and restored scripts.

- 2027-01-02 · Multi-row results now retain the original range and show the number excluded, even when both endpoints were skipped. Verified the screen and print summaries and matched 540 exported Excel cells to the visible rows.

- 2027-01-02 · When a keyboard quick draw leaves too few tickets to repeat, move focus to the explanation. Tab reaches the count adjustment. Never auto-focus reset. Tested 18 locales and confirmed pointer behavior is unchanged.

- 2027-01-02 · Restore keyboard focus after animated number draws when disabling the trigger dropped focus. Keep manual focus changes intact. Confirmed repeat, refocus and exhaustion at three viewport widths plus quick draw in all 18 locales.

- 2027-01-02 · Associate duplicate-entry errors with the chooser roster while invalid and clear them on correction. Checked 18 locales and both tool handoffs with spaces, punctuation and padded numbers.

- 2027-01-02 · Keep keyboard users on Roll after the animation unlocks the button, including when arriving from the 3d6 calculator. Preserve manual focus changes and pointer behavior. Checked all 18 locales with reduced motion plus 320px and 1280px with animation.

- 2027-01-02 · Clarify beside observed dice counts that rolls with held dice are excluded. Tested holds, release, independent 2d6/3d6 samples and label fit across 18 locales. Coin calculator unchanged.

- 2027-01-02 · Update lastmod for five substantive routes across 18 locales. Source the existing chooser update dates from the editorial calendar. Confirmed exactly 90 lastmod-only sitemap changes and preserved all URLs and translations.

- 2027-01-02 · Distinguish cumulative chance through 20 or 21 draws from the chance on a single draw in the Korean and English examples. Checked 108 localized example entries and 72 rendered HTML files for placeholder errors.
