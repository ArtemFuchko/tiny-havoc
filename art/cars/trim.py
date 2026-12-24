"""Small hardware: mudguards, spikes, bolts, chains, lamps."""
import math

from mathutils import Matrix, Vector

from kit import V, _glow, frame
from shapes import hull, lathe, loft, tube


def fender(name, cx, cz, mat, r, y_in, y_out, a0=-8, a1=188, steps=12, lip=0.06, swell=0.10, peak=90, flat=0.62, fall=0.10, front=0.0, back=0.0, sub=1, bevel=0.0, **kw):
    """Muscular wheel arch: rolled lip, short outer wall, almost flat top that runs into the body.

    r: opening radius, swell: height of the meat above the lip, peak: angle where it is thickest,
    flat: share of the width that stays level, front/back: extra height towards the nose/tail."""
    rings = []
    for k in range(steps + 1):
        t = k / steps
        deg = a0 + (a1 - a0) * t
        a = math.radians(deg)
        c, s = math.cos(a), math.sin(a)
        bulge = max(0.0, math.cos(math.radians((deg - peak) * 0.92)))
        meat = swell * (0.35 + 0.65 * bulge) + front * max(0, c) * max(0, s) + back * max(0, -c) * max(0, s)
        width = y_out - fall * (1 - bulge ** 0.5)
        inner = width - (width - y_in) * (1 - flat)
        prof = [(r, y_in), (r, width - 0.035), (r + lip * 0.3, width), (r + lip, width - 0.004), (r + lip + meat * 0.62, width - 0.055),
                (r + lip + meat * 0.98, width - 0.17), (r + lip + meat * 1.04, (inner + width) / 2 - 0.05), (r + lip + meat * 0.92, y_in)]
        rings.append([(cx + c * q, y, cz + s * q) for q, y in prof])
    return loft(name, rings, mat, bevel=bevel, sub=sub, crease={0: 1, 1: .9, 2: .55, 3: .8, 4: .25, 7: 1, 'ends': .85} if sub else None, **kw)


def spike(name, base, tip, r, mat, sides=6, **kw):
    """Double-ended steel spike with a wide middle, like a crystal."""
    a, b = V(base), V(tip)
    mid = a.lerp(b, 0.34)
    m = frame(mid, b - a)
    ringp = [m @ V(0, math.cos(t) * r, math.sin(t) * r) for t in (2 * math.pi * k / sides for k in range(sides))]
    return hull(name, [a, b, *ringp], mat, bevel=kw.pop('bevel', 0.008), seg=1, **kw)


def bolts(name, spots, r, mat, **kw):
    """Dome bolts; spots: [(position, normal)...]. All of them share one painted bolt."""
    first, *rest = spots
    base = frame(first[0], first[1])
    prof = [(-0.3 * r, r), (0.25 * r, r), (0.62 * r, 0.66 * r), (0.78 * r, 0.0001)]
    copies = [frame(p, n) @ base.inverted() for p, n in rest]
    return lathe(name, prof, mat, origin=first[0], axis=first[1], seg=8, copies=copies, detail=kw.pop('detail', 1.2), **kw)


def link(name, center, along, flat, size, wire, mat, copies=(), **kw):
    """One oval chain link."""
    m = frame(center, along, flat)
    path = []
    for k in range(8):
        t = 2 * math.pi * (k + 0.5) / 8
        x, z = math.cos(t) * size * 0.5, math.sin(t) * size * 0.5
        path.append(m @ V(x + math.copysign(size * 0.3, x) if abs(x) > 1e-6 else x, 0, z))
    return tube(name, path, wire, mat, corner=0, sides=4, closed=True, copies=copies, **kw)


def chain(name, points, size, wire, mat, **kw):
    """Hanging or wrapped chain: links along the path, every second one turned."""
    pts = [V(p) for p in points]
    step = size * 1.02
    spots, carry = [], step / 2
    for a, b in zip(pts, pts[1:]):
        d = b - a
        while carry <= d.length:
            spots.append((a + d.normalized() * carry, d.normalized()))
            carry += step
        carry -= d.length
    frames = []
    for i, (p, d) in enumerate(spots):
        ref = d.orthogonal() if abs(d.z) > 0.95 else V(0, 0, 1)
        up = ref if i % 2 else d.cross(ref)
        frames.append(frame(p, d, up))
    base = frames[0]
    return link(name, base.translation, base.col[0].to_3d(), base.col[2].to_3d(), size, wire, mat,
                copies=[f @ base.inverted() for f in frames[1:]], detail=kw.pop('detail', 1.3), **kw)


