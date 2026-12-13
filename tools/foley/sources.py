"""CC0 source library. Keep the downloaded archives in the build cache."""
import hashlib
import io
import math
import os
from pathlib import Path
import shutil
import subprocess
from functools import lru_cache
from zipfile import ZipFile

import numpy as np
from scipy import signal
import soundfile as sf

SR = 48000
CACHE = Path(os.environ.get('FOLEY_CACHE', Path(__file__).resolve().parents[2]/'build'/'foley'))
OUTPUT = CACHE / 'export'
DL = CACHE / 'dl'
BASE_URL = 'https://opengameart.org/sites/default/files/'
FIELD_URL = 'https://bigsoundbank.com/UPLOAD/bwf-en/'
FILES = {
    'scratch2': ('2868.wav', '20c5d7302366485157a990b050e4bfcf737c65b25a994486ff8f250fbbc5113f'),
    'snare': ('2309.wav', '43cb91dff1425aee797dd6687dec5be127a260d8b0daaf4b6a2747718b6c0574'),
    'closed': ('2302.wav', '2dc2566f2766f60307fcae48ece52b7d3088128d0d10fd17e9875ccd05a4e47d'),
    'open': ('2291.wav', '37f60520163350d933e19184e8c7aaeaa6ab7d5876824cd93f342bcabd91491d'),
    'thunder': ('3116.wav', '3e4c46af957b7dc625617e7701a5ff98986f2b5c0b6fadcb7b4701f0a97c16a6'),
    'fire': ('2857.wav', 'df562c3e0674e4d606f257e79931bd1e21c0e9eac20dfef24208acc16b561240'),
    'glass': ('0771.wav', '49b2d6857fb2efce6d2c96c9126849b0618bdf5bc15aab8a5211dc657c398f7b'),
    'ice': ('2208.wav', '61dd7e0f11303613304d86d72c23c6fef8aa099d47b7cdd4e7b6841e5fe58a27'),
    'weld': ('0952.wav', '68a23b30146a05aea4a5c10ed890de3e69d8a0746fc8a4884921b69ec0e10ed9'),
    'scratch': ('2862.wav', '811291adf4c79b1c10b14e8e4cb914b5bdae7f9644abcb8cfe614500b41548da'),
    'train': ('1063.wav', '228ee485ed5798801733043f6b7eb3cdec673714ee8eee03c412fdbbb0a0da34'),
    'cars': ('0556.wav', '6afee85df5e2f3c417a7e743fc14006ea3a0a1fdfb0b74ba01ee3ce8db8b5703'),
    'falls': ('0996.wav', '43f9acc46b710a973dc9f4bf45e1f205285f439ad252951f7c360cbc5fcb7fa8'),
    'sea': ('0267.wav', '6fa4b6a5e7bd850b615daff8984f89f995d91ff229ec2b9e9a3db49a3da2bb59'),
    'owl': ('Owlish%20Media%20Sound%20Effects.zip', '57d7059fe2c0ea5f47c7554ace22a538ea22ab40bfc0906b71aa259afffd3d18'),
    'punch': ('independent_nu_ljudbank-hits_and_punches.7z', '641c65d2e1a00002171c23e2c6fa14e925ae4c12db09d3f79d130a4538916032'),
    'air': ('swishes.zip', '7980215241b739a787dcf26f660ce510bb237900968789395a86911619795693'),
    'prop': ('100-CC0-wood-metal-SFX.zip', 'be6eba63b03409ac0c77787a956b1503a7c186403d04aef9725c52644a4b7878'),
    'steam': ('steam_hisses.zip', '7dc5ae6f43ef0e9a47b8333e1e1508463cb64877ab06baa0259c643a9ab4677f'),
    'leaves': ('qubodup-rustle.7z', 'c5d7458085e9b208009388b832184bddc0045482f6fa67a1eb6ea09335bb7a43'),
    'birds': ('birds-isaiah658_0.ogg', '359e4e3f9da9d75aac64cede511c7e3ef8b461f9d9f8c230f8f80e44c4b3e35f'),
    'rain': ('Rain%20OGG.zip', 'e68f3e1c77493cf43bec84cebff5043bff6be9ce16d59b24caa988cd460aa75b'),
    'loops': ('sfx_loops.zip', '9c013474c7e56192a0d1b2840535a1e1d8b93166948d4a9f7136bb6c3d5421cd'),
}


def prepare():
    DL.mkdir(parents=True, exist_ok=True)
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for filename, expected in FILES.values():
        path = DL / filename
        if not path.is_file():
            print('Downloading', filename, flush=True)
            tmp = path.with_suffix('.part')
            base = FIELD_URL if path.suffix == '.wav' else BASE_URL
            subprocess.run(['curl', '-fsSL', '--retry', '2', base + filename, '-o', tmp], check=True)
            tmp.replace(path)
        with path.open('rb') as f:
            digest = hashlib.file_digest(f, 'sha256').hexdigest()
        if digest != expected:
            raise ValueError(f'Unexpected SHA-256 for {path}, inspect it before using these recordings')


def member(lib, key):
    if lib == 'punch':
        return f'hits/hit{key:02d}.mp3.flac'
    if lib == 'leaves':
        return f'rustle/rustle{key:02d}.flac'
    if lib == 'air':
        return f'swishes/swish-{key}.wav'
    if lib == 'steam':
        return f'steam hisses - Marker #{key}.wav'
    if lib == 'owl':
        return key + '.wav'
    return str(key) + '.ogg'


@lru_cache(maxsize=256)
def raw(lib, key=1, stereo=False):
    path = DL / FILES[lib][0]
    if path.suffix == '.zip':
        with ZipFile(path) as z:
            source = io.BytesIO(z.read(member(lib, key)))
    elif path.suffix == '.7z':
        cmd = [shutil.which('bsdtar') or 'tar', '-xOf', path, member(lib, key)]
        source = io.BytesIO(subprocess.check_output(cmd))
    else:
        source = path
    x, rate = sf.read(source, always_2d=True)
    if not stereo:
        x = np.mean(x, axis=1)
    if rate != SR:
        div = math.gcd(rate, SR)
        x = signal.resample_poly(x, SR // div, rate // div, axis=0)
    return x
