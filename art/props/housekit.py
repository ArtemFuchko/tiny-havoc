"""Words for the houses of the town: roof tiles one by one, stones at the corners, plaster that has come off the bricks, windows with real frames. +x is the front."""
import random

from ironkit import *
from leafkit import foliage, petals

STONE, TRIM, WHITE = '#b3aca6', '#a4622f', '#f6efe2'


def along(g):
    """Coordinate that runs along a wall, whichever way it looks."""
    nx, x, y = g.split(g.normal)[0], *g.split(g.pos)[:2]
    front = g.math('GREATER_THAN', g.abs(nx), .6)
    return g.add(g.mul(front, y), g.mul(g.inv(front), x))


def bricks(g, base, color='#bb5c3c', long=.52, high=.23):
    z = g.math('DIVIDE', g.split(g.pos)[2], high)
    row = g.math('FLOOR', z)
    u = g.add(g.math('DIVIDE', along(g), long), g.mul(row, .5))
    gap = g.max(g.smooth(.42, .455, g.abs(g.sub(g.math('FRACT', u), .5))), g.smooth(.36, .42, g.abs(g.sub(g.math('FRACT', z), .5))))
    tint = g.noise(1.0, 0, vec=g.vec(g.mul(g.math('FLOOR', u), 3.7), g.mul(row, 5.3), 0.0), offset=3)
    return g.mix(g.mul(gap, .85), g.scale(color, g.add(.62, g.mul(tint, .76))), '#5a2a22')


def plaster(name, color, worn=.5, offset=3, brick='#bb5c3c'):
    """Plaster with a hard edge where the bricks look out."""
    def look(g, base):
        field = g.noise(.62, 3, .55, vec=g.stretched(1, 1, 1.25), offset=offset)
        level = .69 - worn * .12
        hole, rim = g.smooth(level, level + .006, field), g.smooth(level - .022, level - .014, field)
        base = g.mix(rim, base, '#fff6e2')
        base = g.mix(g.mul(g.smooth(level - .006, level - .002, field), .9), base, '#4a2c28')
        return g.mix(hole, base, bricks(g, base, brick))
    return surface(name, color, rough=.85, edge=.6, edge_color='#fffaf0', wear=0, tone=.20, scratch=.25, dirt=.20, wheel=True, ink=LINE, custom=look if worn else None)


def stone(name='house_stone', color=STONE):
    return surface(name, color, rough=.9, edge=.9, edge_color='#f4ece4', wear=.10, wear_color='#8d868a', wear_metal=0, tone=.26, scratch=.3, dirt=.2, wheel=True, ink=LINE)


def wood(name='house_wood', color=TRIM, light='#f0bd7c', **kw):
    return timber(name, color, light, **{**dict(wear=.06, ink=.06), **kw})


def white():
    return surface('house_white', WHITE, rough=.6, edge=.5, wear=.06, wear_color='#c9a47a', wear_metal=0, tone=.10, scratch=.15, dirt=.12, wheel=True, ink=.06)


def brass():
    return gold('brass', ink=.03)


def footing(o, lx, ly, node, h=.42, seed=1):
    """A row of big stones around the foot of a house."""
    mat, r_ = stone(), random.Random(seed)
    box('base', (lx - .10, ly - .10, h - .04), o + V(0, 0, h / 2 - .02), mat, bevel=.03, detail=.35, node=node)
    for turn, long, out in ((0, ly, lx / 2), (180, ly, lx / 2), (90, lx - .50, ly / 2), (-90, lx - .50, ly / 2)):
        n = max(4, round(long / .92))
        cuts = [-long / 2 + long * (i + (r_.uniform(-.16, .16) if 0 < i < n else 0)) / n for i in range(n + 1)]
        for a, b in zip(cuts, cuts[1:]):
            deep = r_.uniform(.0, .07)
            box('block', (.26, b - a - .035, h + r_.uniform(-.05, .05)), place(o, (0, 0, turn)) @ V(out - .10 + deep, (a + b) / 2, h / 2), mat, rot=(0, 0, turn), bevel=.05, seg=1, detail=.8 if turn != 180 else .4, node=node)


