# Rift Riot sound effects

The effects bank contains 321 one-shots. There are 56 special releases, eight command normals and 142 clips for 24 solo hypers. The remaining sounds cover movement, contact, the team move, menus and 24 events in the scenery. Each arena also has its own stereo loop.

## Inside the bank

- **Contact.** A jab puts a fast crack over a short resonant body. Kicks have a wider second impact. The heavy variants add fractured wood and low air pressure. Rapid strings use six shorter takes with fabric sweeps alternating between hands. Blocks add a metal transient and ringing plate.
- **Movement and menus.** Shoes and cloth carry the small movements. The larger swings add a moving whistle. The controls combine physical switches, finger snaps, metal tines and vinyl. The two sides of the versus screen hit together near frame 13 of the 15-frame portrait slide.
- **Attacks.** The `move_` keys follow move IDs in [the game data](src/data.js). Each release starts on the first active frame. Heavy versions play more slowly with a slight lift in level. Existing named voice lines stay with their moves. The newcomers pair the cast’s own battle cries with new releases.
- **Hypers.** Each has a dedicated `start_` cue for the cut-in and a `move_` release. Most rotate three `strike_` takes with different timing and emphasis on contact. Rook’s suplex has one catch followed by a separate slam. The last unblocked hit fires the `finish_` cue. The team attack keeps its shared wind-up. Each member then plays their own release and contacts at a lower level. The original generic wind-up remains in the Sound Lab under Power for comparison.
- **Arenas.** Sunset Line has a train passing over waves and seabirds. Moonfall has insects, dry leaves and a distant bell. Neon Ward has two layers of rain and passing traffic. At Titan Falls, birds and old machinery carry over the waterfall. Each 18-second loop joins two seconds of overlapping material with an equal-power crossfade.
- **Moving platforms.** [The travel effects](tools/foley/travel.py) add the rhythm of rail joints, distant rotors, pressure creaks, sonar and a thruster drone. Two linked pitches make the Leviathan’s call. Each crossing, hidden visitor and finale has a separate stereo cue.
- **[Midnight Masque](tools/foley/masque.py).** Oarlocks and a distant bell echo across the canal. The boat’s wake reverberates under a stone arch before the curtains sweep apart. The gondola beats its wings three times as it crosses from left to right. Seventeen pairs of vanes click into place across the stereo field when the clockwork peacock fans its tail.
- **In play.** Press N on the title screen, then C for SFX. Each fighter’s collection includes the seven specials, command normal, then each hyper in playback order. Use the clip selector to hear the wind-up, release, contacts and finish separately. Move past the fighters for shared sounds and the arena collections. The Arena ambience slider controls the loops and all 24 scenery events in play.

| Fighter | Signature sounds |
| --- | --- |
| Kairo | Fireplace crackle, whistling meteors, fractured stone and rising steam |
| Nyx | Splitting ice, ricochets between glass facets and a clock ticking in reverse |
| Brass | Moving pistons, a passing steam whistle and chain links taking up slack |
| Zuri | Turntable cuts, rattling speaker grilles and kicks echoed across the stereo field |
| Rook | Slashes, padded paw strikes and growls made with modelled vocal folds and slowed scrapes |
| Akari | Folding paper, articulated wing beats, temple bells and unfolding blades |
| Hex | Flanged air, ringing scythe sweeps and portals bending pitch in opposite directions |
| Volt | Welding arcs, spring-loaded bumpers and bursts of collapsing air bubbles |

## Rebuild

The game uses the packaged files in `assets/audio/effects/`. Rebuilding them needs Python, Node.js, curl, bsdtar and FFmpeg with libmp3lame. The build was tested with Python 3.13 on macOS, where the system `tar` is bsdtar. On Linux, install libarchive's `bsdtar` to read the two 7z archives.

Run from the repository root. The first build fetches roughly 205 MiB of CC0 recordings into the cache. [The source manifest](tools/foley/sources.py) records each download URL and SHA-256 digest. Rendering uses seeded variations and works offline once the cache is populated.

