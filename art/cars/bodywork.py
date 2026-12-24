"""Car-specific building blocks: cabins, wheels, vents, sticker areas."""
import math

import bpy
import bmesh
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

import kit
import paint
from kit import PARTS, V, Part, box, bolts, cyl, drum, finish, frame, hull, lathe, loft, prism, ring

HUBS = []
STICKERS = {}
SHIFT = {'wheel_front': 40.0, 'wheel_rear': 50.0}


def fresh():
    kit.reset()
    paint.MATERIALS.clear()
    HUBS.clear()
    STICKERS.clear()


def half_ring(x, pts):
    """Full cross-section from its left half, listed from the bottom middle to the top middle."""
    left = [V(x, y, z) for y, z in pts]
    return left + [V(x, -p.y, p.z) for p in reversed(left[1:-1])]


def shell(name, stations, mat, sub=2, crease=None, **kw):
    """Car body from slices: (x, half width, bottom, waist, shoulder, top[, hood edge share])."""
    rings = []
    for s in stations:
        x, w, zb, zm, zs, zt = s[:6]
        e = s[6] if len(s) > 6 else 0.8
        rings.append(half_ring(x, [(0, zb), (w * 0.62, zb), (w * 0.95, zb + 0.05), (w, zm), (w * 0.985, zs), (w * e, zt - 0.015), (w * 0.4, zt + 0.02), (0, zt + 0.03)]))
    return loft(name, rings, mat, sub=sub, crease=crease or {2: .35, 4: .55, 5: .45, 9: .45, 10: .55, 12: .35, 'ends': .55}, sym='center', **kw)


def wells(part, inner, hubs, gap=0.05, y0=0.80):
    for x, z, r in hubs:
        kit.cut(part, drum(x, z, r + gap, y0, 3.0), inner)


def cabin(name, base, roof, mats, pillars=(0.55,), inset=0.05, crown=0.03, bevel=0.035, seg=3, rear=True, side=(0.0, 1.0), front_split=0, depth=0.03, bow=0.05, **kw):
    """Greenhouse. base/roof: (front x, rear x, half width front, half width rear, z front, z rear). mats: [paint, rubber, glass]."""
    xf, xr, wf, wr, zf, zr = base
    rf, rr, vf, vr, tf, tr = roof
    bm = bmesh.new()
    new = lambda *p: bm.verts.new(p)
    cuts = [0.0, *pillars, 1.0]
    lerp = lambda a, b, t: a + (b - a) * t
    low, high = {}, {}
    for s in (1, -1):
        for i, t in enumerate(cuts):
            low[s, i] = new(lerp(xf, xr, t), s * lerp(wf, wr, t), lerp(zf, zr, t))
            high[s, i] = new(lerp(rf, rr, t), s * lerp(vf, vr, t), lerp(tf, tr, t))
    n = len(cuts) - 1
    mid_low_f, mid_high_f = new(xf + bow, 0, zf + bow * 0.1), new(rf + bow * 0.8, 0, tf + crown)
    mid_low_r, mid_high_r = new(xr - bow * 0.5, 0, zr), new(rr - bow * 0.5, 0, tr + crown)
    tops = [mid_high_f] + [new(lerp(rf, rr, cuts[i]), 0, lerp(tf, tr, cuts[i]) + crown * 1.3) for i in range(1, n)] + [mid_high_r]
    face = lambda *v: bm.faces.new(v)
    windows = []
    windshield = [face(low[1, 0], low[-1, 0], high[-1, 0], high[1, 0])] if not bow else [face(low[1, 0], mid_low_f, mid_high_f, high[1, 0]), face(mid_low_f, low[-1, 0], high[-1, 0], mid_high_f)]
    back = [face(low[-1, n], mid_low_r, mid_high_r, high[-1, n]), face(mid_low_r, low[1, n], high[1, n], mid_high_r)]
    for i in range(n):
        for s in (1, -1):
            q = (low[s, i + 1], low[s, i], high[s, i], high[s, i + 1])
            f = face(*(q if s > 0 else reversed(q)))
            if side[0] <= i / n < side[1]:
                windows.append([f])
        face(high[1, i], tops[i], tops[i + 1], high[1, i + 1])
        face(tops[i], high[-1, i], high[-1, i + 1], tops[i + 1])
    face(*[low[1, i] for i in range(n + 1)], mid_low_r, *[low[-1, i] for i in range(n, -1, -1)], mid_low_f)
    windows.append(windshield)
    if rear:
        windows.append(back)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for group in windows:
        bmesh.ops.inset_region(bm, faces=group, thickness=inset, depth=0.0, use_even_offset=True)
        res = bmesh.ops.inset_region(bm, faces=group, thickness=0.022, depth=-depth, use_even_offset=True)
        for f in res['faces']:
            f.material_index = 1
        for f in group:
            f.material_index = 2
    return finish(name, bm, mats, bevel=bevel, seg=seg, angle=24, sym='center', **kw)


