"""Wheels: tyre, tread, rim, spokes and where they sit."""
import math

import bmesh
from mathutils import Matrix

from bodywork import HUBS, SHIFT
from kit import V
from shapes import hull, lathe, ring
from trim import bolts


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
