"""One picture with every prop of a script, without baking: python peek.py garagecute /tmp/cute.jpg [names]
`cute_walls+cute_gate+cute_roof` puts three of them together. COLS and SIZE in the environment set the sheet."""
import importlib
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.join(HERE, '..', 'props')]

import bpy
from mathutils import Matrix, Vector
from PIL import Image

import bodywork
import paint
import studio
from kit import PARTS, PIVOTS

script, target, *names = sys.argv[1:]
size, cols = int(os.environ.get('SIZE', 460)), int(os.environ.get('COLS', 4))
paint.SAMPLES['ao'] = 3
bodywork.fresh()
importlib.import_module(script).build()

groups = {}
for name in names or list(PIVOTS):
    first, *more = groups[name] = name.split('+')
    for other in more:  # onto the place of the first one
        way = Matrix.Translation(Vector(PIVOTS[first]) - Vector(PIVOTS[other]))
        for part in PARTS:
            if part.node == other:
                part.copies = [way @ c @ way.inverted() for c in part.copies]
                part.mesh.transform(way)

studio.stage()
s = bpy.context.scene
s.render.engine = 'CYCLES'
s.cycles.samples, s.cycles.max_bounces, s.cycles.use_denoising = 8, 2, True
s.view_settings.view_transform = 'Standard'
s.render.resolution_x = s.render.resolution_y = size
s.render.use_persistent_data = True
lens = bpy.data.cameras.new('peek')
lens.angle = math.radians(26)
s.camera = eye = bpy.data.objects.new('peek', lens)
bpy.context.collection.objects.link(eye)

sheet = Image.new('RGB', (size * cols, size * math.ceil(len(groups) / cols)))
for i, (name, nodes) in enumerate(groups.items()):
    mine = [part for part in PARTS if part.node in nodes]
    points = [m @ v.co for part in mine for m in studio.every_placement(part) for v in part.mesh.vertices]
    low, high = (Vector([f(p[k] for p in points) for k in range(3)]) for f in (min, max))
    middle, r = (low + high) / 2, (high - low).length / 2
    eye.location = middle + Vector((.80, -.62, .50)).normalized() * r * 4.6
    eye.rotation_euler = (middle - eye.location).to_track_quat('-Z', 'Y').to_euler()
    s.render.filepath = f'/tmp/peek_{os.getpid()}.png'
    bpy.ops.render.render(write_still=True)
    sheet.paste(Image.open(s.render.filepath).convert('RGB'), ((i % cols) * size, (i // cols) * size))
    triangles = sum(sum(len(f.vertices) - 2 for f in part.mesh.polygons) * len(studio.every_placement(part)) for part in mine)
    print(name, 'triangles', triangles, 'size', [round(x, 1) for x in high - low], flush=True)
sheet.save(target, quality=88)