def deck(name, outline, z0, z1, mat, bevel=0.015, **kw):
    """Plate seen from above: outline [(x, y)...] between two heights."""
    n = len(outline)
    v = [(x, y, z0) for x, y in outline] + [(x, y, z1) for x, y in outline]
    f = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    return finish(name, kit._bm(v, f), mat, bevel=bevel, **kw)


def sym_outline(left):
    """Closes a left-side outline (from the middle front to the middle back) with its mirror."""
    return list(left) + [(x, -y) for x, y in reversed(left) if abs(y) > 1e-6]


def tree_of(parts):
    v, f = [], []
    for p in parts:
        k = len(v)
        v += [q.co.copy() for q in p.mesh.vertices]
        f += [[k + i for i in poly.vertices] for poly in p.mesh.polygons]
        if p.sym != 'none':
            k = len(v)
            v += [V(q.co.x, -q.co.y, q.co.z) for q in p.mesh.vertices]
            f += [[k + i for i in reversed(poly.vertices)] for poly in p.mesh.polygons]
    return BVHTree.FromPolygons(v, f)


def drop(tree, x, y, z=6.0, d=(0, 0, -1)):
    """Point and normal where a ray hits the bodywork."""
    hit = tree.ray_cast(V(x, y, z), V(d))
    return (hit[0], hit[1]) if hit[0] else (V(x, y, 0), V(0, 0, 1))


def sticker(name, parts, center, size, side=None, lift=0.012, n=8, tilt=0.0):
    """Invisible patch that follows the bodywork; the game puts a sticker picture on it."""
    t = tree_of(parts)
    verts, uvs, faces = [], [], []
    for j in range(n + 1):
        for i in range(n + 1):
            u, v = i / n, j / n
            a, b = (u - 0.5) * size, (v - 0.5) * size
            if side is None:  # hood: the picture's top looks forward, so it reads well from the chase camera
                p, nn = drop(t, center[0] + b, center[1] - a)
            else:
                ca, sa = math.cos(tilt), math.sin(tilt)
                p, nn = drop(t, center[0] - side * (a * ca - b * sa), side * 4.0, center[1] + a * sa + b * ca, (0, -side, 0))
            verts.append(p + nn * lift)
            uvs.append((u, v))
    for j in range(n):
        for i in range(n):
            k = j * (n + 1) + i
            faces.append((k, k + 1, k + n + 2, k + n + 1))
    STICKERS[name] = (verts, uvs, faces)


def pane(name, tree, outline, view, rim_mat, glass_mat, rim=0.045, lift=0.03, corner=0.10, sym='mirror'):
    """Window laid on a rounded body. outline: [(side, up)...] seen from the 'front', 'back' or 'side'."""
    pts = [V(a, b, 0) for a, b in outline]
    mids = [pts[i].lerp(pts[(i + 1) % len(pts)], 0.5) for i in range(len(pts))]
    path = kit.round_path([mids[-1], *[q for i in range(len(pts)) for q in (pts[i], mids[i])]], corner, 3)[:-1]
    ring0 = [(p.x, p.y) for p in path]
    cx, cy = (sum(p[k] for p in ring0) / len(ring0) for k in (0, 1))
    scaled = lambda ol, q: [(cx + (a - cx) * q, cy + (b - cy) * q) for a, b in ol]
    inner = shrink(ring0, rim)
    levels = [(ring0, -0.03), (shrink(ring0, 0.006), lift), (shrink(ring0, rim * 0.8), lift), (inner, 0.018), (scaled(inner, 0.75), 0.02), (scaled(inner, 0.5), 0.02), (scaled(inner, 0.25), 0.02)]
    ray = {'front': lambda a, b: (V(6, a, b), V(-1, 0, 0)), 'back': lambda a, b: (V(-6, a, b), V(1, 0, 0)), 'side': lambda a, b: (V(a, 6, b), V(0, -1, 0))}[view]
    verts, faces, mats = [], [], []

    def add(a, b, up):
        o, d = ray(a, b)
        hit = tree.ray_cast(o, d)
        p, n = (hit[0], hit[1]) if hit[0] else (V(cx, 0, cy), -d)
        verts.append(p + n * up)
    for ol, up in levels:
        for a, b in ol:
            add(a, b, up)
    add(cx, cy, 0.02)
    n = len(ring0)
    for k in range(len(levels) - 1):
        for i in range(n):
            j = (i + 1) % n
            faces.append((k * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i))
            mats.append(0 if k < 3 else 1)
    k = (len(levels) - 1) * n
    for i in range(n):
        faces.append((k + i, k + (i + 1) % n, k + n))
        mats.append(1)
    bm = bmesh.new()
    vs = [bm.verts.new(p) for p in verts]
    for f, m in zip(faces, mats):
        bm.faces.new([vs[i] for i in f]).material_index = m
    out = -ray(cx, cy)[1]
    if sum((f.normal * f.calc_area() for f in bm.faces if not f.normal_update()), V(0, 0, 0)).dot(out) < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
    return finish(name, bm, [rim_mat, glass_mat], sharp=50, sym=sym)


