"""Photographs the toys for the menu tabs: python shoot.py [maps paint stickers] -> src/assets/thumbs/tab_<name>.webp
Without a background, with the same ink line around them as every button has."""
import math
import os
import sys

import tabs  # noqa: F401  (finds the other folders and loads bpy)
import bpy
import numpy as np
from mathutils import Vector
from PIL import Image, ImageFilter

import bodywork
import paint
import studio

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'src', 'assets', 'thumbs')
SIZE, BIG, LINE = 208, 416, 17  # the picture in the game, the photograph, the ink line on the photograph
INK = (34, 28, 38)
EYES = {'maps': (9, 1.2, 7.2), 'paint': (10, .8, 4.6), 'stickers': (10, .9, 1.6)}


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
    points = [v.co.copy() for part in studio.PARTS for v in part.mesh.vertices]
    for part in studio.PARTS:
        studio._link(part.mesh)
    world = bpy.data.worlds.new('w')
    s.world = world
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs[0].default_value = (.80, .86, 1, 1)
    world.node_tree.nodes['Background'].inputs[1].default_value = .95
    light('sun', 3.0, (38, 22, 20), angle=.15)
    light('rim', 1.3, (60, 0, -120), angle=.3)
    s.render.engine = 'CYCLES'
    s.cycles.samples, s.cycles.use_denoising, s.cycles.max_bounces = 40, True, 4
    s.view_settings.view_transform = 'Standard'
    s.render.film_transparent = True
    s.render.resolution_x = s.render.resolution_y = BIG
    cam = bpy.data.cameras.new('c')
    cam.type = 'ORTHO'
    ob = bpy.data.objects.new('c', cam)
    eye = Vector(EYES[name])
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


def ink(path):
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
    return out.resize((SIZE, SIZE), Image.LANCZOS)


for name in sys.argv[1:] or tabs.TOYS:
    bodywork.fresh()
    paint.SAMPLES['ao'] = 4
    tabs.TOYS[name]()
    raw = f'/tmp/tab_{name}.png'
    photograph(name, raw)
    file = os.path.join(OUT, f'tab_{name}.webp')
    ink(raw).save(file, quality=88, method=6)
    print(name, f'{os.path.getsize(file) / 1024:.1f} KB')
