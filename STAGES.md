# Stage Tour

[Play offline](Rift%20Riot.html) · [Watch Full Spectrum](demos/Rift%20Riot%20v06%20-%20Full%20Spectrum.mp4) · [Watch Living Arenas](demos/Rift%20Riot%20v03%20-%20Living%20Arenas.mp4) · [Watch Second Wind](demos/Rift%20Riot%20v04%20-%20Second%20Wind.mp4) · [Compare versions](demos/index.html)

Try a fight on **Hadal Lift**. Watch the depth marks go by on the cables. Coral ledges slide up past you as the water darkens. When the first fighter goes down, the next teammate enters over a trench full of glowing vents. Watch for the arms rising behind the deck.

## Look around

Press **B** on the title screen or at arena select. You can jump to every chapter without unlocking it. If you enter from arena select, the arena you land on stays selected when you return.

| Action | Keyboard | Controller | Touch or mouse |
|---|---|---|---|
| Open Stage Tour | B | R1 / RB | Tour |
| Switch rendering modes | G | L2 / LT | Scenery badge |
| Change arena | A / D or left / right | Left / right | Arrows beside the scene |
| Change chapter | W / S or up / down | Up / down | Chapter name |
| Hide or show controls | Enter | ✕ / A | Hide UI, then tap anywhere |
| Replay a discovered visitor | R | △ / Y | Replay secret |
| Return | Esc or B | ○ / B | Back |

In a fight, press Esc and set **Motion** to **Reduced** to turn off deck bobbing, camera shake and close particles. Distant scenery scrolls more slowly. The same controls, movement and damage apply in both settings. Your browser remembers this preference when local storage is available.

## Eight arenas in WebGL 2

Press **G** or **L2 / LT** on the title screen to start in orbit. The same button at arena select, in the tour or in a paused fight cycles through **Cinema**, **Split** and **Base**. The game remembers the last full view. It can use Base on devices that cannot run the additional lighting passes. If WebGL becomes unavailable, the vector renderer continues the scene with simpler shapes.

[World Tour](demos/Rift%20Riot%20v10%20-%20World%20Tour.mp4) shows all eight stages. The [device](src/device.js) draws procedural skies, solid meshes, water, platforms and light. Waves and polished surfaces pick up moving objects from the current frame. The geometry and all its moving parts come from code. Even the small stage covers in the menus come from the active renderer.

### Lighting in motion

[Watch v11 · Afterglow](demos/Rift%20Riot%20v11%20-%20Afterglow.mp4) · [Try Light Lab](demos/lighting.html) · [Inspect eight matched pairs](docs/afterglow.webp)

[![Sunset Line in the in-game Split view](docs/split.webp)](docs/afterglow.webp)

Open `demos/lighting.html` in the extracted repository. Each side redraws the same simulated frame using the [replay inputs](demos/light-replay.js). The MP4 supplies optional sound. The desk opens paused at 720p per side. Try 1440p for a close look at a still. Use **Solo** to draw one full view while playing. **Both** and **Wipe** draw both views.

| Control | Keyboard or pointer | DualShock 4 |
|---|---|---|
| Start or pause | Space | ✕ |
| Step a frame | Left / right arrow | D-pad left / right |
| Choose an arena | Scene thumbnail | D-pad up / down |
| Wipe, both or solo | 1 / 2 / 3 | △ |
| Move the divider | Drag | Left stick |
| Swap views | X | □ |
| Loop an arena | L | R3 |
| Hide or reveal the names | B | ○ |
| Vote first, tie or second | Q / W / E | L1 / Options / R1 |
| Add or remove a light | T | L2 |
| Move the light | Drag or WASD | Left stick |
| Change colour | Swatches or [ / ] | L1 / R1 |
| Front or back light | Front / Back or R | R2 |
| Light intensity | Power slider or − / + | Right stick up / down |