def louvers(name, tree, center, length, width, count, mat_dark, mat_slat, sym='mirror', along='x', slat=0.035, skew=0.0):
    """Vent on the hood: dark bed and tilted slats, laid on the bodywork."""
    pts = []
    for i in range(count):
        t = (i + 0.5) / count - 0.5
        x, y = (center[0] + t * length, center[1] + t * skew) if along == 'x' else (center[0], center[1] + t * length)
        p, n = drop(tree, x, y)
        pts.append((p, n))
    bed = []
    for sx in (-0.5, 0.5):
        for sy in (-0.5, 0.5):
            x, y = center[0] + sx * (length + 0.03), center[1] + sy * width + sx * skew
            if along != 'x':
                x, y = center[0] + sy * width, center[1] + sx * (length + 0.03)
            p, n = drop(tree, x, y)
            bed += [p + n * 0.012, p - n * 0.05]
    hull(name + '_bed', bed, mat_dark, bevel=0.0, sym=sym, detail=0.7)
    p0, n0 = pts[0]
    across = V(0, 1, 0) if along == 'x' else V(1, 0, 0)
    base = frame(p0 + n0 * 0.012, across, n0)
    copies = [frame(p + n * 0.012, across, n) @ base.inverted() for p, n in pts[1:]]
    m = base @ Matrix.Rotation(math.radians(28), 4, 'X')
    b = bmesh.new()
    bmesh.ops.create_cube(b, size=1.0)
    b.transform(Matrix.Diagonal((width * 0.94, length / count * 0.95, slat * 0.45, 1)))
    finish(name + '_slats', b, mat_slat, bevel=0.006, seg=1, xform=m, sym=sym, copies=copies)


# ---------------------------------------------------------------- wheels

def hub(kind, x, y, r, steer, camber=0.0):
    """Where the left wheel of an axle sits; the right one is its mirror."""
    HUBS.append(dict(kind=kind, pos=V(x, y, r), r=r, steer=steer, camber=camber))


