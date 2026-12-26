"""The garage of the Tank: walls, gate and roof are separate things, they are built one after another."""
from garagekit import *
from ironkit import *

PICTURE, SHARP = 2560, True
GREYS = (('sheet_a', '#85808f', .50, 7), ('sheet_b', '#6f6a7a', .62, 19), ('sheet_c', '#9a95a4', .34, 33))


def greys():
    return [*(iron(*row) for row in GREYS), iron('sheet_d', '#a04c26', .30, 41, edge_color='#ffc890')]


def strong():
    return iron('strong', '#5b5766', .30, 53, wear=.36)


def slab_lines(o):
    """Joints between the plates of the floor."""
    def draw(g, base):
        x, y, _ = g.split(g.pos)
        joint = lambda v, c: g.inv(g.smooth(.010, .016, g.abs(g.sub(g.math('FRACT', g.add(g.mul(g.sub(v, c), 1 / 1.62), .5)), .5))))
        return g.mix(g.mul(g.max(joint(x, o.x + .4), joint(y, .0)), .8), base, INK)
    return draw


def walls_():
    node = 'tank_walls'
    o = spot(node)
    k = dict(node=node)
    sheets, post_, beam_ = greys(), strong(), timber()
    inner = surface('inner', '#584f5c', rough=.75, edge=.7, edge_color='#b8a8a8', wear=.1, tone=.25, scratch=.3, dirt=.3, wheel=True, ink=LINE, custom=rust_spots(.35, ('#6e3418', '#8a4a22'), offset=61))
    floor = surface('floor', '#75707c', rough=.9, edge=.7, edge_color='#c8c2c8', wear=.15, wear_metal=0, scratch=.35, dirt=.30, tone=.22, wheel=True, ink=LINE, custom=slab_lines(o))
    box('slab', (L + 1.0, B + .8, .20), o + V(.1, 0, -.01), floor, bevel=.06, detail=.75, **k)
    # Inside: thin walls, wooden posts and a rail, everything one sees when the roof is off
    t = .12
    box('core', (t, B - .3, H - .1), o + V(-L / 2 + .12, 0, H / 2), inner, bevel=.02, detail=.55, **k)
    for s in (-1, 1):
        box('core', (L - .3, t, H - .1), o + V(0, s * (B / 2 - .12), H / 2), inner, bevel=.02, detail=.55, **k)
        for x in (-1.6, 0, 1.6):
            box('stud', (.16, .12, H - .1), o + V(x, s * (B / 2 - .24), H / 2), beam_, bevel=.025, detail=.8, **k)
        box('rail', (L - .4, .14, .20), o + V(0, s * (B / 2 - .24), H - .06), beam_, bevel=.03, **k)
    box('rail', (.14, B - .4, .20), o + V(-L / 2 + .24, 0, H - .06), beam_, bevel=.03, **k)
    # Outside: overlapping wavy sheets, every second one a step further out
    y = B / 2 - .04
    for s in (-1, 1):
        for i, (x0, x1) in enumerate(((-3.05, -.90), (-1.05, 1.10), (.95, 3.05))):
            a, b = V(x0, s * (y + .05 * (i % 2)), 0), V(x1, s * (y + .05 * (i % 2)), 0)
            sheet(o, *((a, b) if s < 0 else (b, a)), .13, H + (.10 if i == 1 else -.02), sheets[(i + (0 if s < 0 else 2)) % 4], i + s, **k)
    for i, (y0, y1) in enumerate(((2.75, .65), (.80, -1.0), (-.85, -2.75))):
        x = -L / 2 + .04 - .05 * (i % 2)
        sheet(o, V(x, y0, 0), V(x, y1, 0), .13, H + (.08 if i == 1 else 0), sheets[(i + 1) % 4], i + 5, detail=.7, **k)
    for s in (-1, 1):
        w = (B - GATE) / 2
        box('front', (.22, w, H - .1), o + V(L / 2 - .14, s * (GATE / 2 + w / 2), H / 2), sheets[1], bevel=.03, **k)
        box('jamb', (.40, .36, HIGH), o + V(L / 2 + .04, s * (GATE / 2 + .08), HIGH / 2), beam_, bevel=.05, **k)
    # A fat beam over the gate in three iron shoes
    box('lintel', (.18, GATE - .02, H - HIGH - .1), o + V(L / 2 - .15, 0, (H + HIGH) / 2 - .02), sheets[3], bevel=.03, **k)
    KEEP.add('header')  # its middle is under a shoe, but both halves are seen
    box('header', (.50, GATE + 1.0, .52), o + V(L / 2 + .06, 0, HIGH + .10), beam_, bevel=.07, **k)
    for s in (-1, 0, 1):
        yy = s * (GATE / 2 + .12)
        box('shoe', (.60, .46, .64), o + V(L / 2 + .06, yy, HIGH + .10), post_, bevel=.05, detail=1.3, **k)
        bolts('bolt', [(o + V(L / 2 + .36, yy + dy, HIGH + .10 + dz), (1, 0, 0)) for dz in (.18, -.18) for dy in (-.12, .12)], .058, bolt_mat(), detail=1.5, **k)
    corners(o, k, sheets[2])
    for s in (-1, 1):
        pane(o + V(-.05, s * (B / 2 + .10), 1.72), 1.30, 1.0, post_, node, s)
        patch(o + V(1.95, s * (B / 2 + .08), 1.02), (1.15, 1.25), (0, s, 0), sheets[3], turn=4 * s, **k)
        patch(o + V(-2.05, s * (B / 2 + .08), 2.12), (1.25, .95), (0, s, 0), sheets[2], turn=-5 * s, **k)
    patch(o + V(-L / 2 - .08, .9, 1.4), (1.3, 1.2), (-1, 0, 0), sheets[3], turn=3, **k)
    # In front of the wall
    tread_tyre(o + V(1.55, -3.52, 0), node, turn=.1)
    tread_tyre(o + V(1.62, -3.46, .45), node, turn=.33, axis=(.10, -.07, 1))
    tread_tyre(o + V(.18, -3.42, 0), node, turn=.2, rim='#c98a2e')
    drum(o + V(-1.25, -3.42, 0), node)
    tuft(o + V(2.75, -3.3, 0), node, seed=2)
    tuft(o + V(3.5, 3.2, 0), node, seed=4)


