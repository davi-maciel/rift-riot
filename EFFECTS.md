# Rift Riot sound effects

The effects bank contains 163 one-shots. It pairs 90 shared sounds with individual releases for 32 specials, eight command normals, eight hypers and the team attack. Another 24 cues follow the action in the scenery. Each arena has its own stereo loop.

## Inside the bank

- **Contact.** A jab puts a fast crack over a short resonant body. Kicks have a wider second impact. The heavy variants add fractured wood and low air pressure. Rapid strings use six shorter takes with fabric sweeps alternating between hands. Blocks add a metal transient and ringing plate.
- **Movement and menus.** Shoes and cloth carry the small movements. The larger swings add a moving whistle. The controls combine physical switches, finger snaps, metal tines and vinyl. The two sides of the versus screen hit together near frame 13 of the 15-frame portrait slide.
- **Attacks.** The `move_` keys follow move IDs in [the game data](src/data.js). The `hyper` and `team` cues build through the cut-in and wind-up. Each release starts on its first active frame. Akari's volley has one short sound per flower.
- **Arenas.** Sunset Line has a train passing over waves and seabirds. Moonfall has insects, dry leaves and a distant bell. Neon Ward has two layers of rain and passing traffic. At Titan Falls, birds and old machinery carry over the waterfall. Each 18-second loop joins two seconds of overlapping material with an equal-power crossfade.
- **Moving platforms.** [The travel score](tools/foley/travel.py) filters those four environments and adds the rhythm of rail joints, distant rotors, pressure creaks, sonar, furnace vents and a thruster drone. Two linked pitches make the kraken's call. The forge press combines a low impact with a pair of bronze resonances. Each of the eight stage crossings, hidden visitors and fourth chapters has a separate stereo cue.
- **In play.** The Arena ambience slider controls the loops and all 24 triggered cues. To hear them in isolation, press N on the title screen, then C for Effects. Move past the fighters to Locations, Encores or Sightings.

| Fighter | Signature sounds |
| --- | --- |
| Kairo | Fireplace crackle, dry leaves, thunder and pitched air |
| Nyx | Splitting ice, glass splinters and high resonant modes |
| Brass | Metal latches, vents and alternating piston strokes |
| Zuri | Turntable cuts, a warped drum break, short plucked chords and stereo echoes |
| Rook | Three staggered metallic slashes and a growl made from slowed scrapes |
| Akari | Folding paper, rustling leaves and temple bells |
| Hex | Flanged air, reversed metal and slowly detuning glass harmonics |
| Volt | Recorded welding arcs, electrical buzz and short, irregular discharges |

## Rebuild

The game uses the packaged files in `assets/audio/effects/`. Only the offline build needs Python, curl, bsdtar and FFmpeg with libmp3lame. The build was tested with Python 3.13 on macOS, where the system `tar` is bsdtar. On Linux, install libarchive's `bsdtar` to read the two 7z archives.

Run from the repository root. The first build fetches roughly 205 MiB of CC0 recordings into the cache. [The source manifest](tools/foley/sources.py) records each download URL and SHA-256 digest. Rendering uses seeded variations and works offline once the cache is populated.

```sh
export FOLEY_CACHE="${TMPDIR:-/tmp}/riot-foley"
python3 -m venv "$FOLEY_CACHE/env"
"$FOLEY_CACHE/env/bin/python" -m pip install -r tools/foley/requirements.txt
"$FOLEY_CACHE/env/bin/python" tools/foley/build.py
"$FOLEY_CACHE/env/bin/python" tools/pack-effects.py "$FOLEY_CACHE/export"
```

`build.py --only techniques` rebuilds the fighter releases. The other groups are `impacts`, `motion`, `interface`, `combat`, `scenes` and `travel`. Render `scenes` before `travel` because the four newer environments use the first four stereo masters as inputs. Use `build.py --check` to verify an existing render without downloading or changing any files. The checks cover the cue list, duplicate waveforms, onset, release, peak level, loop length, channel separation and seam continuity.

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
