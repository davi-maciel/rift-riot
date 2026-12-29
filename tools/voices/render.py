"""Render the selected mono dialogue as 24 kHz WAV files and a gapless game bank."""
import argparse
import hashlib
import json
import math
import subprocess
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import ndimage, signal

from edits import REGIONS, PITCH
from session import SCRIPT, PICKUPS, CONTEXT


SR = 24000
ASSETS = Path(__file__).resolve().parents[2] / "assets" / "audio" / "voices"
MIDNIGHT = Path(__file__).resolve().parents[2] / "art" / "voices" / "midnight"
TARGET = -17
CEILING = -2
CONTEXT_KEYS = {role+"."+key for role, phrases in CONTEXT.items() for key in phrases}
SAMPLES = {
    "male": ("male.wav", "3f00fba827f20ff9ccea1bc07d2c21ab8d3a36e81b48a6005cf8459f02779586"),
    "female": ("female.ogg", "80a9fb09203bb8feb065ba15197609b118cbe167c9a2264670a31ee22c384adb"),
}


def frames(seconds):
    return int(round(seconds * SR))


def amp(decibels):
    return 10**(decibels / 20)


def db(linear):
    return 20 * np.log10(np.maximum(1e-8, linear))


def rms(x):
    return np.sqrt(np.mean(x * x) + 1e-12)


def power(x, ms):
    return np.sqrt(np.maximum(ndimage.uniform_filter1d(x*x, frames(ms / 1000)), 1e-12))


def active(x):
    envelope = power(x, 22)
    return rms(x[envelope > max(envelope) * amp(-22)])


