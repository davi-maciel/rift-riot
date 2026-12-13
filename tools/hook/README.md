# Light the City Up

**Vocal: CHiAKi (DiffSinger)**  
The character-select refrain and the two short vocal tags use
[CHiAKi v1.8.1](https://chiaki.ch/en/character/chiaki). The melodies, English
words, harmonies, timing and pitch curves are written in `sing.py` and
`stings.py`. The singing is synthesized offline. The game only needs the
mixed music.

## Score

Every stem starts on bar 1, beat 1 at 116 BPM. All files are dry,
44.1 kHz, 16-bit mono PCM. The menu stems each span four bars
(364,966 samples). Split at sample 182,483 to use the call and answer
independently. Each short tag spans two bars (182,483 samples).

| WAV parts | Bars | Changes | Lyric |
| --- | --- | --- | --- |
| `lead`, `alto`, `low` | 1–2 | Fm9 · B♭13 | Light the city up! |
| `lead`, `alto`, `low` | 3–4 | D♭maj9 · C7♯9 | Come alive! |
| `adlib` | 1–4 | Same as the menu | Hum and rising “yeah” |
| `riot`, `riot-alto`, `riot-low` | 1–2 | C7alt · Fm9 | Rift Riot! |
| `higher`, `higher-alto`, `higher-low` | 1–2 | C7alt · Fm9 | Take it higher! |

## Rendering the vocals

Download [Chiaki.zip](https://huggingface.co/chiakic/chiaki-diffsinger/tree/43420b4815c1853691eab7e53837a66c093479f5)
and unpack it outside the game folder. Version 1.8.1 of the archive has SHA-256
`3fed3be7766f8f5c87be031fa808f74b7fdfa87a5db5fc3577839dcb84668ef8`.
Review the archive’s `terms.txt` before use. The bundled
`chiaki_vocoder_2026.12.1` runs locally. The voicebank and vocoder do not
ship with the game.

From the project root, in an environment with Python 3.13, run

```sh
python3 -m pip install numpy==2.2.5 scipy==1.18.1 onnxruntime==1.32.0
python3 tools/hook/sing.py --bank /path/to/Chiaki --out /path/to/stems
```

For a partial render append `--parts lead alto low` or any list of the
part names above. Set `RIOT_VOCALS` to the same output directory when
rendering the band arrangement. Synthesis uses the CPU. Small differences
in the generated waveforms are possible across runtime versions.

The bank permits use of generated singing in published and commercial
music and games. Retain the vocal credit above in the work or its credits.
See the [voicebank terms](https://chiaki.ch/en/character/chiaki) and the
versioned terms supplied in the download.
