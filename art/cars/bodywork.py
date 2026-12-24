"""Car-specific building blocks: body shells, cabins, windows, vents, sticker areas."""
import math

import bpy
import bmesh
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

import kit
import paint
from kit import PARTS, V, drum, finish, frame
from shapes import hull, loft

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
