# Rift Riot change list

The current pass covers the controls, animation, combat and stage requests. Checked items have an implementation and a verification pass.

- [x] PlayStation 4 prompts. Show real button shapes in menus, moves, combos and training. Include automatic, Xbox and keyboard options and remember the selection.
- [x] Jump camera. Separate the skyline's horizontal motion from the lens correction at a wall. Align the deck with the fighters and verify the edges of all eight stages.
- [x] Revisit idle timing in motion. Keep distinct silhouettes, planted feet and small gestures, with a cadence between the first two passes.
- [x] Fix the slanted portrait crop for every fighter on both team selections.
- [x] Fix forward and backward travel. Check starts, stops, reversals, planted feet and footstep sounds.
- [x] Make each fighter extraordinary, including the humans, with a visible power of their own across fights, portraits, menus and cover art.
- [x] Give each fighter distinctive movement, attacks, specials, team utility and combo routes.
- [x] Study the local fight catalog. Separate grounded super jumps from midair actions, tune launchers and expand team mechanics and the guide.
- [x] Animate the moving objects on each stage, especially the swimming creatures.
- [x] Give the Moonfall companion independent movement and proper footing.
- [x] Try one switchable GPU stage. Compare the same scene side by side, check performance and provide a fallback.
- [x] Verify the offline build and both render paths. Preserve the video archive and add numbered recordings with music.
- [x] Assist entry and exit. Bring partners in from outside the live viewport on either side and test wall positions and high jumps.
- [x] Team hyper. Launch the actual signature attack of each fighter with its own timing, range, contact, effects, and sound.
- [x] Pixel-art special effects. Make projectiles, trails, impact effects, beams, magic and supers match the sprite resolution and stepped palettes.

## Full Spectrum verification

- [Combat and movement](tests/movement.test.cjs) check jumps, air options, medium strikes, movement distance, reversals, tags and counters.
- [Team tests](tests/partners.test.cjs) cover 336 lineups up close, 1,344 lineup and wall combinations, missing partners, range and offscreen entries.
- [Pixel checks](tools/pixelcheck.cjs) review 640 unique cels, the 96 rendered facing and move combinations and live display scaling at five window widths.
- [Stage checks](tools/worldcheck.cjs) and [Orbit Break tests](tools/orbitcheck.cjs) cover the stage timelines, both rendering modes, context loss and recovery. The measured median on an M1 in Chrome 158 for the 720p standalone benchmark was 0.666 ms per frame for Canvas and 0.923 ms for WebGL 2.
- [Simulated controller and touch checks](tools/devices.cjs) cover both players and a virtual DualShock 4. Physical pad testing remains unverified.
- [Full Spectrum replay](tests/spectrum.test.cjs) and [archive checks](tools/archivecheck.cjs) verify hit sequences, a CPU knockout, chapters and synchronized version comparisons.
