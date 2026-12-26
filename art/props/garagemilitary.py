"""The garage of the Military: camouflaged sheets between steel ribs, sandbags, a dish and an aerial on the roof."""
import paint
from garagekit import *
from ironkit import hazard, sheet, timber

PICTURE, SHARP = 2560, True
paint.LINES = .065


def camo(g, base):
    """Hard-edged spots of four colours."""
    a = g.noise(.62, 1.5, .5, offset=3)
    base = g.mix(g.smooth(.50, .506, a), base, '#9a9a42')
    base = g.mix(g.smooth(.55, .556, g.noise(.70, 1.5, .5, offset=11)), base, '#3f5f28')
    return g.mix(g.smooth(.61, .616, g.noise(.85, 1.5, .5, offset=23)), base, '#8a6236')


def army(i=0):
    return surface('army%d' % (i % 2), ('#6d8a3c', '#627e36')[i % 2], rough=.65, edge=.8, edge_color='#e4e8a4', wear=.22, wear_color='#b4a878', wear_metal=0, tone=.14, scratch=.5, dirt=.22, wheel=True, custom=camo)


def olive():
    return surface('olive', '#55702c', rough=.55, edge=.9, edge_color='#d8e29a', wear=.25, wear_color='#b4a878', tone=.16, scratch=.5, dirt=.2, wheel=True)


def grey():
    return steel('army_steel', '#8f9199', rust=.12, wear=.3, edge=.95, wheel=True)


def sack(p, turn, node, i=0, size=(.98, .60, .40)):
    """Full bag with a seam and tied corners, lies on what is under it."""
    cloth = surface('sack', '#dcc394', rough=.95, edge=.6, edge_color='#fff4d8', wear=0, tone=.20, scratch=.1, dirt=.22, wheel=True, ink=.055, custom=lambda g, b: g.scale(b, g.add(.88, g.mul(g.noise(9, 1, .5, offset=2), .24))))
    x, y, z = (s / 2 for s in size)
    m = place(p, (0, 0, turn))
    fat = lambda u, v: (1 - abs(u) ** 3.2) ** .5 * (1 - abs(v) ** 3.2) ** .5
    n, q = 8, 6
    us, vs = [-1 + 2 * a / n for a in range(n + 1)], [-1 + 2 * b / q for b in range(q + 1)]
    pt = lambda u, v, s: m @ V(u * x * (1 - .10 * v * v), v * y * (1 - .12 * u * u), z + s * z * (.10 + .90 * fat(u, v)) * (1 + .05 * math.sin(u * 4 + i)))
    loft('sack', [[pt(u, v, 1) for v in vs] + [pt(u, v, -1) for v in reversed(vs)] for u in us], cloth, sharp=70, detail=1.1, node=node)


