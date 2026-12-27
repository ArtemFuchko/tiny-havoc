"""A world from above, for its screen in the game: props of the maps stand on a piece of land, five round places for the tracks lie on a road.
The camera looks from +x like the one of the icons: y goes to the right in the picture, x comes towards the player."""
import math
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
for folder in ('cars', 'props', 'icons'):
    sys.path.insert(0, os.path.join(HERE, '..', folder))

import bpy
import numpy as np
from mathutils import Matrix, Vector

import bodywork
import kit
import paint
import studio
from kit import PARTS, PIVOTS

W, H, TILT = 84.0, 47.25, math.radians(50)
PADS = ((20, 28), (46, 24), (23, 53), (49.5, 53), (79, 40))  # the same places as in src/scenes/world.ts
RND = random.Random(11)


def at(px, py, z=0.0):
    """The place on the ground under a point of the picture, in percent."""
    return Vector(((py / 100 - .5) * H / math.sin(TILT), (px / 100 - .5) * W, z))


class Stock:
    """Props that are built once and put down many times."""

    def __init__(self):
        self.things = {}

    def take(self, module):
        before, known = len(PARTS), set(PIVOTS)
        module.build()
        for name in PIVOTS:
            if name in known:
                continue
            back = Matrix.Translation(-Vector(PIVOTS[name]))
            self.things[name] = [(p, back @ m) for p in PARTS[before:] if p.node == name for m in studio.every_placement(p)]
        del PARTS[before:]

    def put(self, name, place, size=1.0, turn=0.0, lean=0.0):
        m = Matrix.Translation(place) @ Matrix.Rotation(math.radians(turn), 4, 'Z') @ Matrix.Rotation(math.radians(-lean), 4, 'Y') @ Matrix.Scale(size, 4)
        for part, local in self.things[name]:
            if part.glow and not part.mesh.materials:
                part.mesh.materials.append(paint.glow_material())
            studio._link(part.mesh, m @ local)


def path(points, steps=16):
    """Smooth line through some points."""
    out = []
    p = [points[0]] + list(points) + [points[-1]]
    for i in range(1, len(p) - 2):
        a, b, c, d = p[i - 1:i + 3]
        for k in range(steps):
            t = k / steps
            out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out + [Vector(points[-1])]


def link_all():
    for part in PARTS:
        if part.glow and not part.mesh.materials:
            part.mesh.materials.append(paint.glow_material())
        for m in studio.every_placement(part):
            studio._link(part.mesh, m)


def light(kind, energy, turn, color=(1, 1, 1), angle=.2):
    lamp = bpy.data.lights.new(kind, 'SUN')
    lamp.energy, lamp.color, lamp.angle = energy, color, angle
    ob = bpy.data.objects.new(kind, lamp)
    ob.rotation_euler = [math.radians(a) for a in turn]
    bpy.context.collection.objects.link(ob)


def glow_at(place, color, power, reach=.35):
    lamp = bpy.data.lights.new('spot', 'POINT')
    lamp.energy, lamp.color, lamp.shadow_soft_size = power, color, reach
    ob = bpy.data.objects.new('spot', lamp)
    ob.location = place
    bpy.context.collection.objects.link(ob)


def shoot(file, sky, power, size=(1920, 1080), spp=40, quality=84, piece=None):
    """`piece` is left, right, top and bottom of the only part that is taken anew."""
    from PIL import Image
    s = bpy.context.scene
    world = bpy.data.worlds.new('w')
    s.world = world
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs[0].default_value = (*sky, 1)
    world.node_tree.nodes['Background'].inputs[1].default_value = power
    s.render.engine = 'CYCLES'
    s.cycles.samples, s.cycles.use_denoising, s.cycles.max_bounces, s.cycles.use_adaptive_sampling = spp, True, 3, True
    s.view_settings.view_transform = 'Standard'
    s.render.resolution_x, s.render.resolution_y = size
    cam = bpy.data.cameras.new('c')
    cam.type, cam.ortho_scale, cam.clip_end = 'ORTHO', W, 400
    ob = bpy.data.objects.new('c', cam)
    eye = Vector((math.cos(TILT), 0, math.sin(TILT)))
    ob.location = eye * 120
    ob.rotation_euler = (-eye).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.collection.objects.link(ob)
    s.camera = ob
    s.render.filepath = '/tmp/world.png'
    if piece:
        left, right, top, bottom = piece
        s.render.use_border = True
        s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = left, right, 1 - bottom, 1 - top
    bpy.ops.render.render(write_still=True)
    picture = Image.open('/tmp/world.png').convert('RGB')
    if piece:
        box = [round(k * n) + d for k, n, d in zip((left, top, right, bottom), size * 2, (4, 4, -4, -4))]
        whole = Image.open(file).convert('RGB')
        whole.paste(picture.crop(box), box[:2])
        picture = whole
    picture.save(file, quality=quality, method=6)
    print(file, os.path.getsize(file) // 1024, 'KB', flush=True)
