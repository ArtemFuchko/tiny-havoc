"""Shapes that many toys share. The camera looks from +x: y goes to the right, z goes up, x comes towards the player."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'props'))

from props import *

import bmesh  # noqa: F401  (after bpy)

FRONT = (1, 0, 0)


def candy(name, color, **kw):
    """Thick shiny plastic, the brightest material there is."""
    return lacquer(name, color, **{**dict(rough=.16, edge=.45, wear=0, scratch=.1, dirt=0, tone=.08, shade=.75), **kw})


def puffy(name, outline, mat, deep=.6, x=0.0, middle=(0, 0), **kw):
    """Blown up like a balloon: the outline shrinks towards the player."""
    steps = [(1 - (1 - math.cos(a)) * .92, math.sin(a)) for a in (math.radians(d) for d in (0, 14, 28, 42, 56, 68, 78, 86))]
    ring_ = lambda k, h: [V(x + h * deep, middle[0] + (y - middle[0]) * k, middle[1] + (z - middle[1]) * k) for y, z in outline]
    return loft(name, [ring_(.9, -.35), ring_(.98, -.2), *[ring_(k, h) for k, h in steps]], mat, sharp=80, **kw)


def turn2(points, angle, at=(0, 0), size=1.0):
    """Turns, scales and moves a flat drawing [(y, z)...]."""
    c, s = math.cos(math.radians(angle)), math.sin(math.radians(angle))
    return [(at[0] + (y * c - z * s) * size, at[1] + (y * s + z * c) * size) for y, z in points]


def cutout(name, outline, mat, deep=.4, x=0.0, bevel=.1, **kw):
    """Thick flat shape with soft edges; its face looks at the player. `x` is the middle of its thickness."""
    area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(outline, outline[1:] + outline[:1]))
    points = outline if area > 0 else outline[::-1]
    n = len(points)
    v = [(q, y, z) for q in (x - deep / 2, x + deep / 2) for y, z in points]
    f = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    return finish(name, kit._bm(v, f), mat, bevel=bevel, seg=4, angle=40, sharp=70, **kw)


def rounded(points, r, steps=5):
    """Outline with round corners."""
    p = [V(y, z, 0) for y, z in points]
    out = []
    for i, q in enumerate(p):
        a, b = (p[i - 1] - q), (p[(i + 1) % len(p)] - q)
        d = min(r, a.length * .48, b.length * .48)
        s, e = q + a.normalized() * d, q + b.normalized() * d
        out += [tuple((s * (1 - t) ** 2 + q * 2 * t * (1 - t) + e * t * t)[:2]) for t in (j / steps for j in range(steps + 1))]
    return out


def star(R, r, n=5, turn=90):
    return [(math.cos(a) * q, math.sin(a) * q) for a, q in ((math.radians(turn + i * 180 / n), R if i % 2 == 0 else r) for i in range(2 * n))]


def circle(r, n=48):
    return [(math.cos(t) * r, math.sin(t) * r) for t in (math.tau * i / n for i in range(n))]


def curve(points, steps=8):
    """Smooth closed outline through a few points."""
    n = len(points)
    out = []
    for i in range(n):
        p0, p1, p2, p3 = (V(*points[(i + k) % n], 0) for k in (-1, 0, 1, 2))
        for j in range(steps):
            t = j / steps
            q = .5 * ((2 * p1) + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3)
            out.append((q.x, q.y))
    return out


FLAME = [(0, 1.75), (.30, 1.05), (.62, .75), (.66, .1), (.36, -.38), (0, -.5), (-.36, -.38), (-.66, .1), (-.50, .55), (-.24, .85)]


def flame(at, size=1.0, turn=0.0, x=0.0):
    """Fire of three layers, its tip looks up; `at` is where it burns."""
    shape = curve(FLAME, 6)
    for k, color, lift in ((1, '#f0301c', 0), (.70, '#ff8a14', .16), (.40, '#ffe04a', .30)):
        cutout('flame', turn2([(y * k, z * k - (1 - k) * .22) for y, z in shape], turn, at, size), candy('fire' + color, color, edge=0, shade=.25), deep=.3 * size, x=x + lift * size, bevel=.09 * size)


def tyre(at, r, x=0.0, axis=FRONT, rim='#c9ccd8', lugs=16):
    """Black tyre with a steel star in the middle, its side looks at the player."""
    o = V(x, *at)
    black_, metal = rubber('rubber', '#3c3944', edge=.7), steel('rim', rim, rust=0, wear=.05)
    lathe('tyre', [(-.30 * r, .52 * r), (-.34 * r, .72 * r), (-.28 * r, .95 * r), (0, r), (.22 * r, .97 * r), (.32 * r, .84 * r), (.33 * r, .66 * r), (.26 * r, .54 * r)], black_, origin=o, axis=axis, seg=40, sharp=60)
    m = frame(o, axis)
    for i in range(lugs):
        a = math.tau * i / lugs
        hull('lug', [m @ V(q, math.cos(a + d) * s * r, math.sin(a + d) * s * r) for q in (-.2 * r, .22 * r) for d in (-.10, .10) for s in (.95, 1.07)], black_, bevel=.02 * r)
    lathe('dish', [(.24 * r, .56 * r), (.10 * r, .50 * r), (.08 * r, .0001)], metal, origin=o, axis=axis, seg=32)
    for i in range(5):
        a = math.tau * (i + .25) / 5
        u, w = V(0, math.cos(a), math.sin(a)), V(0, -math.sin(a), math.cos(a))
        hull('spoke', [m @ (V(q * r, 0, 0) + u * s * r + w * e * r) for q in (.08, .24) for s, h in ((.08, .13), (.54, .09)) for e in (-h, h)], metal, bevel=.02 * r)
    lathe('nut', [(.2 * r, .17 * r), (.32 * r, .14 * r), (.34 * r, .0001)], gold('nut', '#e8b04a', wear=0), origin=o, axis=axis, seg=16)


def spiky(at, r, spikes, body, tip, x=0.0, long=.42, bare=None):
    """Iron ball with spikes in all directions, except near the direction `bare`."""
    o = V(x, *at)
    ball('ball', o, r, body, seg=(32, 20))
    for i in range(spikes):
        z = 1 - 2 * (i + .5) / spikes
        a = i * 2.39996
        d = V(math.cos(a) * math.sqrt(1 - z * z), math.sin(a) * math.sqrt(1 - z * z), z)
        if bare and d.dot(bare) > .80:
            continue
        cyl('collar', o + d * r * .92, o + d * r * 1.06, r * .25, tip, seg=12, bevel=.02)
        cyl('spike', o + d * r * 1.02, o + d * r * (1 + long), r * .19, tip, r2=.012, seg=12, bevel=0)


def curl(part, start, along, radius):
    """Rolls everything of a flat sheet that lies behind the line through `start` up around a cylinder."""
    along = V(along).normalized()
    bm = bmesh.new()
    bm.from_mesh(part.mesh)
    for i in range(14):
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-5, plane_co=V(start) + along * i * .085, plane_no=along)
    for v in bm.verts:
        d = (v.co - V(start)).dot(along)
        if d > 0:
            a, r = d / radius, radius - v.co.z
            v.co = v.co + along * (math.sin(a) * r - d) + V(0, 0, radius - math.cos(a) * r - v.co.z)
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
    bm.to_mesh(part.mesh)
    bm.free()


def flat(name, outline, z0, z1, mat, curl_=None, m=None, **kw):
    """Sheet cut along `outline`, curled at one corner and then turned by `m`. A second material is for its back."""
    n = len(outline)
    v = [(x, y, z) for z in (z0, z1) for x, y in outline]
    f = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    part = finish(name, kit._bm(v, f, [1] + [0] * (n + 1)), mat, **kw)
    if curl_:
        curl(part, *curl_)
    if m is not None:
        part.mesh.transform(m)
    return part
