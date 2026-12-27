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