def wheel(kind, r, w, rim, mats, depth=0.16, spokes=5, spoke=(0.11, 0.05), tread='road', lugs=14, lug_h=0.05, band=None, hub_r=0.2, nuts=5, lip=0.05, twin=False, seg=40, lug_skew=18, inner=0.84):
    """Tyre and rim around the y axis, outer face to +y. mats: tyre, lip, dish, spoke, hub."""
    y0 = SHIFT[kind]
    o = V(0, y0, 0)
    ax = (0, 1, 0)
    k = dict(node=kind)
    h = w / 2
    base_r = r - (lug_h if tread == 'lugs' else 0)
    prof = [(-h + 0.05, rim * 0.92), (-h, rim * 1.12), (-h, base_r * 0.84), (-h * 0.86, base_r * 0.965), (-h * 0.62, base_r), (0, base_r * 1.004), (h * 0.62, base_r), (h * 0.86, base_r * 0.965),
            (h, base_r * 0.84), (h * 1.015, (base_r * 0.84 + rim * 1.1) / 2), (h * 0.98, rim * 1.08), (h - 0.035, rim * 0.985)]
    lathe('tyre', prof, mats['tyre'], origin=o, axis=ax, seg=seg, sharp=60, detail=0.8, **k)
    if tread == 'lugs':
        for s in (1, -1):
            b = bmesh.new()
            pts = []
            da = math.pi / lugs * 0.66
            for a in (-da, da):
                for yy, rr in ((0.04, base_r + lug_h), (h * 0.8, base_r + lug_h * 0.9), (h * 1.06, base_r * 0.9 + lug_h * 0.6), (h * 1.03, base_r * 0.80), (0.04, base_r * 0.97), (h * 0.9, base_r * 0.93)):
                    aa = a + math.radians(lug_skew) * (yy / h) * 0.55
                    pts.append(V(math.sin(aa) * rr, y0 + s * yy, math.cos(aa) * rr))
            turn = 0 if s > 0 else math.pi / lugs
            rot = Matrix.Translation(o) @ Matrix.Rotation(turn, 4, 'Y') @ Matrix.Translation(-o)
            copies = [Matrix.Translation(o) @ Matrix.Rotation(2 * math.pi * i / lugs, 4, 'Y') @ Matrix.Translation(-o) for i in range(1, lugs)]
            hull(f'lug{s}', [rot @ p for p in pts], mats['tyre'], bevel=0.012, seg=1, copies=copies, detail=1.1, **k)
            b.free()
    d = h - depth
    lathe('lip', [(h - 0.05, rim * 1.0), (h + 0.012, rim * 1.02), (h + 0.02, rim * 0.985), (h - 0.012, rim * (1 - lip)), (h - depth * 0.35, rim * 0.88)], mats['lip'], origin=o, axis=ax, seg=seg, bevel=0.0, sharp=50, detail=1.2, **k)
    if band:
        ring('band', o + V(0, h + 0.016, 0), ax, rim * 1.0, 0.014, band, seg=seg, sides=6, detail=1.2, **k)
    lathe('dish', [(h - depth * 0.35, rim * 0.88), (d + 0.02, rim * (inner + 0.03)), (d - 0.01, rim * inner), (d - 0.02, rim * 0.3), (d - 0.02, 0.0001)], mats['dish'], origin=o, axis=ax, seg=seg, detail=0.9, **k)
    if spokes:
        sw, st = spoke
        for side in ((-1, 1) if twin else (0,)):
            a = V(side * sw * 0.55, y0 + d + 0.03, hub_r * 0.5 * rim)
            pts = []
            for zz, ww, yy in ((hub_r * rim * 0.6, sw * (0.5 if twin else 0.62), d + 0.055), (rim * (inner + 0.06), sw * (0.42 if twin else 0.5) * inner / 0.84, h - depth * 0.42 if inner > 0.8 else d + 0.10)):
                for sx in (-1, 1):
                    lean = side * sw * (0.45 if zz < rim * 0.4 else 0.95 * inner / 0.84)
                    pts += [V(lean + sx * ww, y0 + yy, zz), V(lean + sx * ww * 1.25, y0 + yy - st, zz)]
            copies = [Matrix.Translation(o) @ Matrix.Rotation(2 * math.pi * i / spokes, 4, 'Y') @ Matrix.Translation(-o) for i in range(1, spokes)]
            hull(f'spoke{side}', pts, mats['spoke'], bevel=0.012, seg=1, copies=copies, detail=1.3, **k)
    hr = hub_r * rim
    lathe('hub', [(d - 0.02, hr * 1.5), (d + 0.05, hr * 1.35), (d + 0.085, hr * 0.85), (d + 0.11, hr * 0.75), (d + 0.12, 0.0001)], mats['hub'], origin=o, axis=ax, seg=16, sharp=40, detail=1.3, **k)
    if nuts:
        spots = [(o + V(math.sin(2 * math.pi * (i + .5) / nuts) * hr * 1.12, d + 0.06, math.cos(2 * math.pi * (i + .5) / nuts) * hr * 1.12), (0, 1, 0)) for i in range(nuts)]
        bolts('nuts', spots, 0.022, mats['spoke'], **k)


