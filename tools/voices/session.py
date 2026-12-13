"""Local voice design sessions for Rift Riot. This file contains the original scripts."""
import argparse
import time
from pathlib import Path


CAST = {
    "ann": (136, "Male arena announcer with a rich, very deep, gravelly chest voice, "
        "American English. He is absolutely thrilled, roaring at the top of his lungs, "
        "full-throated and dramatic, huge dynamic pitch movement. Big, clear punchy "
        "arcade game callouts separated by a beat of silence. Dry close studio microphone, voice only."),
    "kairo": (729, "Young adult man, cocky street fighter, natural American English, "
        "upper-mid tenor with bright raspy edge. He shouts at full force in a furious fight. "
        "Explosive martial arts battle cries, fast and fierce with sharp attacks and gritted teeth. "
        "Distinct short yells separated by silence, clean close-miked studio voice only."),
    "nyx": (512, "An athletic woman in her late twenties, American English. Steely, icy low smoky alto. "
        "She's shouting with fierce anger through gritted teeth, fast, savage, clipped and forceful. "
        "Explosive attack shouts from a fighting game character, separated by silence. "
        "Dry close microphone, pristine studio recording, voice alone."),
    "brass": (226, "An enormous intimidating boxer with a harsh metallic rasp. "
        "He speaks American English in a very deep, booming bass with a dry growl. "
        "Angrily shouting commands, bellowing fast punchy battle cries, explosive attacks. "
        "A beat of silence between lines. Close-miked dry studio voice, no other sound."),
    "zuri": (404, "A charismatic young adult woman from Atlanta, with a husky, bright, "
        "soulful voice. Fiercely confident, yelling at the top of her lungs with huge energy. "
        "Her fast, punchy battle shouts have a playful, swaggering rhythmic bounce. "
        "American English, crisp, clear and powerful. Separate attack sounds with silence. "
        "Dry close studio mic, only her voice."),
    "rook": (817, "A powerful, enormous tiger king with a thick guttural roar, extremely "
        "gravelly, coarse, deep masculine voice. He speaks English with a commanding British accent. "
        "Furious, roaring full-throated battle cries, explosive martial arts shouts, "
        "short and sharply accented. Separate phrases with silence. Pristine dry studio, just his voice."),
    "akari": (265, "A young adult woman with an elegant, clear, bright high soprano voice. "
        "She speaks fluent English with a light Japanese accent. Fast, fierce martial arts shouts "
        "full of raw emotion and power, soaring battle cries, sudden percussive attacks. "
        "A short silence after each phrase. Dry, clean studio mic, just her voice."),
    "hex": (639, "A chilling, theatrical male villain with a velvety low resonant English "
        "baritone, very precise diction, aristocratic British accent. Hissing, menacing and commanding, "
        "suddenly shouting curses with wild power. Punchy battle cries from an evil sorcerer. "
        "Separate each phrase with brief silence. Pristine, dry, close studio microphone, voice only."),
    "volt": (456, "A brash fast-talking young adult male California skater with a bright "
        "high youthful, slightly nasal tenor, American English. Shouting like crazy with a "
        "mischievous grin, thrilled and full of adrenaline, super fast, punchy, explosive "
        "martial arts yells. Short silences between his phrases. Dry close studio microphone, voice only."),
}

# The performer records several attack calls in one session to preserve vocal character.
SCRIPT = {
    "ann": {
        "title": "Rift Riot!", "select": "Choose your team!", "versus": "Let's get it on!",
        "ready": "Ready?", "fight": "FIGHT!", "down": "Down!", "ko": "K.O.!", "win": "You win!",
        "lose": "You lose!", "draw": "It's a draw!", "perfect": "Perfect!",
        "combo1": "Nice!", "combo2": "Beautiful!", "combo3": "Incredible!", "combo4": "Unstoppable!",
        "arcade": "Circuit cleared!", "tag": "Switch!", "time": "Time's up!",
    },
    "kairo": {
        "pick": "I'm fired up!", "tag": "My turn!", "flare": "Solar flare!", "burn": "Burn drive!",
        "rise": "Helix upper!", "recoil": "Backdraft!", "nova": "SUPER NOVA!",
        "team": "Light 'em up!", "win": "Too hot for ya?",
    },
    "nyx": {
        "pick": "Ice cold.", "tag": "Move!", "ice": "Frost disc!", "glide": "Ice slide!",
        "geyser": "Cold snap!", "blink": "Ghost step!", "zero": "ABSOLUTE ZERO!",
        "team": "Finish this!", "win": "Never saw me coming.",
    },
    "brass": {
        "pick": "Systems online!", "tag": "Stand back!", "rocket": "Boiler shot!", "armor": "Freight train!",
        "quake": "Fault line!", "press": "Vice grip!", "piston": "MAX PRESSURE!",
        "team": "Full power!", "win": "Scrap metal.",
    },
    "zuri": {
        "pick": "Turn it up!", "tag": "My beat!", "ring": "Sound wave!", "spin": "Break spin!",
        "wheel": "Pinwheel!", "flip": "Heel drop!", "tempo": "BEAT BREAKER!",
        "team": "Drop the beat!", "win": "Can't keep up, huh?",
    },
    "rook": {
        "pick": "The hunt begins!", "tag": "Mine!", "claw": "Wind fang!", "fang": "Wild pounce!",
        "roar": "Avalanche!", "maul": "Tiger suplex!", "king": "KING OF BEASTS!",
        "team": "Let them roar!", "win": "Bow to the king!",
    },
    "akari": {
        "pick": "Spirits, guide me!", "tag": "Allow me!", "petal": "Spirit bloom!", "fan": "Fan dance!",
        "bloom": "Sky blossom!", "ward": "Sacred mirror!", "sun": "THOUSAND PETALS!",
        "team": "Together!", "win": "The shrine is safe.",
    },
    "hex": {
        "pick": "You dare?", "tag": "Begone!", "orb": "Dark matter!", "rift": "Rift spike!",
        "abyss": "Event horizon!", "warp": "Phase shift!", "eclipse": "TOTAL ECLIPSE!",
        "team": "Into the void!", "win": "How predictable.",
    },
    "volt": {
        "pick": "Let's rip!", "tag": "I'm in!", "bolt": "Arc flash!", "spark": "Overclock!",
        "storm": "Short circuit!", "zip": "Rail kick!", "live": "HIGH VOLTAGE!",
        "team": "All in!", "win": "What a rush!",
    },
}


