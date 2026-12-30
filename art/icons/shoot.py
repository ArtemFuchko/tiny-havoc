"""Photographs the toys: python shoot.py [names] -> src/assets/thumbs/tab_<name>.webp for the tabs, src/assets/icons/<name>.webp for the buttons,
python shoot.py --stickers /tmp/stickers.json [ids] -> src/assets/stickers/<id>.webp, see stamps.py.
Without a background, with the same ink line around them as every button has."""
import math
import os
import sys

import tabs  # noqa: F401  (finds the other folders and loads bpy)
from brushes import BRUSHES
from junglebrushes import JUNGLE
from golden import GOLDEN
from medals import MEDALS
from prizes import PRIZES
from skills import SKILLS
from supers import SUPERS
import bpy
import numpy as np
from mathutils import Matrix, Vector
from PIL import Image, ImageFilter

import bodywork
import paint
import studio

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'src', 'assets')
BIG, LINE = 416, 17  # the photograph and the ink line on it
SAMPLES = 40
LARGE = {'box': 480, 'boxopen': 480}  # they fill the screen when a present is opened
INK = (34, 28, 38)
TOYS = {**tabs.TOYS, **SKILLS, **SUPERS, **PRIZES, **MEDALS, **GOLDEN, **BRUSHES, **JUNGLE}
ASIDE = (10, 2.4, 3.2)  # where the camera stands for the buttons
EYES = {**{name: (10, 5.2, 8.0) for name in {**BRUSHES, **JUNGLE}}, 'draw_hibiscus': (10, 4.0, 4.4), 'draw_lowcanes': (10, 4.2, 4.2), 'draw_toadstools': (10, 4.6, 3.8), 'draw_bloom': (10, 4.0, 4.4), 'draw_halftyres': (10, 4.6, 4.2), 'draw_posts': (10, 4.6, 3.8), 'draw_snowhedge': (10, 4.0, 4.4), 'draw_lowwall': (10, 4.2, 4.2), 'draw_icicles': (10, 4.6, 3.8), 'draw_rubber': (10, 2.0, 7.0), 'brush': (10, 0, 1.5),
        'golden_penguin': (10, -2.2, 1.6), 'golden_print': (-3.6, -.8, 10), 'golden_raccoon': (10, -2.2, 1.6), 'golden_paw': (-3.6, -.8, 10), 'golden_sloth': (10, -2.2, 1.6), 'golden_claw': (-3.6, -.8, 10), 'nut': (10, 3.2, 7.4), 'nut_none': (10, 3.2, 7.4), **{f'medal_{k}': (10, .5, 1.4) for k in ('cup', 'target', 'crate', 'clock', 'none')}, 'mode_hunt': (10, .8, 1.2), 'mode_ghost': (10, .8, 1.2), 'mode_race': (10, 1.2, 1.4),
        **{f'cup{i}': (10, 1.3, 2.8) for i in range(7)}, 'box': (10, 3.4, 4.4), 'boxopen': (10, 3.0, 5.2), 'land': (10, 3.4, 5.4), 'home': (10, 3.6, 3.4), 'town': (9, 1.2, 7.2), 'style': (10, .8, 4.2), **{f'hall_{car}': (10, 1.6, 3.6) for car in tabs.CARS}}


def light(kind, energy, turn, **kw):
    lamp = bpy.data.lights.new(kind, 'SUN')
    lamp.energy = energy
    for key, value in kw.items():
        setattr(lamp, key, value)
    ob = bpy.data.objects.new(kind, lamp)
    ob.rotation_euler = [math.radians(a) for a in turn]
    bpy.context.collection.objects.link(ob)


def photograph(name, path):
    s = bpy.context.scene
    points = []
    for part in studio.PARTS:
        for place in [Matrix(), *part.copies]:
            studio._link(part.mesh, place)
            points += [place @ v.co for v in part.mesh.vertices]
    world = bpy.data.worlds.new('w')
    s.world = world
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs[0].default_value = (.80, .86, 1, 1)
    world.node_tree.nodes['Background'].inputs[1].default_value = .95
    light('sun', 3.0, (38, 22, 20), angle=.15)
    light('rim', 1.3, (60, 0, -120), angle=.3)
    s.render.engine = 'CYCLES'
    s.cycles.samples, s.cycles.use_denoising, s.cycles.max_bounces = SAMPLES, True, 4
    s.view_settings.view_transform = 'Standard'
    s.render.film_transparent = True
    s.render.resolution_x = s.render.resolution_y = BIG
    cam = bpy.data.cameras.new('c')
    cam.type = 'ORTHO'
    ob = bpy.data.objects.new('c', cam)
    eye = Vector(EYES.get(name, ASIDE))
    ob.rotation_euler = (-eye).to_track_quat('-Z', 'Y').to_euler()
    turn = ob.rotation_euler.to_matrix().transposed()
    seen = [turn @ p for p in points]  # the toy fills the picture
    lo, hi = [min(p[i] for p in seen) for i in (0, 1)], [max(p[i] for p in seen) for i in (0, 1)]
    ob.location = turn.transposed() @ Vector(((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, 0)) + eye.normalized() * 20
    cam.ortho_scale = max(hi[0] - lo[0], hi[1] - lo[1]) * BIG / (BIG - 2 * LINE - 6)
    bpy.context.collection.objects.link(ob)
    s.camera = ob
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)


def ink(path, size):
    """Adds the thick dark line and shrinks the picture."""
    toy = Image.open(path).convert('RGBA')
    alpha = np.pad(np.asarray(toy.split()[3], np.float32) / 255, LINE)
    line = np.zeros_like(alpha)
    for dy in range(-LINE, LINE + 1):
        for dx in range(-LINE, LINE + 1):
            near = min(1, LINE + .5 - math.hypot(dx, dy))
            if near > 0:
                line = np.maximum(line, np.roll(alpha, (dy, dx), (0, 1)) * near)
    line = Image.fromarray((line[LINE:-LINE, LINE:-LINE] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.7))
    out = Image.new('RGBA', toy.size, (*INK, 0))
    out.putalpha(line)
    out.alpha_composite(toy)
    return out.resize((size, size), Image.LANCZOS)


def shoot(name, model, folder, size):
    global BIG, LINE
    BIG, LINE = (832, 34) if size > 400 else (416, 17)
    bodywork.fresh()
    paint.SAMPLES['ao'] = 4
    model()
    raw = f'/tmp/toy_{name}.png'
    photograph(name, raw)
    file = os.path.join(OUT, folder, f'{"tab_" if folder == "thumbs" else ""}{name}.webp')
    os.makedirs(os.path.dirname(file), exist_ok=True)
    ink(raw, size).save(file, quality=88, method=6)
    print(name, f'{os.path.getsize(file) / 1024:.1f} KB', flush=True)


names = sys.argv[1:]
if names[:1] == ['--stickers']:  # all of them, or the ones that are named
    import stamps
    drawings = stamps.load(names[1])
    SAMPLES, ASIDE = 24, (10, 1.5, 2.5)
    for name in names[2:] or drawings:
        shoot(name, drawings[name], 'stickers', 240)
else:
    for name in names or TOYS:
        tab = name in tabs.TOYS
        shoot(name, TOYS[name], 'thumbs' if tab else 'icons', 208 if tab else LARGE.get(name, 176))
