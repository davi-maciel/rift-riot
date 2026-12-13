"""Print the character-select vocal parts as dry, bar-aligned mono stems.

The melody is in the score below. Only timbre, breath and articulation use
the CHiAKi DiffSinger voicebank. See README.md for the credit and source.
"""

import argparse
import json
from pathlib import Path

import numpy as np
import onnxruntime as ort
from scipy.interpolate import PchipInterpolator
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt

if __package__:
    from .stings import STINGS
else:
    from stings import STINGS


RATE = 44100
HOP = 512
BEAT = 60 / 116
LENGTH = round(16 * BEAT * RATE)

# Phone onsets are in quarter notes from the local downbeat. Splitting
# the /ai/ vowel lets the singer turn on the open portion of "light".
CALL = (
    (0, "SP"), (.29, "l"), (.435, "aa"), (1.024, "iy"), (1.115, "t"),
    (1.207, "dh"), (1.284, "ax"), (1.53, "s"), (1.76, "ih"),
    (2.12, "dx"), (2.25, "iy"), (2.94, "cl"), (3.02, "ah"),
    (4.8, "p"), (4.975, "ax"), (5.05, "SP"),
)
# The soloist enunciates the T in "city" above the harmony parts. A
# second reading with a short trailing schwa gives "up" a clean release.
SOLO = (
    (0, "SP"), (.29, "l"), (.435, "aa"), (.941, "iy"), (1.049, "t"),
    (1.18, "hh"), (1.249, "dh"), (1.323, "ax"), (1.557, "s"), (1.73, "ih"),
    (2.061, "t"), (2.265, "iy"), (2.855, "cl"), (3.007, "ah"),
    (4.733, "p"), (4.939, "hh"), (5.133, "SP"),
)
RELEASE = (
    (0, "SP"), (.29, "l"), (.435, "aa"), (.941, "iy"), (1.025, "t"),
    (1.23, "dh"), (1.333, "ax"), (1.548, "s"), (1.736, "ih"),
    (2.069, "d"), (2.242, "iy"), (2.83, "vf"), (3.015, "ah"),
    (4.727, "p"), (4.966, "ah"), (5.101, "SP"),
)
REPLY = (
    (0, "SP"), (.305, "k"), (.47, "ah"), (.96, "m"), (1.25, "ax"),
    (1.57, "l"), (1.755, "aa"), (4.44, "iy"), (4.76, "v"), (4.98, "SP"),
)

# Beat, lead, middle part, bottom part in fractional MIDI notes. The
# supporting lines hold through the lead's grace notes and turn together
# as the band shifts to Bb13 and C7#9.
LIGHT = (
    (0, 67.2, 65, 61), (.29, 67.3, 65.1, 61.4), (.41, 69.9, 66.6, 63.5),
    (.50, 71.7, 67.8, 64.9), (.56, 72.17, 68.1, 65.08),
    (.66, 72.06, 68.05, 65.12), (.76, 71.86, 67.95, 65.01),
    (.89, 75.04, 68.1, 64.9), (.97, 74.87, 68.04, 64.92),
    (1.09, 72.22, 67.9, 64.85), (1.22, 69.89, 66.9, 63.01),
    (1.30, 70.14, 67.11, 63.08), (1.49, 69.78, 66.85, 62.94),
    (1.57, 68.02, 65.1, 61.3), (1.70, 67.73, 64.81, 59.94),
    (1.79, 68.12, 65.09, 60.12), (1.87, 68.08, 65.04, 60.05),
    (2.06, 67.94, 64.84, 59.91), (2.22, 66.94, 63.1, 59.92),
    (2.36, 67.08, 63.02, 60.06), (2.50, 66.91, 62.93, 60.02),
    (2.73, 67.05, 63.05, 59.92), (2.83, 66.83, 62.74, 59.74),
    (2.98, 64.30, 59.52, 55.6), (3.08, 64.89, 60, 55.98),
    (3.17, 65.18, 60.13, 56.12), (3.32, 64.96, 59.93, 55.97),
    (3.52, 64.95, 60.09, 56.08), (3.68, 65.11, 59.94, 55.96),
    (3.80, 65.07, 60.1, 56.05), (3.89, 64.91, 60.02, 56.03),
    (4.047, 66.99, 62.06, 55.94), (4.15, 67.1, 62.14, 56.08),
    (4.26, 66.91, 61.95, 55.93), (4.42, 64.9, 62.05, 56.08),
    (4.53, 65.06, 61.95, 55.99), (4.62, 64.96, 62.03, 55.96),
    (4.80, 62.2, 60, 54.2), (6, 62, 59.6, 53.9),
)
ALIVE = (
    (0, 64, 61, 57), (.32, 64.4, 61.1, 57.2), (.49, 67.86, 64.85, 60.83),
    (.55, 68.14, 65.12, 61.12), (.66, 68.06, 64.97, 61.04),
    (.87, 67.91, 65.04, 60.96), (.996, 68.01, 64.91, 61.06),
    (1.11, 68.29, 65.02, 61), (1.27, 70.09, 65.11, 60.97),
    (1.40, 69.95, 64.95, 61.03), (1.51, 69.71, 64.94, 61),
    (1.67, 71.09, 66.72, 63.15), (1.79, 72.11, 68.06, 65.02),
    (1.91, 72.19, 68.1, 65.13), (2.13, 71.88, 67.9, 64.93),
    (2.37, 72.02, 67.98, 65.02), (2.50, 75.08, 72.03, 67.96),
    (2.64, 75.21, 72.09, 68.05), (2.86, 74.95, 71.91, 67.94),
    (3.13, 74.86, 72.1, 68.05), (3.24, 75.01, 71.94, 68.03),
    (3.40, 71.90, 68.22, 65.11), (3.51, 72.12, 67.92, 64.93),
    (3.64, 71.92, 68.02, 65.06), (3.79, 70.16, 67, 64.02),
    (3.89, 69.84, 67.12, 63.94), (4.03, 70.13, 66.94, 64.06),
    (4.21, 69.87, 67.11, 63.93), (4.38, 70.16, 66.95, 64.08),
    (4.57, 69.82, 67.04, 63.97), (4.78, 67.9, 65.2, 62.93),
    (4.96, 65, 64, 61), (6, 65, 64, 61),
)