def quoins(o, x, y, z0, z1, node, h=.40, mat=None):
    """Stones at the four corners, long and short ones in turns."""
    mat, n = mat or stone(), round((z1 - z0) / h)
    for sx in (-1, 1):
        for sy in (-1, 1):
            for i in range(n):
                a, b = (.62, .36) if (i + (sx * sy > 0)) % 2 else (.36, .62)
                box('quoin', (a, b, (z1 - z0) / n - .03), o + V(sx * (x - a / 2 + .07), sy * (y - b / 2 + .07), z0 + (i + .5) * (z1 - z0) / n), mat, bevel=.045, seg=1, detail=.9 if sx > 0 else .6, node=node)


def tiles(o, a, b, down, out, node, color, seed=1, w=.46, row=.46, stagger=True):
    """Roof tiles one by one: `a`, `b` are the ends of the ridge, `down` goes to the eaves, `out` looks away from the roof. Six are painted, the rest are copies."""
    r_ = random.Random(seed)
    a, b, down, out = V(a), V(b), V(down), V(out).normalized()
    side, long, fall = (b - a).normalized(), (b - a).length, down.length
    d = down.normalized()
    rows, n = max(2, round(fall / row)), max(3, round(long / w))
    w, row = long / n, fall / rows
    half, t, deep = w * .475, .085, row * 1.36
    shape = [(-half, 0), (half, 0), (half, deep * .74), (half * .52, deep), (-half * .52, deep), (-half, deep * .74)]
    spots = []
    for j in range(rows):
        shift = .5 if stagger and j % 2 else 0
        for i in range(n + (1 if shift else 0)):
            u = min(max((i + .5 - shift) * w, w * .25), long - w * .25)
            narrow = .5 if shift and i in (0, n) else 1
            tilt = r_.uniform(-.035, .035)
            x_, y_ = (side + d * tilt).normalized(), (d - side * tilt).normalized()
            y_ = (y_ + out * (.13 + r_.uniform(0, .05))).normalized()
            z_ = x_.cross(y_)
            z_ = z_ if z_.dot(out) > 0 else -z_
            m = Matrix((x_ * narrow, y_, z_)).transposed().to_4x4()
            spots.append(Matrix.Translation(o + a + side * u + d * (j * row - .02) + out * .02) @ m)
    r_.shuffle(spots)
    whole = [s for s in spots if s.to_3x3().col[0].length > .9]
    order = whole + [s for s in spots if s not in whole]
    faces = [(6, 7, 8, 9, 10, 11)] + [(i, (i + 1) % 6, (i + 1) % 6 + 6, i + 6) for i in range(1, 6)]
    for q in range(6):
        m, *more = order[q::6]
        tint = (1.0, .86, 1.10, .94, 1.18, .78)[q]
        rgb = [min(1, c * tint) for c in (int(color[i:i + 2], 16) / 255 for i in (1, 3, 5))]
        mat = surface(f'tile{color}{q}', '#' + ''.join(f'{round(c * 255):02x}' for c in rgb), rough=.55, edge=.42, edge_color='#ffd8c0', wear=.10, wear_color='#6e4a44', wear_metal=0, tone=.24, scratch=.35, dirt=.12, wheel=True, ink=.05)
        flip = m.to_3x3().determinant() < 0
        bm = kit._bm([m @ V(x, y, z) for z in (0, t) for x, y in shape], [tuple(reversed(f)) for f in faces] if flip else faces)
        finish('tile', bm, mat, sharp=40, node=node, copies=[c @ m.inverted() for c in more], detail=1.25)


def ridge(o, a, b, node, color, r=.17, w=.52):
    """Round caps along the top edge."""
    a, b = V(a), V(b)
    n = max(3, round((b - a).length / w))
    mat = surface(f'ridge{color}', color, rough=.5, edge=.55, edge_color='#ffe0cc', wear=.10, wear_color='#6e4a44', wear_metal=0, tone=.2, scratch=.3, dirt=.1, wheel=True, ink=.05)
    for i in range(n):
        p, q = a.lerp(b, i / n), a.lerp(b, (i + 1.12) / n)
        cyl('cap', o + p, o + q + V(0, 0, .03), r, mat, r2=r * 1.16, seg=10, bevel=.02, detail=1.1, node=node)