PICKUPS = {
    "kairo": {"intro": "Feel the heat!", "assist": "Gotcha!", "cmd0": "Flash knuckle!"},
    "nyx": {"intro": "Try to keep up.", "assist": "Now!", "cmd1": "Under ice!"},
    "brass": {"intro": "Prepare for impact!", "assist": "Locked on!", "cmd2": "Steel hammer!"},
    "zuri": {"intro": "Got rhythm?", "assist": "Let's dance!", "cmd3": "Offbeat!"},
    "rook": {"intro": "Fight with honor!", "assist": "Strike!", "cmd4": "Pride rush!"},
    "akari": {"intro": "Face my spirit!", "assist": "With you!", "cmd5": "Bell palm!"},
    "hex": {"intro": "Kneel before me!", "assist": "Vanish!", "cmd6": "Gravitation!"},
    "volt": {"intro": "Blink and miss it!", "assist": "On it!", "cmd7": "Skip beat!"},
}


CONTEXT = {
    "ann": {
        "air": "Air combo!", "great": "Great!", "wild": "Wild!", "amazing": "Amazing!",
        "finish": "Hyper finish!", "danger": "Danger!", "p1": "Player one wins!", "p2": "Player two wins!",
    },
    "kairo": {
        "cast": "Burn!", "rush": "Blaze!", "throw": "Heads up!", "break": "Back off!", "last": "My fight now!",
    },
    "nyx": {
        "cast": "Freeze!", "rush": "Too slow!", "throw": "Down!", "break": "Stay back!", "last": "I work alone.",
    },
    "brass": {
        "cast": "Fire!", "rush": "Charge!", "throw": "Crush!", "break": "Eject!", "last": "Last unit online!",
    },
    "zuri": {
        "cast": "Boom!", "rush": "Bounce!", "throw": "Get down!", "break": "Rewind!", "last": "One more dance!",
    },
    "rook": {
        "cast": "Fang!", "rush": "Pounce!", "throw": "Kneel!", "break": "Enough!", "last": "I hunt alone!",
    },
    "akari": {
        "cast": "Bloom!", "rush": "Dance!", "throw": "Fall!", "break": "Reflect!", "last": "For the shrine!",
    },
    "hex": {
        "cast": "Void!", "rush": "Perish!", "throw": "Submit!", "break": "Silence!", "last": "Only darkness!",
    },
    "volt": {
        "cast": "Zap!", "rush": "Boost!", "throw": "Catch!", "break": "Get off!", "last": "Last lap!",
    },
}


