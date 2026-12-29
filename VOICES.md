# Rift Riot voices

The game carries 234 mono cues in [bank.mp3](assets/audio/voices/bank.mp3). [index.json](assets/audio/voices/index.json) gives each cue's start and duration in seconds. [lines.json](assets/audio/voices/lines.json) provides the 162 spoken lines shown in the Sound Lab. The remaining 72 clips are attack, hurt and knockout vocals. The 24 kHz, 128 kbps bank has a 120 ms silent gap between cues. Playback is local and needs no speech model.

## The cast

Each fighter has 26 cues. The command call, four specials and signature super use the move IDs in [data.js](src/data.js). The other keys include `pick`, `intro`, `tag`, `assist`, `team`, `win`, `atk1` through `atk5`, `hurt1` through `hurt3` and `ko`.

Five short lines per fighter cover alternate projectile and rush cries (`cast`, `rush`), throws (`throw`), defensive bursts (`break`) and the final teammate's entrance (`last`). The announcer's 26 cues use the `ann.` prefix, including air combos, hyper finishes, danger and player-specific wins. The 48 additional cues follow the original 186 in the audio file. The engine reads each start and duration from the index.

**Midnight** is the announcer. In Sound Lab, choose Voice and scroll one place past Volt. Listen to the quiet rise on “Ready?”, the sharp command on “Fight!” and the restrained verdicts after the match. The [26 dry masters](art/voices/midnight) were performed with one synthetic voice from Sound. Nine calls keep the selected audition takes. The other seventeen come from sessions directed to match that delivery. The game mixer adds the room sound, music ducking and short echo at playback.

| Fighter | Face-off line | Signature call | Voice direction |
|---|---|---|---|
| Kairo | Feel the heat! | Supernova! | Brash, close and bright |
| Nyx | Try to keep up. | Absolute zero! | A cool, quiet challenge followed by sharp calls through a mask |
| Brass | Prepare for impact! | Max pressure! | Heavy metallic resonance from a 21-band vocoder |
| Zuri | Got rhythm? | Beat breaker! | Rhythmic attacks and a warm, low register |
| Rook | Fight with honor! | King of beasts! | A throaty, pulsing growl beneath his voice |
| Akari | Face my spirit! | Thousand petals! | Clear, high calls with a faint upper harmony |
| Hex | Kneel before me! | Total eclipse! | A low double and a second, whispered layer |
| Volt | Blink and miss it! | High voltage! | Quick, bright calls with a short modulated double |

## Sources and credits

The fighters' spoken lines and most effort sounds were synthesized locally from original writing and voice descriptions using [Qwen3-TTS VoiceDesign 1.7B](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign), the [MLX Community 8-bit conversion](https://huggingface.co/mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit) and [MLX Audio](https://github.com/Blaizzy/mlx-audio). The model cards identify the weights as [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0). The sessions used text directions, with English for the scripts and some Japanese syllables for exertions. No reference recordings were supplied to that model. Only finished audio ships with the game.

Nineteen of the 234 cues use individual cuts of the following [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) human vocal recordings, with timing, pitch, tone and character processing applied after cutting.

| Original performance | Credit | Uses |
|---|---|---|
| [Female Hurt Grunts & Groans](https://opengameart.org/content/female-hurt-grunts-groans) | Nocturnal_Vanguard / AuraVoice | Nyx and Zuri, `hurt1` and `hurt2` |
| [Grunts of male death and pain](https://opengameart.org/content/grunts-male-death-and-pain) | thebardofblasphemy | Kairo's first two hurts and knockout, plus all three hurts and knockout for Brass, Rook and Hex |

## Production files

[session.py](tools/voices/session.py) contains the script, directions and seeds. The editor's choices are in [edits.py](tools/voices/edits.py), with the in and out points in seconds, the time ratio and any additional pitch adjustment in semitones. [render.py](tools/voices/render.py) runs the cuts through EQ, de-essing, compression, Rubber Band time and pitch processing and the individual character effects. It aims for −17 dBFS RMS over active speech with a −2 dBFS soft ceiling. It checks the decoded MP3 for cue alignment, level, clipping and leakage across gaps.

### Rebuilding on Apple silicon

The production environment used Python 3.13.1, Rubber Band 4.0.0 and FFmpeg 9.0.2 with libmp3lame. Use a private working directory for the model, unedited sessions, human performances and WAV masters. Allow about 4 GB. From the project root, with `rubberband` and `ffmpeg` on your PATH, run the following commands.

```sh
WORK="$(mktemp -d)"
python3.13 -m venv "$WORK/venv"
. "$WORK/venv/bin/activate"
python -m pip install --upgrade pip
python -m pip install -r tools/voices/requirements.txt
hf download mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit --local-dir "$WORK/model"
mkdir -p "$WORK/samples"
curl -fsSL 'https://opengameart.org/sites/default/files/female_hurt_grunts_groans_1.ogg' -o "$WORK/samples/female.ogg"
curl -fsSL 'https://opengameart.org/sites/default/files/death%20pain%20grunts.wav' -o "$WORK/samples/male.wav"
HF_HUB_OFFLINE=1 python -B tools/voices/session.py --work "$WORK"
python -B tools/voices/render.py --work "$WORK" --pack --bank-dir "$WORK/audition"
```

The renderer verifies the two human recordings by SHA-256. The 39 selected neural takes are cached in `$WORK/takes`. Synthesis can vary with the model, hardware or MLX version. Audition the WAV files under `$WORK/export` and recheck the cut boundaries when regenerating the performances. To publish an approved render to the local game, rerun the final command without `--bank-dir "$WORK/audition"`.
