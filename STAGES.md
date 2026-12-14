# Stage Tour

[Play offline](Rift%20Riot.html) · [Watch Full Spectrum](demos/Rift%20Riot%20v06%20-%20Full%20Spectrum.mp4) · [Watch Living Arenas](demos/Rift%20Riot%20v03%20-%20Living%20Arenas.mp4) · [Watch Second Wind](demos/Rift%20Riot%20v04%20-%20Second%20Wind.mp4) · [Compare versions](demos/index.html)

Try a fight on **Hadal Lift**. Watch the depth marks go by on the cables. Coral ledges slide up past you as the water darkens. When the first fighter goes down, the next teammate enters over a trench full of glowing vents. Watch for the arms rising behind the deck.

## Look around

Press **B** on the title screen or at arena select. You can jump to every chapter without unlocking it. If you enter from arena select, the arena you land on stays selected when you return.

| Action | Keyboard | Controller | Touch or mouse |
|---|---|---|---|
| Open Stage Tour | B | R1 / RB | Tour |
| Orbit Break renderer | G | L2 / LT | Renderer badge |
| Change arena | A / D or left / right | Left / right | Arrows beside the scene |
| Change chapter | W / S or up / down | Up / down | Chapter name |
| Hide or show controls | Enter | ✕ / A | Hide UI, then tap anywhere |
| Replay a discovered visitor | R | △ / Y | Replay secret |
| Return | Esc or B | ○ / B | Back |

In a fight, press Esc and set **Motion** to **Reduced** to turn off deck bobbing, camera shake and close particles. Distant scenery scrolls more slowly. The same controls, movement and damage apply in both settings. Your browser remembers this preference when local storage is available.

## Orbit Break in WebGL 2

Press **G** or **L2 / LT** on the title screen to start the GPU tour. Press the same button again for **Split** and once more for **Canvas**. During arena selection or a paused fight on Orbit Break, the same controls switch views. The game remembers the last full view, leaving Split as a temporary comparison.

[![A live split view of the same location in the Canvas and WebGL 2 stage renderers](docs/orbit.webp)](docs/orbit.webp)

The [first comparison, v08](demos/Rift%20Riot%20v08%20-%20Orbit%20Break%20%28Canvas%20vs%20WebGL%29.mp4), shows the original 640 × 360 WebGL backdrop enlarged to fill the 1280 × 720 game view. The Canvas version draws straight to the output. This recording documents the prototype and its lower detail budget. Each frame shows the same scene clock and camera on both sides.

The [WebGL 2 renderer](src/orbit.js) uses a textured planet, a rotating gate, orbital debris and a moving star field. Only this arena changes. The fighters, attack art, floor position, camera, timing and hitboxes stay the same in both versions. The painted stage is the default and takes over if WebGL 2 is missing or the graphics context is lost.

Run `npm run orbitcheck -- --portable --bench` to compare the two on your device. It alternates identical 60-tick fights at five points in the journey and reads back the last frame of each batch. The result includes simulation, background, fighters and HUD drawing. It measures batch throughput and does not predict the frame rate of a visible tab.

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

Each skywhale uses an 18-pose cycle with a pause as the flukes reverse. The calf follows on its own rhythm. The whale shark uses nine poses. The [animal animation code](src/life.js) anchors swimmers by the eye as their bodies flex. Moonfall’s fox runs on its own 22-second clock, with six jumps, three perches and a shadow that stays on the wood.

The floor, fighters, shadows and collision boxes share a camera transform. Deck motion is visual. Every arena has the same combat space. Distant panoramas shift less than nearby rails, trees, cables, traffic and debris. At a wall, a high jump widens the view. The camera moves inward to keep the edges of the arena on screen. Background parallax now follows the players’ horizontal motion separately so that lens adjustment no longer pulls the skyline sideways. Reflections sample narrow moving strips from the water. The orbital gate projects stars outward from a vanishing point.

A match runs at 60 simulation ticks per second. Hits, hypers, wall bounces, bursts and knockouts smoothly advance the first journey. When either team loses its first fighter, the fourth chapter starts as the next fighter arrives. An early knockout leaves at least six stage seconds in the first destination. In a stalemate, Training or Stage Tour, the final event begins at 48 seconds. Pausing stops these clocks. The scenery never consumes the combat random sequence.

The [scene clock](src/engine.js), [timings](src/data.js), [camera and drawing routines](src/world.js), [original sets](src/districts.js), [traveling sets](src/voyages.js) and [final events](src/encore.js) are separate from the packed art. See the [stage art catalog](docs/stage-prompts.md) and [Full Spectrum](docs/evolution-art.md) for the prompts, sources and packed assets. With the original sheets present, run `node tools/world.cjs` and then `npm run build` to repack the art. Normal builds only need the packaged assets.
