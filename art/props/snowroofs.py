"""Thick snow and icicles for the roofs of all eight garages. The shape comes from the roof itself: rays find its height, spikes and cherries look out."""
import importlib
import random

import bmesh
import bpy
import numpy as np

import bodywork
from garagekit import *

PICTURE, SHARP = 2048, True
STEP = .10  # metres between two rays
CARS = {'tank': (3, .30), 'pirate': (8, .28), 'nightrider': (15, .28), 'cute': (21, .20), 'drifter': (29, .28), 'speedster': (34, .28), 'rebel': (40, .30), 'military': (47, .28)}  # seed, thickness


def heights(car):
    """How high the roof is over every place, nan beside it. The garage is modelled for it and thrown away."""
    keep, pins = list(kit.PARTS), dict(kit.PIVOTS)
    kit.PARTS.clear()
    first = V(14.0 * len(kit.PIVOTS), 0, 0)
    module = importlib.import_module('garage' + car)
    module.roof_()
    tree = bodywork.tree_of(kit.PARTS)
    kit.PARTS[:] = keep
    kit.PIVOTS.clear()
    kit.PIVOTS.update(pins)
    xs, ys = np.arange(-4.4, 4.41, STEP), np.arange(-4.0, 4.01, STEP)
    h = np.full((len(xs), len(ys)), np.nan)
    for i, x in enumerate(xs):
        for j, y in enumerate(ys):
            hit = tree.ray_cast(first + V(x, y, 12), V(0, 0, -1))
            if hit[0] and hit[0].z > 2.2:
                h[i, j] = hit[0].z
    return xs, ys, h


def spread(a, r, how):
    """Smallest or largest value in a circle of `r` cells."""
    out = a.copy()
    for di in range(-r, r + 1):
        for dj in range(-r, r + 1):
            if di * di + dj * dj <= r * r:
                out = how(out, np.roll(a, (di, dj), (0, 1)))
    return out


def soft(a, times):
    for _ in range(times):
        a = (a * 4 + np.roll(a, 1, 0) + np.roll(a, -1, 0) + np.roll(a, 1, 1) + np.roll(a, -1, 1)) / 8
    return a


def waves(xs, ys, seed, size):
    r_ = random.Random(seed)
    out = np.zeros((len(xs), len(ys)))
    for _ in range(9):
        a, f, p = r_.uniform(0, math.tau), r_.uniform(.6, 1.5) / size, r_.uniform(0, math.tau)
        out += np.sin((xs[:, None] * math.cos(a) + ys[None, :] * math.sin(a)) * f * math.tau + p)
    return out / 9


def cover(car, seed, thick):
    n = 'snow_' + car
    xs, ys, h = heights(car)
    o = spot(n)
    on = ~np.isnan(h)
    low = np.where(on, h, 99)
    flat = spread(np.where(on, h, 99), 3, np.minimum)  # spikes are gone
    flat = np.where(flat > 90, -99, flat)
    flat = np.where(on, np.minimum(spread(flat, 3, np.maximum), low), np.nan)
    steep = np.hypot(*np.gradient(np.where(on, flat, np.nanmin(np.where(on, flat, np.nan)))))
    away = np.zeros(on.shape)  # cells to the edge of the roof
    left = on.copy()
    for k in range(1, 40):
        left = left & np.roll(left, 1, 0) & np.roll(left, -1, 0) & np.roll(left, 1, 1) & np.roll(left, -1, 1)
        away[left] = k
    bare = waves(xs, ys, seed, 3.2) * 2.6 + np.clip((away - 9) / 9, 0, 1) * .75  # the middle of the roof looks out here and there
    pokes = np.where(on, h, 0) - np.where(on, flat, 0) > .16
    snowy = on & (bare < .62) & (steep < STEP * 2.4) & ~pokes
    snowy = spread(spread(snowy.astype(float), 2, np.minimum), 2, np.maximum) > .5  # no thin strips
    inside = np.zeros(on.shape)
    left = snowy.copy()
    for k in range(1, 12):
        inside[left] = k
        left = left & np.roll(left, 1, 0) & np.roll(left, -1, 0) & np.roll(left, 1, 1) & np.roll(left, -1, 1)
    bulge = np.sqrt(np.clip(1 - (1 - np.clip(inside / 5, 0, 1)) ** 2, 0, 1)) * thick * (1 + .35 * waves(xs, ys, seed + 1, 1.1) * 2)
    base = soft(np.where(on, flat, np.nanmean(flat)), 3)
    base = np.where(on, np.maximum(base, np.where(on, flat, 0) - .02), base)
    bm = bmesh.new()
    verts = {}

    def vert(i, j, top):
        key = (i, j, top)
        if key not in verts:
            cells = [(a, b) for a in (i - 1, i) for b in (j - 1, j) if snowy[a, b]]
            z = sum(base[c] for c in cells) / len(cells)
            up = sum(bulge[c] for c in cells) / 4 if top else -.10
            verts[key] = bm.verts.new(o + V(xs[0] + (i - .5) * STEP, ys[0] + (j - .5) * STEP, z + up))
        return verts[key]
    for i, j in np.argwhere(snowy):
        bm.faces.new([vert(i, j, 1), vert(i + 1, j, 1), vert(i + 1, j + 1, 1), vert(i, j + 1, 1)])
        bm.faces.new([vert(i, j + 1, 0), vert(i + 1, j + 1, 0), vert(i + 1, j, 0), vert(i, j, 0)])
        for di, dj, a, b in ((-1, 0, (0, 1), (0, 0)), (1, 0, (1, 0), (1, 1)), (0, -1, (0, 0), (1, 0)), (0, 1, (1, 1), (0, 1))):
            if not snowy[i + di, j + dj]:
                p, q = (i + a[0], j + a[1]), (i + b[0], j + b[1])
                bm.faces.new([vert(*p, 1), vert(*p, 0), vert(*q, 0), vert(*q, 1)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for _ in range(5):
        bmesh.ops.smooth_vert(bm, verts=bm.verts, factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    me = bpy.data.meshes.new('cover')
    bm.to_mesh(me)
    ob = bpy.data.objects.new('cover', me)
    bpy.context.collection.objects.link(ob)
    thin = ob.modifiers.new('thin', 'DECIMATE')
    thin.ratio = min(1, 2600 / max(1, len(me.polygons) * 2))
    slim = bmesh.new()
    slim.from_mesh(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh())
    bpy.data.objects.remove(ob)
    finish('cover', slim, snow(), sharp=180, node=n)
    # Icicles hang where the snow ends at the edge of the roof.
    r_ = random.Random(seed)
    spots = []
    for i, j in np.argwhere(snowy & (away < 3)):
        sides = [(di, dj) for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)) if not on[i + 2 * di, j + 2 * dj]]
        if sides and all(math.hypot(xs[i] - x, ys[j] - y) > .27 for x, y in ((p[0].x - o.x, p[0].y - o.y) for p in spots)) and r_.random() < .8:
            di, dj = sides[0]
            spots.append((o + V(xs[i] + di * STEP * .9, ys[j] + dj * STEP * .9, base[i, j] - .03), r_.choice((.22, .30, .40, .58, .78))))
    icicles('icicle', spots, n, r=.085)


def build():
    for car, (seed, thick) in CARS.items():
        cover(car, seed, thick)
