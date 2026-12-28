"""Build the one-shot manifest from the live move list, independent of rendering."""
import json
from pathlib import Path
import subprocess


def releases():
    # Let the game expand its own tables. A text search missed generated move
    # IDs (notably the existing team release) and broke offline verification.
    root = Path(__file__).resolve().parents[2]
    script = """
        require('./src/data.js')
        console.log(JSON.stringify(Riot.fighters.map(({skills,command,hyper,hypers}) =>
          ({skills,command,hyper,hypers}))))
    """
    fighters = json.loads(subprocess.check_output(['node','-e',script],cwd=root))
    original = {'move_trinity'}
    extra = set()
    for f in fighters:
        original.update('move_'+key for key in [*f['skills'][:4], f['command'], f['hyper']])
        extra.update('move_'+key for key in f['skills'][4:])
        for key in f['hypers']:
            if key != f['hyper']:
                extra.add('move_'+key)
            extra.update({'start_'+key, 'strike_'+key, 'finish_'+key})
            if key != 'summit':
                extra.update({'strike_'+key+'2', 'strike_'+key+'3'})
    return original, extra
