"""Rebuild the finished soundtrack from the local recording library and vocal stems.
See AUDIO.md for prerequisites. Runtime only needs the packaged music.
"""
from pathlib import Path
import argparse
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent/'score'))
from studio import output
import city
import coast
import moon
import neon
import falls
import club
import express
import hadal
import furnace
import orbit

songs={
    'title':('Rift Riot!',club.title),
    'menu':(city.TITLE,city.build),
    '0':(coast.TITLE,coast.build),
    '1':(moon.TITLE,moon.build),
    '2':(neon.TITLE,neon.build),
    '3':(falls.TITLE,falls.build),
    '4':(express.TITLE,express.build),
    '5':(hadal.TITLE,hadal.build),
    '6':(furnace.TITLE,furnace.build),
    '7':(orbit.TITLE,orbit.build),
    'win':('Take It Higher',club.victory),
    'loss':('One More Credit',club.encore)
}
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('tracks',nargs='*',help='title, menu, 0, 1, 2, 3, 4, 5, 6, 7, win, loss. Default is all.')
    parser.add_argument('--wav-only',action='store_true',help='Leave the game MP3 files intact')
    args=parser.parse_args()
    for key in (args.tracks or songs):
        if key not in songs:
            parser.error('Unknown track '+key)
        title,build=songs[key]
        if key in ('title','menu','win'):
            parts=['lead','alto','low','adlib'] if key=='menu' else [n+suffix for n in (
                   ['riot'] if key=='title' else ['higher']) for suffix in ('','-alto','-low')]
            for part in parts:
                if not (city.LINES/(part+'.wav')).is_file():
                    parser.error('Set RIOT_VOCALS to the vocal stems directory. Missing '+part+'.wav')
        output(key,title,build().render(),not args.wav_only)