# Airier solo for the instrumental pass. The hum opens onto an extended
# "ooh" on the first two chords. A late "yeah" answers on the next two.
HUM = ((0, "SP"), (.98, "m"), (1.50, "uw"), (5.01, "hh"), (5.145, "SP"))
OOH = (
    (0, 63), (.93, 63.05), (1.12, 65.09), (1.28, 64.95), (1.38, 65.12),
    (1.52, 68.03), (1.63, 68.17), (1.82, 67.91), (2.01, 68.09), (2.29, 67.95),
    (2.49, 72.15), (2.63, 72.01), (2.87, 71.89), (3.03, 72.03), (3.15, 71.86),
    (3.34, 70.04), (3.46, 69.87), (3.61, 68.12), (3.75, 68.05), (3.87, 67.87),
    (4.01, 66.89), (4.11, 67.13), (4.3, 66.84), (4.48, 67.13),
    (4.64, 66.87), (4.79, 67.13), (4.92, 66.64), (5.09, 62.8), (6, 62.5),
)
SHOUT = ((0, "SP"), (1.47, "y"), (1.715, "eh"), (3.10, "ae"),
         (5.39, "hh"), (5.64, "SP"))
YEAH = (
    (0, 67), (1.43, 67.1), (1.56, 68.08), (1.73, 72.17), (1.86, 71.94),
    (2.04, 75.28), (2.16, 75.08), (2.29, 74.92), (2.46, 75.06),
    (2.57, 77.17), (2.69, 76.89), (2.83, 74.84), (2.96, 75.11),
    (3.18, 74.88), (3.37, 75.14), (3.54, 74.88), (3.74, 71.89),
    (3.85, 72.11), (3.98, 71.81), (4.12, 69.91), (4.26, 70.07),
    (4.41, 67.1), (4.54, 66.92), (4.65, 67.08), (4.8, 66.78),
    (4.97, 67.21), (5.09, 66.96), (5.18, 67.04), (5.36, 63.26), (6, 63),
)

# Tone shift, added tension and breathiness, onset offset in seconds.
SINGERS = {
    "lead": ((-1.55, 1.05, 2.8, 0), (-1.75, 1.30, 3.1, 0)),
    "alto": ((-.3, .70, 4.8, .015), (-.5, .85, 4.2, .009)),
    "low": ((-2.60, 1.1, 2.0, -.006), (-2.35, 1.0, 1.9, -.008)),
    "adlib": ((-1.15, -.45, 5.5, .004), (-1.85, 1.60, 3.5, .009)),
}


