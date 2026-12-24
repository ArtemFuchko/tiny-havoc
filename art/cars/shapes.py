"""Basic shapes: boxes, solids around points, plates, lofts, lathes, tubes."""
import math

import bpy
import bmesh

from kit import V, _bm, finish, frame, place


def box(name, size, loc, mat, rot=(0, 0, 0), bevel=0.02, taper=(1, 1), top_shift=(0, 0), **kw):
    """Box; `taper` scales the top face, `top_shift` slides it."""
    x, y, z = (s / 2 for s in size)
    v = []
    for sz in (-1, 1):
        tx, ty = taper if sz > 0 else (1, 1)
        ox, oy = top_shift if sz > 0 else (0, 0)
        for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            v.append((sx * x * tx + ox, sy * y * ty + oy, sz * z))
    f = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    return finish(name, _bm(v, f), mat, bevel=bevel, xform=place(loc, rot), **kw)


def hull(name, points, mat, bevel=0.02, **kw):
    """Smallest solid around the points: armour plates, wedges, spikes."""
    bm = bmesh.new()
    for p in points:
        bm.verts.new(p)
    res = bmesh.ops.convex_hull(bm, input=bm.verts)
    junk = [g for g in res['geom_interior'] + res['geom_unused'] if isinstance(g, bmesh.types.BMVert)]
    bmesh.ops.delete(bm, geom=list(set(junk)), context='VERTS')
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(1.5), verts=bm.verts, edges=bm.edges)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return finish(name, bm, mat, bevel=bevel, **kw)


def mirrored(points):
    return [V(p) for p in points] + [V(p[0], -p[1], p[2]) for p in points]


def prism(name, outline, mat, y0, y1, bevel=0.02, shrink=1.0, **kw):
    """Side outline [(x, z)...] pushed from y0 to y1; `shrink` scales the far side around its middle."""
    n = len(outline)
    cx = sum(p[0] for p in outline) / n
    cz = sum(p[1] for p in outline) / n
    v = [(x, y0, z) for x, z in outline] + [(cx + (x - cx) * shrink, y1, cz + (z - cz) * shrink) for x, z in outline]
    f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    return finish(name, _bm(v, f), mat, bevel=bevel, **kw)


def plate(name, corners, mat, thick=0.05, bevel=0.012, direction=None, **kw):
    """Flat (or slightly bent) polygon in space with thickness."""
    p = [V(c) for c in corners]
    n = V(direction) if direction else sum(((p[i] - p[0]).cross(p[i + 1] - p[0]) for i in range(1, len(p) - 1)), V(0, 0, 0))
    n = n.normalized() * thick / 2
    k = len(p)
    v = [q + n for q in p] + [q - n for q in p]
    bent = max(abs((q - p[0]).dot(n.normalized())) for q in p) > 0.004
    if bent:  # fold both faces along the same diagonal, otherwise the thickness varies
        f = [(0, i, i + 1) for i in range(1, k - 1)] + [(k, k + i + 1, k + i) for i in range(1, k - 1)]
    else:
        f = [tuple(range(k)), tuple(range(2 * k - 1, k - 1, -1))]
    f += [(i, (i + 1) % k, (i + 1) % k + k, i + k) for i in range(k)]
    return finish(name, _bm(v, f), mat, bevel=bevel, **kw)


def loft(name, rings, mat, caps=True, closed=True, bevel=0.0, sub=0, crease=None, **kw):
    """Skin over a list of rings with equal point counts. `crease`: {point index: 0..1} for lines along the skin."""
    n = len(rings[0])
    v = [p for r in rings for p in r]
    f = []
    m = n if closed else n - 1
    for i in range(len(rings) - 1):
        for k in range(m):
            f.append((i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k))
    if caps:
        f += [tuple(range(n - 1, -1, -1)), tuple((len(rings) - 1) * n + k for k in range(n))]
    bm = bmesh.new()
    vs = [bm.verts.new(p) for p in v]
    for q in f:
        bm.faces.new([vs[k] for k in q])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if sub and crease:
        layer = bm.edges.layers.float.get('crease_edge') or bm.edges.layers.float.new('crease_edge')
        index = {vert: i for i, vert in enumerate(vs)}
        for e in bm.edges:
            a, b = (index[x] for x in e.verts)
            if a % n == b % n and a % n in crease:
                e[layer] = crease[a % n]
            if a // n == b // n and a // n in (0, len(rings) - 1):
                e[layer] = max(e[layer], crease.get('ends', 0.5))
    return finish(name, bm, mat, bevel=bevel, sub=sub, **kw)


