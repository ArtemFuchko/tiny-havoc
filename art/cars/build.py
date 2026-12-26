"""Builds one car for the game: python build.py speedster [--size=2048] [--spp=4] [--shape=1 for a quick draft of the shape only]

Props of a map: python build.py ../props/tools. Raw shape and pictures go to art/cars/out, game pictures to src/assets/cars. Then `node ship.mjs` packs the shape."""
import importlib
import os
import sys
import time

from PIL import Image

import atlas
import bodywork
import export
import paint
import sight

path = sys.argv[1]
sys.path.insert(0, os.path.dirname(os.path.abspath(path)))
name, kind = os.path.basename(path), 'maps' if 'props' in path else 'cars'
opts = dict(a[2:].split('=') for a in sys.argv[2:])
size, spp = int(opts.get('size', 2048)), int(opts.get('spp', 4))
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
game = os.path.join(out, '..', '..', '..', 'src', 'assets', kind)
os.makedirs(out, exist_ok=True)
os.makedirs(game, exist_ok=True)
clock = time.time()


def step(text):
    print(f'{name}: {text} ({time.time() - clock:.0f} s)', flush=True)


paint.SAMPLES['ao'] = int(opts.get('ao', 4))
bodywork.fresh()
car = importlib.import_module(name)
car.build()
step(f'{len(bodywork.PARTS)} parts')
step(f'turned {", ".join(sight.turn_sheets()) or "nothing"}')
seen = sight.seen_faces()
total = sum(len(f) for f in seen.values())
step(f'visible faces {sum(map(sum, seen.values()))} of {total}')
obs = atlas.lay_out(seen)
step(f'atlas filled {export.coverage(seen):.0%}')
# The layout of the paint differs a little from run to run, so a shape without its own paint is only a draft.
export.write_glb(os.path.join(out, name + ('_draft' if 'shape' in opts else '') + '.glb'), seen, getattr(car, 'SCALE', 1.0))
step('shape saved')
if 'shape' not in opts:
    atlas.add_occluders()
    obs = atlas.join_far_ones(obs)
    step(f'joined to {len(obs)} objects')
    for what in ('color', 'data'):
        picture = Image.fromarray(atlas.bake(obs, what, size, spp if what == 'color' else 1))
        picture.save(os.path.join(out, f'{name}_{what}.png'))
        if what == 'color':
            if hasattr(car, 'PICTURE'):  # things that are never seen from close by
                picture = picture.resize((car.PICTURE,) * 2, Image.LANCZOS)
            whole = kind == 'cars' or hasattr(car, 'SHARP')  # computers get the whole picture, phones a smaller one
            picture.save(os.path.join(game, f'{name}_sharp.webp' if whole else f'{name}_color.webp'), quality=82, method=6)
            if not whole:
                step(what)
                continue
        small = car.PICTURE // 2 if what == 'color' and hasattr(car, 'SHARP') else 1024
        picture.resize((small, small), Image.LANCZOS).save(os.path.join(game, f'{name}_{what}.webp'), quality=84, method=6)
        step(what)
