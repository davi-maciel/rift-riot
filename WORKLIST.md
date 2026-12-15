# Rift Riot change list

The current pass covers the controls, animation, combat and stage requests. Checked items have an implementation and a verification pass.

## Stage transitions

- [x] Measure adjacent frames in every arena and check how hits and early knockouts change the timing.
- [x] Ease combat-driven acceleration and keep chapter cues, visitors, parallax, deck alignment and match timing intact.
- [x] Give each location a continuous path between its four chapters. Check moving objects, lighting and reflections at each handoff.
- [x] Inspect the changes in motion at both walls and in reduced motion. Check the WebGL and vector paths and record a separate numbered reel.
- [x] Correct repeated frames at 60 Hz, prepare intro and knockout lettering in advance and postpone increases in scenery resolution during crossings.
- [x] Check near-simultaneous knockout and finale cues, repeated visitors and late loops. Verify the offline build and publish the comparison.

## Eight 3D stages

- [x] Make WebGL 2 the default for all eight arenas. Remove pixel images from the stages, vehicles, animals, platforms and stage previews. Preserve the original videos and v09 comparison.
- [x] Rebuild Sunset Line, Moonfall, Neon Ward and Titan Falls with animated geometry, weather and individual finales.
- [x] Rebuild Cloud Express, Hadal Lift, Furnace Rush and Orbit Break with moving platforms, articulated creatures and vehicles, and journeys in depth.
- [x] Keep all eight discoveries, combat-driven transitions, reduced motion, parallax, wall and jump framing, and the existing pixel-art fighters and moves.
- [x] Check every chapter and visitor in motion. Verify the native game, offline package, controller prompts, context fallback and browser performance.
- [x] Record and publish a new numbered tour with the game music and a gallery of all eight stages.

## Lighting experiment

- [x] Save a playable baseline of the 3D stage rebuild for direct comparisons.
- [x] Design distinct moving light sources, atmospheric scattering, shadows and reflections for each location.
- [x] Connect the light on the fighters and floor to the environment, hit flashes, projectiles and supers. Preserve the pixel grid and hard edges.
- [x] Compare matched moments before and after, check combat visibility, motion settings and GPU cost, then publish a separately numbered recording.

## In Transit verification