def cyl(name, a, b, r, mat, r2=None, seg=24, bevel=0.015, caps=True, **kw):
    """Cylinder or cone between two points."""
    a, b = V(a), V(b)
    m = frame(a, b - a)
    h = (b - a).length
    r2 = r if r2 is None else r2
    ring = lambda x, q: [m @ V(x, math.cos(t) * q, math.sin(t) * q) for t in (2 * math.pi * k / seg for k in range(seg))]
    kw.setdefault('angle', 40)
    return loft(name, [ring(0, r), ring(h, max(r2, 1e-4))], mat, caps=caps, bevel=bevel, **kw)


def lathe(name, profile, mat, origin=(0, 0, 0), axis=(1, 0, 0), seg=32, bevel=0.0, mats=None, squash=None, **kw):
    """Profile [(along axis, radius)...] spun around the axis. `mats`: material index per profile segment."""
    m = frame(origin, axis)
    n = len(profile)
    v = []
    for k in range(seg):
        t = 2 * math.pi * k / seg
        for x, r in profile:
            q = r * (squash(t) if squash else 1)
            v.append(m @ V(x, math.cos(t) * q, math.sin(t) * q))
    f, mi = [], []
    for k in range(seg):
        for i in range(n - 1):
            f.append((k * n + i, k * n + i + 1, ((k + 1) % seg) * n + i + 1, ((k + 1) % seg) * n + i))
            mi.append(mats[i] if mats else 0)
    kw.setdefault('angle', 40)
    return finish(name, _bm(v, f, mi), mat, bevel=bevel, **kw)


def ball(name, center, r, mat, scale=(1, 1, 1), rot=(0, 0, 0), seg=(20, 12), **kw):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg[0], v_segments=seg[1], radius=r)
    return finish(name, bm, mat, xform=place(center, rot, scale), **kw)


def ring(name, center, axis, R, r, mat, seg=28, sides=8, arc=(0, 360), flat=1.0, **kw):
    """Torus or a part of it. `flat` squeezes the tube along the axis."""
    m = frame(center, axis)
    a0, a1 = (math.radians(a) for a in arc)
    full = abs(a1 - a0 - 2 * math.pi) < 1e-3
    steps = seg if full else seg + 1
    rings = []
    for k in range(steps):
        t = a0 + (a1 - a0) * k / seg
        rings.append([m @ V(math.sin(s) * r * flat, math.cos(t) * (R + math.cos(s) * r), math.sin(t) * (R + math.cos(s) * r))
                      for s in (2 * math.pi * i / sides for i in range(sides))])
    if full:
        rings.append(rings[0])
    return loft(name, rings, mat, caps=not full, **kw)


def round_path(points, radius, steps=4):
    """Polyline with rounded corners."""
    p = [V(q) for q in points]
    out = [p[0]]
    for i in range(1, len(p) - 1):
        a, b = p[i - 1] - p[i], p[i + 1] - p[i]
        d = min(radius, a.length * 0.49, b.length * 0.49)
        s, e = p[i] + a.normalized() * d, p[i] + b.normalized() * d
        for k in range(steps + 1):
            t = k / steps
            out.append(s * (1 - t) ** 2 + p[i] * 2 * t * (1 - t) + e * t * t)
    return out + [p[-1]]


def tube(name, points, r, mat, corner=0.12, steps=4, sides=10, closed=False, caps=True, radii=None, bevel=0.0, **kw):
    """Pipe along a path; `radii` overrides the radius for every path point."""
    path = round_path(points, corner, steps) if corner else [V(q) for q in points]
    rings = []
    up = None
    for i, p in enumerate(path):
        d = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized()
        if up is None:
            up = d.orthogonal().normalized()
        up = (up - d * up.dot(d)).normalized()
        side = d.cross(up)
        q = radii[i] if radii else r
        rings.append([p + (up * math.cos(t) + side * math.sin(t)) * q for t in (2 * math.pi * k / sides for k in range(sides))])
    if closed:
        rings.append(rings[0])
    return loft(name, rings, mat, caps=caps and not closed, bevel=bevel, **kw)


def sweep(name, path, profile, mat, up=(0, 0, 1), caps=True, bevel=0.01, **kw):
    """Flat profile [(side, height)...] moved along a path."""
    path = [V(q) for q in path]
    rings = []
    for i, p in enumerate(path):
        d = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized()
        side = V(up).cross(d).normalized()
        top = d.cross(side)
        rings.append([p + side * a + top * b for a, b in profile])
    return loft(name, rings, mat, caps=caps, bevel=bevel, **kw)


def beam(name, a, b, w, h, mat, up=(0, 0, 1), taper=1.0, bevel=0.02, **kw):
    """Box between two points: w is its thickness sideways, h along `up`."""
    m = frame(a, V(b) - V(a), up)
    n = (V(b) - V(a)).length
    pts = [m @ V(0, sy * w / 2, sz * h / 2) for sy in (-1, 1) for sz in (-1, 1)]
    pts += [m @ V(n, sy * w / 2 * taper, sz * h / 2 * taper) for sy in (-1, 1) for sz in (-1, 1)]
    return hull(name, pts, mat, bevel=bevel, **kw)