Try dragging a cyan light from the train up to Kairo’s face. Flip it behind him and look at his jacket. **Power** controls the lamp’s strength. The light stays with the viewer as you scrub. Changing layouts or starting a blind test removes it. The experiment leaves your match and settings alone.

| Arena | First look in the reel | What to watch |
|---|---:|---|
| Sunset Line | 0:00 | Long sunset shadows track each foot and separate from the fighter during a jump. |
| Moonfall | 0:11 | Moonlight breaks across the gate and the fox. Warm lanterns light the edges of the rail. |
| Neon Ward | 0:22 | Two searchlights sweep through rain during the outage. Moving headlights and shop signs reflect in the street. |
| Titan Falls | 0:32 | The canopy casts moving patches of shade on the fighters. Sunbeams catch the spray by the guardian. |
| Cloud Express | 0:43 | The key light changes direction as the train passes from sunset into a lightning storm. |
| Hadal Lift | 0:56 | Moving bands of refracted light cross the shark, deck and costumes. The deep-sea lamps take over as the lift sinks. |
| Furnace Rush | 1:08 | Each press stroke casts hot light back across the gears and the fight. |
| Orbit Break | 1:20 | The accretion disk picks out silhouettes against the horizon and reflects in the flight deck. |

The [light rigs](src/rig.js) attach lamps to the same transforms that move the scenery. Each arena has a main light, shadow colour, atmosphere and floor response. The [WebGL device](src/device.js) draws a light-space depth map and stores surface normals and material response alongside the scene. A second pass evaluates moving lights only inside their projected bounds. Supported devices use half-float colour targets for bright sources before the final highlight rolloff.

The fighters are 2D pixel art. The [combat renderer](src/paint.js) supplies a separate body mask at the native 640 × 360 grid. The [lighting shaders](src/emulsion.js) estimate surface direction from the silhouette and painted details. They preserve the stepped outline and leave attack art on its own pixels. Live attack boxes, projectiles, impacts and team hypers cast coloured light. [Floor shading](src/film.js) projects the pose into shadows and reflections. The HUD is drawn last.

The match runs at 60 simulation ticks per second. If display frames start arriving late, the game can lower the internal resolution of the scenery and restore detail when timing stabilizes. The action and HUD keep their own sampling. The desk, stills and recorder use fixed resolutions for comparisons. For a performance sample, run `npm run stagepace -- --portable --sizes`. Each row reports stage resolution changes, observed display and simulation rates, and frame intervals after warm-up.

### Lighting performance

These [measurements](docs/lighting-timings.json) come from the portable game in headless Chrome 158.0.8127.108 using ANGLE Metal on an Apple M1. Two CPU teams fought on every stage with Cinema enabled. Each sample skips 70 frames for initial adjustment. The ranges below cover all eight arenas.

| Output | Starting stage clock | Frames per arena | Average display fps by arena | Scenery width at the end | Intervals over 25 ms |
|---|---:|---:|---:|---:|---:|
| 1280 × 720 | 53 s | 270 | 60 | 1280 px | 0 of 2,160 |
| 1920 × 1080 | 53 s | 270 | 58.07–60 | 1088–1920 px | 8 of 2,160 |
| 2560 × 1440 | 53 s | 270 | 58.07–60 | 1280–1600 px | 17 of 2,160 |
| 2560 × 1440 | 11 s | 690 | 56.02–59.15 | 960–1280 px | 132 of 5,520 |

Combat averaged 60 ticks per second in every sample. The longer run crossed stage transitions, with the most late frames on Hadal Lift. At 1440p the output and interface kept their full resolution even when the background dropped to 960 × 540. These timings cover one active view. Light Lab can draw two full-resolution scenes at once, so playback there can be slower.

## Orbit Break in WebGL 2

This section covers the earlier v09 experiment. The [historical player](demos/orbit.html) keeps the original scene artwork and both rendering paths for comparison.

