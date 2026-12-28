# First Bell and On Model · v17–v18

[Play](https://davi-maciel.github.io/rift-riot/) · [Watch the ten chapters](https://davi-maciel.github.io/rift-riot/demos/#v17) · [Try local versus](https://davi-maciel.github.io/rift-riot/#versus) · [Invite a friend](https://davi-maciel.github.io/rift-riot/#online)

## Before the fight

Leave the menu open to watch all eight fighters warm up. Each takes four bars of the 116 BPM title theme, about 8.3 seconds. A portrait crosses the screen between arenas. The controls stay in place, so you can start a match at any point.

[![Each of the eight fighters practices a different technique in a different arena](first-bell/drills.webp)](https://davi-maciel.github.io/rift-riot/demos/#v17)

| Start in the replay | Fighter | Look for |
|---|---|---|
| 0:00 | Kairo | Two jab and cross combinations, a slip under the return and a rising uppercut |
| 0:08 | Nyx | A low extension, a second kick from the same chamber and a gliding reset |
| 0:17 | Akari | An opening salute, alternating blocks and a palm strike, then a high kick and bow |
| 0:25 | Zuri | Knees on the downbeat, quick steps in between and a jumping side kick |
| 0:33 | Brass | Alternating piston checks, short bursts of steam and a hammer blow into the deck |
| 0:41 | Volt | Two spring jumps, a deep crouch, a somersault and an electric kick |
| 0:50 | Rook | A low tiger stance, a shoulder rake, a forward bound and a two-claw finish |
| 0:58 | Hex | A floating seal separates, spirals around the hands and comes back together |
| 1:06 | Team select | Two independent cursors and six assist picks |
| 1:16 | Neon Ward | A projectile clash, assists, Wild Hunt and Supernova on the street and on TV |

### Comparing the warm-ups

[On Model · v18](https://davi-maciel.github.io/rift-riot/demos/#v18) plays all eight routines at 60 fps. Each side shows the same instant with the same crop. Watch Kairo switch from a crouch to a floor strike at **0:03**, Nyx balance on one leg at **0:10** and Volt tuck into a flip at **0:46**. The left half uses [the original title animation](https://github.com/davi-maciel/rift-riot/tree/56ea2d744c0eb4f094489f8fae034c6aa8d07525). The right half uses the updated drawings and timing. The [recorder](../tools/onmodel.cjs) hides the menu and keeps the original title track.

The sprite sheets fit different poses into boxes of different heights. The title now sizes each drawing against the fighter’s head, shoulders and limbs. A high kick can reach higher, and a crouch can get lower, without resizing the torso. The standing heel stays planted during kicks. During a jump the body follows the arc and the feet can tuck up beneath it. Combat sprites and hitboxes are unchanged.

The [browser check](../tools/homecheck.cjs) counts opaque pixels in each pose before the stage and effects are added. A sudden change flags a drawing for review. For example, Kairo’s floor strike used to cover **109%** more pixels than the preceding crouch. The difference is now **7%**. The check leaves room for a cape opening or a limb swinging toward the camera.

### Menu references

Two useful examples put a fighter in the spotlight in different ways. [PlayStation’s interview with the Tekken 3 team](https://blog.playstation.com/archive/2017/06/08/extended-play-how-tekken-3-made-everybody-love-kung-fu-fighting/) describes a Taekwondo demonstration timed to the music for the arcade game's attract sequence. [Bandai Namco’s Tekken 8 menu update](https://en.bandainamcoent.eu/tekken/news/tekken-8-patch-108) lets players feature a fighter on the main menu. The [KOF XV menu](https://www.snk-corp.co.jp/webmanual/kofxv/pt-br/img/gs_1b.png) also shows how much space a compact list of modes can leave for artwork.

Rift Riot uses its own fighters, stages, effects and music. Each [routine](../src/forms.js) has individual drawing holds, foot positions and takeoff and landing marks. The [camera](../src/home.js) starts moving before a jump and eases to a stop after the feet land. The menu clock is independent of combat, so a warm-up cannot deal damage, spend meter, consume a controller press or trigger discoveries.

To hold a still pose, pause a local fight and select **Motion → Reduced**. To restore the sequence, choose **Full**.

## Team select

[![Shared grid, two full-body previews and three empty slots on each side of a rotating globe](first-bell/team-select.webp)](https://davi-maciel.github.io/rift-riot/#versus)

Each player starts on their own side of the grid. You both see the same eight fighters and can move independently, even when you want the same lead. The center globe and rings turn behind the cards. When you pick a fighter, their preview gives way to three assist types. The other player can keep picking.

### Assist types

Choose a fighter, move to **A**, **B** or **C**, then confirm. Only the highlighted move gets a name under the list. On touchscreens you can tap a type directly. Back closes a pending choice. Press it again to undo your last pick. **Auto pick** keeps confirmed choices and uses the defaults in **bold** for new slots.

[![Nyx choosing Low while Volt chooses Projectile](first-bell/assist.webp)](https://davi-maciel.github.io/rift-riot/#versus)

| Fighter | A | B | C |
|---|---|---|---|
| Kairo | Projectile · Solar Flare | Dash · Burn Drive | **Anti-air · Helix Upper** |
| Nyx | Projectile · Frost Disc | **Low · Ice Slide** | Freeze · Cold Snap |
| Brass | Projectile · Boiler Shot | Armored dash · Freight Train | **Low · Fault Line** |
| Zuri | Projectile · Sound Wave | **Dash · Break Spin** | Anti-air · Pinwheel |
| Rook | Projectile · Wind Fang | **Overhead · Wild Pounce** | Anti-air · Avalanche |
| Akari | **Projectile · Spirit Bloom** | Dash · Fan Dance | Anti-air · Sky Blossom |
| Hex | Projectile · Dark Matter | **Tracking · Rift Spike** | Anti-air · Event Horizon |
| Volt | **Projectile · Arc Flash** | Dash · Overclock | Anti-air · Short Circuit |

[![All six roles under the locked team portraits](first-bell/roster.webp)](first-bell/roster.webp)

The lead’s assist becomes available after a tag. At arena select, go back to edit a team. Online, choose **Edit team**. Your opponent keeps their lineup. Cinema lighting is automatic across the game.

### Controller prompts

[![DualShock 4 prompts on the title screen](first-bell/ps4.webp)](first-bell/ps4.webp)

Focus the game and tap the D-pad. **Controls** shows **PS4** when the pad takes over. With **Auto**, the next keyboard navigation press switches back to keys. Fullscreen and mute leave the current prompts alone. To keep one layout, press **R3** or **P** and choose it explicitly. A single pad controls P2 in local versus and your own seat online.

## Super Neon

Open the [live viewer](https://davi-maciel.github.io/rift-riot/demos/ward.html#snes), pause a move and switch between the two views. These images show the same frame of Solar Flare. Look for the fireball, Kairo’s hands and the reflections on the wet street.

| TV feed | In arena |
|---|---|
| [![Super Neon at 256 × 128](first-bell/super-neon.webp)](first-bell/super-neon.webp) | [![The hanging screen above Kairo and Rook in the full arena](first-bell/street.webp)](first-bell/street.webp) |

**Super Neon** uses a 256 × 128 picture with five bits per color channel, tiny portrait drawings and a compact scoreboard. [Crimson Ink](https://davi-maciel.github.io/rift-riot/demos/ward.html#ink) and [Pocket Circuit](https://davi-maciel.github.io/rift-riot/demos/ward.html#pocket) show the same street in two other styles. **Use style** saves a choice for this browser. Opening a preview leaves your saved selection alone.

## How to check it

- [Routine tests](../tests/forms.test.cjs) check pose variety, framing, recovery, jump counts and repeatable seeking. [Title checks](../tools/homecheck.cjs) inspect the drawings and controls on screen.
- [Assist tests](../tests/assist-pick.test.cjs) compare the role labels with the actual attacks. [Online checks](../tools/onlinecheck.cjs) follow the picks into the match and through a rematch.
- [Broadcast checks](../tools/broadcastcheck.cjs) compare live poses and effects on all three stations. They also compare two consecutive enlarged frames with the images sent to the in-arena display.
- [The recording script](../tools/firstbell.cjs) drives a local match with two simulated controllers. The last chapter advances the scenery to the broadcast phase so the TV is already in view. The normal arena still evolves over time.
