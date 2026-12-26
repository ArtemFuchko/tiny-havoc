"""Pictures for everything large: roads, floors, walls. A piece is modelled like a toy, photographed from straight above and repeats without a seam.
x goes to the right in the picture, y up, z towards the camera. For a road y is the way forward."""
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
for folder in ('cars', 'props'):
    sys.path.insert(0, os.path.join(HERE, '..', folder))

import bpy
import numpy as np
from mathutils import Matrix, Vector
from PIL import Image

import bodywork
import nodes
import paint
import studio
from paper import *

OUT = os.path.join(HERE, '..', '..', 'src', 'assets', 'surfaces')
RND = random.Random(5)


def waves(cells, w, h, seed, rough=1.6, low=1.0):
    """Smooth random hills on a grid of `cells` by `cells`, the edges meet. About -1 to 1. `low` is the longest wave in shares of the picture."""
    rng = np.random.default_rng(seed)
    spectrum = np.fft.fft2(rng.standard_normal((cells, cells)))
    fy, fx = np.meshgrid(np.fft.fftfreq(cells, 1 / cells) * (w / h), np.fft.fftfreq(cells, 1 / cells), indexing='ij')
    f = np.hypot(fx, fy)
    f[0, 0] = 1e9
    field = np.real(np.fft.ifft2(spectrum * np.where(f < 1 / low, 0, f ** -rough)))
    return field / (np.abs(field).max() + 1e-9)


def sheet(name, size, heights, mat, cells=256):
    """A piece of ground. `heights(x, y)` takes and returns arrays."""
    w, h = size
    n = cells + 1
    xs, ys = np.meshgrid(np.linspace(-w / 2, w / 2, n), np.linspace(-h / 2, h / 2, n))
    zs = heights(xs, ys)
    me = bpy.data.meshes.new(name)
    v = np.stack([xs, ys, zs], -1).reshape(-1, 3)
    i = np.arange(n * n).reshape(n, n)
    f = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    me.from_pydata(v.tolist(), [], f.tolist())
    me.materials.append(mat)
    me.shade_smooth()
    part = kit.Part(name, me, 'none', 'body', [], 1.0, False)
    kit.PARTS.append(part)
    return part


def on_grid(field, w, h):
    """Turns a square of numbers from `waves` into a function of the place."""
    n = len(field)

    def read(x, y):
        u, v = (x / w + .5) * n, (y / h + .5) * n
        a, b = np.floor(u).astype(int), np.floor(v).astype(int)
        s, t = u - a, v - b
        at = lambda i, j: field[(b + j) % n, (a + i) % n]
        return (at(0, 0) * (1 - s) + at(1, 0) * s) * (1 - t) + (at(0, 1) * (1 - s) + at(1, 1) * s) * t
    return read


def _relief(mat, depth):
    """Adds a view that shows which way the surface looks: dark paint lies deeper than light paint."""
    t = mat.node_tree
    ports = mat['ports']
    source = t.nodes[ports['color']].inputs[0].links
    grey, bump = t.nodes.new('ShaderNodeRGBToBW'), t.nodes.new('ShaderNodeBump')
    if source:
        t.links.new(source[0].from_socket, grey.inputs[0])
    bump.inputs['Strength'].default_value = 1
    bump.inputs['Distance'].default_value = depth
    t.links.new(grey.outputs[0], bump.inputs['Height'])
    half, add = t.nodes.new('ShaderNodeVectorMath'), t.nodes.new('ShaderNodeVectorMath')
    half.operation, add.operation = 'SCALE', 'ADD'
    half.inputs['Scale'].default_value = .5
    add.inputs[1].default_value = (.5, .5, .5)
    t.links.new(bump.outputs[0], half.inputs[0])
    t.links.new(half.outputs[0], add.inputs[0])
    show = t.nodes.new('ShaderNodeEmission')
    t.links.new(add.outputs[0], show.inputs[0])
    mat['ports'] = {**{k: ports[k] for k in ports.keys()}, 'normal': show.name}


def _link_all(w, h, margin=1.2):
    """Every part, and once more on the other side if it reaches over the edge."""
    for part in kit.PARTS:
        for m in [Matrix(), *part.copies]:
            corners = [m @ Vector(c) for c in _box(part.mesh)]
            lo, hi = [min(c[i] for c in corners) for i in (0, 1)], [max(c[i] for c in corners) for i in (0, 1)]
            for i in (-1, 0, 1):
                for j in (-1, 0, 1):
                    if lo[0] + i * w < w / 2 + margin and hi[0] + i * w > -w / 2 - margin and lo[1] + j * h < h / 2 + margin and hi[1] + j * h > -h / 2 - margin:
                        studio._link(part.mesh, Matrix.Translation((i * w, j * h, 0)) @ m)


def _box(mesh):
    co = np.empty(len(mesh.vertices) * 3, np.float32)
    mesh.vertices.foreach_get('co', co)
    co = co.reshape(-1, 3)
    lo, hi = co.min(0), co.max(0)
    return [(x, y, z) for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])]


def _photograph(path, what, px, w, h, spp):
    for mat in paint.MATERIALS.values():
        if 'ports' in mat:
            paint.show(mat, what)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples, s.cycles.use_denoising, s.cycles.max_bounces, s.cycles.use_adaptive_sampling = spp, what == 'color', 0, False
    s.view_settings.view_transform = 'Standard' if what == 'color' else 'Raw'
    s.render.resolution_x, s.render.resolution_y = px
    s.render.filepath = path
    s.render.image_settings.file_format = 'PNG'
    s.render.use_persistent_data = True
    bpy.ops.render.render(write_still=True)


def shoot(name, model, size, px, relief=.05, normal=1, spp=14, quality=82):
    """`size` in the metres of the model, `px` of the picture; the relief is smaller by `normal`. 0 leaves it out."""
    bodywork.fresh()
    nodes.TILE[:] = size
    paint.SAMPLES['ao'] = 4
    model()
    w, h = size
    for mat in paint.MATERIALS.values():
        if 'ports' in mat:
            _relief(mat, relief)
    _link_all(w, h)
    cam = bpy.data.cameras.new('c')
    cam.type, cam.ortho_scale = 'ORTHO', max(w, h)
    ob = bpy.data.objects.new('c', cam)
    ob.location = (0, 0, 60)
    cam.clip_end = 200
    bpy.context.collection.objects.link(ob)
    bpy.context.scene.camera = ob
    os.makedirs(OUT, exist_ok=True)
    _photograph(f'/tmp/{name}_color.png', 'color', px, w, h, spp)
    Image.open(f'/tmp/{name}_color.png').convert('RGB').save(f'{OUT}/{name}_color.webp', quality=quality, method=6)
    if normal:
        _photograph(f'/tmp/{name}_normal.png', 'normal', (px[0] // normal, px[1] // normal), w, h, 8)
        Image.open(f'/tmp/{name}_normal.png').convert('RGB').save(f'{OUT}/{name}_normal.webp', quality=84, method=6)
    nodes.TILE.clear()
    print(name, *(f'{os.path.getsize(f"{OUT}/{name}_{k}.webp") // 1024} KB' for k in ('color', 'normal')[:1 + bool(normal)]), flush=True)