def tread_paint(blocks=26, rows=(0.0,), shoulder=0.30, line=0.045):
    """Pattern of a road tyre: cross cuts on the shoulders, grooves around."""
    def draw(g, base):
        x, y, z = g.split(g.pos)
        yy = g.sub(g.math('MODULO', g.add(y, 5.0), 10.0), 5.0)
        ang = g.math('ARCTAN2', x, z)
        rad = g.math('SQRT', g.add(g.mul(x, x), g.mul(z, z)))
        nx, ny, nz = g.split(g.normal)
        top = g.smooth(0.75, 0.55, g.abs(ny))
        t = g.math('FRACT', g.add(g.mul(ang, blocks / (2 * math.pi)), g.mul(g.abs(yy), 0.9)))
        dist = g.min(t, g.inv(t))
        cross = g.smooth(line * 1.5, line * 0.7, dist)
        lit = g.mul(g.smooth(line * 1.6, line * 2.1, dist), g.smooth(line * 4.4, line * 2.6, dist))
        side = g.smooth(shoulder * 0.45, shoulder * 0.5, g.abs(yy))
        around = 0.0
        for r in rows:
            around = g.max(around, g.smooth(0.017, 0.010, g.abs(g.sub(g.abs(yy), r))))
        groove = g.mul(top, g.max(g.mul(cross, side), around))
        base = g.mix(g.mul(groove, 0.85), base, '#0f0d13')
        return g.mix(g.mul(g.mul(g.mul(lit, side), top), 0.16), base, '#ffffff')
    return draw


def glow_rod(name, a, b, r, colors, seg=14, node='body', sym='none'):
    """Glowing cylinder whose bands go through `colors` from a to b."""
    a, b = V(a), V(b)
    m = frame(a, b - a)
    h = (b - a).length
    v, c, f = [], [], []
    n = len(colors)
    for i, col in enumerate(colors):
        for k in range(seg):
            t = 2 * math.pi * k / seg
            v.append(m @ V(h * i / (n - 1), math.cos(t) * r, math.sin(t) * r))
            c.append(col)
    for i in range(n - 1):
        for k in range(seg):
            f.append((i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k))
    return kit._glow(name, v, f, c, node=node, sym=sym)


def heart(size, n=26):
    """Heart outline [(a, b)...] with evenly spread points, b points up; about 2 * size wide."""
    fine = []
    for i in range(401):
        t = math.pi * i / 400
        fine.append(Vector((math.sin(t) ** 3 * size, (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t) + 2.4) / 15 * size)))
    total = sum((q - p).length for p, q in zip(fine, fine[1:]))
    half = n // 2
    right, walked, k = [fine[0]], 0.0, 1
    for p, q in zip(fine, fine[1:]):
        walked += (q - p).length
        if walked >= total * k / half and k < half:
            right.append(q)
            k += 1
    right.append(fine[-1])
    return [tuple(p) for p in right] + [(-p.x, p.y) for p in reversed(right[1:-1])]


def shrink(outline, d):
    """Closed outline moved inwards by the same distance everywhere."""
    n = len(outline)
    area = sum(outline[i][0] * outline[(i + 1) % n][1] - outline[(i + 1) % n][0] * outline[i][1] for i in range(n))
    side = 1 if area > 0 else -1
    out = []
    for i in range(n):
        p, q, r = (Vector(outline[k % n]) for k in (i - 1, i, i + 1))
        n0, n1 = Vector((p.y - q.y, q.x - p.x)).normalized() * side, Vector((q.y - r.y, r.x - q.x)).normalized() * side
        m = (n0 + n1).normalized()
        out.append(tuple(q + m * d / max(0.55, m.dot(n0))))
    return out


def flat_shape(name, outline, m, mat, d0, d1, bevel=0.012, hole=None, **kw):
    """Outline [(side, up)...] pushed along the x axis of matrix `m` from d0 to d1; `hole` (0..1) makes it a frame."""
    n = len(outline)
    if hole is None:
        v = [m @ V(d, a, b) for d in (d0, d1) for a, b in outline]
        f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    else:
        inner = shrink(outline, (1 - hole) * min(max(a for a, _ in outline), (max(b for _, b in outline) - min(b for _, b in outline)) / 2))
        v = [m @ V(d, a, b) for d in (d0, d1) for ol in (outline, inner) for a, b in ol]
        f = []
        for i in range(n):
            j = (i + 1) % n
            f += [(i, j, n + j, n + i), (2 * n + i, 3 * n + i, 3 * n + j, 2 * n + j), (i, 2 * n + i, 2 * n + j, j), (n + i, n + j, 3 * n + j, 3 * n + i)]
    return finish(name, kit._bm(v, f), mat, bevel=bevel, angle=35, **kw)
