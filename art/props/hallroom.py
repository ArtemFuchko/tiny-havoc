"""The hall of triumph, +x is the open front: the room, a plinth, the cloth over a new statue, the golden drum."""
from thingkit import *

PICTURE, SHARP = 2560, True
BACK, SIDE, FRONT, HIGH = -7.0, 12.8, 6.4, 8.4  # metres from the middle: back wall, side walls, open edge; how high the walls are


def marble(name='hall_marble', color='#fbf3e6', vein='#c9a98c'):
    """Polished stone with soft veins."""
    def look(g, base):
        v = g.noise(.42, 3, .55, offset=3)
        return g.mix(g.mul(g.inv(g.smooth(.0, .030, g.abs(g.sub(v, .5)))), .42), base, vein)
    return surface(name, color, rough=.18, edge=.6, edge_color='#ffffff', wear=0, scratch=.06, dirt=.04, tone=.10, shadow='#8c6f86', custom=look, ink=.05)


def velvet(name, color, light):
    return surface(name, color, rough=.75, edge=.8, edge_color=light, wear=0, scratch=0, dirt=.02, tone=.16, ink=.05)


def goldleaf():
    return gold('hall_gold', '#ffc238', edge=.8, edge_color='#fff2b8', wear=0, scratch=.12, dirt=.06, rough=.26, ink=.04)


