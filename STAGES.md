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
| Change speed or resume | C | □ / X | Speed or Play |
| Advance one frame and hold | V | L1 / LB | Step |
| Hide or show controls | Enter | ✕ / A | Hide UI, then tap anywhere |
| Replay a discovered visitor | R | △ / Y | Replay secret |
| Return | Esc or B | ○ / B | Back |

In a fight, press Esc and set **Motion** to **Reduced** to turn off deck bobbing, camera shake and close particles. Distant scenery scrolls more slowly. The same controls, movement and damage apply in both settings. Your browser remembers this preference when local storage is available.

## In Focus

[Watch the side-by-side film](demos/Rift%20Riot%20v14%20-%20Double%20Take.mp4) · [Watch v13](demos/Rift%20Riot%20v13%20-%20In%20Focus.mp4) · [Compare the models](demos/models.html#angler) · [Browse the checklist](MODELS.md) · [Inspect the mesh tables](docs/meshes.md)

Start with [the angler’s bite](demos/models.html#teeth). Its upper teeth sit inside a curved gum. The lower row shares a hinge with the jaw. Step through the bite and watch the two rows interleave. The [Leviathan](demos/models.html#leviathan) can raise a tip before its eyes appear. All eight arms begin under the same mantle. Their two rows of suction cups roll with the skin as each arm twists.

| Arena | What to watch for |
|---|---|
| Sunset Line | Follow the [pickup shoe](demos/models.html#pantograph) along the wire. On the paddle steamer, look for the [bandleader’s downbeat](demos/models.html#band). |
| Moonfall | Step through the [fox’s leap](demos/models.html#leap) and watch the paws land. The [dragon’s whiskers](demos/models.html#whiskers) trail the turn of its head. |
| Neon Ward | Compare the [interceptor](demos/models.html#chase) and [taxi](demos/models.html#cab). Look for the rider’s [passenger](demos/models.html#delivery) and the [live fight](demos/models.html#broadcast) above the street. |
| Titan Falls | Watch the [guardian’s fingers](demos/models.html#fingers) hinge as the [three bands](demos/models.html#offering) rotate over the palm. |
| Cloud Express | Follow [the whale’s throat pleats](demos/models.html#pleats) back to the flukes. Look up under the [airship](demos/models.html#airship) for the suspension and propellers. |
| Hadal Lift | Follow a [single arm](demos/models.html#suckers) through its curl and compare the swimming strokes of the [shark](demos/models.html#shark) and [rays](demos/models.html#mantas). |
| Furnace Rush | Check the gear teeth at [the tunnel entrance](demos/models.html#tunnel), then follow the [screw threads](demos/models.html#threads) to the [press](demos/models.html#steel). |
| Orbit Break | Track an [exhaust plume](demos/models.html#nozzle) as the ship banks. Watch the [astronaut’s pack](demos/models.html#hatch) clear the hatch. |

Open [the standalone viewer](Rift%20Riot%20-%20In%20Focus.html) or [the version in the extracted repository](demos/models.html). On GitHub choose **Download raw file** for the standalone viewer. Both include all eight stages and the previous models. **/** or **Share** opens the searchable list. **1–8** or **L1 / R1** changes arenas. Press **Space** or **✕** to animate a shot. The left and right arrows and the D-pad step one tick at a time. **V** or **□** cycles the comparison layouts. **Z** or **△** fits the whole arena. **P** or **R3** saves a PNG. **Controls** lists the other shortcuts.

In **Model list**, switch from **Shots** to **Meshes**. Filter by stage and search by part, material or builder. Try [Hadal Lift](demos/models.html#angler/list) and type **enamel** or **kraken arm**. The number beside **Peak** is the largest copy count in the sample. The inspector counts the copies in the current pose, including those outside the crop. On a controller, press **□** while the list is open to switch tabs.

Select **Inspect** or press **I** to pause on the new meshes. Click a solid part to see its material and triangle count. Cyan shows the exposed part and amber stripes show the area behind other surfaces. Select **All** to highlight every instance of that mesh. The menu lists all the meshes on the stage. Choosing one from **Other shots** jumps to a frame that has it. **Locate** frames the selected part. The transparent canopy and tractor beam are in the menu so you can click through them to pick what’s inside. Zoom out with **Z** for the whole stage. A DualShock 4 can use **L2 + □** or a touchpad press to enter inspection, **✕** to pick at the center and **○** to exit.

The [104 cameras](demos/lenses.js) use the same clock, visitor timing and crop on both sides. Each renderer keeps its own geometry, lighting and animation buffers. The viewer opens at a chosen pose. In a real fight, hits and knockouts change when it appears. The game loads only the current renderer. The v11 and v12 halves of [In Transit](demos/transit.html) use their archived renderers.

The [model tests](tests/models.test.cjs) check the positions of moving parts in 3D. They cover all 27 tooth roots, all 256 suction cups, arm clearance, gear engagement, rail contact, the orbital rescue and more. On Hadal Lift, the tests check each arm around its full base. In 144 poses, 19,008 points along those rims sat inside the moving mantle. The tests use the front and back triangles of the actual shell.

The [mesh inventory](docs/meshes.md) accounts for 347 opaque meshes, two transparent meshes and a shared light quad. It lists the materials, moving surfaces and peak instance counts measured on each stage. Effects drawn directly by the sky and lighting shaders appear in the [art checklist](MODELS.md).

An [attachment check](tools/attachments.cjs) sampled 2,086,767 solid instances across 544 poses. It projects transformed vertices onto 13 axes and flags visible gaps in assemblies that should touch. Its control pose moves one tooth out of the gum to check detection. Small, hidden and independently moving parts can pass that screen, so the model tests also check roots, hinges and clearances in local coordinates.

The [animated surface check](tools/skincheck.cjs) reads positions and normals back from the game's WebGL vertex shader. It tested 31 meshes at 96 poses each. None of the 3,354,432 sampled triangles collapsed or turned inward. The CPU tests separately exercise the flexible arm meshes, animated clearances and mirrored parts.

### Checking the models in motion

The [motion test](tools/transitioncheck.cjs) compares neighboring frames, then looks for a change that stands out from the movement around it. It checks the whole picture and each region in a 12 × 12 grid. [How the measurement works](#reading-the-numbers) describes the scale. A small score can still miss a misplaced part that moves smoothly, which is why there are separate checks for the jaws, hinges, perches and other joints.

| Run on the current game | Frames | Largest isolated change | Arena | Limit |
|---|---:|---:|---|---:|
| [Two minutes per stage, five visitor calls each](docs/models-motion.json) | 57,608 | 1.828 | Cloud Express | 5 |
| [Both walls, jumps and early knockouts](docs/models-stress.json) | 16,328 | 2.640 | Cloud Express | 8 |
| [Vector fallback through the crossings and finales](docs/models-vector.json) | 11,536 | 1.043 | Orbit Break | 8 |
| [Reduced motion on the eight match timelines](docs/models-reel.json) | 9,135 | 0.782 | Hadal Lift | 5 |

To repeat a run, use `npm run transitioncheck -- --portable` and append `--long`, `--stress`, `--vector` or `--low --reel` respectively. The last pass follows the camera and event timings from In Transit with the new scenery. The [archived comparison](demos/transit.html) stays on v11 and v12.

### Model performance

[View all eight fights](docs/models-v13/fights.webp) at 1280 × 720 per panel. The [capture tool](tools/stagebook.cjs) replays both teams’ inputs from [In Transit](demos/transit-events.js) in the current game with the regular match camera, HUD and Cinema lighting. The tick under each image is the simulation frame in that match.

The [first run](docs/models-playback.json) and [reverse order](docs/models-reverse.json) timed 48 fights on the portable build. The tests used headless Chrome 159.0.8154.110 and ANGLE Metal on an Apple M1. Each fight includes both CPU teams, Cinema lighting, the HUD and audio. The comparison viewer renders two scenes and has a different cost.

| Game output | Frames per second | Individual fight averages | Final scenery width | Intervals over 25 ms | Longest interval |
|---|---:|---:|---:|---:|---:|
| 1280 × 720 | 58.68 | 56.48–60 | 960–1280 px | 134 of 18,065 | 650.1 ms |
| 1920 × 1080 | 58.71 | 54.97–60 | 960–1440 px | 195 of 18,008 | 666.6 ms |
| 2560 × 1440 | 57.97 | 55.56–59.76 | 960–1440 px | 338 of 17,719 | 516.6 ms |

These are intervals between animation callbacks after a short warmup, including the slowest frames. In 47 fights the 95th percentile was at most 16.8 ms. One Furnace Rush run at 1440p reached 33.3 ms at the 95th percentile. Twelve of the 48 fights had at least one interval over 100 ms. The game can lower the scenery resolution while the fighters retain their own pixel grid and the HUD stays at output size. The simulation targets 60 ticks per second and advances at most six ticks after a long pause.

The [initial run](docs/models-preflight.json) recorded an 866.7 ms pause in Sunset Line at 720p and pauses of 350–450 ms in three other fights. Two instrumented replays each of Sunset Line, Hadal Lift and Furnace Rush peaked at 33.4 ms or below during the measured parts of the fights. The pauses didn't recur at those cues, so their cause remains uncertain.

In a [separate 720p run in a desktop window](docs/models-window.json), the eight matches averaged **59.51 fps**. There were 61 intervals over 25 ms in 9,057 frames. Hadal Lift averaged 59.48 fps and peaked at 33.4 ms. The two largest delays were on Cloud Express at 150.1 ms and 133.3 ms. The longest interval during a crossing or finale was 34.3 ms.

That desktop run and a [headless repeat](docs/models-probe.json) used `--probe`. A separate timer checks WebGL completion while waiting for the next frame. For intervals over 75 ms, `timing.gaps` lists the JavaScript draw durations on each side of the gap and the number of checks. A null `readyAfter` means the test didn't observe completion before the next callback. On Cloud Express both delays had pending GPU work at the last check. The draws themselves took 1.8–2.1 ms. Similar pauses occurred in the archived v12 game. This test can't separate time waiting in the browser's graphics queue from time spent on the GPU.

The [renderer](src/sculpt.js) now looks up each mesh by draw pass and name without creating a string for every copy. It writes the common camera-facing lights directly into the instance buffer. A comparison of 2,280 stage poses produced identical instance data and moving vertices before and after this change. The [billboard test](tests/models.test.cjs) checks the pivots and radii against the general transform, including a mirrored group and both sides of a moving deck.

To repeat the measurements, run `npm run stagepace -- --portable --transit --sizes`, then run it again with `7 6 5 4 3 2 1 0` appended. Add `--out report.json` to save an individual run. For the desktop test, run `npm run stagepace -- --portable --transit --probe --window 4 5 6 7 3 1 2 0`. The game runs its normal sound code with output muted in that window. The diagnostic inserts GPU fences, so keep its numbers separate from ordinary gameplay timings.

## Stage transitions

[Watch In Transit](demos/Rift%20Riot%20v12%20-%20In%20Transit.mp4) · [Preview the jump gate](docs/jump-gate-v12.webp) · [Preview a Hadal Lift fight](docs/leviathan-v12.webp) · [Compare v11 and v12](demos/transit.html) · [Inspect the frame measurements](docs/transition-timings.json)

In a fight each change happens in the arena itself. Follow the train, the moon or the edge of a cloud. The platform and fighters share the same camera throughout. A deliberate chapter jump in Stage Tour uses an 18-frame wipe between two moving views. When stepping frame by frame or using reduced motion, a jump goes straight to the requested frame.

Hits, supers and knockouts move the journey forward. The [stage clock](src/engine.js) eases up to speed and brakes ahead of the main crossing. In the middle half of that passage it runs at most 1.4× as fast as real time. The first knockout can start the finale once the new location has had time to settle. The 48-second cue still works if nobody goes down. Combat runs on its own 60 Hz clock.

In the live comparison, select **Both** or drag the divider in **Wipe**. Each arena has four chapter buttons. Press **[** or **]** to change chapter, **L** to loop it, **C** to cycle the speed and **←** or **→** to step one frame. On a PS4 controller use **L1 / R1**, **R3**, **L2** and the D-pad. **R2** switches the recording audio on or off. The Up and Down buttons switch arenas. During a blind test, L1 and R1 vote for the left and right versions.

Select **Fight view** with **V** or **L3** to see the same frame through the match camera. Test the [gate crossing at fighter height](demos/transit.html#orbit-break/jump-gate/fight) or [the guardian’s hand after a knockout](demos/transit.html#titan-falls/the-offering/fight). The [saved controller inputs](demos/transit-events.js) drive one match for both sides. The health bars stay hidden so you can see the sky. The music and stage effects continue in both views.

The links in the table open half-speed loops in a local copy. Both sides use Cinema lighting, the same camera and the same timeline of events from a CPU fight. The v11 side uses the [archived stage code](demos/v11-stages.js) from [Afterglow](https://github.com/davi-maciel/rift-riot/commit/ca3c59619370982ff259dc94cd419ae7f83830ce). Sharing the new clock isolates the visual changes. The movie plays eight full journeys at normal speed with a wipe between arenas. The live player renders both versions independently. For quicker jumps it uses the [original audio track](demos/audio/v12.m4a) copied directly from the recording.

| Try a chapter | What to watch | v11 | v12 |
|---|---|---:|---:|
| [Sunset Line · Blue hour](demos/transit.html#sunset-line/blue-hour) | The train keeps its paint as the city lights come on in groups. | 11.81 | 0.76 |
| [Moonfall · Spirit tide](demos/transit.html#moonfall/spirit-tide) | The eclipse continues in one direction. The koi break the water in sequence. | 0.10 | 0.09 |
| [Neon Ward · Power cut](demos/transit.html#neon-ward/power-cut) | Follow the wave of darkness from the shopfronts to the skyline and back through the reflections. | 1.27 | 0.22 |
| [Titan Falls · The offering](demos/transit.html#titan-falls/the-offering) | Ripples announce the hand. The stone fingers uncurl and the rings open around a solid jewel. | 0.63 | 0.06 |
| [Cloud Express · Through the clouds](demos/transit.html#cloud-express/through-the-clouds) | The bridge carries the train past the last windmill, into the clouds and out to the clock at the glass terminal. | 6.16 | 1.76 |
| [Hadal Lift · Leviathan](demos/transit.html#hadal-lift/leviathan) | The angler flees. Coral and hanging weeds pass overhead before the vents and the first tentacles rise. | 3.33 | 0.77 |
| [Furnace Rush · World forge](demos/transit.html#furnace-rush/world-forge) | The shutters meet in the middle. Their hot light gives way to cool light from the press. | 34.05 | 1.11 |
| [Orbit Break · Jump gate](demos/transit.html#orbit-break/jump-gate) | The illuminated rim moves past the corners as the tunnel takes over. Racers emerge from the far end. | 39.96 | 1.10 |

### Reading the numbers

Each number is the largest **isolated change** for the entire arena across two timed windows in Stage Tour. Lower values mean the worst jump was smaller. They say little about whether a movement looks convincing. To see the timing, watch the loops.

The [checker](tools/transitioncheck.cjs) renders every tick from two seconds before the first shift to three seconds after it, then seconds 46 through 56. That gives 11,536 frames per version at a locked camera position. It renders at 512 × 288, samples at 192 × 108 and measures the mean absolute difference in RGB channels between adjacent images on a scale of 0 to 255. For each change it subtracts the largest of the two changes on either side. A train passing the camera can produce large differences for many ticks. A train that disappears in one tick stands out. A separate 12 × 12 grid catches small areas such as the edge of a headlight.

A [second pass](docs/transition-reel.json) follows the moving camera and stage events in all 9,135 frames of the recorded journeys. It measures the scenery alone, before the edit between arenas. The largest isolated change fell from 39.82 to 1.44. On Hadal Lift it fell from 5.09 to 0.70. [Watch the knockout at fighter height](demos/transit.html#hadal-lift/leviathan/fight) to see the difference.

The [tour and viewer checks](tools/transitcheck.cjs) also compare the first and last instants of each visitor with an empty scene at both walls and the center, with the camera grounded and at jump height. This picks up shadows, trails and reflected light from objects that are already outside the frame.

### Motion during a fight

The game advances combat exactly 60 times per simulation second. The [display clock](src/engine.js) carries small timestamp rounding errors forward. This keeps 16.6 and 16.7 ms refreshes from producing a repeated frame followed by a double step. A faster display can reuse the finished image between ticks. Knockout lettering is prepared at load time so the zoom can start without drawing large text outlines from scratch.

The [renderer](src/device.js) draws solid scenery first. It computes the sky only where it can still be seen and includes that sky in the water reflections. The game remembers a stable scenery resolution for each arena. If there’s room to increase it, the game waits for crossings and finale entrances to clear before trying the next level. It can still reduce background detail when frames start arriving late. The fighters and HUD keep their own resolution.

On a busy GPU, asking the browser to confirm a new framebuffer can hold up an entire frame while earlier drawings finish. When shrinking the same scene on the same display, the renderer reuses the format check it already passed at the higher resolution. It checks again on an increase or a change of display or lighting mode. The [graphics test](tools/lightcheck.cjs) checks the smaller buffers independently and compares every output pixel with a fully checked resize.

### Transition performance

These measurements cover the archived v12 stages. See [Model performance](#model-performance) for the current game.

The [first run](docs/transition-playback.json) and [second run](docs/transition-reverse.json) cover 48 CPU fights in the v12 portable game. The second run reverses the arena order. Both used headless Chrome 159.0.8154.59 with ANGLE Metal on an Apple M1. Each sample includes all four chapters with Cinema lighting, the fighters, HUD, music and sound effects. It measures a single game view after a short warmup.

The table counts a display interval over 25 ms as late. The crossing and finale columns cover the whole second and fourth chapters. FPS is the approximate number of displayed frames per second across both runs at each size. The range gives individual fight averages.

| Output | FPS | Range | Final scenery width | Late during crossings and finales | Late overall | Longest during crossings and finales |
|---|---:|---:|---:|---:|---:|---:|
| 1280 × 720 | 59.77 | 58.16–60 | 960–1280 px | 38 of 12,689 | 45 of 18,193 | 150 ms |
| 1920 × 1080 | 59.13 | 56.27–60 | 960–1440 px | 154 of 12,575 | 209 of 17,995 | 100 ms |
| 2560 × 1440 | 57.51 | 53.73–59.02 | 960–1088 px | 302 of 12,231 | 443 of 17,507 | 133.3 ms |

The simulation averaged 59.69–60 ticks per second. There were still occasional hitches. At 720p the Cloud Express crossing had a 150 ms gap on one run and a maximum of 16.8 ms on the repeat. The longest interval overall was 183.3 ms in the third chapter of Titan Falls at 1080p. The same chapter peaked at 33.4 ms on the repeat. These measurements vary with the machine and its workload.

To repeat the test, run `npm run stagepace -- --portable --transit --sizes`. Add `7 6 5 4 3 2 1 0` for the second order. The [timing script](tools/stagepace.cjs) checks the crossing and finale ticks against the recording and reports each chapter separately.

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
| **Hadal Lift** | A whale shark threads the ruins in the shallows. Jellyfish drift past the spotlights. A luminous lure emerges near the wreck. As the lift descends, the Leviathan’s curled tips appear above the vents. Follow all eight arms back to the mantle. |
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

The [swimming rigs](src/ocean.js) send a wave down each animal's spine. The skywhale drives its flukes vertically while the whale shark sweeps its tail from side to side. The calf sets its own rhythm. The [shrine fox](src/spirits.js) moves around Moonfall on a [22-second route](src/shrine.js) with six jumps, three perches and a shadow that stays on the wood.

The floor, fighters, shadows and collision boxes share a camera transform. Deck motion is visual. Every arena has the same combat space. Distant panoramas shift less than nearby rails, trees, cables, traffic and debris. At a wall, a high jump widens the view. The camera moves inward to keep the edges of the arena on screen. Background parallax now follows the players’ horizontal motion separately so that lens adjustment no longer pulls the skyline sideways. Reflections sample narrow moving strips from the water. The orbital gate projects stars outward from a vanishing point.

A match runs at 60 simulation ticks per second. Hits, hypers, wall bounces, bursts and knockouts earn extra travel time. The scenery ramps up and brakes gradually, reaching at most 2.16× in open stretches and 1.4× in the middle of the first crossing. It can gain up to 13 seconds on the match. A new destination gets at least six stage seconds before the finale. When a fighter goes down the finale waits at least 69 ticks for the next teammate. The clock also starts the finale after 48 seconds in a stalemate, Training or Stage Tour. Pausing stops these clocks. The scenery never consumes the combat random sequence.

The [scene clock](src/engine.js) and [timings](src/data.js) feed the [camera](src/stages.js) and [mesh builder](src/sculpt.js). Each arena has its own sky, cast and timeline. The [shared deck](src/decks.js) uses the same ground transform as the fighters. The [older art catalog](docs/stage-prompts.md) and [Full Spectrum](docs/evolution-art.md) document the bitmap era. Those scenery files stay out of the offline game.
