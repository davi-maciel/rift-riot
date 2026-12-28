# Stage Tour

[Play offline](Rift%20Riot.html) · [Watch First Bell and earlier demos](demos/index.html) · [Open the model viewer](demos/models.html#pavone) · [See eight fights](docs/models-v16/fights.webp) · [Find the visitors](#find-the-visitors)

For the shortest trip through v16, open Stage Tour and go left twice from Sunset Line. In **Midnight Masque**, choose **The crossing**. Watch the lamps overhead as the marble floor glides from the canal into the opera house. Jump to **The unveiling** to see the clockwork peacock open its tail. Then try [Hadal Lift](#hadal-lift) for the dive into the trench or [Neon Ward](#ward-tv) for a second view of the fight.

## Look around

Press **B** on the title screen or at arena select. Every chapter is available immediately. If you enter from arena select, the arena you land on stays selected when you return. The [title screen](src/home.js) itself rotates through all eight arenas, one fighter per four bars of music.

| Action | Keyboard | DualShock 4 / Xbox | Touch or mouse |
|---|---|---|---|
| Open Stage Tour | B | R1 / RB | Tour |
| Start at Orbit Break from the title | G | L2 / LT | Orbit Break |
| Change arena | A / D or left / right | Left / right | Arrows beside the scene |
| Change chapter | W / S or up / down | Up / down | Chapter name |
| Cycle full, half and quarter speed or resume | C | □ / X | Speed or Play |
| Advance one frame and hold | V | L1 / LB | Step |
| Hide or show controls | Enter | ✕ / A | Hide UI, then tap anywhere |
| Change the Neon Ward broadcast | O | R2 / RT | TV badge |
| Replay a discovered visitor | R | △ / Y | Replay secret |
| Return | Esc or B | ○ / B | Back |

In a local fight, press Esc or Options and set **Motion** to **Reduced** to turn off deck bobbing, camera shake and close particles. Distant scenery slows down. This preference also applies to the tour and survives a restart when local storage is available. Movement, hit detection and damage stay the same.

## Moving platforms

### Midnight Masque

[![One camera at the canal and again in the opera house. The left pane shows the v12 foundry and the right pane shows v16.](docs/models-v16/masque.webp)](demos/models.html#pavone)

Midnight Masque replaces Furnace Rush in the seventh slot. The music is still [Redline Boogie](assets/audio/6.mp3). Listen for the [new canal ambience and stereo effects](AUDIO.md#hear-the-arenas). The [older stage sheet](docs/platforms.webp) and recordings through v15 keep the foundry.

| Stage Tour clock | Chapter | Look and listen |
|---|---|---|
| 0 s | [Grand canal](demos/models.html#canal) | A moonlit regatta passes copper domes, a rose window and the bell towers of Laguna di Stelle. Watch the [rower](demos/models.html#rower) turn the oar flat before the next stroke. |
| 16 s | [The crossing](demos/models.html#arcade) | The boat passes under a long arcade. At about 17.62 s the wash of water echoes under the arch. The gold trim follows each vault as it passes overhead. |
| 24 s | [Opera house](demos/models.html#gallery) | Masked spectators applaud or open fans in the boxes. Look up past the [crystal pendants](demos/models.html#murano) to the [two hands of the clock](demos/models.html#orologio). |
| 48 s | [The unveiling](demos/models.html#pavone) | The curtains part. The clock rises, the organ appears and a gilded float lifts a mechanical bird out of the water. At 51.23 s the fan reaches full spread. Follow the clicks and the light sweeping across its [sapphire and emerald eyes](demos/models.html#ocelli). |

These are tour times. A knockout can bring the finale forward in a match. Look for a white mask on a [winged gondola](demos/models.html#gondolier) dipping toward the balcony when either team earns the visitor. The [canal and boats](src/regatta.js) share the water with the [opera and automaton](src/masque.js).

### Hadal Lift

[![The deep-sea angler and Leviathan at matched v12 and v16 camera positions](docs/models-v16/hadal.webp)](demos/models.html#leviathan)

The paired [depth gauges](demos/models.html#descent) start at **75 m**. They count one meter at a time, keeping the original lift’s 25 m calibration. Backlit digits and downward chevrons sit on the guides above the deck. The readout advances with simulation time. Super jumps, hits and reduced motion leave its rate steady. At least one panel stays in view at either wall.

A [whale shark](demos/models.html#shark) steers with lateral tail sweeps and three [rays](demos/models.html#mantas) dive in succession. Jellyfish contract their bells, then coast upward. In the wreck field an [angler](demos/models.html#angler) holds still with the lure extended. The shoal breaks around its rush and closes behind it. A [visiting sub](demos/models.html#sub) can stop to sweep the seabed. Its bubbles stay where the propeller released them.

At **Leviathan**, follow the long outer arms up from the vents. All eight pull from a common web. The [sucker rows](demos/models.html#suckers) follow the inside of each coil while the luminous ridges face outward. The eyes lead each turn of the head. See the [engraving and anatomy references](MODELS.md#hadal-lift) behind the redesign.

### Cloud Express

Above [the mills](demos/models.html#mills) the airship adjusts its trim in an updraft. Gulls flap, dive and glide while the train crosses the bridge. After the clouds clear, the [adult whale](demos/models.html#humpbacks) drives a dive with its flukes, banks, coasts and climbs to blow. The [calf](demos/models.html#calf) follows with quicker strokes. In the storm, each [clipper](demos/models.html#fleet) leans into a different gust. The visiting [ace](demos/models.html#bank) pulls into a loop and rolls out.

### Orbit Break

The satellite turns its panels as it corrects course. The deck clears the [launch tower](demos/models.html#gantry) and flies through [Relay Seven](demos/models.html#relay). The liner banks, its escorts split and tumbling rocks pass on separate inclines. At the horizon the [racers](demos/models.html#racers) exchange lines each lap. Reduced motion keeps the third pilot from making a full roll. Watch the [saucer](demos/models.html#rescue) match the astronaut’s drift before the hatch opens.

## Original arenas

### Sunset Line

The local brakes for the station while the blue express accelerates through it. Follow the [pickup shoe](demos/models.html#pantograph) along the wire as the carriage settles over a rail joint. The ferry and [paddle steamer](demos/models.html#harbor) pitch with the swell. The paddle follows the hull’s speed and the [bandleader](demos/models.html#band) keeps the beat. The visiting blimp slows to show the best combo.

### Moonfall

The [fox](demos/models.html#leap) crouches before a leap, tucks its paws and turns on the rail. Six jumps connect three perches over 22 seconds. Pilgrims shorten their steps uphill. Gusts catch the paper lanterns and petals. Two schools of [koi](demos/models.html#koi) breach in groups, rolling and splashing down in sequence. The [river dragon](demos/models.html#dragon) sweeps low, climbs and corkscrews with its whiskers trailing the turn.

### Neon Ward

[Compare a straight super jump](docs/rematch/ward-superjump.png) near the left wall. The top row shows the ground and the bottom row shows the apex. In the previous build on the left, the rear lane used the fighting platform’s zoom while the shopfronts used the street camera. A lamp moved sideways about 184 pixels at 720p. In the new build on the right, the road and buildings share the same camera. The platform still follows the fighters.

Across all eight arenas, deck details now use positions on the deck itself. A jump can widen the view without making a trim line or a light slide across a stationary surface. The [camera sweep](tools/jumpcheck.cjs) holds the scenery clock fixed during normal and super jumps to isolate camera movement.

The [air taxi](demos/models.html#cab) tilts its fans for a short hover. Searchlights stop and reverse out of step during the blackout. The lead driver brakes and cuts across a lane before the [interceptor](demos/models.html#chase) closes the gap. Both cars settle over the same pavement joints. The [courier](demos/models.html#delivery) looks into the turn, skirts the traffic and accelerates out.

#### Ward TV

[Compare the broadcasts](demos/ward.html) · [Find the screen above the street](demos/models.html#broadcast) · [Open Neon Ward in the source game](index.html#ward)

At arena select, in Stage Tour or in the online room, highlight Neon Ward and press **O** or **R2 / RT**, or tap **TV**. Your browser remembers the choice locally. This setting changes the display hanging over the street. Each player can choose a different look online.

| Station | Picture |
|---|---|
| [Super Neon](art/evolution/broadcast/super-neon.png) | The default station. A 256 × 128 city picture with 15-bit color, wet pavement, tiny portraits and a two-tier life display |
| [Crimson Ink](art/evolution/broadcast/crimson-ink.png) | The same street rendered in a 320 × 144 red and indigo print with halftone shading |
| [Pocket Circuit](art/evolution/broadcast/pocket-circuit.png) | A four-tone handheld interpretation with a 160 × 72 grid and segmented health bars |

During **On the air**, the [broadcast](src/broadcast.js) draws the actual poses, tags, assists, shadows, projectiles and hits. Every station sees [the same city](src/telecast.js). The [traffic](src/wardtraffic.js), power cut, searchlights and camera all use the [same timing](src/crossings.js) as the surrounding stage.

Open [Super Neon](https://davi-maciel.github.io/rift-riot/demos/ward.html#snes), choose a move and pause it. Switch between **TV feed** and **In arena** to inspect the same frame, then use the step buttons to follow a hit. **Compare all** shows all three pictures. Only **Use style** saves a new preference.

In previews and Stage Tour, the TV plays a short exhibition. Kairo finishes Supernova and Rook recovers before the station name dissolves in. The screen keeps each station’s palette through the cut, including Pocket Circuit’s four colors. Reduced motion holds the exhibition still. The [broadcast test](tools/broadcastcheck.cjs) checks each station before and after the repeat point, then compares the live characters, shots and effects against their positions in the game.

### Titan Falls

Look at the [original guardian](assets/world/guardian.webp), then follow the new [carved face](demos/models.html#eyes) out of the pool. The eyes open beneath stone shutters. Vines hang over a stepped crown and bronze inlays catch the light when the guardian bows to the [offering](demos/models.html#offering). Its left palm turns upward, fingers uncurl and three bands spin clear of the knuckles. The simplified Canvas view preserves the carving and the rings.

The red [macaw](demos/models.html#parrots) scouts high, the blue one skims the water and the green one dives into a bank. The [technician](demos/models.html#technician) swings from a fixed vine, tucks both boots and signals with a wrench. Watch the pack lag behind the swing.

See [the crossing guide](docs/crossings.md) for individual routes in all eight arenas. The [early arena sheet](docs/landmarks.webp) preserves the previous designs of the four original stages.

## Find the visitors

Arena select shows a hint for each undiscovered sighting. Either team can trigger one in Quick Fight, Arcade, Local Versus, Online Versus or Training. A gold notice identifies the visitor and a diamond marks the discovery at arena select. Online, the game records the event once both inputs are confirmed. Watching the CPU, a combo demonstration or Stage Tour leaves the log alone.

The browser saves discoveries locally when storage is available. If you played an earlier build, the seven returning visitors carry over. The masked gondolier has a fresh slot. The old game keeps its firebird record.

<details>
<summary>Show all eight triggers and rewards</summary>

| Arena | Trigger | Look for |
|---|---|---|
| Sunset Line | Land six hits in a combo | A mascot airship showing the match’s longest combo |
| Moonfall | Use a hyper | A river dragon winding past the shrine |
| Neon Ward | Tag a teammate in manually | A delivery rider with a passenger |
| Titan Falls | Super jump | A mechanic swinging in with a wrench |
| Cloud Express | Call an assist | A small ace pilot trailing smoke |
| Hadal Lift | Use a hyper | A curious explorer in a yellow sub |
| Midnight Masque | Cause a wall bounce or land eight hits in a combo | A masked gondolier flying a winged boat from left to right |
| Orbit Break | Land seven hits in a combo | A rescue from a passing saucer |

For Player 1, **Q** calls an assist, **S + Q** tags and tapping **S** before **W** super jumps. With one bar in Arcade controls, roll down to forward and press **L** or **R1** for the first hyper. With Quick controls, tap **O** or **R2** instead. A stage can call its visitor again after 15 seconds. Once logged, replay it in Stage Tour with **R** or **△**.

</details>

## How the stages move

The floor, fighters, shadows and collision boxes share a camera transform. Deck motion is visual. Every arena has the same combat space. Distant panoramas shift less than nearby rails, trees, cables, traffic and debris. At a wall, a high jump widens the view. The camera moves inward to keep the edges of the arena on screen. Background parallax follows the players’ horizontal motion separately so the lens adjustment leaves the skyline steady.

Combat runs at 60 ticks per simulation second. Hits, hypers, wall bounces, bursts and knockouts earn extra travel time. The scenery ramps up and brakes gradually, reaching at most 2.16× in open stretches and 1.4× in the middle of the first crossing. It can gain up to 13 seconds on the match. A new destination gets at least six stage seconds before the finale. After a teammate goes down, the finale waits at least 69 ticks for the handoff. With no knockout, the finale starts after 48 seconds in a fight, Training or Stage Tour. Pausing stops the clocks. The scenery has its own random sequence.

The [scene clock](src/engine.js) and [timings](src/data.js) feed the [camera](src/stages.js) and [mesh builder](src/sculpt.js). The [shared deck](src/decks.js) uses the same ground transform as the fighters. The [older art catalog](docs/stage-prompts.md) and [Full Spectrum art notes](docs/evolution-art.md) document the bitmap era. Those historical scenery files stay out of the offline game.

## In Focus

[Compare v12 and v16](demos/models.html#pavone) · [Browse the illustrated checklist](MODELS.md) · [Inspect the mesh tables](docs/meshes.md) · [Watch v14 · Double Take](demos/Rift%20Riot%20v14%20-%20Double%20Take.mp4) · [Watch v13 · In Focus](demos/Rift%20Riot%20v13%20-%20In%20Focus.mp4)

Open [the standalone viewer](Rift%20Riot%20-%20In%20Focus.html) or [the version in the extracted repository](demos/models.html). On GitHub choose **Download raw file** for the standalone viewer. Both pair the v12 and v16 models in all eight stage slots. **/** or **Share** opens the searchable list. **1–8** or **L1 / R1** changes arenas. Press **Space** or **✕** to animate a shot. The left and right arrows and the D-pad step one tick at a time. **V** or **□** cycles the comparison layouts. **Z** or **△** fits the whole arena. **P** or **R3** saves a PNG. **Controls** lists the other shortcuts.

In **Model list**, switch from **Shots** to **Meshes**. Filter by stage and search by part, material or builder. Try [Hadal Lift](demos/models.html#angler/list) and type **fang enamel** or **kraken arm**. The number beside **Peak** is the largest copy count in the sample. The inspector counts the copies in the current pose, including those outside the crop. On a controller, press **□** while the list is open to switch tabs.

Select **Inspect** or press **I** to pause on the new meshes. Click a solid part to see its material and triangle count. Cyan shows the exposed part and amber stripes show the area behind other surfaces. Select **All** to highlight every instance of that mesh. The menu lists all the meshes on the stage. Choosing one from **Other shots** jumps to a frame that has it. **Locate** frames the selected part. The transparent canopy and tractor beam are in the menu so you can click through them to pick what’s inside. Zoom out with **Z** for the whole stage. A DualShock 4 can use **L2 + □** or a touchpad press to enter inspection, **✕** to pick at the center and **○** to exit.

The [104 cameras](demos/lenses.js) use the same clock, visitor timing and crop on both sides. Each renderer keeps its own geometry, lighting and animation buffers. The [mesh inventory](docs/meshes.md) lists 369 opaque shapes, two transparent surfaces and a shared light quad for **372 distinct meshes**. The viewer offers **519 links** because shared parts can be inspected on each stage that uses them. The light quad stays in the inventory. The [illustrated guide](MODELS.md) covers the sky and lighting effects as well.

Try the [angler’s bite](demos/models.html#teeth/fang). The upper row seats in a curved gum and the lower row moves with the jaw. The [attachment views](docs/models-v16/attachments.webp) also show a single arm reaching into the Leviathan’s mantle. In the [peacock view](demos/models.html#pavone/trainVane) you can inspect the two layers of vanes behind the bird.

### Checking the models in motion

The [viewer check](tools/modelcheck.cjs) visits all 104 camera positions and compares the stage catalog with the measured inventory. It checks the thumbnail grids, picking, hidden surfaces, saved PNGs, search filters, controller navigation and mobile layout. Run `node tools/modelcheck.cjs` on the source and repeat with `--portable` to test the standalone viewer offline.

The [geometry tests](tests/models.test.cjs) check all 27 fang roots, the bite, the bases of all eight arms, rail contact and the orbital rescue. The [Hadal and Cloud tests](tests/sea-and-sky.test.cjs) check the side of the arm that each of the 256 cups occupies, both gauges at jump height, the whale strokes and the pilot’s loop. The [island tests](tests/isles.test.cjs) check hand anatomy and spinning ring clearance. The [shrine tests](tests/moonfall.test.cjs) check separation between koi and spacing along the dragon’s spine. The [traffic tests](tests/crossings.test.cjs) cover paths at both walls and alignment at the rescue hatch.

[Attachment checks](tools/attachments.cjs) project transformed vertices onto 13 axes to find gaps. A control pose moves one tooth clear of the gum. The [animated surface check](tools/skincheck.cjs) reads positions and normals from the WebGL vertex shader to catch collapsed or inward-facing triangles. A separate [motion test](tools/transitioncheck.cjs) looks for an isolated visual jump in the whole frame and in each region of a 12 × 12 grid. [Reading the numbers](#reading-the-numbers) describes that scale.

**Showtime · v16.** The attachment check sampled 2,121,026 solid instances in 544 poses. It detected the deliberately detached control fang. The shader check sampled 3,354,432 triangles over 96 poses with no failures.

| Standalone game | Frames | Largest isolated change across the frame | Largest isolated change inside one tile |
| --- | ---: | ---: | ---: |
| [Stage Tour at normal speed](docs/showtime/tour.json) | 11,536 | 1.729 | 31.414 |
| [Moving cameras, jumps and early knockouts](docs/showtime/knockouts.json) | 16,328 | 2.319 | 32.914 |
| [Canvas fallback during crossings and finales](docs/showtime/vector.json) | 11,536 | 0.861 | 23.569 |

The [frame comparison](#reading-the-numbers) flagged a reset on Neon Ward’s TV during an early knockout. Its four-second preview cut away during Supernova. Giving the move time to finish and adding the station name over the restart lowered the largest isolated change in one tile on that stage from 61.403 to 32.914 in the same test.

On Canvas, Aurora’s windows used to disappear when the ship banked. Sorting the four window bands by the near wall of each deck lowered the largest isolated tile change in Orbit Break from 65.229 to 13.509. In Midnight Masque the clock bezel now stays open as it passes the camera. That brought the same measure down from 47.081 to 8.829. [Both regression tests](tests/models.test.cjs) run with `npm test`.

**Archived v13 measurements.** The attachment check sampled 2,086,767 solid instances across 544 poses. The shader check covered 31 meshes at 96 poses each. None of the 3,354,432 sampled triangles collapsed or turned inward. These reports preserve the earlier lineup, including the foundry.

| Recorded v13 run | Frames | Largest isolated change | Arena | Limit |
|---|---:|---:|---|---:|
| [Two minutes per stage, five visitor calls each](docs/models-motion.json) | 57,608 | 1.828 | Cloud Express | 5 |
| [Both walls, jumps and early knockouts](docs/models-stress.json) | 16,328 | 2.640 | Cloud Express | 8 |
| [Vector fallback through the crossings and finales](docs/models-vector.json) | 11,536 | 1.043 | Orbit Break | 8 |
| [Reduced motion on the eight match timelines](docs/models-reel.json) | 9,135 | 0.782 | Hadal Lift | 5 |

To run these checks on your current build, use `npm run transitioncheck -- --portable` and append `--long`, `--stress`, `--vector` or `--low --reel` respectively. The last pass follows the camera and event timings from In Transit with the new scenery. The [archived comparison](demos/transit.html) stays on v11 and v12.

### Model performance

[View the eight v16 fights](docs/models-v16/fights.webp) at 1280 × 720 per panel or [compare the v13 sheet](docs/models-v13/fights.webp). The [capture tool](tools/stagebook.cjs) replays both teams’ inputs from [In Transit](demos/transit-events.js) under the [archived combat rules](demos/v15-rules.js). The new sheet uses current scenery, the regular match camera, HUD and Cinema lighting. The tick under each image is the simulation frame in that match.

**Archived v13 performance.** The [first run](docs/models-playback.json) and [reverse order](docs/models-reverse.json) timed 48 fights on the portable build. The tests used headless Chrome 159.0.8154.110 and ANGLE Metal on an Apple M1. Each fight includes both CPU teams, Cinema lighting, the HUD and audio. The comparison viewer renders two scenes and has a different cost.

| Game output | Frames per second | Individual fight averages | Final scenery width | Intervals over 25 ms | Longest interval |
|---|---:|---:|---:|---:|---:|
| 1280 × 720 | 58.68 | 56.48–60 | 960–1280 px | 134 of 18,065 | 650.1 ms |
| 1920 × 1080 | 58.71 | 54.97–60 | 960–1440 px | 195 of 18,008 | 666.6 ms |
| 2560 × 1440 | 57.97 | 55.56–59.76 | 960–1440 px | 338 of 17,719 | 516.6 ms |

These are intervals between animation callbacks after a short warmup, including the slowest frames. In 47 fights the 95th percentile was at most 16.8 ms. One Furnace Rush run at 1440p reached 33.3 ms at the 95th percentile. Twelve of the 48 fights had at least one interval over 100 ms. The game can lower the scenery resolution while the fighters retain their own pixel grid and the HUD stays at output size. The simulation targets 60 ticks per second and advances at most six ticks after a long pause.

The [initial run](docs/models-preflight.json) recorded an 866.7 ms pause in Sunset Line at 720p and pauses of 350–450 ms in three other fights. Two instrumented replays each of Sunset Line, Hadal Lift and Furnace Rush peaked at 33.4 ms or below during the measured parts of the fights. The pauses didn't recur at those cues, so their cause remains uncertain.

In a [separate 720p run in a desktop window](docs/models-window.json), the eight matches averaged **59.51 fps**. There were 61 intervals over 25 ms in 9,057 frames. Hadal Lift averaged 59.48 fps and peaked at 33.4 ms. The two largest delays were on Cloud Express at 150.1 ms and 133.3 ms. The longest interval during a crossing or finale was 34.3 ms.

That desktop run and a [headless repeat](docs/models-probe.json) used `--probe`. A separate timer checks WebGL completion while waiting for the next frame. For intervals over 75 ms, `timing.gaps` lists the JavaScript draw durations on each side of the gap and the number of checks. A null `readyAfter` means the test didn't observe completion before the next callback. On Cloud Express both delays had pending GPU work at the last check. The draws themselves took 1.8–2.1 ms. Similar pauses occurred in the archived v12 game. This test can't separate time waiting in the browser's graphics queue from time spent on the GPU.

The [renderer](src/sculpt.js) looks up each mesh by draw pass and name without creating a string for every copy. It writes the common camera-facing lights directly into the instance buffer. A comparison of 2,280 stage poses produced identical instance data and moving vertices before and after this change. The [billboard test](tests/models.test.cjs) checks the pivots and radii against the general transform, including a mirrored group and both sides of a moving deck.

To time your build with the same workload, run `npm run stagepace -- --portable --transit --sizes`, then run it again with `7 6 5 4 3 2 1 0` appended. Add `--out report.json` to save an individual run. For the desktop test, run `npm run stagepace -- --portable --transit --probe --window 4 5 6 7 3 1 2 0`. The game runs its normal sound code with output muted in that window. The diagnostic inserts GPU fences, so keep its numbers separate from ordinary gameplay timings.

## Stage transitions

[Watch In Transit](demos/Rift%20Riot%20v12%20-%20In%20Transit.mp4) · [Preview the jump gate](docs/jump-gate-v12.webp) · [Preview a Hadal Lift fight](docs/leviathan-v12.webp) · [Compare v11 and v12](demos/transit.html) · [Inspect the frame measurements](docs/transition-timings.json)

In a fight each change happens in the arena itself. Follow the train, the moon or the edge of a cloud. The platform and fighters share the same camera throughout. A deliberate chapter jump in Stage Tour uses an 18-frame wipe between two moving views. When stepping frame by frame or using reduced motion, a jump goes straight to the requested frame.

The [stage clock](#how-the-stages-move) follows combat. The [In Transit comparison](demos/transit.html) preserves v11 and v12 with their eight historical arenas, including Furnace Rush. It uses one saved fight to drive both views.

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

These measurements cover the archived v12 stages. [Model performance](#model-performance) has the later v13 measurements and the commands to time a current build.

The [first run](docs/transition-playback.json) and [second run](docs/transition-reverse.json) cover 48 CPU fights in the v12 portable game. The second run reverses the arena order. Both used headless Chrome 159.0.8154.59 with ANGLE Metal on an Apple M1. Each sample includes all four chapters with Cinema lighting, the fighters, HUD, music and sound effects. It measures a single game view after a short warmup.

The table counts a display interval over 25 ms as late. The crossing and finale columns cover the whole second and fourth chapters. FPS is the approximate number of displayed frames per second across both runs at each size. The range gives individual fight averages.

| Output | FPS | Range | Final scenery width | Late during crossings and finales | Late overall | Longest during crossings and finales |
|---|---:|---:|---:|---:|---:|---:|
| 1280 × 720 | 59.77 | 58.16–60 | 960–1280 px | 38 of 12,689 | 45 of 18,193 | 150 ms |
| 1920 × 1080 | 59.13 | 56.27–60 | 960–1440 px | 154 of 12,575 | 209 of 17,995 | 100 ms |
| 2560 × 1440 | 57.51 | 53.73–59.02 | 960–1088 px | 302 of 12,231 | 443 of 17,507 | 133.3 ms |

The simulation averaged 59.69–60 ticks per second. There were still occasional hitches. At 720p the Cloud Express crossing had a 150 ms gap on one run and a maximum of 16.8 ms on the repeat. The longest interval overall was 183.3 ms in the third chapter of Titan Falls at 1080p. The same chapter peaked at 33.4 ms on the repeat. These measurements vary with the machine and its workload.

To run this test on your build, use `npm run stagepace -- --portable --transit --sizes`. Add `7 6 5 4 3 2 1 0` for the second order. The [timing script](tools/stagepace.cjs) checks the crossing and finale ticks against the recording and reports each chapter separately.

## Eight arenas in WebGL 2

Press **G** or **L2 / LT** on the title screen to start in orbit. Cinema lighting runs throughout the game. A fallback keeps play going automatically when the device cannot render the full effects. The archived Light Lab comparison below runs separately.

The [v10 World Tour](demos/Rift%20Riot%20v10%20-%20World%20Tour.mp4) preserves the first complete WebGL lineup. The [v16 model sheet](docs/models-v16/overview.webp) shows the current arenas beside v12. The [device](src/device.js) draws procedural skies, solid meshes, water, platforms and light. Waves and polished surfaces pick up moving objects from the current frame. The geometry and its moving parts come from code. Ward TV uses [a separate display](#ward-tv) for its live picture. Even the small stage covers in the menus come from the active renderer.

### Lighting in motion

[Watch v11 · Afterglow](demos/Rift%20Riot%20v11%20-%20Afterglow.mp4) · [Try Light Lab](demos/lighting.html) · [Inspect eight matched pairs](docs/afterglow.webp)

[![Sunset Line in the archived v11 lighting comparison](docs/split.webp)](docs/afterglow.webp)

The following controls and scene times describe the v11 lighting study. Open `demos/lighting.html` in the extracted repository. Each side redraws the same simulated frame using the [replay inputs](demos/light-replay.js). The MP4 supplies optional sound. The desk opens paused at 720p per side. Try 1440p for a close look at a still. Use **Solo** to draw one full view while playing. **Both** and **Wipe** draw both views.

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

| v11 arena | First look in the reel | What to watch |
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

These [measurements](docs/lighting-timings.json) come from the v11 portable game in headless Chrome 158.0.8127.108 using ANGLE Metal on an Apple M1. Two CPU teams fought on every stage with Cinema enabled. Each sample skips 70 frames for initial adjustment. The ranges below cover all eight arenas.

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

The original [v08 prototype](demos/Rift%20Riot%20v08%20-%20Orbit%20Break%20%28Canvas%20vs%20WebGL%29.mp4) stretched a 640 × 360 WebGL background to fill 1280 × 720. The v09 player draws at the canvas dimensions in both modes. The v09 video has two complete 1280 × 720 frames with separate captions above and below. The recorder checks the drawing buffers, floor and zoom on all 2,319 frames. It takes PNG frames into one H.264 encode at 60 fps. The live version avoids that compression.

### What changes between the two views

The [same replay](demos/orbit-replay.js) supplies every input, hit, camera movement and scenery cue. The [shared flight plan](src/flight.js) positions the gate, fleet, meteors and deck. The same fighter sprites, hit effects, shadows, deck lights and animated rescue appear on both sides. Orbit Break was the only arena with this alternate renderer in v09. Choose the artwork and motion you prefer at the size you play.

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

Run `npm run orbitcheck -- --portable --pace` to check the cadence of the 1440p replay. This test draws every frame, one view at a time, and measures the interval between browser animation callbacks. The first implementation occasionally stalled on the first appearance of the gate tunnel. The v09 fix kept the decoded orbital textures in memory.

After that change, each renderer completed two runs of 2,319 frames, one after the throughput test and one in a new browser. Both had a median interval of 16.7 ms, a maximum of 16.8 ms and zero intervals over 25 ms. This test excludes loading and shader compilation. It cannot measure physical display or controller latency. The live viewer draws both backgrounds simultaneously and can cost more than a match.

That experiment covered one arena on one computer. The v10 rebuild carried the WebGL approach into the other seven arenas. The original painted scene remains available in the v09 viewer.

Earlier tours show the painted stages in motion. Watch [v03 · Living Arenas](demos/Rift%20Riot%20v03%20-%20Living%20Arenas.mp4), [v04 · Second Wind](demos/Rift%20Riot%20v04%20-%20Second%20Wind.mp4) and [v06 · Full Spectrum](demos/Rift%20Riot%20v06%20-%20Full%20Spectrum.mp4) or [compare versions](demos/index.html).