def room():
    node = 'hall_room'
    o, k = spot(node), dict(node=node)
    cream, rose, gold_ = marble(), marble('hall_rose', '#e79a8e', '#fbd8cc'), goldleaf()
    wall = surface('hall_wall', '#4a3fb0', rough=.7, edge=.3, edge_color='#8f86ec', wear=0, scratch=0, dirt=.05, tone=.20, shadow='#1c1450', ink=.06)
    panel = surface('hall_panel', '#372c92', rough=.55, edge=.7, edge_color='#8f86ec', wear=0, scratch=.05, dirt=.05, tone=.14, shadow='#160f42', ink=.05)
    # Floor: six painted tiles, all the others are their copies. The painted ones must not lie under the carpet, it would make them black.
    side, nx, ny = 1.6, 9, 16
    spots = {i: [] for i in range(6)}
    for a in range(nx - 1, 1, -1):
        for b in range(ny):
            dark_ = (a + b) % 2
            spots[dark_ * 3 + (a * 7 + b * 3) % 3].append((BACK + side * (a + .5), -SIDE + side * (b + .5), ((a * 5 + b) % 3) * .006))
    for i, places_ in spots.items():
        x, y, z = places_[0]
        box('tile', (side - .035, side - .035, .30), o + V(x, y, -.15 + z), rose if i > 2 else cream, bevel=.02, seg=1, detail=.9,
            copies=[Matrix.Translation(V(u - x, v - y, w - z)) for u, v, w in places_[1:]], **k)
    box('edge', (.42, SIDE * 2 + .8, .56), o + V(FRONT + 1.2, 0, -.20), cream, bevel=.09, **k)
    box('edge_band', (.10, SIDE * 2 + .7, .14), o + V(FRONT + 1.42, 0, -.16), gold_, bevel=.03, **k)
    # The step the back row stands on
    box('step', (4.5, SIDE * 2, .86), o + V(BACK + 2.25, 0, .43), cream, bevel=.06, detail=.7, **k)
    box('step_band', (.09, SIDE * 2, .16), o + V(BACK + 4.52, 0, .62), gold_, bevel=.03, **k)
    # Walls with a dark panel below and a golden rail
    box('back', (.40, SIDE * 2 + .8, HIGH), o + V(BACK - .20, 0, HIGH / 2), wall, bevel=.03, detail=.62, **k)
    for s in (-1, 1):
        long = FRONT - BACK + 1.0
        box('side', (long, .40, HIGH), o + V(BACK + long / 2, s * (SIDE + .20), HIGH / 2), wall, bevel=.03, detail=.62, **k)
        box('rail', (long, .16, .20), o + V(BACK + long / 2, s * (SIDE - .08), 2.55), gold_, bevel=.05, detail=.8, **k)
        box('ledge', (long + .1, .62, .46), o + V(BACK + long / 2, s * (SIDE - .06), HIGH - .20), cream, bevel=.10, detail=.7, **k)
        first = V(BACK + 1.15, s * (SIDE - .05), 1.70)
        box('panel', (1.74, .12, 1.34), o + first, panel, bevel=.05, copies=[Matrix.Translation(V(i * 2.05, 0, 0)) for i in range(1, 7)], **k)
    box('rail', (.16, SIDE * 2, .20), o + V(BACK + .08, 0, 2.55), gold_, bevel=.05, detail=.8, **k)
    box('ledge', (.62, SIDE * 2 + .1, .46), o + V(BACK + .06, 0, HIGH - .20), cream, bevel=.10, detail=.7, **k)
    # Studs of gold all over the wall
    star_ = [(math.sin(math.pi * i / 5) * (.17 if i % 2 == 0 else .075), math.cos(math.pi * i / 5) * (.17 if i % 2 == 0 else .075)) for i in range(10)]
    grid = [(y * 1.5 + (z % 2) * .75, 3.35 + z * 1.05) for z in range(5) for y in range(-8, 9)]
    grid = [(y, z) for y, z in grid if abs(y) < SIDE - .4 and all(abs(y - c) > 1.75 or z > 7.1 for c in (-7.6, 0, 7.6)) and all(abs(y - c) > .75 for c in (-11.4, -3.8, 3.8, 11.4))]
    y0, z0 = grid[0]
    flat_ = [o + V(BACK + .03, y0 + y, z0 + z) for y, z in star_]
    plate('stud', flat_, gold_, thick=.05, bevel=.012, direction=(1, 0, 0), detail=1.3, copies=[Matrix.Translation(V(0, y - y0, z - z0)) for y, z in grid[1:]], **k)
    for s in (-1, 1):
        grid = [(x * 1.5 + (z % 2) * .75 - 5.6, 3.35 + z * 1.05) for z in range(5) for x in range(8)]
        x0, z0 = grid[0]
        plate('stud', [o + V(x0 + a, s * (SIDE - .03), z0 + b) for a, b in star_], gold_, thick=.05, bevel=.012, direction=(0, -s, 0), detail=1.3, copies=[Matrix.Translation(V(x - x0, 0, z - z0)) for x, z in grid[1:]], **k)
    # Four columns between three windows
    columns = (-11.4, -3.8, 3.8, 11.4)
    at = o + V(BACK + .62, columns[0], .86)
    others = [Matrix.Translation(V(0, y - columns[0], 0)) for y in columns[1:]]
    up = dict(origin=at, axis=(0, 0, 1), seg=26, copies=others, **k)
    lathe('foot', [(0, .0001), (0, .66), (.24, .66), (.30, .56), (.46, .56), (.52, .46), (.52, .0001)], cream, sharp=35, **up)
    flutes = lambda t: 1 + .045 * math.cos(13 * t)
    lathe('shaft', [(.50, .42), (5.9, .36), (5.9, .0001)], cream, sharp=50, squash=flutes, **up)
    lathe('collar', [(.54, .44), (.60, .52), (.70, .52), (.76, .42)], gold_, sharp=35, **up)
    lathe('head', [(5.72, .38), (5.80, .50), (5.94, .50), (6.10, .40), (6.44, .70), (6.72, .74), (6.72, .0001)], gold_, sharp=35, **up)
    # Tall windows, the winter evening shines through
    centers = (-7.6, 0, 7.6)
    arch = lambda w, h, n=14: [(-w, 0), (w, 0)] + [(math.cos(t) * w, h + math.sin(t) * w) for t in (math.pi * i / n for i in range(n + 1))]
    for i, y in enumerate(centers):
        outline = arch(1.05, 2.6)
        v = [o + V(BACK + .07, y + a, 3.05 + b) for a, b in outline]
        kit._glow('window', v, [tuple(range(len(v)))], ['#8fd4ff' if b < 1.6 else '#cdeeff' if b < 2.8 else '#ffe9b8' for _, b in outline], node=node)
    y = centers[0]
    copies = [Matrix.Translation(V(0, c - y, 0)) for c in centers[1:]]
    tube('frame', [o + V(BACK + .10, y + a, 3.05 + b) for a, b in arch(1.14, 2.6)[1:]], .15, gold_, corner=0, sides=10, copies=copies, **k)
    for a in (-.35, .35):
        box('bar', (.10, .09, 3.55), o + V(BACK + .11, y + a, 3.05 + 1.75), gold_, bevel=.02, seg=1, copies=copies, **k)
    for b in (.95, 1.9, 2.7):
        box('bar', (.09, 2.1, .09), o + V(BACK + .105, y, 3.05 + b), gold_, bevel=.02, seg=1, copies=copies, **k)
    box('sill', (.50, 2.9, .22), o + V(BACK + .20, y, 2.94), cream, bevel=.06, copies=copies, **k)
    # Red curtains, tied in the middle
    red = velvet('hall_red', '#d0202f', '#ff8a7c')
    for s in (-1, 1):
        rings = []
        for z in (7.15, 6.7, 6.0, 5.2, 4.5, 4.2, 3.9, 3.3, 2.75):
            tied = math.exp(-((z - 4.2) / .55) ** 2)
            wide, shift = .62 * (1 - .52 * tied) + .10 * max(0, 4 - z), .34 * tied
            row = [(-1 + 2 * i / 26, math.sin(i * math.pi / 2.0 + .3) * .11 * (1 - .4 * tied)) for i in range(27)]
            rings.append([o + V(BACK + .34 + d, y + s * (1.62 + shift + u * wide), z) for u, d in row] + [o + V(BACK + .26 + d, y + s * (1.62 + shift + u * wide), z) for u, d in reversed(row)])
        loft('curtain', rings, red, bevel=0, sharp=70, detail=.9, copies=copies, **k)
        ring('tie', o + V(BACK + .32, y + s * 1.96, 4.2), (0, 0, 1), .36, .07, gold_, seg=20, sides=8, flat=.6, copies=copies, **k)
    cyl('rod', o + V(BACK + .34, y - 2.5, 7.22), o + V(BACK + .34, y + 2.5, 7.22), .08, gold_, seg=10, copies=copies, **k)
    for s in (-1, 1):
        ball('knob', o + V(BACK + .34, y + s * 2.55, 7.22), .16, gold_, seg=(14, 10), copies=copies, **k)
    # The carpet: a strip from the front and a round piece in the middle
    carpet = velvet('hall_carpet', '#c81c2c', '#ff7a70')
    box('strip', (6.6, 3.9, .05), o + V(FRONT - 2.2, 0, .035), carpet, bevel=.015, detail=.8, **k)
    for s in (-1, 1):
        box('strip_rim', (6.6, .20, .06), o + V(FRONT - 2.2, s * 1.86, .042), gold_, bevel=.015, **k)
    lathe('round', [(.02, .0001), (.02, 4.05), (.075, 4.02), (.08, .0001)], carpet, origin=o + V(1.5, 0, 0), axis=(0, 0, 1), seg=64, sharp=40, detail=.8, **k)
    ring('round_rim', o + V(1.5, 0, .07), (0, 0, 1), 3.82, .10, gold_, seg=64, sides=8, flat=.35, **k)
    # Lamps on the columns and on the side walls
    lamps = [V(BACK + 1.22, y, 4.6) for y in columns] + [V(x, s * (SIDE - .34), 4.6) for s in (-1, 1) for x in (-3.4, .2, 3.8)]
    for p in lamps:
        ball('cup', o + p + V(0, 0, -.16), .17, gold_, (1, 1, .7), seg=(12, 8), detail=1.1, **k)
    n, rows = 12, 7
    for p in lamps:
        v = [o + p + V(math.sin(b) * math.cos(a) * .24, math.sin(b) * math.sin(a) * .24, .12 + math.cos(b) * .27) for b in (math.pi * (i + .5) / rows for i in range(rows)) for a in (math.tau * j / n for j in range(n))]
        f = [((i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n, i * n + j) for i in range(rows - 1) for j in range(n)] + [tuple(range(n)), tuple((rows - 1) * n + j for j in reversed(range(n)))]
        kit._glow('lamp', v, f, ['#fff3b0' if i < 4 else '#ffb83a' for i in range(rows) for _ in range(n)], node=node)


def plinth():
    """5.8 by 3.7 m, a statue stands on it at a height of .82."""
    o = spot('hall_plinth')
    k = dict(node='hall_plinth')
    cream, gold_ = marble(), goldleaf()
    drum = surface('plinth_drum', '#5b2fb8', rough=.3, edge=.7, edge_color='#b79cff', wear=0, scratch=.05, dirt=.04, tone=.14, shadow='#22104e', ink=.05)
    def slab_(name, x, y, z0, z1, mat, bevel):
        q = [V(sx * (x - r) + math.cos(a) * r, sy * (y - r) + math.sin(a) * r, 0) for r in (.55,) for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for a in (math.radians(a0 + i * 15) for i in range(7))]
        loft(name, [[o + p + V(0, 0, z) for p in q] for z in (z0, z1)], mat, bevel=bevel, sharp=60, **k)
    slab_('foot', 2.95, 1.90, 0, .20, cream, .05)
    slab_('drum', 2.70, 1.66, .18, .64, drum, .02)
    slab_('top', 2.90, 1.85, .62, .82, cream, .06)
    slab_('band', 2.74, 1.70, .36, .46, gold_, .02)


def cloth():
    """Red velvet over a car, 6 by 3.9 m, 3.3 m high; stands on a plinth."""
    o = spot('hall_cloth')
    k = dict(node='hall_cloth')
    red, gold_ = velvet('cloth_red', '#d2202f', '#ff8f80'), goldleaf()
    n = 72
    def ring_(z, x, y, wave, shift=0.0, power=2.6):
        out = []
        for i in range(n):
            t = math.tau * i / n
            c, s = math.cos(t), math.sin(t)
            q = (abs(c) ** power + abs(s) ** power) ** (-1 / power) * (1 + wave * math.sin(i * math.tau / 8 + .7 * math.sin(t * 2)))
            out.append(o + V(shift + c * q * x, s * q * y, z + .05 * wave * 6 * math.sin(i * math.tau / 8 + 1.2)))
        return out
    rows = [(-.10, 3.05, 2.02, .050, 0), (.35, 2.90, 1.88, .045, 0), (.95, 2.78, 1.74, .034, 0), (1.42, 2.62, 1.62, .020, 0), (1.62, 2.35, 1.48, .012, 0), (1.76, 1.95, 1.32, .010, -.10), (2.15, 1.45, 1.16, .010, -.30), (2.42, 1.10, .98, .008, -.38), (2.56, .62, .62, .004, -.42), (2.60, .05, .05, 0, -.44)]
    loft('cloth', [ring_(z, x, y, w, sh) for z, x, y, w, sh in rows], red, bevel=0, sharp=80, **k)
    tube('hem', ring_(-.06, 3.07, 2.04, .050), .085, gold_, corner=0, sides=8, closed=True, **k)
    # A golden star on top of every side
    pts = [(math.sin(math.pi * i / 5) * (.52 if i % 2 == 0 else .24), math.cos(math.pi * i / 5) * (.52 if i % 2 == 0 else .24)) for i in range(10)]
    for s in (-1, 1):
        plate('star', [o + V(a, s * (1.80 - (b + .1) * .10), .98 + b) for a, b in pts], gold_, thick=.06, bevel=.015, direction=(0, s, .12), detail=1.2, **k)
    plate('star', [o + V(2.86 - (b + .1) * .10, a, .98 + b) for a, b in pts], gold_, thick=.06, bevel=.015, direction=(1, 0, .12), detail=1.2, **k)


def drum():
    """The golden drum plays the parade of the penguins again."""
    o = spot('hall_drum')
    k = dict(node='hall_drum')
    up = dict(origin=o, axis=(0, 0, 1), seg=40, sharp=40, **k)
    gold_, red = goldleaf(), velvet('drum_red', '#d2202f', '#ff8f80')
    skin = surface('drum_skin', '#fff4dc', rough=.6, edge=.5, edge_color='#ffffff', wear=0, scratch=.1, dirt=.05, tone=.10, ink=.05)
    lathe('foot', [(0, .0001), (0, .86), (.14, .86), (.20, .70), (.20, .0001)], marble(), **up)
    lathe('body', [(.20, .84), (.55, .93), (.95, .93), (1.30, .84)], gold_, **up)
    for z in (.24, 1.24):
        lathe('hoop', [(z - .08, .86), (z - .08, .98), (z + .08, .98), (z + .08, .86)], red, **up)
    lathe('skin', [(1.26, .90), (1.34, .88), (1.37, .60), (1.38, .0001)], skin, **up)
    for i in range(16):
        a, b = math.tau * i / 16, math.tau * (i + 1) / 16
        lo, hi = (.32, 1.16) if i % 2 else (1.16, .32)
        tube('cord', [o + V(math.cos(a) * .97, math.sin(a) * .97, lo), o + V(math.cos((a + b) / 2) * 1.0, math.sin((a + b) / 2) * 1.0, .74), o + V(math.cos(b) * .97, math.sin(b) * .97, hi)], .035, skin, corner=.05, sides=6, detail=1.1, **k)
    wood_ = pastel('stick', '#8a4a26', '#ffc890')
    for s in (-1, 1):
        a, b = o + V(-.55, s * .18, 1.44), o + V(.62, s * -.34, 1.52)
        cyl('stick', a, b, .05, wood_, seg=10, **k)
        ball('tip', b, .11, skin, seg=(14, 10), **k)


def build():
    room()
    plinth()
    cloth()
    drum()
