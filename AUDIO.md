# Rift Riot audio

Press **N** on the title screen or the pause menu to open the Sound Lab. **A** and **D** switch tracks. Click the timeline to jump to a solo. **C** switches between the voices and effects below the artwork. Turn the music down and try a fighter's signature attack in each tab to hear the two layers separately.

[Hear all eight fighters in 59 seconds](docs/Roll%20Call.mp3) · [Compare demos](demos/index.html) · [Eight-track FLAC album](Rift%20Riot%20-%20Original%20Soundtrack.zip) · [Living Arenas FLAC EP](Rift%20Riot%20-%20Living%20Arenas.zip) · [Voice credits](VOICES.md) · [Effects credits](EFFECTS.md)

![Sound Lab playing Moonfall with an announcer line and waveform selected.](docs/sound-lab.png)

## Musical direction

In [his interview with Video Game Music Online](https://vgmonline.net/tetsuyashibatainterview/), Tetsuya Shibata recalls having the freedom to choose the genre for *Marvel vs. Capcom 2*. [Rolling Stone's account of the music](https://ca.rollingstone.com/culture/how-a-ricky-martin-song-became-the-anthem-for-marvel-vs-capcom-2/) describes the brass, lounge rhythms and short sung hook that players heard while picking a team.

Rift Riot gives the singer the first phrase on the select screen. A short brass answer leaves space for the fighter you just picked. The four-bar refrain moves from F minor 9 to B♭13, D♭ major 9 and an altered C dominant. If you linger over the roster, the singers trade places with sax and piano before the refrain comes back. The game keeps the same groove running as you choose assists and an arena.

The stage band changes rhythm with the scenery. Listen for the space between guitar strokes in Moonfall, then switch to Titan Falls to hear a conga, güiro and piano picking up different parts of the beat. The compositions, melodies, lyrics and dialogue were written for Rift Riot. The game uses no music, samples or voice recordings from *Marvel vs. Capcom 2*.

| Track | Scene | BPM | Bars | Listen for |
|---|---|---:|---:|---|
| [Rift Riot!](assets/audio/title.mp3) | Title | 116 | 16 | A brass pickup, a sung title and a sax answer |
| [Light the City Up](assets/audio/menu.mp3) | Team select | 116 | 32 | Three vocal parts over clipped guitar and electric piano |
| [Westbound at Six](assets/audio/0.mp3) | Sunset Line | 126 | 48 | A sliding alto sax line, wah guitar and a punchy horn section |
| [Lanterns in the Rain](assets/audio/1.mp3) | Moonfall | 109 | 40 | Flute and acoustic guitar over a bossa with upright bass |
| [Overtime on Ninth](assets/audio/2.mp3) | Neon Ward | 162 | 64 | Cut-up breaks, organ, overdriven guitar and horn stabs |
| [Cascada!](assets/audio/3.mp3) | Titan Falls | 152 | 56 | Piano montuno, congas, bells and brass |
| [A Mile Above](assets/audio/4.mp3) | Cloud Express | 136 | 48 | Flute and trumpet trading phrases around a piano solo |
| [Down in Blue](assets/audio/5.mp3) | Hadal Lift | 114 | 40 | Clarinet and flute over a Dorian bass line, followed by a Rhodes solo |
| [Redline Boogie](assets/audio/6.mp3) | Furnace Rush | 144 | 48 | Sax and trombone in octaves, a brass reply and a guitar break |
| [Slingshot](assets/audio/7.mp3) | Orbit Break | 174 | 64 | Breakbeats, a half-time drop and three pairs of horn and flute lines |
| [Take It Higher](assets/audio/win.mp3) | Victory | 116 | 16 | The singer comes back as the harmony opens into F major |
| [One More Credit](assets/audio/loss.mp3) | Continue | 92 | 12 | A late-night sax line with piano and upright bass |

The in-game arrangements wrap the release of each note, delay and room tail over the loop point. The original album adds eight written endings to the 24-bit masters. It runs about nine minutes and eleven seconds. The new four-track *Living Arenas* EP runs about five minutes and 49 seconds. Its closing phrases include one last clarinet answer in *Down in Blue* and a two-hit brass break in *Redline Boogie*. Each ZIP contains tagged stereo 16-bit, 44.1 kHz FLACs with embedded artwork, a local M3U8 playlist and liner notes.

## Performances and sources

**Vocal: [CHiAKi (DiffSinger)](https://chiaki.ch/en/character/chiaki)**. The lead, harmonies, ad-libs and short title and victory tags use synthetic singing. The [vocal score](tools/hook/README.md) includes the lyrics, phonemes, timing, pitch and versioned voicebank details.

The band uses sampled instruments and percussion performances from the GarageBand and Logic sound libraries installed on the production Mac. The arrangements combine individually sequenced parts, layered drum kits and edited Apple Loops. The player varies attacks, timing, intonation and note lengths. The mix uses guitar filtering, stereo delays, compression and room and plate responses. Finished mixes ship in the game and album. The source Apple recordings and instruments stay in the installed libraries. See [Apple's guidance on GarageBand loops](https://support.apple.com/en-ae/102034).

All eight fighters and the announcer have 26 clips each. Original scripts and text descriptions drove local speech synthesis with Qwen3-TTS VoiceDesign. Nineteen of the 234 clips use processed CC0 human reactions. [The cast notes](VOICES.md) list the sources, roles and filters. No actor reference recordings went into voice design.

The 163 [effects](EFFECTS.md) include 49 releases tied to individual moves and 24 sounds triggered by the stage. Listen for ice cracking behind Nyx, valves and pistons in Brass's attacks, a turntable in Zuri's and electrical arcs behind Volt. Eight stereo environments range from a passing train and a temple bell to sonar and orbital thrusters.

## Roll Call

[The stereo cast sampler](docs/Roll%20Call.mp3) sets up four exchanges on the beat. Nyx answers Kairo on Sunset Line, Hex faces Akari at Moonfall, Brass trades lines with Volt in Neon Ward, and Rook meets Zuri at Titan Falls. The music transitions follow the phrasing of each stage band. Each fighter has a short line, a full signature call and the sound of the move. The sampler ends on the album version's last chord.

## The mix during play

- A move call starts during its wind-up. Its release lands on the first active frame. Contact sounds depend on the hit, guard, armor or deflection. Fast chains rotate through different takes, and repeated specials can get a shorter shout.
- The mix follows the fighters across the stereo field. The announcer stays centered. Short exertions give way to full move names. Big calls briefly lower the backing track. Taking a break softens the music, and returning brings the high end back.
- The announcer can recognize air combos, last-fighter danger, hyper finishes, perfect rounds and a full arcade clear. Each side has its own speaker slot. Team changes and assists use the incoming fighter's identity.
- [Cue selection](src/cues.js) has a random sequence independent of combat. The [mixer](src/sound.js) aligns decoded MP3s with reference samples before playing them. The same Web Audio graph drives the game and the recorded stereo mix.
- The [v02 reel](Rift%20Riot%20-%20Gameplay.mp4) shows the draft at 0:02, Sunset Line at 0:11, Moonfall at 0:33, Neon Ward at 0:52 and Titan Falls at 1:11. The closing fight starts at 1:28. The 48 kHz stereo AAC mix measured −14.2 LUFS integrated and −2.6 dB true peak after encoding.
- [Living Arenas](tools/showcase.cjs) starts the stage music on each opening downbeat. [Second Wind](tools/second.cjs) uses later sections of the same pieces, beginning on bar boundaries. During the clear views the music and environment stay up while the match continues out of sight. Replay those shots with the Finales selector in the [archive](demos/index.html).
- Both v03 and v04 measured −14.1 LUFS integrated after encoding to 48 kHz stereo AAC. True peaks measured −1.5 dBTP for v03 and −2.0 dBTP for v04.

## Working on the audio

Playing the game or running `npm run build` needs no model, music software or audio tools. The stand-alone HTML contains 22 recordings, including twelve pieces of music, eight ambience loops and two indexed banks. The generated `assets/audio/local.js` lets the source game play from a local file URL. HTTP playback loads the individual MP3s.

For editing, the local `build/` directory holds twelve lossless loop masters in `music/`, dry sung stems in `vocals/`, the 39 selected speech takes and two human recordings under `voices/`, and the finished 48 kHz effects under `foley/export/`. These local working files are ignored by version control. The published assets and HTML are independent of them.

### Music

The score renderer used Python 3.13, FFmpeg with libmp3lame, and the local macOS sound libraries referenced in [instruments.py](tools/score/instruments.py). It expects GarageBand sampler instruments, Logic EXS and Alchemy samples, the Apple Loops for GarageBand and 10 Vintage Breaks collections, and the small-space impulse responses. A machine without these files can still play and build the game.

From the repository root, create an isolated environment. Use the saved vocal stems or [regenerate them](tools/hook/README.md) and set `RIOT_VOCALS` to their directory.

```sh
python3.13 -m venv build/audio-env
. build/audio-env/bin/activate
python -m pip install -r tools/score/requirements.txt
python tools/music.py
```

To render one arrangement, append its ID from the [song list](tools/music.py), for example `python tools/music.py menu`. Use `--wav-only` to leave the game audio intact. Set `SCORE_OUTPUT` to move the WAV directory. With the FLAC command-line tools installed, run `python tools/soundtrack.py` to rebuild the original album and `python tools/soundtrack.py --routes` to build the four-track EP. The stereo preview uses only the original album and packaged banks as audio sources. Rebuild it with `python tools/rollcall.py`.

### Voices and effects

For a fresh session, follow [the voice instructions](VOICES.md) and [the effects instructions](EFFECTS.md). The saved local takes let you skip model downloads and synthesis. With Rubber Band and FFmpeg installed and the Python environment above active, rebuild from those takes with the commands below.

```sh
python tools/voices/render.py --pack
python tools/pack-effects.py
```

### Publishing a local build

After any MP3 changes, regenerate the timing references, indexes, offline cache and portable game together.

```sh
python tools/audio-timing.py
npm run build
npm test
npm run soundcheck -- --portable
```

The browser checks use [the development setup in the README](README.md#development). Use `npm run demo -- --listen` to render the replay mix alone. `npm run demo -- --remix` reuses the most recent 104-second *Arcade Mix* picture and writes a new numbered MP4. `npm run demo` records the latest full video. Every existing game demo stays in place.