def walls_():
    node = 'military_walls'
    frame_ = hazard('army_hazard', '#e8a024', wide=.62)
    o = walls(node, army(1), frame_, post=grey(), post_size=.42, foot=frame_, skin=False, inner=olive(), floor='#83807a')
    k = dict(node=node)
    for s in (-1, 1):
        y = B / 2 - .06
        for i, (x0, x1) in enumerate(((-3.0, -1.02), (-1.14, 1.14), (1.02, 3.0))):
            a, b = V(x0, s * (y + .05 * (i % 2)), 0), V(x1, s * (y + .05 * (i % 2)), 0)
            sheet(o, *((a, b) if s < 0 else (b, a)), .14, H + .02, army(i), i + s, wave=.42, deep=.06, **k)
        for x in (-1.08, 1.08):
            box('rib', (.26, .18, H - .08), o + V(x, s * (y + .12), H / 2 + .04), grey(), bevel=.04, **k)
            bolts('bolt', [(o + V(x, s * (y + .21), z), (0, s, 0)) for z in (2.7, 2.0, 1.2, .4)], .055, bolt_mat(), detail=1.4, **k)
        box('belt', (L - .4, .18, .22), o + V(0, s * (y + .10), 2.86), grey(), bevel=.04, **k)
        window(o, (0, s * (B / 2 + .06), 1.70), 1.42, .96, grey(), node, s)
        # Star
        star = [(math.cos(math.pi * i / 5 + math.pi / 2) * (.46 if i % 2 == 0 else .19), math.sin(math.pi * i / 5 + math.pi / 2) * (.46 if i % 2 == 0 else .19)) for i in range(10)]
        flat_shape('star', star, frame(o + V(2.05, s * (B / 2 + .03), 1.72), (0, s, 0)), surface('army_white', '#f4f0de', rough=.6, edge=.5, wear=.25, wear_color='#7c8c4a', wear_metal=0, tone=.12, scratch=.5, wheel=True), -.02, .07, bevel=.018, detail=1.3, **k)
    for i in range(3):
        sheet(o, V(-L / 2 + .04, 2.75 - i * 1.84, 0), V(-L / 2 + .04, .92 - i * 1.84, 0), .13, H, army(i), i, detail=.6, **k)
    for i, (x, y, z, t) in enumerate(((3.05, -3.52, .02, 5), (2.05, -3.56, .02, -4), (1.05, -3.52, .02, 6), (2.55, -3.54, .38, -3), (1.55, -3.54, .38, 4), (2.05, -3.55, .74, 2), (3.30, 3.42, .02, 8), (2.30, 3.48, .02, -5), (2.80, 3.45, .38, 3))):
        sack(o + V(x, y, z), t, node, i)
    # A crate with a stencil, a box of olive iron
    wood = timber('army_crate', '#b8843e', '#ffe0a4', wear=.05)
    c = o + V(-2.15, -3.56, 0)
    box('crate', (1.16, 1.0, .92), c + V(0, 0, .47), wood, bevel=.03, **k)
    for x in (-.50, .50):
        for s in (-1, 1):
            box('batten', (.17, .10, .98), c + V(x, s * .52, .49), wood, bevel=.03, seg=1, **k)
    for z in (.12, .86):
        for s in (-1, 1):
            box('batten', (.86, .09, .16), c + V(0, s * .52, z), wood, bevel=.03, seg=1, **k)
    beam('batten', c + V(-.42, -.52, .16), c + V(.42, -.52, .80), .15, .08, wood, bevel=.025, **k)
    q = o + V(-.85, -3.46, 0)
    box('case', (.98, .56, .50), q + V(0, 0, .28), olive(), bevel=.05, detail=1.2, **k)
    box('lid', (1.04, .62, .16), q + V(0, 0, .58), olive(), bevel=.045, detail=1.2, **k)
    for x in (-.28, .28):
        box('latch', (.11, .06, .20), q + V(x, -.31, .50), grey(), bevel=.02, seg=1, detail=1.4, **k)
    tuft(o + V(.20, -3.35, 0), node, .36, seed=2)
    tuft(o + V(3.7, -3.0, 0), node, .34, seed=5)