def gable(o, x0, x1, half, z, rise, node, color, turn=0, over=.45, seed=1):
    """Two slopes with a ridge along x (`turn=90`: along y), fat boards at both ends."""
    base = place((0, 0, 0), (0, 0, turn))
    P = lambda x, y, zz: base @ V(x, y, zz)
    slope = math.atan2(rise, half)
    c, s_ = math.cos(slope), math.sin(slope)
    brown, top, end = wood(), z + rise + .12, (half + over * c)
    low = z - over * s_ + .12
    for s in (1, -1):
        hull('deck', [o + P(x, y, zz) for x in (x0 + .05, x1 - .05) for y, zz in ((0, top), (s * end, low), (0, top - .16), (s * end, low - .16))], brown, bevel=.02, detail=.45, node=node)
        tiles(o, P(x0, 0, top), P(x1, 0, top), P(0, s * end, low) - P(0, 0, top), P(0, s * s_, c), node, color, seed + s)
        for x, d in ((x0, -1), (x1, 1)):
            beam('board', o + P(x + d * .02, 0, top - .10), o + P(x + d * .02, s * (end + .04), low - .10), .13, .30, brown, up=P(0, s * s_, c), bevel=.03, node=node)
    for x in (x0, x1):
        cyl('knot', o + P(x - .10, 0, top - .10), o + P(x + .10, 0, top - .10), .24, brown, seg=12, bevel=.03, detail=1.2, node=node)
    ridge(o, P(x0 - .06, 0, top + .06), P(x1 + .02, 0, top + .06), node, color)


def pane(o, at, w, h, node, turn=0, shutters=None, flowers=False, seed=1):
    """Window: fat frame, a stone over it, a sill under it, shutters of boards, a box with flowers."""
    m, k = place(o + V(at), (0, 0, turn)), dict(node=node, rot=(0, 0, turn))
    glass_ = surface('house_glass', '#3a8edc', rough=.15, edge=0, wear=0, scratch=0, dirt=0, tone=.2, wheel=True, ink=.11,
                     custom=lambda g, b: g.mix(g.smooth(.60, .63, g.math('FRACT', g.mul(g.add(along(g), g.split(g.pos)[2]), .85))), b, '#a6e2ff'))
    box('glass', (.06, w, h), m @ V(.02, 0, h / 2), glass_, bevel=0, detail=.9, **k)
    for s in (-1, 1):
        box('jamb', (.18, .15, h + .28), m @ V(.07, s * (w / 2 + .06), h / 2), white(), bevel=.03, seg=1, detail=1.2, **k)
    box('jamb', (.18, w, .15), m @ V(.07, 0, h + .065), white(), bevel=.03, seg=1, detail=1.2, **k)
    box('bar', (.10, .08, h), m @ V(.06, 0, h / 2), white(), bevel=.015, seg=1, detail=1.2, **k)
    box('bar', (.08, w, .08), m @ V(.055, 0, h * .54), white(), bevel=.015, seg=1, detail=1.2, **k)
    box('lintel', (.20, w + .50, .20), m @ V(.06, 0, h + .24), stone(), bevel=.045, seg=1, **k)
    box('sill', (.30, w + .44, .15), m @ V(.10, 0, -.07), stone(), bevel=.04, seg=1, **k)
    for s in (-1, 1) if shutters else ():
        mat, wide = wood('shutter' + shutters, shutters, '#e8f4ff', ink=.05), w * .23
        for i in (0, 1):
            box('shutter', (.09, wide - .02, h + .16 - .03 * i), m @ V(.07, s * (w / 2 + .17 + wide * (i + .5)), h / 2), mat, bevel=.025, seg=1, detail=1.1, **k)
        for z in (.2, .8):
            box('batten', (.07, wide * 1.8, .12), m @ V(.13, s * (w / 2 + .17 + wide), h * z), mat, bevel=.02, seg=1, detail=1.1, **k)
    if flowers:
        box('trough', (.34, w + .20, .26), m @ V(.30, 0, -.16), wood(), bevel=.035, seg=1, **k)
        garland(m, [(.32, -w * .42 + w * .84 * i / 3, .07) for i in range(4)], node, seed)