def corners(o, k, clamp):
    """Posts with caps on striped feet that get wider towards the ground."""
    stripes = hazard()
    for x in (-1, 1):
        for y in (-1, 1):
            p = o + V(x * (L / 2 - .08), y * (B / 2 - .08), 0)
            box('post', (.52, .52, H + .1), p + V(0, 0, H / 2 + .05), strong(), bevel=.06, **k)
            for z in (1.15, 2.35):
                box('clamp', (.62, .62, .20), p + V(0, 0, z), clamp, bevel=.04, detail=1.2, **k)
            box('cap', (.72, .72, .16), p + V(0, 0, H + .16), strong(), bevel=.05, taper=(.86, .86), detail=1.2, **k)
            box('foot', (.94, .94, .62), p + V(0, 0, .37), stripes, bevel=.07, taper=(.80, .80), detail=1.7, **k)
            bolts('bolt', [(p + V(dx * .315, dy * .315, 1.15), (dx, dy, 0)) for dx, dy in ((1, 0), (0, -1), (-1, 0), (0, 1))], .06, bolt_mat(), detail=1.5, **k)


def gate_():
    """Rolling gate: thick slats, a striped bar at the ground, rails at the sides."""
    o = spot('tank_gate')
    k = dict(node='tank_gate')
    slat, x = iron('slat', '#66626f', .42, 71), L / 2 - .10
    n = 7
    h = (HIGH - .34) / n
    for i in range(n):
        z = .34 + (i + .5) * h
        loft('slat', [[o + V(x + a, y, z + b) for a, b in ((-.05, -h * .47), (.05, -h * .47), (.10, -h * .22), (.10, h * .26), (.05, h * .47), (-.05, h * .47))] for y in (-GATE / 2 + .02, GATE / 2 - .02)], slat, bevel=.012, sharp=50, **k)
    box('bar', (.26, GATE - .04, .32), o + V(x + .02, 0, .18), hazard(wide=.70), bevel=.05, detail=1.3, **k)
    for y in (-.55, .55):
        box('grip_foot', (.10, .12, .16), o + V(x + .16, y, .70), strong(), bevel=.02, detail=1.4, **k)
    cyl('grip', o + V(x + .20, -.62, .70), o + V(x + .20, .62, .70), .055, iron('grip', '#c9c6d2', .1, 77), seg=10, bevel=.015, detail=1.4, **k)
    patch(o + V(x + .10, -1.15, 1.62), (.95, .70), (1, 0, 0), greys()[3], turn=-4, thick=.07, **k)


def roof_():
    """Barrel roof of old iron plates that lie over each other, a row of spikes along the yard."""
    o, top = arched('tank_roof', strong(), rise=.95)
    k = dict(node='tank_roof')
    sheets = greys()
    slope = lambda y: V(0, 1, (top(y + .3) - top(y - .3)) / .6).normalized()
    rows = 7
    for i in range(rows):
        y = -2.74 + i * 5.48 / (rows - 1)
        for j in range(3):
            x0 = -3.52 + j * 2.36 + (i % 2) * .42 - .10
            x1 = min(x0 + 2.44, 3.56)
            lift = .05 + .045 * ((i + j) % 2)
            up = V(1, 0, 0).cross(slope(y))
            a, b = o + V(x0, y, top(y)) + up * lift, o + V(x1, y, top(y)) + up * lift
            m = sheets[(0, 3, 1, 2, 0, 1, 2)[(i * 2 + j * 3) % 7]]
            beam('plate', a, b, .98, .09, m, up=up, bevel=.024, **k)
            heads = [(p + up * .05 + slope(y) * s * .38 + V(d, 0, 0), up) for p, d in ((b, -.16), (a, .16)) for s in (-1, 1)]
            bolts('bolt', heads, .062, bolt_mat(), detail=1.4, **k)
    tip = surface('roof_spike', '#c6c3cf', rough=.4, metal=.6, edge=1, wear=.3, tone=.16, scratch=.4, dirt=.15, wheel=True, ink=.05)
    for i in range(5):
        p = o + V(-2.6 + i * 1.3, -2.86, top(2.75) - .02)
        d = V(0, -.20, 1).normalized()
        lathe('collar', [(-.02, .30), (.10, .28), (.13, .20)], strong(), origin=p, axis=d, seg=12, sharp=30, detail=1.3, **k)
        lathe('spike', [(.08, .21), (.16, .19), (1.02, .0001)], tip, origin=p, axis=d, seg=9, sharp=30, detail=1.4, **k)
    for y0, y1 in ((-3.12, -1.05), (-1.15, 1.15), (1.05, 3.12)):  # a striped edge over the gate
        a, b = V(3.60, y0, top(y0) - .10), V(3.60, y1, top(y1) - .10)
        beam('edge', o + a, o + b, .16, .34, hazard(wide=.70), up=(0, 0, 1), bevel=.04, detail=1.2, **k)


def build():
    walls_()
    gate_()
    roof_()