def roof_():
    node = 'military_roof'
    o, top = arched(node, olive(), rise=1.45, over=.25, power=1.0)
    k = dict(node=node)
    n, half = 16, B / 2 + .27
    ribs = (-3.45, -1.16, 1.16, 3.45)
    for x0, x1, i in ((-3.36, -1.12, 0), (-1.12, 1.12, 1), (1.12, 3.36, 2)):  # sheets that lie over each other
        ys = [-half + 2 * half * j / n for j in range(n + 1)]
        loft('sheet', [[o + V(x0, y, top(y * .985) + .02) for y in ys] + [o + V(x0, y, top(y * .985) - .06) for y in reversed(ys)], [o + V(x1, y, top(y * .985) + .06) for y in ys] + [o + V(x1, y, top(y * .985) - .06) for y in reversed(ys)]], army(i), bevel=.02, sharp=45, **k)
    for x in ribs:
        loft('rib', [[o + V(x + d, y, top(y * .985) + e) for d, e in ((-.17, -.24), (-.17, .10), (-.12, .15), (.12, .15), (.17, .10), (.17, -.24))] for y in (-half - .03 + 2 * (half + .03) * i / n for i in range(n + 1))], grey(), bevel=.015, sharp=40, **k)
        for i in range(7):
            y = -2.7 + i * .9
            d = V(0, -(top(y + .1) - top(y - .1)) / .2, 1).normalized()
            bolts('bolt', [(o + V(x, y, top(y * .985) + .15), d)], .055, bolt_mat(), detail=1.4, **k)
    # The dish on its leg, turned to the street
    c = o + V(-1.95, .10, top(0))
    box('mount', (1.0, 1.0, .26), c + V(0, 0, .12), grey(), bevel=.05, **k)
    bolts('bolt', [(c + V(a, b, .25), (0, 0, 1)) for a in (-.36, .36) for b in (-.36, .36)], .055, bolt_mat(), detail=1.4, **k)
    lathe('mast', [(.2, .22), (.42, .20), (.46, .12), (.95, .11), (.98, .20), (1.10, .20), (1.12, .0001)], olive(), origin=c, axis=(0, 0, 1), seg=14, sharp=35, **k)
    m = place(c + V(.16, -.04, 1.42), (0, -34, -36))
    dish = surface('dish', '#eceee6', rough=.4, edge=.8, wear=.2, tone=.12, scratch=.4, dirt=.15, wheel=True, custom=lambda g, b: b)
    rings = ((.03, 0), (.35, 0), (.70, 0), (1.0, 0), (1.06, .02), (1.06, -.05), (.98, -.10), (.70, -.10), (.35, -.10), (.03, -.10))
    loft('dish', [[m @ V(.55 * (r / .95) ** 2 - .2 + d, math.cos(t) * r, math.sin(t) * r) for t in (math.tau * i / 26 for i in range(26))] for r, d in rings], dish, sharp=45, detail=1.2, **k)
    for i in range(3):
        a = math.tau * i / 3 + .5
        cyl('arm', m @ V(.18, math.cos(a) * .74, math.sin(a) * .74), m @ V(.86, 0, 0), .03, grey(), seg=6, bevel=0, **k)
    ball('head', m @ V(.88, 0, 0), .13, surface('army_red', '#e0341f', rough=.35, edge=.6, wear=.1, tone=.12), seg=(12, 9), detail=1.4, **k)
    # An aerial with a warning light
    p = o + V(-2.75, -1.35, top(1.35))
    lathe('aerial', [(-.1, .16), (.14, .15), (.18, .07), (1.1, .055), (1.12, .10), (1.20, .10), (1.22, .04), (2.35, .03)], grey(), origin=p, axis=(0, 0, 1), seg=10, sharp=35, **k)
    for z, w in ((1.55, .42), (1.85, .30), (2.10, .20)):
        cyl('rung', p + V(0, -w, z), p + V(0, w, z), .024, grey(), seg=6, bevel=0, **k)
    glow_ball(p + V(0, 0, 2.42), .10, '#ff8a7a', node, rim='#ff2a1a')
    # A hatch in front and lamps over the gate
    for s in (-1, 1):
        q = o + V(3.66, s * 1.15, H + .52)
        box('lamp', (.26, .56, .40), q, olive(), bevel=.05, **k)
        lamp('light', [q + V(.145, a, b) for a, b in ((-.20, -.12), (.20, -.12), (.20, .12), (-.20, .12))], '#fffbe0', '#ffd45a', out=(1, 0, 0), node=node)
        for a in (-.1, .1):
            box('bar', (.05, .035, .34), q + V(.17, a, 0), grey(), bevel=.01, seg=1, detail=1.3, **k)


def build():
    walls_()
    gate('military_gate', steel('army_slat', '#6c6f78', rust=.08, wear=.25, edge=.95, wheel=True), bar=hazard('army_hazard', '#e8a024'))
    roof_()