- [Compare the stages](demos/transit.html#orbit-break/jump-gate) or switch on [Fight view](demos/transit.html#cloud-express/through-the-clouds/fight) with **V** or **L3**. The two sides share the same 1,233 input changes and match camera in Fight view.
- All 103 tests passed. Checks cover rounded display timing, speed changes after hits, late knockouts and every visible fighter’s pose, position and health in the [9,135 frames of the eight recorded fights](docs/transition-reel.json).
- Ran two minutes in every arena with five visitor calls, then repeated the run in reduced motion. Checked the 115,216 frames for sudden changes and inspected the busiest moments at both settings.
- Timed [48 live fights at three display sizes](STAGES.md#transition-performance). Checked all four chapters of each fight, including both orders of arena selection. Confirmed matching pixels after the GPU reduces scenery resolution.
- Checked [11,536 frames per version](docs/transition-timings.json), the WebGL and vector paths, both camera limits, 96 visitor entrances and exits, 72 sound cues, all 32 chapter buttons and restoration of both graphics contexts. Controller checks used a simulated PS4 pad.
- [In Transit](demos/Rift%20Riot%20v12%20-%20In%20Transit.mp4) runs for 152.25 seconds at 720p60 with stereo music and stage effects. The full decode and all twelve [SHA-256 checks](demos/SHA256SUMS) passed.

## Afterglow verification

- Inspect [all eight matched pairs](docs/afterglow.webp) or move a lamp in [Light Lab](demos/lighting.html). The paused game and Stage Tour offer the same Base, Cinema and Split views.
- All 91 automated tests passed. They include the four chapters of each stage, reduced motion, light positions throughout the replay and repeatable seeking. The [browser checks](tools/lightcheck.cjs) also compare the two halves of Split against full frames, check for changes to the match and verify flat, aligned fighter pixels at two different scenery resolutions.
- Tested offline, over HTTP, with and without floating-point render targets, and with a blocked sprite upload. The controller checks use a simulated standard gamepad. See the [M1 frame timings](STAGES.md#lighting-performance).
- [Afterglow](demos/Rift%20Riot%20v11%20-%20Afterglow.mp4) contains 5,577 frames and a stereo mix of the eight arenas. The full decode and all eleven [SHA-256 checks](demos/SHA256SUMS) passed.

## World Tour verification

- The [procedural stage tests](tests/stages.test.cjs) check finite geometry, all four phases, visitors, camera movement, repeatable animation and isolation from match state.
- The [browser tests](tools/worldcheck.cjs) passed on source and portable versions. In Chrome 158 with an Apple M1, the opening and ending samples on each stage reached 60 frames per second at 720p. Recovery from an interrupted WebGL context and blocked-WebGL fallback passed as well.
- [World Tour](demos/Rift%20Riot%20v10%20-%20World%20Tour.mp4) has eight musical chapters and 5,577 frames. Decoding the entire file and checking all ten original SHA-256 entries passed.

## Earlier requests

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
- [x] Distinguish all 32 specials in motion. Animate the catch and release of a throw, show each teleport's departure and give the two void spells different silhouettes.
- [x] Add a playable move viewer with real inputs, team previews, pause, replay and single-frame controls for keyboard, controller and touch.
- [x] Publish Pixel Parade as a separate v07 recording. Include a chapter and a loop control for each special and preserve v01 through v06.
- [x] Capture the full Orbit Break comparison as v08, with [two synchronized views](tools/comparison.cjs), six chapter controls and an [input replay test](tests/comparison.test.cjs). Verify the complete movie and all eight checksums.
- [x] Match Canvas 2D and WebGL 2 at the display resolution. Check each canvas in the live game and each half of the replay.
- [x] Use the same high-detail gate, fleet, meteor belt and platform in both Orbit Break versions. Finish the lighting, animation, transitions and depth in all four scenes.
- [x] Compare the two renderers in motion and at full resolution. Time identical gameplay, check reduced motion and context recovery, and publish a separate v09 without changing the earlier films.

## Orbital Velocity verification

- [Six full-resolution pairs](docs/orbital-velocity.webp) cover the four destinations, the super jump and the seven-hit air chase. [Replay tests](tests/comparison.test.cjs) check deterministic seeking, light paths and matching projections with camera shake, zoom and reduced motion.
- [The live player](demos/orbit.html) compares two native game renders. [Browser checks](tools/viewcheck.cjs) cover 720p, 1080p and 1440p, scene looping, voting through swaps, audio, touch, simulated DualShock inputs and the warning when WebGL is missing.
- [The timing harness](tools/orbitcheck.cjs) checks the real GL dimensions, renderer changes, blocked WebGL and context loss and restoration. [Measurements](STAGES.md#timing-the-two-renderers) separate batch cost from browser playback.
- Pinned the decoded gate artwork after the first run showed a stall. The two following 1440p playback checks covered 4,638 frames per renderer, with no callback intervals above 25 ms. [Stage coverage](tools/worldcheck.cjs) passed on all eight arenas and detected a deliberately exposed sample in a separate test.
- [v09](demos/Rift%20Riot%20v09%20-%20Orbital%20Velocity%20%28Canvas%20vs%20WebGL%29.mp4) decoded through frame 2,319 with 48 kHz stereo sound and six chapters. All 92 game audio events matched v08. All nine archived MP4 checksums passed. [Archive tests](tools/archivecheck.cjs) cover chapter matching and looping between v09 and v08.

## Pixel Parade verification

- [Viewer tests](tests/preview.test.cjs) check all 56 examples, all 336 team orders and both sides of each throw. [Browser tests](tools/smoke.cjs) confirm that a preview leaves a paused fight and training progress unchanged.
- [Pixel checks](tools/pixelcheck.cjs) isolate each special from the fighters and background and compare all 32 effects. They also check the visible outlines of the fighters against the guide controls.
- [Recording tests](tests/parade.test.cjs) check the half-speed windows against actual contact frames. [Archive tests](tools/archivecheck.cjs) cover chapter selection, single-move loops and shared arena starts across v06 and v07.
- The standalone M1 benchmark in Chrome 158 measured medians of 0.685 ms for Canvas and 0.917 ms for WebGL 2 per frame in 720p batches. The GPU option adds depth on Orbit Break. The timing gives no reason to replace the other stages. [Measurement method](STAGES.md#orbit-break-in-webgl-2).

## Full Spectrum verification

- [Combat and movement](tests/movement.test.cjs) check jumps, air options, medium strikes, movement distance, reversals, tags and counters.
- [Team tests](tests/partners.test.cjs) cover 336 lineups up close, 1,344 lineup and wall combinations, missing partners, range and offscreen entries.
- [Pixel checks](tools/pixelcheck.cjs) review 640 unique cels, the 96 rendered facing and move combinations and live display scaling at five window widths.
- [Stage checks](tools/worldcheck.cjs) and [Orbit Break tests](tools/orbitcheck.cjs) cover the stage timelines, both rendering modes, context loss and recovery. The measured median on an M1 in Chrome 158 for the 720p standalone benchmark was 0.666 ms per frame for Canvas and 0.923 ms for WebGL 2.
- [Simulated controller and touch checks](tools/devices.cjs) cover both players and a virtual DualShock 4. Physical pad testing remains unverified.
- [Full Spectrum replay](tests/spectrum.test.cjs) and [archive checks](tools/archivecheck.cjs) verify hit sequences, a CPU knockout, chapters and synchronized version comparisons.