def sample(beat):
    return round(beat * BEAT * RATE)


def ride(take, db):
    """A clip-gain envelope whose breakpoints are in beats and decibels."""
    t = np.arange(len(take)) / (RATE * BEAT)
    return take * 10 ** (np.interp(t, *zip(*db)) / 20)


def comp_lead(line, second):
    """Comp consonants from the singer's own takes before the band mix."""
    line = ride(line, [
        (0, 2), (.43, 1), (.5, 0), (.76, 0), (.9, .4), (1.02, 2.3),
        (1.066, -.6), (1.145, .36), (1.178, .15), (1.24, .6), (1.28, 1.7),
        (1.32, -.35), (1.5, -.35), (1.69, -.4), (1.8, 1), (2.03, 1.2),
        (2.09, 2), (2.17, 6), (2.2, 4), (2.235, 2), (2.28, 1.8), (2.64, 1),
        (2.88, -1), (3.08, 1), (3.3, .8), (3.45, .9), (3.88, 2.3),
        (4.25, 1.2), (4.54, 2.3), (4.73, 3), (4.81, -3),
    ])
    # Borrow a shortened T from "city" to articulate "light".
    burst = line[sample(2.192):sample(2.265)]
    burst = np.interp(np.arange(0, len(burst), 1.155), np.arange(len(burst)), burst)
    burst[:161] *= np.linspace(0, 1, 161)
    burst[-390:] *= np.linspace(1, 0, 390)
    start = sample(1.145)
    line[start:start + len(burst)] += .87 * burst
    # Bring the P forward a little so the backbeat doesn't swallow it.
    other = ride(second, [
        (4.78, -20), (4.84, 0), (4.893, 8), (4.922, 16), (4.952, 12),
        (4.964, 6), (4.988, -4), (5.016, -25), (5.06, -44), (5.15, -60),
    ])
    x, y = sample(4.813), sample(4.866)
    fade = np.linspace(0, 1, 240)
    line[x-240:x] = (1 - fade) * line[x-240:x] + fade * other[y-240:y]
    line[x:x+len(other)-y] = other[y:]
    line[x+len(other)-y:] = 0
    return line


def vocal_gain(part, phrase, take):
    if part in ("alto", "low") and phrase == 0:
        # Make room for the lead singer's consonants.
        return ride(take, [
            (0, 0), (.89, 0), (1.08, -3), (1.26, -3), (1.34, 0), (1.54, -1),
            (1.77, -.2), (2.04, -1), (2.11, -8), (2.21, -10), (2.32, -1),
            (2.8, 0), (2.88, -3), (3.07, -3), (3.13, 0), (4.78, 0),
            (4.885, -4), (5.04, -8), (5.25, 0),
        ])
    if part == "lead" and phrase == 1:
        return ride(take, [
            (0, 1), (.31, 5), (.47, 1), (.54, 0), (.94, 1), (1, 2.4),
            (1.2, 2.3), (1.4, 1.5), (1.65, 2.3), (1.81, .5), (2, 0),
            (3.99, 0), (4.4, .4), (4.66, 1.8), (4.8, 5), (4.85, 8),
            (4.99, 9), (5.05, 0),
        ])
    return take


