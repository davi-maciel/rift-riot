# How long does a pose stay on screen?

Every fighter in Rift Riot v19 spent **31 of 40 airborne ticks in the same pose** on an unassisted neutral jump. The body changed once, nine ticks after takeoff. The feet kept rising, reached the apex and came all the way down with the same silhouette. This is the clearest place to look for a difference in motion.

## See it in motion

[Motion Lab](https://davi-maciel.github.io/rift-riot/demos/motion.html#kairo/jump) plays the original and current drawings on one clock. **Space** pauses, **← / →** step one tick, **Shift + ← / →** step to a change of pose and **G** overlays the adjacent drawings. **R** reveals the opponent when available. Choose **Play all** or press **T** to go through the whole roster.

<a href="https://davi-maciel.github.io/rift-riot/demos/motion.html#kairo/jump/cast"><picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="motion/jump-still.webp">
  <img src="motion/jump.webp" alt="Eight neutral jumps in sync at half speed. The top row holds the same figure during the apex and landing. The new lower row shows each fighter’s own arc and descent.">
</picture></a>

The strip shows the first cut of the new jumps from v20. Every neutral jump above lasts the same 40 airborne ticks. Motion Lab’s counters include the lead-in and landing. The line below the move buttons counts the airborne poses separately. On the top row, one drawing lasted through most of the ascent, the apex and the entire descent. On the bottom row the longest hold is five or six ticks. Look at Brass’s fists closing over his chest, Zuri opening her legs into a split and Volt catching air between his fingers.

- [Cast](https://davi-maciel.github.io/rift-riot/demos/motion.html#kairo/jump/cast) plays all eight fighters side by side. Press **C** or flick the right stick down. The yellow outline selects the fighter whose timing appears below. Select a portrait to change it. Press a fighter in the lineup to see the same pose up close.
- [Rivals · v21](https://davi-maciel.github.io/rift-riot/demos/#v21) shows the same exchanges in the old engine and the current build at half speed, with live effects, lighting and both fighters. A full-speed fight follows each pair. The counter tracks distinct poses of the fighter named beside the portrait. Both sides share the new camera and framing. Each animated body, trail and effect comes from its own build.
- [Follow Through · v20](https://davi-maciel.github.io/rift-riot/demos/#v20) isolates 32 short movements, four per fighter. This first cut predates the guard-release and directional-input fixes. Its fade catches the last announcer call. Rivals lets the full line play.
- The [interactive comparison](https://davi-maciel.github.io/rift-riot/demos/motion.html#nyx/trinity/54/rival) isolates body drawings so hit flashes, trails and cut-ins cannot hide them. It preserves the seven moving throw samples. It skips unchanged ticks during hit stop and super cut-ins. **Rival** includes both teammates through their recovery for the team hyper. Click a timeline to pause, then copy the URL to share that exact frame.

### Reading the lineup

Cast has 81 comparisons, including [the first hyper](https://davi-maciel.github.io/rift-riot/demos/motion.html#kairo/nova/42/cast) and [an aerial kick](https://davi-maciel.github.io/rift-riot/demos/motion.html#zuri/ahk/20/cast). The top and bottom rows share one scale and one floor. A narrow column follows part of a long advance horizontally, with floor marks showing the travel. To inspect the whole path on a fixed camera, tap the fighter.

The clips start together and keep their own timing. Stances repeat. A check mark or a striped tail in the timeline means a fighter has finished while others are still moving. The last pose stays visible until the longest clip ends. This extra time adds no ticks to the measured hold. Special moves, commands, assists, hypers and trials match by slot, with the individual names on the lower row where they differ. The 24 clips without a full set of peers, including [Volt’s triple jump](https://davi-maciel.github.io/rift-riot/demos/motion.html#volt/tripleJump), stay in the individual lists.

## What changed in Rift Riot

A drawing is a cel. A frame is one tick of game time. A drawing can last several ticks or return later. The counts below use the opaque pixels of the actual body art. They exclude artwork outside the action, including setup and settling.

| Test | v19 | v21 |
|---|---:|---:|
| Neutral jump, distinct airborne cels | 2 | 11–12 |
| Longest hold on that jump, ticks | 31 | 5–6 |
| Forward / backward walk, distinct cels | 8 / 8 | 16 / 16 |
| Drawings shared by both walk directions | 8 | 0 |
| Standing loop, distinct cels | 9 | 16 |
| Median hold in the standing study, ticks | 12 | 7 |
| High and low blocks in the test clips | Same drawing | Four drawings each, separate sets |
| Light / medium / heavy normals, median cels | 3 / 3.5 / 5 | 4 / 6 / 8 |
| Heavy recovery, median cels | 2 | 4 |
| Final contact stays into recovery | 0 of 144 | 78 of 144 |
| Specials holding any pose for 20+ ticks | 33 of 112 | 0 of 112 |
| Hypers holding any pose for 20+ ticks | 6 of 24 | 0 of 24 |

A long contact hold can sell weight. A legal cancel still cuts straight to the next attack. The timing choices vary with the fighter. For example, Brass holds Max Pressure two ticks longer on its longest active drawing, while Kairo’s Supernova drops from 56 to seven.

### Eight performances

Each fighter has 18 normals across standing, crouching and airborne attacks. The **unique to one** column counts the drawings used in exactly one of those normals, regardless of use elsewhere. Each link opens a comparison.

| Fighter | All normal cels | Unique to one | Watch for |
|---|---:|---:|---|
| Kairo | 24 → 97 | 8 → 88 | [Tuck and flare](https://davi-maciel.github.io/rift-riot/demos/motion.html#kairo/jump) at the apex. His tail follows his hips. [Supernova](https://davi-maciel.github.io/rift-riot/demos/motion.html#kairo/nova/38/rival) shifts his weight behind his palm. |
| Nyx | 24 → 98 | 9 → 86 | [Ice Slide](https://davi-maciel.github.io/rift-riot/demos/motion.html#nyx/glide) keeps the knees folded between the motion input and the lunge. Her [wings](https://davi-maciel.github.io/rift-riot/demos/motion.html#nyx/retreat) flare on retreat. |
| Brass | 22 → 97 | 5 → 90 | A short [piston wind-up](https://davi-maciel.github.io/rift-riot/demos/motion.html#brass/hp/15/rival) followed by a heavy settling beat. Check how the fists shelter the head on a [block](https://davi-maciel.github.io/rift-riot/demos/motion.html#brass/guard/rival). |
| Zuri | 24 → 98 | 8 → 87 | She shifts through a [ginga](https://davi-maciel.github.io/rift-riot/demos/motion.html#zuri/idle) and plants one hand to swing her legs through [Break Spin](https://davi-maciel.github.io/rift-riot/demos/motion.html#zuri/spin/rival). |
| Rook | 24 → 97 | 8 → 88 | A [wall spring](https://davi-maciel.github.io/rift-riot/demos/motion.html#rook/wallSpring) gathers the paws. The [throw](https://davi-maciel.github.io/rift-riot/demos/motion.html#rook/grab/15/rival) follows two bodies across the catch, lift and release. |
| Akari | 24 → 97 | 8 → 90 | Watch the extended sleeve and wrist on [Bell Palm](https://davi-maciel.github.io/rift-riot/demos/motion.html#akari/cmd5/24/rival). Her [float](https://davi-maciel.github.io/rift-riot/demos/motion.html#akari/float) suspends the pose while the sleeve settles. |
| Hex | 23 → 98 | 6 → 92 | The [stance](https://davi-maciel.github.io/rift-riot/demos/motion.html#hex/idle) closes around an invisible thread. The cloak changes shape behind the wrist in [Night Harvest](https://davi-maciel.github.io/rift-riot/demos/motion.html#hex/reaper/rival). |
| Volt | 23 → 98 | 7 → 86 | A frog’s crouch turns into a [triple jump](https://davi-maciel.github.io/rift-riot/demos/motion.html#volt/tripleJump). Follow the [launch and chase](https://davi-maciel.github.io/rift-riot/demos/motion.html#volt/trial6/46/rival), then see the [missed rush](https://davi-maciel.github.io/rift-riot/demos/motion.html#volt/miss-pinball/93/rival). |

## How the drawings stay together

1. **Start from one model.** The original pipeline already referenced earlier sheets. It isolated the silhouettes into a uniform grid and shared many drawings between moves. For this pass the built-in ImageGen tool took each fighter’s own existing stance sheet as a model. A written sequence specifies each action in a 4 × 4 sheet, including direction, costume, anatomy, the loaded pose, the hit and its release. Compare [Kairo’s reference](../assets/stances/kairo.png), [the jump prompt](../art/motion/kairo/flight.txt) and [the source sheet](../art/motion/kairo/flight.png).
2. **Register each pose.** The [packer](../tools/motion.cjs) separates the silhouettes, maps the colors to the model’s palette and gives each drawing its own scale and pivot. The [jump register](../art/motion/flight.cjs) places the body at the intended height even when the feet tuck or a wing opens. Attack contacts use the active height band of the existing move. Edited pixels repair details like Volt’s three finger pads in a handstand.
3. **Direct the timing.** A contact sheet supplies options. Each [standing attack](../src/standing.js), [arc](../src/airborne.js), [step](../src/footwork.js), [reaction](../src/response.js), [throw](../src/grapple.js) and [idle gesture](../src/acting.js) has a separate sequence. A step follows distance traveled. A jump follows takeoff, the apex and the descent. Hit stop holds the body and a cancel interrupts it. A return to idle starts on a breath. No image model runs during a match, and no crossfade invents an intermediate limb.
4. **Test the joins.** A source image can still drift, gain a finger or change the costume. Build checks catch missing or repeated cels, overlapping crops and registration errors. Silhouette area, center of mass, palette overlap and single-tick reversals identify transitions to inspect by eye. For example, review caught a single backward stride after a blocked attack and a momentary upright step while rolling a quarter-circle. Removing those frames from the pose selector preserves the original inputs.

The 21 sheets per fighter provide 336 new cels each, **2,688 in all**. The old 65 slots per fighter stay available for A/B playback. All new cels appear in at least one of the 672 clips including lead-ins and landings. There are 547 clips with a rival, including 27 intentional misses. The before side agrees with the pinned v19 revision on the selected cel, pixels and pivot. Replay checks also compare positions, health, move ticks, freezes and results on every sampled match tick.

For normals, the median absolute distance from the collision front to the rightmost opaque pixel inside its vertical band fell from 12.65 to 1 game pixel. The largest difference fell from 75.72 to 4.47. This is a reach diagnostic. A sleeve or tail can also enter that band. For each grounded walk, the average planted toe position at the middle of each loaded exposure varies by less than one pixel across a support phase. That excludes heel and toe transfers, and the gliding fighters. These numbers cannot certify the anatomy of a drawing.

## Counting what changes

One simulation tick can change the hitbox while leaving the body drawing alone. I counted a **hold** as consecutive ticks with the same body image ID. Reusing that ID later adds a hold. An ID counts once per clip in the **distinct** column. These counts exclude support effects, trails, palette swaps and movement of the whole sprite. Two IDs can also point to visually similar artwork.

The table compares the eight Rift Riot fighters at `09c3a64` with eight characters sampled from [Anotak’s MvC2 tables](https://zachd.com/mvc2/data/anotak/). Each cell is a median. The three normal attack rows each cover 48 clips per game across punches and kicks, standing, crouching and airborne.

| Motion | Rift distinct | Sample distinct | Rift holds | Sample holds | Rift ticks | Sample ticks |
|---|---:|---:|---:|---:|---:|---:|
| Standing loop | 9 | 8 | 15 | 8.5 | 192 | 52 |
| Jump | 2 | 9 | 2 | 11 | 40 | 42 |
| Light | 3 | 4 | 4 | 4 | 15.5 | 17 |
| Medium | 3.5 | 6 | 4 | 7 | 18.5 | 28.5 |
| Heavy | 5 | 8.5 | 5.5 | 9.5 | 27 | 40 |

**Idle.** Rift Riot v19 already had nine slots per character. It held them for 9–19 ticks with a pooled median of 12. The sample's median hold was four ticks, with huge stylistic variation. [Sentinel](https://zachd.com/mvc2/data/anotak/PL34_DAT_animgroup0.html) alternates two IDs across six holds. [Strider](https://zachd.com/mvc2/data/anotak/PL05_DAT_animgroup0.html) uses 20. Rift’s full loop includes two breaths and a signature gesture. We kept the long breath and gave the hands, fabric and machinery their own smaller beats.

**Steps and direction changes.** Rift v19 walked the same eight slots in both directions. The two sampled walk clips have a median of 11 distinct images each, and six of the eight fighters share zero IDs between the two. The first turn, crouch entry and guard clips have 3–6, 3–5 and 2–6 IDs respectively. Rift flipped instantly and used one pose each for crouch and guard. Even a brief weight transfer helps explain how an opponent crossed behind you. The facing and input response still switch immediately.

**Attacks.** A standing light punch lasts 14 ticks for [Ryu](https://zachd.com/mvc2/data/anotak/PL00_DAT_animgroup7.html), [Strider](https://zachd.com/mvc2/data/anotak/PL05_DAT_animgroup7.html) and [Rogue](https://zachd.com/mvc2/data/anotak/PL0A_DAT_animgroup7.html). Their respective counts are two, four and six distinct IDs. Ryu holds the last active image for five ticks into recovery. In the wider sample 42 of 142 attacks with complete timing keep the last active ID for at least the first tick of recovery. Rift v19 does so in zero of 144. Heavy recovery alone uses a median of five IDs in the sample and two in Rift. Give a committed strike time to extend, recoil and settle. Cut straight to the next move on a legal cancel.

**Identity.** Counting each fighter’s 18 normals together, Rift v19 uses 22–24 distinct slots per fighter. Only 5–9 slots appear in just one normal. The sample uses 48–139 IDs, of which 38–127 appear in just one normal. Light attacks already average a similar time per hold in both games, with medians of 4.29 and 4.08 ticks per clip. Distinctive silhouettes for different attacks offer a larger opportunity than a blanket speed change.

## Contact and timing

The sibling `llm-fight` checkout at `58c701e` contains 486 normal attacks in `catalog/reference/anotak`. Across 27 fighters the standing light punch medians are three ticks of startup, three active, nine recovery and ten listed hitstop. Rift has the same three phase lengths and freezes for four ticks on a clean hit. For standing heavy punch the reference medians are 9, 4 and 23.5 ticks from 24 complete windows, with 12 listed hitstop across 27. Rift has 7, 5, 14 and a seven-tick freeze.

Pause and action timing affect combo feel. The table above measures uninterrupted animation, with freezes counted separately. Test timing changes against input buffering, punishes and network replays before changing the simulation.

## Reproducing the study

Run from a checkout with the original commit available. The first command is offline. The second adds 96 public HTML tables, read serially in memory. It follows no image or video links.

```sh
node tools/animation-study.cjs
node tools/animation-study.cjs --fetch
npm run celcheck -- --compare
npm run celcheck -- --issues
npm run motionstress
npm run motioncheck
```

The [study tool](../tools/animation-study.cjs) reads the original engine and data from Git, steps real jumps and contacts and samples every normal through its original pose selector. A normal advances from tick zero to one before the first paint and clears at its listed total. The measured display length is therefore one tick shorter than its nominal window. Walk duration estimates use stride length and unobstructed movement speed.

Supply `--library /path/to/llm-fight` if it is outside the default sibling location. The tool follows `harness/tools/anotak_extract.py` for normal labels and checks durations against the local catalog when present. Sentinel’s standing and crouching heavy punches have no reported active window, so neither contributes to the recovery comparison.

The sample covers Ryu, Strider, Rogue, Spider-Man, Hulk, Amingo, Storm and Sentinel. [Group labels](https://zachd.com/mvc2/data/anotak/PL00_DAT_atk.html) identify the movement families. Standing and walking use slots 0, 2 and 3 of group 0, jump uses slot 0 of group 1, and transition counts use slot 0 of groups 2–5. These are authored clips. Their exact playback can vary with game speed, interruption, state changes and looping. The local bridge’s `anim` field identifies animation state, and the available recordings top out at 30 fps. Neither resolves every drawing change.