def lamp(name, corners, color, rim, push=0.02, inset=0.78, out=None, **kw):
    """Glowing panel: bright middle, coloured edge. Painted with vertex colours, not with the texture."""
    p = [V(c) for c in corners]
    n = sum(((p[i] - p[0]).cross(p[i + 1] - p[0]) for i in range(1, len(p) - 1)), V(0, 0, 0)).normalized()
    mid = sum(p, V(0, 0, 0)) / len(p)
    if n.dot(V(out) if out else V(mid.x, mid.y * 0.2, 0)) < 0:
        p.reverse()
        n = -n
    k = len(p)
    v = [q + n * push for q in p] + [mid + (q - mid) * inset + n * push * 1.2 for q in p]
    f = [(i, (i + 1) % k, (i + 1) % k + k, i + k) for i in range(k)] + [tuple(range(k, 2 * k))]
    return _glow(name, v, f, [rim] * k + [color] * k, **kw)


def eye(name, quad, frame_mat, color, rim, depth=0.25, border=0.045, out=None, **kw):
    """Framed light: dark housing around a glowing panel. quad: four corners of the housing face."""
    p = [V(c) for c in quad]
    n = (p[1] - p[0]).cross(p[2] - p[0]).normalized()
    mid = sum(p, V(0, 0, 0)) / 4
    if n.dot(V(out) if out else V(mid.x, mid.y * 0.2, 0)) < 0:
        n = -n
    p = [q - n * (q - mid).dot(n) for q in p]  # keep it flat
    hull(name + '_box', p + [q - n * depth for q in p], frame_mat, bevel=0.014, **kw)
    inner = []
    for i, q in enumerate(p):
        a, b = (p[i - 1] - q).normalized(), (p[(i + 1) % 4] - q).normalized()
        inner.append(q + (a + b) * border)
    return lamp(name, inner, color, rim, push=0.006, out=n, **{k: v for k, v in kw.items() if k in ('sym', 'node', 'copies')})


def bulb(name, center, axis, r, color, rim, seg=16, dome=0.25, **kw):
    """Round glowing lens."""
    m = frame(center, axis)
    v = [m @ V(r * dome, 0, 0)]
    c = [color]
    for q, h, col in ((0.62, 0.8, color), (1.0, 0.0, rim)):
        for i in range(seg):
            t = 2 * math.pi * i / seg
            v.append(m @ V(r * dome * h, math.cos(t) * r * q, math.sin(t) * r * q))
            c.append(col)
    f = [(0, 1 + i, 1 + (i + 1) % seg) for i in range(seg)]
    f += [(1 + i, 1 + seg + i, 1 + seg + (i + 1) % seg, 1 + (i + 1) % seg) for i in range(seg)]
    return _glow(name, v, f, c, **kw)


def side_offset(path, d):
    """Side path [(x, z)...] moved by d along its own normal; a path that runs backwards over a wheel moves up."""
    out = []
    for i, (x, z) in enumerate(path):
        ns = []
        for (ax, az), (bx, bz) in ((path[max(i - 1, 0)], path[max(i, 1)]), (path[min(i, len(path) - 2)], path[min(i + 1, len(path) - 1)])):
            q = Vector((bz - az, ax - bx)).normalized()
            ns.append(q)
        n = (ns[0] + ns[1]).normalized()
        k = d / max(0.6, n.dot(ns[0]))
        out.append((x + n.x * k, z + n.y * k))
    return out


def guard(name, path, y0, y1, mat, thick=0.06, drop=0.03, bevel=0.016, **kw):
    """Folded sheet-metal mudguard: side path [(x, z)...] with a width from y0 to y1."""
    low, edge, under = side_offset(path, -thick), side_offset(path, -drop), side_offset(path, -drop - thick)
    rings = [[(*a[:1], y0, a[1]), (e[0], y1, e[1]), (u[0], y1, u[1]), (b[0], y0, b[1])] for a, b, e, u in zip(path, low, edge, under)]
    return loft(name, rings, mat, bevel=bevel, **kw)


def dots(name, spots, r, mat, **kw):
    """Flat round holes."""
    first, *rest = spots
    base = frame(first[0], first[1])
    return lathe(name, [(0.0, r), (0.004, r * 0.96), (0.004, 0.0001)], mat, origin=first[0], axis=first[1], seg=8,
                 copies=[frame(p, n) @ base.inverted() for p, n in rest], detail=kw.pop('detail', 0.6), **kw)