def band(x, lo=None, hi=None, order=2):
    cut = [lo, hi] if lo and hi else lo or hi
    kind = "bandpass" if lo and hi else "highpass" if lo else "lowpass"
    sos = signal.butter(order, cut, kind, fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def bell(x, hz, q, gain):
    b, a = signal.iirpeak(hz, q, fs=SR)
    return x + (amp(gain) - 1) * signal.lfilter(b, a, x)


def layer(x, y, level):
    return x + y * (rms(x) / rms(y)) * amp(level)


def shift(x, amount, length=1.0):
    """Retain consonants and pitch contours while fitting short combat windows."""
    if abs(amount) < 0.005 and abs(1-length) < .005:
        return x
    with tempfile.TemporaryDirectory() as d:
        source = Path(d) / "in.wav"
        dest = Path(d) / "out.wav"
        edge = frames(.075)
        sf.write(source, np.pad(x, edge), SR, subtype="FLOAT")
        subprocess.run(["rubberband", "-3", "-q", "-p", str(amount), "-t", str(length),
            source, dest], check=True, capture_output=True)
        data, sr = sf.read(dest)
    assert sr == SR
    start = round(edge * length)
    size = round(len(x) * length)
    return np.pad(data[start:start+size], (0, max(0, start + size - len(data))))


def fade(x, head, tail):
    x = x.copy()
    for end, t in ((x, head), (x[::-1], tail)):
        n = min(len(end), frames(t))
        end[:n] *= np.sin(np.linspace(0, np.pi / 2, n))**2
    return x


def trim(x, threshold=-35):
    p = power(x, 5)
    above = np.where(p > max(p) * amp(threshold))[0]
    return x[max(0, above[0]-frames(.012)):above[-1]+frames(.032)]


def delay(x, seconds, depth=0, rate=0):
    indices = np.arange(len(x))
    read = indices - SR*(seconds + depth*np.sin(indices * 2*np.pi * rate/SR))
    return np.interp(read, indices, x, left=0, right=0)


def vocode(x, carrier):
    """Feed a noise or oscillator bank through the spectral envelope of the actor."""
    out = np.zeros(len(x))
    edges = np.geomspace(115, 8800, 22)
    for lo, hi in zip(edges, edges[1:]):
        source = band(carrier, lo, hi)
        envelope = power(band(x, lo, hi), 16)
        out += envelope * source / (rms(source) + .001)
    return out


def character(x, role):
    """Character-specific doubles stay in the dialogue channel. Room is applied in game."""
    rng = np.random.default_rng(729)
    noise = rng.normal(0, 1, len(x))
    t = np.arange(len(x)) / SR
    if role == "hex":
        # A growling low double in unison and a delayed, airy spectral copy.
        ghost = band(shift(x, -7.0), 95, 4600)
        breath = vocode(x, noise)
        x = layer(x, delay(ghost, .018, .002, 1.7), -8.8)
        x = layer(x, delay(breath, .043, .003, 2.9), -16)
        x = bell(x, 280, 1.2, -2)
    if role == "brass":
        # A pneumatic buzz pitched to the chest resonator, articulated by the voice.
        phase = 2*np.pi * (85*t + .25*np.sin(2*np.pi*3*t))
        carrier = signal.sawtooth(phase) + .4*signal.sawtooth(phase*1.508) + .09*noise
        effect = vocode(x, carrier)
        x = layer(x, delay(effect, .003), -3.2)
        x = layer(x, x*np.cos(phase*.54), -11.5)
        x = bell(x, 1900, 1.8, 1.8)
        x = bell(x, 190, 1.1, 3)
    if role == "rook":
        # Rough, pulsed low growl underneath the intelligible call.
        p = 2*np.pi*(34*t + .27*np.sin(2*np.pi*7*t))
        rasp = band(shift(x, -9), 90, 3600)
        rasp = np.tanh(7*rasp) * (1 + .67 * np.sin(p))
        x = layer(x, delay(rasp, .007), -5.7)
        x = bell(x, 170, 1, 1.7)
    if role == "akari":
        x = layer(x, delay(band(shift(x, 7), lo=475), .026), -21)
    if role == "nyx":
        mask = band(x, 540, 4600)
        x = layer(x, delay(mask, .0042), -13)
        x = bell(x, 7300, 1, -1.4)
    if role == "ann":
        x = bell(x, 163, 1.2, 1.8)
        x = bell(x, 365, 1.2, -1.9)
    if role == "volt":
        x = layer(x, delay(band(x, 1500, 7300), .011, .0015, 3), -17)
    if role == "zuri":
        x = bell(x, 280, 1, 1.3)
    if role == "kairo":
        x = bell(x, 1560, 1.6, 1.2)
    return x


def dynamics(x):
    x *= amp(-18)/active(x)
    # A gentle leveler, then a split-band de-esser. Avoid pumping on breath tails.
    gain = np.clip((-18 - db(power(x, 35))) * .4, -5, 3)
    x *= amp(ndimage.gaussian_filter1d(gain, frames(.002)))
    hiss = band(x, lo=5350)
    amount = np.clip((db(power(hiss, 12)) + 30) * .36, 0, 4.5)
    x += (amp(-amount) - 1) * hiss
    return x


def level(x):
    limit = amp(CEILING)
    # Iteratively compensate just for the soft-knee limiter's small RMS change.
    gain = amp(TARGET) / active(x)
    for _ in range(4):
        z = x * gain
        k = limit * .76
        excess = np.maximum(0, abs(z) - k)
        y = np.sign(z) * (np.minimum(abs(z), k) + (limit-k)*np.tanh(excess/(limit-k)))
        gain *= amp(TARGET) / active(y)
    return y


def render(raw, role, pace, pitch):
    x = fade(trim(raw, -38), .003, .024)
    x = band(x, 74 if role not in ("zuri", "nyx", "akari") else 108, order=3)
    x = dynamics(x)
    x = shift(x, pitch, pace)
    x = character(np.pad(x, (0, frames(.085))), role)
    x = bell(x, 3020, .95, 1.2)
    x = fade(trim(x, -36), .004, .029)
    return level(np.pad(x, (frames(.006), frames(.005))))


def pack(clips, destination=ASSETS):
    expected = {role+"."+key for role, phrases in SCRIPT.items() for key in phrases}
    expected |= {role+"."+key for role, phrases in PICKUPS.items() for key in phrases}
    expected |= {role+"."+key for role in (set(SCRIPT)-{"ann"})
        for key in ("atk1", "atk2", "atk3", "atk4", "atk5", "hurt1", "hurt2", "hurt3", "ko")}
    expected |= CONTEXT_KEYS
    assert len(CONTEXT_KEYS) == 48 and len(expected) == 234
    if expected != set(clips):
        raise ValueError("Unexpected or missing keys: " + ", ".join(sorted(expected ^ set(clips))))
    destination.mkdir(parents=True, exist_ok=True)
    # Keep the current playable bank if a revised encode fails the read-back checks.
    with tempfile.TemporaryDirectory(dir=destination) as folder:
        fresh = Path(folder)
        encode(clips, fresh)
        lines = {role+"."+key: text for script in (SCRIPT, PICKUPS, CONTEXT)
            for role, phrases in script.items() for key, text in phrases.items()}
        assert len(lines) == 162 and lines.keys() <= clips.keys()
        (fresh / "lines.json").write_text(json.dumps(lines, indent=2, sort_keys=True) + "\n")
        for name in ("bank.mp3", "index.json", "lines.json"):
            (fresh / name).replace(destination / name)


def encode(clips, folder):
    index = {}
    silence = np.zeros(frames(.12))
    parts = [silence]
    start = len(silence)
    # Retain the original cue order. Recalculate offsets after every voice edit.
    for name in sorted(clips, key=lambda k: (k in CONTEXT_KEYS, k)):
        x = clips[name]
        index[name] = [round(start/SR, 6), round(len(x)/SR, 6)]
        start += len(x) + len(silence)
        parts.extend((x, silence))
    bank = np.concatenate(parts)
    path = folder / "bank.mp3"
    # In fixed-rate mode LAME applies a gain of .95. Match the approved WAV masters.
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "pipe:0",
        "-c:a", "libmp3lame", "-b:a", "128k",
        "-write_xing", "1", str(path)], input=(bank/.95).astype("<f4").tobytes(), check=True)
    decoded, sr = sf.read(path)
    # MPEG-2 layer III may pad the trailing silence by up to a single 576-sample frame.
    assert sr == SR and abs(len(decoded) - len(bank)) <= 576
    for name, (offset, width) in index.items():
        start = frames(offset)
        end = start + frames(width)
        y = decoded[start:end]
        assert abs(db(active(y)) - TARGET) < 1, name
        assert np.corrcoef(y, clips[name])[0, 1] > .995, name
        assert db(rms(decoded[end+frames(.018):end+frames(.095)])) < -80, name
    assert np.max(abs(decoded)) < 1
    (folder / "index.json").write_text(json.dumps(index, indent=2) + "\n")
    print(f"{len(index)} lines, {len(bank)/SR:.2f}s, MP3 peak {db(max(abs(decoded))):.2f} dBFS")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--work", type=Path, default=Path(__file__).resolve().parents[2]/"build"/"voices")
    parser.add_argument("--pack", action="store_true")
    parser.add_argument("--bank-dir", type=Path, default=ASSETS)
    parser.add_argument("roles", nargs="*", help="Limit audition renders to these roles")
    args = parser.parse_args()
    export = args.work / "export"
    export.mkdir(exist_ok=True)
    clips = {}
    for role, regions in REGIONS.items():
        if args.roles and role not in args.roles:
            continue
        if role == "ann":
            # These are approved, mastered takes. Running them through the old
            # performance's character effects a second time changes the read.
            for source in sorted(MIDNIGHT.glob("*.wav")):
                name = "ann." + source.stem
                x, sr = sf.read(source)
                assert sr == SR and x.ndim == 1
                clips[name] = x
                (export / (name + ".wav")).write_bytes(source.read_bytes())
            if len([k for k in clips if k.startswith("ann.")]) != 26:
                raise ValueError("Incomplete Midnight voice masters")
            continue
        for take, cuts in regions.items():
            if take in SAMPLES:
                source, digest = SAMPLES[take]
                path = args.work / "samples" / source
                assert hashlib.sha256(path.read_bytes()).hexdigest() == digest
                raw, sr = sf.read(path)
                if raw.ndim > 1:
                    raw = raw.mean(axis=1)
                factor = math.gcd(sr, SR)
                raw = signal.resample_poly(raw, SR//factor, sr//factor)
            else:
                raw, sr = sf.read(args.work / "takes" / (take + ".wav"))
                assert sr == SR
            for key, left, right, pace, *custom in cuts:
                pitch = PITCH[role] + (custom[0] if custom else 0)
                name = role+"."+key
                assert name not in clips and 0 <= left < right <= len(raw)/SR
                x = render(raw[frames(left):frames(right)], role, pace, pitch)
                master = export / (name + ".wav")
                sf.write(master, x, SR, subtype="PCM_24")
                # Always encode the exact 24-bit files that went to the mix.
                clips[name], _ = sf.read(master)
                print(f"{name:<14} {len(x)/SR:>6.3f}s  {db(max(abs(x))):>5.1f} pk  {db(active(x)):>5.1f} active")
    if args.pack:
        pack(clips, args.bank_dir)