def garland(m, spots, node, seed=1, r=.21, leaf=.17):
    """Low flowers over a box, the spots are seen from the matrix `m`."""
    m = m if isinstance(m, Matrix) else Matrix.Translation(V(m))
    foliage(V(0, 0, 0), [(*(m @ V(*p)), r * (1 + .12 * math.sin(i * 2 + seed))) for i, p in enumerate(spots)], node, 'bush', leaf, dense=.62, seed=seed, painted=2, ground=-9)
    for i, p in enumerate(spots):
        for j, (dy, dz) in enumerate(((-.09, .20), (.10, .15))):
            d = m.to_3x3() @ V(.75, dy * 2, 1).normalized()
            petals(frame(m @ V(p[0] + .12 - .05 * j, p[1] + dy, p[2] + dz), d), node, FLOWERS[(i * 2 + j + seed) % 5], .105)


FLOWERS = ('#ff5478', '#ffd23a', '#fff4f8', '#ff8a3a', '#c46aff')


def door(o, at, w, h, node, color, turn=0, lamp_=True):
    """Boards, two iron hinges, a brass knob, two steps, a lantern beside it."""
    m, k = place(o + V(at), (0, 0, turn)), dict(node=node, rot=(0, 0, turn))
    leaf_, iron_ = wood('door' + color, color, '#ffe6c4'), dark('house_iron', '#3b3947', edge=.85, edge_color='#b4b2c8', wear=.12, ink=.05)
    for s in (-1, 1):
        box('frame', (.22, .18, h + .10), m @ V(.06, s * (w / 2 + .08), h / 2), white(), bevel=.03, seg=1, **k)
    box('frame', (.26, w + .50, .22), m @ V(.08, 0, h + .11), white(), bevel=.04, seg=1, **k)
    n = 4
    for i in range(n):
        box('plank', (.12, w / n - .012, h), m @ V(.05 + .012 * (i % 2), -w / 2 + (i + .5) * w / n, h / 2), leaf_, bevel=.022, seg=1, detail=1.1, **k)
    for z in (.22, .78):
        box('hinge', (.05, w * .72, .09), m @ V(.13, -w * .11, h * z), iron_, bevel=.015, seg=1, detail=1.3, **k)
    ball('knob', m @ V(.19, w * .36, h * .46), .075, brass(), seg=(10, 8), node=node)
    for i in range(2):
        box('step', (.52 + .36 * i, w + .55 + .34 * i, .17), m @ V(.32 + .15 * i, 0, -.09 - .14 * i), stone(), bevel=.05, seg=1, **k)
    if lamp_:
        lantern(m, (.26, w / 2 + .42, h * .84), node)


def lantern(m, at, node, size=1.0):
    """Shines by itself, hangs on a small arm."""
    m = m if isinstance(m, Matrix) else Matrix.Translation(V(m))
    p, iron_ = m @ V(at), dark('house_iron', '#3b3947')
    k = dict(origin=p, axis=(0, 0, 1), node=node, seg=8, sharp=30, detail=1.2)
    lathe('cap', [(.20 * size, .0001), (.19 * size, .19 * size), (.24 * size, .20 * size), (.34 * size, .07 * size), (.40 * size, .0001)], iron_, **k)
    lathe('dish', [(-.18 * size, .0001), (-.16 * size, .13 * size), (-.11 * size, .14 * size), (-.11 * size, .0001)], iron_, **k)
    out = m.to_3x3() @ V(1, 0, 0)
    tube('arm', [p - out * .26 * size + V(0, 0, .05), p - out * .26 * size + V(0, 0, .46 * size), p + V(0, 0, .46 * size), p + V(0, 0, .36 * size)], .032 * size, iron_, corner=.06, sides=6, node=node)
    n = 6
    ring_ = [[p + V(math.cos(math.tau * i / n) * r, math.sin(math.tau * i / n) * r, z) for i in range(n)] for z, r in ((-.11 * size, .10 * size), (.19 * size, .15 * size))]
    kit._glow('shine', ring_[0] + ring_[1], [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)], ['#ffc64a'] * n + ['#fff4c0'] * n, node=node)