```sh
export FOLEY_CACHE="${TMPDIR:-/tmp}/riot-foley"
python3 -m venv "$FOLEY_CACHE/env"
"$FOLEY_CACHE/env/bin/python" -m pip install -r tools/foley/requirements.txt
"$FOLEY_CACHE/env/bin/python" tools/foley/build.py
"$FOLEY_CACHE/env/bin/python" tools/pack-effects.py "$FOLEY_CACHE/export"
"$FOLEY_CACHE/env/bin/python" tools/audio-timing.py
npm run build
```

`build.py --only techniques` renders the original fighter releases. The [hyper pass](tools/foley/hypers.py) and [additional specials](tools/foley/extensions.py) use short fragments of those lossless masters, contact sounds and movement alongside new synthesis. After the first build, use `build.py --only hypers` and `build.py --only extensions` to rebuild those groups offline. The other groups are `impacts`, `motion`, `interface`, `combat`, `scenes` and `travel`.

Render `scenes`, `interface` and `techniques` before `travel`. Cloud Express, Hadal Lift and Orbit Break use material from the first four environments. Midnight Masque also uses small cuts of switches, paper and water from the menu and fighter sounds. Once those masters exist, `"$FOLEY_CACHE/env/bin/python" tools/foley/masque.py` renders just the canal and its three events offline.

Use `build.py --check` to verify an existing render without downloading or changing any files. The checks cover the cue list, duplicate waveforms, onset, release, peak level, loop length, channel separation and seam continuity. `npm run soundcheck` then exercises the packaged clips through the browser mixer.

The intermediate WAVs are 48 kHz, 16-bit PCM with sample peaks at −1 dBFS. The packer adds guard time between clips, writes the MP3 bank and its timing index, and encodes each ambience loop separately. Raw third-party recordings stay in the cache.

## Recording credits

All sampled sources below were published under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Thank you to the recordists. Links point to the individual source pages with their license information.

### OpenGameArt

- Independent.nu, submitted by qubodup — [37 hits/punches](https://opengameart.org/content/37-hitspunches)
- artisticdude — [Swishes Sound Pack](https://opengameart.org/content/swishes-sound-pack)
- rubberduck — [100 CC0 metal and wood SFX](https://opengameart.org/content/100-cc0-metal-and-wood-sfx) and [30 CC0 SFX loops](https://opengameart.org/content/30-cc0-sfx-loops)
- OwlishMedia — [Sound Effects Pack](https://opengameart.org/content/sound-effects-pack), including steps, cloth, paper, djembe, switches, claps, scrapes, crickets and turntable noise
- bart — [Steam release sounds](https://opengameart.org/content/steam-release-sounds)
- qubodup — [20 Rustles of dry leaves](https://opengameart.org/content/20-rustles-dry-leaves)
- isaiah658 — [Ambient Bird Sounds](https://opengameart.org/content/ambient-bird-sounds)
- Ylmir — [Rain (loopable)](https://opengameart.org/content/rain-loopable)

### BigSoundBank

- DenisChardonnet — [Sea Waves with Tern Calls](https://bigsoundbank.com/mer-vagues-moyennes-et-mouettes-s0267.html)
- Joseph Sardin and Axeline T. — [Thunder #5](https://bigsoundbank.com/thunder-5-s3116.html)
- Joseph Sardin — [Train passes #2](https://bigsoundbank.com/train-passes-2-s1063.html), [Cars passing](https://bigsoundbank.com/cars-passages-s0556.html) and [Mini waterfall](https://bigsoundbank.com/mini-cascade-s0996.html)
- Joseph Sardin — [Fireplace #5](https://bigsoundbank.com/fireplace-5-s2857.html), [Broken glass](https://bigsoundbank.com/broken-glass-s0771.html), [Cracking ice #4](https://bigsoundbank.com/cracking-ice-4-s2208.html) and [Short welds](https://bigsoundbank.com/short-welds-s0952.html)
- Joseph Sardin — [Vinyl Scratch #5](https://bigsoundbank.com/vinyl-scratch-5-s2862.html), [Vinyl Scratch #11](https://bigsoundbank.com/vinyl-scratch-11-s2868.html), [Snare drum #6](https://bigsoundbank.com/snare-drum-6-s2309.html), [Closed hi-hat #7](https://bigsoundbank.com/hi-hat-close-7-s2302.html) and [Open hi-hat #2](https://bigsoundbank.com/hi-hat-open-2-s2291.html)
