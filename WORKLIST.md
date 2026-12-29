# Rift Riot change list

The current pass covers the controls, animation, combat and stage requests. Checked items have an implementation and a verification pass.

## Rivals · v21 and Follow Through · v20

- [x] [Measure the animation](docs/animation-study.md) using the local fight catalog, recordings and public timing tables. Separate unique drawings, consecutive holds, movement and hit stop.
- [x] Build [336 new cels per fighter](art/motion) and direct eight individual performances across jumps, movement, defense, attacks, character techniques, throws, assists, entrance, victory, stance and title drills.
- [x] Align the contact art with all 144 normal moves. Recheck the grab, guard-release and command-input transitions. Keep launched assists and recovering partners inside the camera.
- [x] Provide [672 synchronized clips](demos/motion.html) with isolated body art, a frame inspector, ghosts, keyboard and controller support. Include 547 opponent views and 27 intentional misses.
- [x] Compare all eight bodies in [Cast](demos/motion.html#kairo/jump/cast). Verify the drawings, pivots and scale of each column against solo playback, including the shorter clips and their end markers.
- [x] Put [Midnight](VOICES.md) on all 26 announcer cues and play a sound on deliberate menu exits.
- [x] Save [Follow Through](demos/index.html#v20) and [Rivals](demos/index.html#v21) as separate videos. Let the final call finish before the fade on v21. Decode both cuts and verify all 21 checksums and both archives.
- [x] Verify the portable build, network rollback against offline drawings and sounds, stage TV, camera, simulated controllers and mobile layouts.

## Run It Back · v19

- [x] Give each hosting browser a [reusable invitation](src/door.js). Keep the second seat open when someone leaves, support reopening and replacing the link, and check that a third player cannot enter.
- [x] Add a [player card](docs/rematch/record.webp), names entered by controller, keyboard or touch, confirmed results by opponent and an independent room score. Check a name change, reversed seats and an interrupted ninth fight.
- [x] Build the animated [invite screen](docs/rematch/invite.webp) and [Fight Room](docs/rematch/room.webp) with live previews, both teams and their assist roles. Let the host change time, starting meter and first-to target. Check the clock in all three Ward TV styles.
- [x] Require [agreement to pause](src/intermission.js), give each player independent controls, move previews and combos, then count down together. Put leaving behind a separate confirmation. Test repeated P, Esc, declined pauses and simultaneous requests.
- [x] Remove [street drift during super jumps](docs/rematch/ward-superjump.png) and test normal jumps, high jumps, side walls and return to the ground in every arena. Check 14,496 frames with the scenery clock held constant.
- [x] Play a full eight-stage set with [two browser players](tools/onlinecheck.cjs). Reproduce all 32,921 simulation ticks. Check a touch guest over a relay and a downloaded host against the web build during a signaling interruption.
- [x] Save [Run It Back](demos/index.html#v19) as a separate recording with five games, eleven chapter cues and stereo audio. Verify all 19 movie checksums.

## On Model · v18

- [x] Keep the scale consistent across all eight [title warm-ups](docs/first-bell.md#comparing-the-warm-ups). Recheck planted kicks, airborne tucks, landings, glove and boot effects and clearance from the menu.
- [x] Add [tests for repeated drawings and heel placement](tests/forms.test.cjs) and [browser checks for sudden changes in size and flight](tools/homecheck.cjs).
- [x] Record [On Model](demos/index.html#v18) with the original and updated routines on one clock. Decode all 3,976 frames, verify all 18 video checksums and check playback, chapter jumps and desktop and mobile layouts.

## First Bell · v17

- [x] Choreograph [eight warm-ups](docs/first-bell.md) around the title theme. Check all eight scenes, the first fight, immediate input, camera framing and a still option.
- [x] Simplify [shared selection](docs/first-bell/team-select.webp) for local and online versus. Keep independent cursors and use a moving 3D globe behind the roster.
- [x] Choose an [assist type](docs/first-bell/assist.webp) with every fighter. Check all 24 labels against attacks, undo, auto pick, simultaneous choices, custom CPU teams and online rematches.
- [x] Use Cinema throughout the game. Remove lighting controls and ignore older lighting preferences. Keep automatic recovery and the historical lighting comparison outside the game.
- [x] Show [PS4 prompts](docs/first-bell/ps4.webp) for recognized pads on startup and after connection. Check fresh browser profiles, sparse controller slots, switching devices and manual layouts with simulated input.
- [x] Rebuild [Super Neon](docs/first-bell/super-neon.webp) and both alternate channels around the [same street and fight](docs/first-bell/street.webp). Check 152 move variations and compare consecutive full-size pictures with the images sent to the WebGL screen.
- [x] Check 11,536 frames across eight arenas for sudden cuts and local flashes with [the transition test](tools/transitioncheck.cjs).
- [x] Record [First Bell](demos/index.html#v17) at 60 fps with stereo game audio and ten chapters. Decode all 5,184 frames, check all 17 video checksums and verify the offline and hosted replay layouts, including paired playback.
- [x] Run all 272 automated tests. Play an [online match and rematch](ONLINE.md#verification) over a relay with a Chrome host and WebKit touch guest.

## Showtime verification

- [Shared selection](docs/showtime/select.webp) lets both players navigate together. [Overlapping cursors](docs/showtime/same.webp) stay visible. The [online replay](demos/v16-inputs.json) records the outcome of a Chrome and WebKit test match after the armor fix.
- The [command list](docs/moves.md) covers seven specials and three solo hypers per fighter. [The move tests](tests/motions.test.cjs) feed the commands to the simulation from both sides.
- The [defense report](docs/defense.md) compares version 15 against 16. Repeated Cross won 859 of the 1,152 regular and 462 of the 768 irregular trials in v15. It won none in either set in v16.
- The [controller check](tools/controlcheck.cjs) exercises the [DualShock 4](docs/showtime/ps4.webp) and [Xbox](docs/showtime/xbox.webp) prompts, button highlights, test pulses, pause and unplug with virtual pads. Physical motor strength still needs a hands-on check.
- [Ward TV](demos/ward.html) shows three interpretations of a single fight. The [viewer check](tools/broadcastcheck.cjs) covers all 152 moves and strength variations, including assists. The [stage guide](STAGES.md) and [travel paths](docs/crossings.md) cover all eight arenas.
- [Pixel checks](tools/pixelcheck.cjs) cover 656 cels, 176 attack samples, 96 guide entries and 56 isolated special effects. The [audio checks](AUDIO.md) cover all 555 cues and the three-fighter mix.

## Special moves and arcade inputs

- [x] Study the local llm-fight motion library, move data and combo routes. Make motions and attack strengths the primary route to special moves and hypers.
- [x] Give each fighter seven distinct specials, plus useful strength variations. Teach the directions for each side, including motion shortcuts and meter requirements.
- [x] Verify the input buffer on keyboard, gamepad, touch and online. Test false positives, reversals, charge, jumps, cancels and training playback.

## Defense and difficulty

- [x] Reproduce repeated PS4 Cross against Master on the shipping build and check the gaps, pushback, stun, blocking, wakeup and punish windows.
- [x] Fix any true loops in the shared rules. Improve the CPU's defense against predictable strings without reading private inputs or bypassing combat rules.
- [x] Compare all eight leads, repeated normals, specials, both sides, corner routes and multiple timings against the baseline. Verify valid combos and difficulty progression.

## Character art, haptics and home

- [x] Restore Hadal Lift's depth readout. Use historical sea monster art and cephalopod anatomy for the Leviathan, with suckers on the underside of each connected arm.
- [x] Rebuild Neon Ward's TV with the exact on-stage animation, projectiles, partners and hits. Compare three original retro arcade treatments.
- [x] Compare the earlier 2D Titan Falls guardian with the current model. Restore the imposing silhouette, improve sculpting and correct the hand and thumb through the full arm movement.
- [x] Stagger Moonfall's leaping koi and check their paths over complete cycles to prevent midair intersections.
- [x] Check both of Nyx’s antennae in portraits, animation sheets and in play. Fix missing or ambiguous silhouettes.
- [x] Add controller haptics with per-seat feedback, a saved off switch and safe fallback for browsers without rumble.
- [x] Rebuild the button maps using the real DualShock 4 and Xbox layouts, with clear callouts for each button and control scheme.
- [x] Try moving, stage-inspired home backgrounds, check menu contrast and support reduced motion.

## Stage movement

Audit each crossing, including secondary traffic, for a path and rhythm that fit the subject. Preserve stage timing, parallax, the original animation rigs and reduced motion.

- [x] Sunset Line
- [x] Moonfall
- [x] Neon Ward
- [x] Titan Falls
- [x] Cloud Express
- [x] Hadal Lift
- [x] Retire Furnace Rush from gameplay. Build Midnight Masque with its own moving platform, canal crossing, bridge, opera house, mechanical peacock, lighting, score integration, discovery and tour. Keep the numbered movie archive intact.
- [x] Orbit Break

## Hypers and title

- [x] Remove the “3 on 3 / Tag Team Arcade” line from the home screen.
- [x] Give all eight fighters at least three distinct hypers with different uses, timing, attacks and counterplay.
- [x] Build large, fighter-specific pixel effects, including full-screen attacks. Preserve gameplay readability and reduced motion.
- [x] Trace current hyper sounds, give every move its own sound design and check the mix during team attacks.
- [x] Update controls, guide, previews, CPU choices, replays and online compatibility. Test each move on both sides of the arena.

## Shared team select

- [x] Put the eight fighters between two live previews. Show both cursors, overlapping highlights and both teams in pick order.
- [x] Let both local players browse, pick, fill and undo independently with keyboards, pads, mouse and touch.
- [x] Share hover changes and confirmed lineups online. Keep both players on selection until the last slot fills, including when editing.
- [x] Check simultaneous input, team changes, assist choices, online rematches and offline modes. Reproduce missed taps during network waits and verify the button prompts for both seats.
- [x] Publish the [browser game](https://davi-maciel.github.io/rift-riot/), [standalone build](Rift%20Riot.html), [Showtime replay](https://davi-maciel.github.io/rift-riot/demos/#v16) and [Ward TV comparison](https://davi-maciel.github.io/rift-riot/demos/ward.html).

## Online versus · v15

- [x] Check private, two-seat WebRTC rooms, full and invalid invites, direct connections and relayed data in isolated browsers.
- [x] Ship a [public browser entry point](https://davi-maciel.github.io/rift-riot/#online). Create a room from the game and share one invite link. Keep offline play independent.
- [x] Let each player draft their own team and assists with their normal keyboard, controller or touch controls. Confirm the arena and both players before the fight.
- [x] Keep combat responsive with rollback, packet recovery, state checks and a bounded wait for a lagging opponent.
- [x] Check round results, rematches, team changes, disconnects, stale invites and leaving the room.
- [x] Play through the deployed game with two browser sessions. Record a new numbered gameplay film on the rebuilt stages.

[Host a fight](https://davi-maciel.github.io/rift-riot/#online) · [Watch Link Up](https://davi-maciel.github.io/rift-riot/demos/#v15) · [Controls and connection help](ONLINE.md)

- The [browser check](tools/onlinecheck.cjs) covered Chrome, Firefox and WebKit sessions on one Mac. Direct and relayed connections reached the same final state on both sides. A standalone host also reached a public guest after an interrupted negotiation, a TLS-only relay and dropped input packets.
- The [rollback tests](tests/rollback.test.cjs) compare eight full matches and their sound cues against local play, with loss, duplication, reordering and interruptions. [Room tests](tests/rooms.test.cjs) cover concurrent ready, cancel and stage changes.
- [v15](demos/Rift%20Riot%20v15%20-%20Link%20Up.mp4) replays two test players’ confirmed inputs from one eight-match room. All eight [replay checks](tests/linkup.test.cjs) matched. The video decoded through frame 5,805 with 48 kHz stereo audio. All fourteen earlier movie checksums and the [archive player checks](tools/archivecheck.cjs) passed.

## 3D model pass · v13

[Individual model checklist](MODELS.md) · [Measured mesh ledger](docs/meshes.md) · [Offline viewer](Rift%20Riot%20-%20In%20Focus.html) · [Overview](docs/models-v13/overview.webp)

- [x] Inventory the scenery, animals, vehicles, visitors, moving parts and deck hardware of all eight arenas. Check emitted meshes and materials against the list.
- [x] Hadal Lift. Rebuild the angler's mouth and tooth sockets. Give the Leviathan eight arms connected to its mantle. Check every swimmer, wreck, ruin, light, cable and vent.
- [x] Cloud Express. Check the two whales, town, mill, terminal, railway structures, aircraft and storm fleet.
- [x] Moonfall. Check the fox, dragon, koi, procession, shrine, pagodas, blossoms and riverside.
- [x] Titan Falls. Check the guardian, offering, technician, wildlife, canopy, rock islands, water and temple.
- [x] Sunset Line. Check the bridge, shore, buildings, railway, harbor traffic, aircraft, fireworks and blimp.
- [x] Neon Ward. Check the market, signs, rooftops, vehicles, delivery rider, broadcast and wet street.
- [x] Furnace Rush. Check the works, tunnel, caldera, press, firebird, welder, heat effects and machinery.
- [x] Orbit Break. Check the portal, dock, ships, satellite, asteroid field, rescue and flight deck.
- [x] Check attachment and motion, both camera limits, lighting, the vector fallback and live frame timing. Preserve the earlier recordings and publish a numbered inspection reel.

## Stage transitions · v12

- [x] Measure adjacent frames in every arena and check how hits and early knockouts change the timing.
- [x] Ease combat-driven acceleration and keep chapter cues, visitors, parallax, deck alignment and match timing intact.
- [x] Give each location a continuous path between its four chapters. Check moving objects, lighting and reflections at each handoff.
- [x] Inspect the changes in motion at both walls and in reduced motion. Check the WebGL and vector paths and record a separate numbered reel.
- [x] Correct repeated frames at 60 Hz, prepare intro and knockout lettering in advance and postpone increases in scenery resolution during crossings.
- [x] Check near-simultaneous knockout and finale cues, repeated visitors and late loops. Verify the offline build and publish the comparison.

## Eight 3D stages · v10

- [x] Make WebGL 2 the default for all eight arenas. Remove pixel images from the stages, vehicles, animals, platforms and stage previews. Preserve the original videos and v09 comparison.
- [x] Rebuild Sunset Line, Moonfall, Neon Ward and Titan Falls with animated geometry, weather and individual finales.
- [x] Rebuild Cloud Express, Hadal Lift, Furnace Rush and Orbit Break with moving platforms, articulated creatures and vehicles, and journeys in depth.
- [x] Keep all eight discoveries, combat-driven transitions, reduced motion, parallax, wall and jump framing, and the existing pixel-art fighters and moves.
- [x] Check every chapter and visitor in motion. Verify the native game, offline package, controller prompts, context fallback and browser performance.
- [x] Record and publish a new numbered tour with the game music and a gallery of all eight stages.

## Lighting experiment · v11

- [x] Save a playable baseline of the 3D stage rebuild for direct comparisons.
- [x] Design distinct moving light sources, atmospheric scattering, shadows and reflections for each location.
- [x] Connect the light on the fighters and floor to the environment, hit flashes, projectiles and supers. Preserve the pixel grid and hard edges.
- [x] Compare matched moments before and after, check combat visibility, motion settings and GPU cost, then publish a separately numbered recording.

## Model verification · v13

- [Compare the angler](demos/models.html#angler) and [the Leviathan](demos/models.html#leviathan) against v12. The [illustrated checklist](MODELS.md) covers all eight stages in 104 views. The [inventory](docs/meshes.md) lists 350 meshes including the shared light quad. Each of the 512 stage-specific entries for solid and transparent shapes has a close-up in the viewer.
- Press **I** to inspect an assembly. Click a tooth to see its buried root and select **All** to show both rows. Use [Arm & suckers](demos/models.html#suckers) to follow a curl back to the mantle. Check [a propeller](demos/models.html#sub/impeller), [the wrist](demos/models.html#fingers), [the skywhale](demos/models.html#pleats) or [the rescue hatch](demos/models.html#hatch) the same way.
- All 134 automated tests passed. The attachment check sampled 2,086,767 instances in 544 poses. It also detected a tooth that the test deliberately pulled out of its socket. All 19,008 sample points around the eight arm bases were inside the moving mantle.
- The GPU surface check covered 3,354,432 animated triangles. All four [motion checks](STAGES.md#checking-the-models-in-motion) passed across 94,607 frames, including the vector fallback, both camera limits, jumping, reduced motion and early knockouts.
- The game passed a full Arcade circuit and recovered WebGL in the middle of a match without advancing the fight. Across 96 visitor boundary cases, no pixels changed on the empty side of an entrance or exit. Lighting, simulated DualShock 4 input, two local players and touch controls passed.
- Open [In Focus offline](Rift%20Riot%20-%20In%20Focus.html). All 104 comparisons worked in the single file with networking disabled. The stage filter, all 512 mesh entries, part picking, frame export and simulated controller input passed. On Hadal Lift try searching for **Leviathan tentacles** or **tooth**.
- The desktop [fight timings](STAGES.md#model-performance) averaged 59.51 fps at 720p. The longest delay in that run was 150.1 ms on Cloud Express. Headless tests saw longer pauses. [Compare the eight fights](docs/models-v13/fights.webp) with the normal match camera and HUD.
- [In Focus](demos/Rift%20Riot%20v13%20-%20In%20Focus.mp4) runs for 94.8 seconds at 1600 × 900 and 60 fps. [Double Take](demos/Rift%20Riot%20v14%20-%20Double%20Take.mp4) runs for 84.2 seconds at 1920 × 624 and 60 fps. It puts 28 pairs of matching shots side by side and includes the later refinements to the submarine, cruiser and firebird. Both have stereo music and stage cues. Both decoded in full and all fourteen [recording checksums](demos/SHA256SUMS) passed.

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