[![A live split view of the same location in the Canvas and WebGL 2 stage renderers](docs/orbit.webp)](docs/orbit.webp)

### Compare the v09 versions

Open [the blind comparison](demos/orbit.html#blind) from the extracted project. For a quick test, watch **Super jump** and **Air chase** at full speed. Try following a single fighter through the gate lights and behind the hit sparks. Then pause **Event horizon** and use **Solo** and **Swap** to compare the disk and the reflection on the deck. Pick a favorite or a tie for each scene. **Reveal** shows the results. Starting another blind test clears the picks. They stay in memory on this page.

| Viewer control | Keyboard | PS4 with standard mapping |
|---|---|---|
| Play or pause | Space | ✕ |
| Wipe, Both, Solo | 1, 2, 3 | △ cycles |
| Move the divider in Wipe | Drag, or focus the divider and use left / right | Left stick |
| Swap views | X | □ |
| Start a blind test or reveal names | B | ○ |
| Pick first, tie, pick second | Q, W, E | L1, Options, R1 |
| Loop the current scene | L | R3 |
| Step a frame | Left / right | D-pad left / right |
| Change scene | Click a thumbnail | D-pad up / down |
| Sound and full screen | M and F | On-screen controls |

The [live viewer](demos/orbit.html) draws each frame with the game code. Choose 720p, 1080p or 1440p **per view**. Use Solo to give either side all of the screen. Sound is optional and comes from the recorded game mix. If WebGL 2 is unavailable, the viewer explains the problem and links to the recording. In a match the game automatically falls back to Canvas.

[Watch v09 · Orbital Velocity](demos/Rift%20Riot%20v09%20-%20Orbital%20Velocity%20%28Canvas%20vs%20WebGL%29.mp4) · [Inspect six pairs of stills](docs/orbital-velocity.webp) · [Compare v09 with v08](demos/index.html#v09+v08)

The original [v08 prototype](demos/Rift%20Riot%20v08%20-%20Orbit%20Break%20%28Canvas%20vs%20WebGL%29.mp4) stretched a 640 × 360 WebGL background to fill 1280 × 720. The current stage draws at the canvas dimensions in both modes. The new video has two complete 1280 × 720 frames with separate captions above and below. The recorder checks the drawing buffers, floor and zoom on all 2,319 frames. It takes PNG frames into one H.264 encode at 60 fps. The live version avoids that compression.

### What changes between the two views

The [same replay](demos/orbit-replay.js) supplies every input, hit, camera movement and scenery cue. The [shared flight plan](src/flight.js) positions the gate, fleet, meteors and deck. The same fighter sprites, hit effects, shadows, deck lights and animated rescue appear on both sides. Only Orbit Break has an alternate renderer. Choose the artwork and motion you prefer at the size you play.

| Watch at | Canvas 2D | WebGL 2 |
|---|---|---|
| 0:00 · Low orbit | Painted mountain ridge, city lights and a moving aurora | Curved planet, moving cloud cover, sun scattering and a shaded moon |
| 0:05.52 · Super jump | Layered gate rings with an angled projection | Depth-tested rotating rings, rim panels and raised ship surfaces |
| 0:11.03 · Jump gate | Rotating tunnel painting with rushing sparks | The same painting plus a procedural tunnel with depth-dependent light trails |
| 0:19.32 · Outer rings | Painted planet, timed storm flashes and independently moving ice | Flowing weather bands on a sphere, rings crossing in front and behind, tumbling rocks |
| 0:24.83 · Air chase | Seven-hit combo over the painted sky | The same combo with particles and ships at different depths |
| 0:30.35 · Event horizon | Painted disk, expanding mask and animated plasma trails | Light paths bend around the shadow to show the far side of the disk |

The [WebGL meshes](src/orbit.js) use the same [gate, deck and ship illustrations](docs/velocity-art.md) as the painted stage. Both renderers sample a filtered 384 × 216 reflection of the scenery on the metal floor. Fighters and effects keep the game's 640 × 360 pixel grid, then composite at the selected output resolution.

The [sky shader](src/cosmos.js) uses a lookup table of light trajectories computed once in JavaScript. The implementation integrates the ray equation in sections 3.2–3.3 of [Eric Bruneton's real-time black hole rendering paper](https://ebruneton.github.io/black_hole_shader/paper.pdf) and evaluates two crossings of the disk. The plasma, color, star distortion and camera are artistic choices.

### Timing the two renderers

The historical [v09 measurements](docs/orbit-timings.json) used headless Chrome 158.0.8127.108 on an Apple M1 with ANGLE Metal. Each cell gives the median and 95th percentile of 72 batch averages in milliseconds per frame, pooled across three fresh browser sessions. Lower values mean less time to draw the same fight. In the current checkout, `npm run orbitcheck -- --portable --bench --sizes` compares the two lighting modes.

| Per-view resolution | Canvas 2D median / p95 | WebGL 2 median / p95 |
|---|---:|---:|
| 1280 × 720 | 1.36 / 2.73 | 1.93 / 2.40 |
| 1920 × 1080 | 2.36 / 5.07 | 4.26 / 5.99 |
| 2560 × 1440 | 2.68 / 9.66 | 8.12 / 10.32 |

Canvas had the lower median in all three sessions at 1080p and 1440p. The order changed once at 720p. During the 1440p black hole transition the two came close, with medians of 9.48 ms for Canvas and 9.73 ms for WebGL.

The [benchmark](tools/orbitcheck.cjs) warms up six positions, repeats the same 60 simulation steps four times per position and alternates which renderer runs first. Times include the simulation, stage, fighters, HUD and one readback of the composited image per batch. The transition into the black hole was the most expensive section in both modes. These times measure throughput on this machine. A single slow frame can be hidden by a batch average.

Run `npm run orbitcheck -- --portable --pace` to check the cadence of the 1440p replay. This test draws every frame, one view at a time, and measures the interval between browser animation callbacks. The first implementation occasionally stalled on the first appearance of the gate tunnel. The [loader](src/load.js) now keeps the decoded orbital textures in memory.

After that change, each renderer completed two runs of 2,319 frames, one after the throughput test and one in a new browser. Both had a median interval of 16.7 ms, a maximum of 16.8 ms and zero intervals over 25 ms. This test excludes loading and shader compilation. It cannot measure physical display or controller latency. The live viewer draws both backgrounds simultaneously and can cost more than a match.

That experiment covered one arena on one computer. The v10 rebuild carried the WebGL approach into the other seven arenas. The original painted scene remains available in the v09 viewer.

## Moving platforms

[![Four traveling arenas at four moments in the fight](docs/platforms.webp)](docs/platforms.webp)

| Arena | What to watch for |
|---|---|
| **Cloud Express** | Propellers turn over a chain of islands. Bridge cables race by the carriage as the railway disappears into the clouds. A skywhale and calf swim past the sunset terminal. Look for a puff of spray as the adult finishes a stroke. Sky clippers sail through a midnight squall. |
| **Hadal Lift** | A whale shark threads the ruins in the shallows. Jellyfish drift past the spotlights. A luminous lure emerges near the wreck. Six independently moving arms rise around the lift at the vents. |
| **Furnace Rush** | Ladles swing over a rail line. The hauler runs through a gear train and out over the lava. The final press drops between spinning flywheels and kicks sparks across the hall. |
| **Orbit Break** | The deck pulls clear of the launch tower. A rotating gate expands until you pass through it. A fleet threads the rings of a planet. Near the black hole, rocks spiral in while racers skim over the disk. |

## Original arenas

[![Four original arenas at four moments in the fight](docs/landmarks.webp)](docs/landmarks.webp)

| Arena | What to watch for |
|---|---|
| **Sunset Line** | A ferry leaves a wake behind the railway. The lights come on across the bay. Fireworks burst above the skyline as a paddle steamer brings a tiny jazz band into port. |
| **Moonfall** | Petals drift in front of the shrine. Lanterns rise between the waterfalls as the moon turns red. Watch the three-tailed fox land on the railing, turn and leap past the pillars. Then follow the arc of the luminous koi through the gate. |
| **Neon Ward** | Taxis pass above the night market. A blackout gives way to patrol lights, a chase and a live screen. The little fighters on Ward TV follow the real players, including tags and attacks. |
| **Titan Falls** | Parrots fly past a giant overgrown head. The guardian breaks the surface, blinks, looks around and raises a relic. Look for the reflection of its fingers in the pool. |

## Find the visitors

Arena select shows a hint for each undiscovered sighting. Either team can trigger one in Quick Fight, Arcade, Local Versus or Training. A gold notice at the bottom of the screen names each new visitor and shows your total. Watching a CPU match, a combo demonstration or Stage Tour leaves the discovery log alone. A gold diamond marks each found visitor. This record is local to your browser when it allows storage.

<details>
<summary>Show all eight triggers and their rewards</summary>

| Arena | Trigger | Look for |
|---|---|---|
| Sunset Line | Land six hits in a combo | A mascot airship showing the match's longest combo |
| Moonfall | Use a hyper | A river dragon winding past the shrine |
| Neon Ward | Tag a teammate in manually | A delivery rider with a passenger |
| Titan Falls | Super jump | A mechanic swinging in with a wrench |
| Cloud Express | Call an assist | A small ace pilot trailing smoke |
| Hadal Lift | Use a hyper | A curious explorer in a yellow sub |
| Furnace Rush | Cause a wall bounce or land an eight-hit combo | A brass firebird with hinged wings |
| Orbit Break | Land seven hits in a combo | A rescue from a passing saucer |

With Player 1 controls, **Q** calls an assist, **S + Q** tags, tapping **S** before **W** super jumps, and **O** spends one bar for a hyper. In Training, try the air chase in the [combo guide](README.md#build-a-combo). Wait 15 seconds between visits in a match. Once logged, a visitor can be replayed on demand in Stage Tour.

</details>

## How the stages move

The [swimming rigs](src/ocean.js) send a wave down each animal's spine. The skywhale drives its flukes vertically while the whale shark sweeps its tail from side to side. The calf sets its own rhythm. [Moonfall’s fox](src/shrine.js) runs on a 22-second clock, with six jumps, three perches and a shadow that stays on the wood.

The floor, fighters, shadows and collision boxes share a camera transform. Deck motion is visual. Every arena has the same combat space. Distant panoramas shift less than nearby rails, trees, cables, traffic and debris. At a wall, a high jump widens the view. The camera moves inward to keep the edges of the arena on screen. Background parallax now follows the players’ horizontal motion separately so that lens adjustment no longer pulls the skyline sideways. Reflections sample narrow moving strips from the water. The orbital gate projects stars outward from a vanishing point.

A match runs at 60 simulation ticks per second. Hits, hypers, wall bounces, bursts and knockouts smoothly advance the first journey. When either team loses its first fighter, the fourth chapter starts as the next fighter arrives. An early knockout leaves at least six stage seconds in the first destination. In a stalemate, Training or Stage Tour, the final event begins at 48 seconds. Pausing stops these clocks. The scenery never consumes the combat random sequence.

The [scene clock](src/engine.js) and [timings](src/data.js) feed the [camera](src/stages.js) and [mesh builder](src/sculpt.js). Each arena has its own sky, cast and timeline. The [shared deck](src/decks.js) uses the same ground transform as the fighters. The [older art catalog](docs/stage-prompts.md) and [Full Spectrum](docs/evolution-art.md) document the bitmap era. Those scenery files stay out of the offline game.