def chimney(o, at, node, h=1.8, w=.78):
    p = o + V(at)
    brick = surface('chimney', '#bb5c3c', rough=.85, edge=.8, edge_color='#ffc8a8', wear=0, tone=.1, scratch=.2, dirt=.15, wheel=True, ink=.06, custom=lambda g, b: bricks(g, b))
    box('chimney', (w, w, h), p + V(0, 0, h / 2), brick, bevel=.03, node=node)
    box('rim', (w + .22, w + .22, .20), p + V(0, 0, h), stone(), bevel=.05, seg=1, node=node)
    lathe('pot', [(0, .21), (.30, .18), (.32, .23), (.40, .23), (.40, .14), (.2, .0001)], surface('pot', '#d0683c', rough=.8, edge=.8, edge_color='#ffd0a8', wear=0, tone=.2, ink=.05, wheel=True), origin=p + V(0, 0, h + .10), axis=(0, 0, 1), seg=12, sharp=35, node=node)


def awning(o, x, y0, y1, z, colors, node, out=1.25, rise=.72, w=.42):
    """Strips of cloth in two colours, every one with a round end, on an iron rod."""
    n = round((y1 - y0) / w)
    w = (y1 - y0) / n
    for c, color in enumerate(colors):
        mat = surface('awning' + color, color, rough=.75, edge=.5, edge_color='#ffffff', wear=0, tone=.16, scratch=.1, dirt=.12, wheel=True, ink=.05)
        i0 = c + 2 if n > 4 else c
        mid = o + V(x, y0 + (i0 + .5) * w, z)
        shape = [(-.5 * w, 0), (.5 * w, 0)] + [(math.cos(t) * .5 * w, -.24 - math.sin(t) * .17) for t in (math.pi * i / 6 for i in range(7))]
        copies = [Matrix.Translation(V(0, (i - i0) * w, 0)) for i in range(c, n, 2) if i != i0]
        hull('strip', [mid + V(a, s * w / 2, b) for s in (-1, 1) for a, b in ((0, rise), (0, rise - .10), (out * .5, rise * .56), (out, 0), (out - .02, -.10))], mat, bevel=.012, seg=1, copies=copies, detail=1.1, node=node)
        flat_shape('flap', shape, frame(mid + V(out - .06, 0, .02), (1, 0, 0)), mat, 0, .05, bevel=.01, copies=copies, detail=1.1, node=node)


def crate(at, node, size, fill, seed=1, turn=0, r=.15, n=(4, 2)):
    """Open box of boards full of round things; `fill` is their colour."""
    lx, ly, h = size
    m, k, mat = place(at, (0, 0, turn)), dict(node=node, rot=(0, 0, turn)), wood()
    for s in (-1, 1):
        for i in range(2):
            box('board', (.07, ly, h * .46), m @ V(s * (lx / 2 - .035), 0, h * (.24 + .5 * i)), mat, bevel=.02, seg=1, **k)
            box('board', (lx, .07, h * .46), m @ V(0, s * (ly / 2 - .035), h * (.24 + .5 * i)), mat, bevel=.02, seg=1, **k)
    box('floor', (lx - .1, ly - .1, .06), m @ V(0, 0, h * .62), dark('crate_dark', '#3a2618'), bevel=0, detail=.4, **k)
    skin, r_ = surface('fruit' + fill, fill, rough=.35, edge=0, wear=0, scratch=.1, dirt=0, tone=.3, wheel=True, ink=.04), random.Random(seed)
    first = m @ V(0, 0, h * .62 + r * .8)
    spots = [m @ V((i - (n[1] - 1) / 2) * (lx - .2) / n[1], (j - (n[0] - 1) / 2) * (ly - .2) / n[0], h * .62 + r * r_.uniform(.7, 1.1)) for i in range(n[1]) for j in range(n[0])]
    ball('fruit', first, r, skin, seg=(9, 7), copies=[Matrix.Translation(p - first) for p in spots[1:]], detail=1.4, node=node)