class Singer:
    def __init__(self, bank, threads):
        self.bank = bank
        self.phones = json.loads((bank / "files/phonemes.json").read_text())
        self.english = json.loads((bank / "files/languages.json").read_text())["en"]
        self.models = {}
        ort.disable_telemetry_events()
        self.session = ort.SessionOptions()
        self.session.intra_op_num_threads = threads
        self.session.inter_op_num_threads = 1
        self.session.add_session_config_entry("session.intra_op.allow_spinning", "0")

    def infer(self, model, **inputs):
        if model not in self.models:
            file = self.bank / model
            self.models[model] = ort.InferenceSession(
                str(file), self.session, providers=["CPUExecutionProvider"]
            )
        return self.models[model].run(None, inputs)

    def voice(self, folder, frames):
        data = np.fromfile(self.bank / folder / "embeds/chiaki.emb", dtype=np.float32)
        return np.tile(data, (1, frames, 1))

    def sing(self, phones, notes, timbre, beats=6):
        """Render a single phrase with a continuous score and neural articulation."""
        tone, tension, air, _ = timbre
        frames = round(beats * BEAT * RATE / HOP)
        times = np.arange(frames) * HOP / RATE / BEAT
        tokens = [p if p in self.phones else "en/" + p for _, p in phones]
        inputs = {
            "tokens": np.array([[self.phones[p] for p in tokens]], np.int64),
            "languages": np.array([[self.english if "/" in p else 0 for p in tokens]], np.int64),
        }
        changes = [round(b * BEAT * RATE / HOP) for b, _ in phones] + [frames]
        durations = np.diff(changes)[None, :].astype(np.int64)
        pitch = PchipInterpolator(*zip(*notes))(times)[None, :].astype(np.float32)
        f0 = (440 * 2 ** ((pitch - 69) / 12)).astype(np.float32)

        enc, _ = self.infer("files/linguistic-variance.onnx", **inputs, ph_dur=durations)
        air_curve, tension_curve = self.infer(
            "files/variance.onnx", encoder_out=enc, ph_dur=durations, pitch=pitch,
            breathiness=np.zeros_like(pitch), tension=np.zeros_like(pitch),
            retake=np.ones((1, frames, 2), bool), spk_embed=self.voice("dsvariance", frames),
            steps=np.array(40, np.int64),
        )
        mel, = self.infer(
            "files/acoustic.onnx", **inputs, durations=durations, f0=f0,
            breathiness=air_curve + air, tension=tension_curve + tension,
            gender=np.full_like(f0, tone), velocity=np.ones_like(f0),
            spk_embed=self.voice("", frames), depth=np.array(.30, np.float32),
            steps=np.array(20, np.int64),
        )
        vocoder = next((self.bank / "dsvocoder").glob("*.onnx"))
        wave, = self.infer(vocoder.relative_to(self.bank), mel=mel, f0=f0)
        take = wave[0].astype(np.float64)
        take[:1024] *= np.linspace(0, 1, 1024)
        take[-2048:] *= np.linspace(1, 0, 2048)
        return take / max(abs(take))


def place(stem, take, start):
    """Place a take by its beat onset, trimming any preroll before beat 1."""
    stem[max(start, 0):start + len(take)] = take[max(-start, 0):]


def render(singer, part):
    if part in STINGS:
        phones, lines, col, timbre, db = STINGS[part]
        take = singer.sing(phones, [(row[0], row[col]) for row in lines], timbre)
        if db:
            take = ride(take, db)
        if part == "riot":
            # Keep the F audible against cymbals without accenting the hiss.
            band = butter(3, [800, 4750], fs=RATE, btype="bandpass", output="sos")
            body = sosfiltfilt(band, take)
            x = np.arange(len(take)) / (RATE * BEAT)
            blend = np.interp(x, [.89, .94, 1.146, 1.19], [0, 1, 1, 0])
            take += blend * (1.42 * body - .74 * take)
        stem = np.zeros(sample(8))
        place(stem, take, round(timbre[3] * RATE))
        return stem

    col = list(SINGERS).index(part) + 1
    score = ((HUM, OOH), (SHOUT, YEAH)) if part == "adlib" else ((CALL, LIGHT), (REPLY, ALIVE))
    stem = np.zeros(LENGTH)
    for phrase, (phones, lines) in enumerate(score):
        notes = lines if part == "adlib" else [(row[0], row[col]) for row in lines]
        timbre = SINGERS[part][phrase]
        if part == "lead" and phrase == 0:
            take = comp_lead(
                singer.sing(SOLO, notes, timbre),
                singer.sing(RELEASE, notes, timbre),
            )
        else:
            take = vocal_gain(part, phrase, singer.sing(phones, notes, timbre))
        place(stem, take, round((8 * phrase * BEAT + timbre[3]) * RATE))
    return stem


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--bank", type=Path, required=True, help="Unpacked Chiaki folder")
    parser.add_argument("--out", type=Path, required=True, help="Folder for generated stems")
    parser.add_argument("--threads", type=int, default=2)
    parts = [*SINGERS, *STINGS]
    parser.add_argument("--parts", nargs="+", choices=parts, default=parts)
    args = parser.parse_args()
    args.out.mkdir(exist_ok=True, parents=True)
    for part in args.parts:
        print(f"Rendering {part}", flush=True)
        ort.set_seed(359 + parts.index(part) if part not in ("riot", "higher") else 359)
        singer = Singer(args.bank, args.threads)
        stem = render(singer, part)
        pcm = (stem * (30000 / np.max(np.abs(stem)))).astype(np.int16)
        wavfile.write(args.out / f"{part}.wav", RATE, pcm)
        del singer


if __name__ == "__main__":
    main()