def take(role, number):
    seed, direction = CAST[role]
    seed += (number - 1) * 107
    content = " ... ".join(SCRIPT[role].values())
    limit = 500 if role == "ann" else 310
    language = "english"
    if number in (30, 31):
        source = 2 if role in ("rook", "akari", "zuri", "volt") else 1
        seed, direction, _, _, _ = take(role, source)
        seed += (number - 30) * 37
        lead = ["title", "select"] if role == "ann" else ["pick"]
        lines = [SCRIPT[role][key] for key in lead]
        lines.extend(CONTEXT[role].values())
        content = " ... ".join(lines)
        if role == "akari" and number == 30:
            content = content.replace("Reflect!", "Wards up!")
        limit = 270 if role == "ann" else 180
    elif number == 20:
        voice = {"rook": 2, "akari": 2, "zuri": 2}.get(role, 1)
        _, direction, _, _, _ = take(role, voice)
        content = " ... ".join(PICKUPS[role].values())
        content += " ... Hah! Hah! Yah! Hup! Hah! Hee-yah! ... Take that! ... Huh! Ugh! Ah! Oof! No! Aah!"
        limit = 270
    elif number == 24:
        # Reuse the original entrance and seed to match the first session's voice.
        source = 2 if role == "rook" else 1
        seed, direction, _, _, _ = take(role, source)
        lines = list(PICKUPS[role].values())
        content = " ... ".join([SCRIPT[role]["pick"], *lines, SCRIPT[role]["tag"], SCRIPT[role]["win"]])
        limit = 185
    elif role == "volt" and number in (2, 3):
        direction = "College-aged American male punk skater with a bright youthful, nasal, gritty " \
            "tenor. Shouts with wild exuberance, fiercely confident, yelling fast martial arts " \
            "battle cries with a powerful downward pitch swoop. Crisp and energetic delivery. " \
            "Explosive barks separated by silence. Dry studio recording, just his voice."
        if number > 2:
            content = content.replace("Arc flash", "Ark flash")
    elif role == "rook" and number == 2:
        direction = "A ferocious older male monster with an extremely deep, growling, raspy croak " \
            "like an old lion. He roars each phrase, with a guttural, angry growl deep in the throat. " \
            "Explosive battle cries in English. Intense, extremely fast and punchy. Studio voice only."
    elif role == "zuri" and number == 2:
        direction = "A fierce black American female hip-hop singer from Atlanta, 30 years old, " \
            "husky rich soulful low alto with grit and attitude. Rapper swagger, Southern U.S. accent. " \
            "She is shouting in a fight, full power, energy and playful confidence. Clear dynamic " \
            "fast rhythmic shouts, separated by a beat of silence. Dry studio vocal only, no music."
    elif role == "akari" and number == 2:
        direction = "A powerful 23-year-old Japanese female champion, speaking English. " \
            "Strong, graceful, crystal clear medium high adult female voice. Shouting fierce Japanese " \
            "martial arts battle cries in English. Fast-paced, clipped, explosive and triumphant. " \
            "Dynamic rising pitch then a sharp drop. Dry close studio voice recording."
    elif role == "hex" and number == 2:
        direction = "Evil wizard, male, middle-aged, speaks with a deep rich refined British " \
            "baritone and chilling, sinister, breathy resonance. He is angrily casting spells " \
            "with explosive emphasis. Sharp, fast growling barks and hissing curses. Very low " \
            "pitched, brooding delivery. Close-miked high quality studio, no other sound."
    elif number == 10:
        content = "Take this! Hah! Hah! Yah! Hup! Hah! Yah! Hee-yah! Too slow! Huh! Ugh! Ah! Oof! No! Aah!"
        limit = 205
    elif number == 11:
        language = "japanese"
        content = "はっ！ せいっ！ たあっ！ ふっ！ はっ！ やっ！ てやっ！ そりゃあっ！ ぐっ！ くっ！ うっ！ がっ！ ああっ！ うわあああっ！"
        limit = 195
    elif number == 13:
        content = "Hah! Take that! Huh! Ha! Yah! Got you! Aaah! Gah! Ungh! Ah! Argh! Noooo!"
        direction += " No laughter. Clipped attack grunts followed by intense, pained groans, all in quick succession."
        limit = 170
    return seed, direction, content, limit, language


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--work", type=Path, default=Path(__file__).resolve().parents[2]/"build"/"voices")
    parser.add_argument("takes", nargs="*", help="role plus take number, e.g. kairo1 ann1. Defaults to all selected takes.")
    args = parser.parse_args()
    if not args.takes:
        from edits import REGIONS
        args.takes = sorted({name for takes in REGIONS.values() for name in takes if name[-1].isdigit()})

    import mlx.core as mx
    import numpy as np
    import soundfile as sf
    from mlx_audio.tts.utils import load_model

    mx.set_cache_limit(512 * 1024**2)
    model = load_model((args.work / "model").resolve())
    output = args.work / "takes"
    output.mkdir(exist_ok=True)
    for name in args.takes:
        role = name.rstrip("0123456789")
        seed, direction, content, limit, language = take(role, int(name[len(role):]))
        target = output / (name + ".wav")
        if target.exists():
            continue
        mx.random.seed(seed)
        start = time.perf_counter()
        print("Recording", name, flush=True)
        result = next(model.generate(content, instruct=direction, lang_code=language,
            temperature=.86, top_p=.96, max_tokens=limit))
        audio = np.asarray(result.audio, dtype="float32").ravel()
        print(name, f"{len(audio)/result.sample_rate:.2f}s in {time.perf_counter()-start:.1f}s", flush=True)
        sf.write(target, audio, result.sample_rate, subtype="FLOAT")
