# Stage Tour

[Play offline](Rift%20Riot.html) · [Watch Living Arenas](demos/Rift%20Riot%20v03%20-%20Living%20Arenas.mp4) · [Watch Second Wind](demos/Rift%20Riot%20v04%20-%20Second%20Wind.mp4) · [Compare versions](demos/index.html)

Try a fight on **Hadal Lift**. Watch the depth marks go by on the cables. Coral ledges slide up past you as the water darkens. When the first fighter goes down, the next teammate enters over a trench full of glowing vents. Watch for the arms rising behind the deck.

## Look around

Press **B** on the title screen or at arena select. You can jump to every chapter without unlocking it. If you enter from arena select, the arena you land on stays selected when you return.

| Action | Keyboard | Controller | Touch or mouse |
|---|---|---|---|
| Open Stage Tour | B | RB | Tour |
| Change arena | A / D or left / right | Left / right | Arrows beside the scene |
| Change chapter | W / S or up / down | Up / down | Chapter name |
| Hide or show controls | Enter | A | Hide UI, then tap anywhere |
| Replay a discovered visitor | R | Y | Replay secret |
| Return | Esc or B | B | Back |

In a fight, press Esc and set **Motion** to **Reduced** to turn off deck bobbing, camera shake and close particles. Distant scenery scrolls more slowly. The same controls, movement and damage apply in both settings. Your browser remembers this preference when local storage is available.

## Moving platforms

[![Four traveling arenas at four moments in the fight](docs/platforms.webp)](docs/platforms.webp)

| Arena | What to watch for |
|---|---|
| **Cloud Express** | Propellers turn over a chain of islands. Bridge cables race by the carriage as the railway disappears into the clouds. A whale swims past the sunset terminal. Sky clippers sail through a midnight squall. |
| **Hadal Lift** | A whale shark threads the ruins in the shallows. Jellyfish drift past the spotlights. A luminous lure emerges near the wreck. Six independently moving arms rise around the lift at the vents. |
| **Furnace Rush** | Ladles swing over a rail line. The hauler runs through a gear train and out over the lava. The final press drops between spinning flywheels and kicks sparks across the hall. |
| **Orbit Break** | The deck pulls clear of the launch tower. A rotating gate expands until you pass through it. A fleet threads the rings of a planet. Near the black hole, rocks spiral in while racers skim over the disk. |

## Original arenas

[![Four original arenas at four moments in the fight](docs/landmarks.webp)](docs/landmarks.webp)

| Arena | What to watch for |
|---|---|
| **Sunset Line** | A ferry leaves a wake behind the railway. The lights come on across the bay. Fireworks burst above the skyline as a paddle steamer brings a tiny jazz band into port. |
| **Moonfall** | Petals drift in front of the shrine. Lanterns rise between the waterfalls as the moon turns red. Watch for the fox, then follow the arc of the luminous koi through the gate. |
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

The floor, fighters, shadows and collision boxes share a camera transform. Deck motion is visual. Every arena has the same combat space. Distant panoramas shift less than nearby rails, trees, cables, traffic and debris. Reflections sample narrow moving strips from the water. The orbital gate projects stars outward from a vanishing point.

A match runs at 60 simulation ticks per second. Hits, hypers, wall bounces, bursts and knockouts smoothly advance the first journey. When either team loses its first fighter, the fourth chapter starts as the next fighter arrives. An early knockout leaves at least six stage seconds in the first destination. In a stalemate, Training or Stage Tour, the final event begins at 48 seconds. Pausing stops these clocks. The scenery never consumes the combat random sequence.

The [scene clock](src/engine.js), [timings](src/data.js), [camera and drawing routines](src/world.js), [original sets](src/districts.js), [traveling sets](src/voyages.js) and [final events](src/encore.js) are separate from the packed art. See the [art catalog](docs/stage-prompts.md) for every prompt, source and packed asset. With the original sheets present, run `node tools/world.cjs` and then `npm run build` to repack the art. Normal builds only need the packaged assets.
