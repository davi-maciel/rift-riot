"""Render the game effects and verify the audio contract with the fight engine."""
import argparse
import hashlib
from pathlib import Path
import re

import numpy as np
import soundfile as sf

import combat
import impacts
import interface
import motion
import scenes
import techniques
import travel
from sources import OUTPUT, SR, prepare

GROUPS = {
    'impacts': impacts.build,
    'motion': motion.build,
    'interface': interface.build,
    'combat': combat.build,
    'techniques': techniques.build,
    'scenes': scenes.build,
    'travel': travel.build,
}


def expected():
    multiple = {'hit': 6, 'kick': 5, 'heavy': 6, 'heavykick': 5, 'flurry': 6, 'guard': 4,
                'swing': 5, 'swingHeavy': 4, 'step': 4, 'land': 3, 'dash': 3, 'jump': 3,
                'tag': 2, 'crash': 4}
    names = {impacts.take_name(key, n) for key, count in multiple.items() for n in range(count)}
    names.update('cursor pick deny back select pause resume versus ready fight win lose'.split())
    names.update('launcher spike throw snap wall burst push reflect clash armor cancel assist'.split())
    names.update('team hyper down ko shot beam'.split())
    # Pull every explicit special and hyper from the same definitions as the game.
    data = (Path(__file__).resolve().parents[2] / 'src' / 'data.js').read_text()
    moves = re.findall(r"^\s*(?:shot|rush|rise|pillar|special|hyper)\('(\w+)'", data, re.M)
    names.update('move_' + move for move in moves)
    fighters = re.findall(r"^\s*\['\w+','[^']+','#[a-f\d]{6}'", data.split("const stages=")[0], re.M | re.I)
    names.update('move_cmd' + str(i) for i in range(len(fighters)))
    names.update(f'{prefix}{i}' for prefix in ['ambience','route','visit','encore'] for i in range(8))
    return names


def verify():
    keys = expected()
    rendered = {p.stem for p in OUTPUT.glob('*.wav')}
    assert keys == rendered, f'Missing {sorted(keys - rendered)}, unexpected {sorted(rendered - keys)}'
    digests = set()
    total = 0
    for key in sorted(keys):
        path = OUTPUT / (key + '.wav')
        info = sf.info(path)
        assert info.subtype == 'PCM_16', path
        x, rate = sf.read(path, always_2d=True)
        assert rate == SR and np.isfinite(x).all(), path
        assert abs(20 * np.log10(np.max(np.abs(x))) + 1.) < .01, path
        digest = hashlib.sha256(x.tobytes()).digest()
        assert digest not in digests, f'Duplicate audio for {key}'
        digests.add(digest)
        if key.startswith('ambience'):
            assert x.shape == (18 * SR, 2), path
            seam = np.abs(x[-1] - x[0]) / np.std(np.diff(x, axis=0), axis=0)
            assert np.max(seam) < 4., (path, seam)
            assert -.1 < np.corrcoef(x.T)[0, 1] < .96, path
        else:
            assert np.max(np.abs(x[:SR // 50])) > .005, f'Late onset in {key}'
            assert np.max(np.abs(x[[0, -1]])) < .001, f'Unfaded end in {key}'
            total += len(x)
    print(f'{len(keys)} distinct WAVs verified, {total / SR:.3f} s of one-shots and eight stereo loops')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    action = parser.add_mutually_exclusive_group()
    action.add_argument('--check', action='store_true', help='Verify existing WAVs offline')
    action.add_argument('--only', choices=GROUPS, help='Rebuild one group only')
    args = parser.parse_args()
    if not args.check:
        if args.only != 'travel':
            prepare()
        if args.only:
            GROUPS[args.only]()
            return
        for build in GROUPS.values():
            build()
    verify()


if __name__ == '__main__':
    main()
