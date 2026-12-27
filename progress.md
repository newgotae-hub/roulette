Original prompt: Build more random games with real physics, surprise turns and results recorded in actual finish order. Support Excel paste, 18 locales and deployment.

## Mountain marble race

- Integrate a scrolling snow course into the existing party shell. Reuse its 120 Hz disk engine, replay seed, language picker and spreadsheet input. The order comes only from crossings. Tracking a player changes the camera only.
- Check rates of completion, overtakes, solid contacts, timing, replay, long names, small screens, translation coverage and live assets. Keep test rosters synthetic.

- Tested several gate spacings on equal start seeds and adjusted the slope and pinch points. Built a procedural course with ice, moving snowballs, a tracking camera and a podium. The finish uses interpolated intersections with the finish line.

- Added the course to all localized menus, direct links, split-time exercises, public QR handouts and analytics allowlists. The single-canvas game keeps its existing text and time-step APIs. A camera choice changes only the view.
- Tested 200 starts and 4,640 arrivals with 15 further replays while changing the camera. Inspected desktop and mobile screenshots and fixed launch label overlap, large starting grids and six-tab wrapping. Compared browser XLSX and CSV downloads and checked the handoff to presentation order.
- For future course edits, run node scripts/check-marble.js --wide and node scripts/check-party-report.js. Verify both the game hub and the direct race page with long names and a narrow viewport.

## Dice matches

- Kept free rolls as the default. Added a first-to-2/3/5 scoreboard and two-cell team paste on the same dice page. The existing GLB animation displays the random roll. Scores use the finalized roll event.
- All 18 languages use the same roll controller and serve their own text. A simple pip renderer keeps rolls usable if the remote viewer is slow. Verified both renderers, mobile Arabic and long names, keyboard control, score reset and CSV/XLSX results.
- Run node scripts/check-dice-series.js and node scripts/check-outcomes.js for rule changes. Verify on a narrow screen with the viewer unavailable as well as in normal 3D mode.

## Lightweight coin and dice motion

- Measured mobile and desktop startup in the local browser. The original pages request the viewer and the 3.44 MB coin or 1.49 MB die immediately. Preserve both existing detailed models as a choice, make the board usable without waiting for them and keep the same draw and score events.
- Check the face shown after each toss, switch models without changing the result, verify keyboard focus, blocked viewer, motion reduction, 18 languages and narrow screens. Keep player data out of analytics and diagnostics.

- Finished both local boards with optional detailed 3D themes. The 18-language loopback runs covered 504 layouts (seven sizes before and after use), 137 plays, 1,086 individual objects, 144 paste cases, 18 coin undo checks and 18 completed dice matches. Checked the non-default models in the browser. A separate local fixture exercised interrupted loading, missing models and changing reduced motion in 14 checks. The local-only advanceTime and render_game_to_text hooks are gated to the loopback QA mode.
- The wheel ran in 216 language / viewport combinations with a complete draw, removal and undo in each language. Localized status, focus order, Excel and CSV export labels and roster transfer were checked alongside 108 automated axe scans of the three tools. Run node scripts/check-chance-stage.js, node scripts/check-dice-series.js, node scripts/check-outcomes.js, node scripts/check-wheel-actions.js, node scripts/check-wheel-file.js and node scripts/check-drafts.js when modifying these flows.
