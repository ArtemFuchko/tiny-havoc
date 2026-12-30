"""What makes a yard of the jungle town beautiful, first half: a torch, strings of flowers with lights, a rope bridge, a table of coconuts, an arch, drums. The rest is in `junglepark`."""
from festive import glow_ball, string
from garagekit import fire
from junglebig import planks, skirt, thatch
from junglekit import *
from junglestunts import husk

PICTURE, SHARP = 2048, True
PINK, ORANGE, VIOLET = ('#ff2e74', '#ffa0bc'), ('#ffa012', '#ffe08a'), ('#a24ae8', '#e4baff')


def white_meat():
    return surface('nut_meat', '#fff4e0', rough=.7, edge=.3, wear=0, scratch=0, dirt=0, tone=.1, shadow='#e0b890', wheel=True)


def half_nut(o, r, node, up=(0, 0, 1), filled=None):
    """Half a coconut that stands on its round side, open above; `filled`: the colour of what is in it."""
    k = dict(origin=o, axis=up, node=node, seg=20, sharp=60)
    lathe('husk', [(-r, .0001), (-r * .92, r * .42), (-r * .62, r * .80), (0, r)], husk(), **k)
    lathe('rim', [(-.001, r), (.0, r * .82), (-r * .2, r * .78)], white_meat(), **k)
    lathe('juice', [(-r * .16, .0001), (-r * .16, r * .80)], plain('juice' + (filled or 'white'), filled or '#fff4e0', '#ffffff', rough=.15, ink=0), **k)


def straw(p, long, node, color='#ff4a6a', lean=(.25, .1)):
    q = V(p) + V(lean[0], lean[1], 1).normalized() * long
    tube('straw', [p, q, q + V(.6, .1, .35).normalized() * long * .35], long * .055, plain('straw' + color, color, '#ffffff', rough=.3), corner=.06, sides=8, node=node)


def parasol(p, r, node, color='#ff5a8a', lean=(-.25, .15)):
    """A paper umbrella out of a drink."""
    up = V(lean[0], lean[1], 1).normalized()
    top = V(p) + up * r * 1.5
    cyl('stick', p, top, r * .05, planks(), seg=6, bevel=0, node=node)
    m = frame(top, up)
    for i in range(8):
        a, b = math.tau * i / 8, math.tau * (i + 1) / 8
        hull('paper', [m @ V(z, math.cos(t) * q, math.sin(t) * q) for t in (a, b) for z, q in ((0, .02), (-r * .42, r), (-r * .46, r), (-.03, .02))], plain('paper' + (color if i % 2 else 'white'), color if i % 2 else '#fff6e8', '#ffffff', rough=.7), bevel=0, node=node)


def torch():
    n = 'j_torch'
    o = spot(n)
    cane(o + V(0, 0, -.05), o + V(0, 0, 2.05), .10, n)
    for i in range(3):
        a = math.tau * i / 3
        cane(o + V(math.cos(a) * .34, math.sin(a) * .34, -.05), o + V(math.cos(a) * .08, math.sin(a) * .08, 1.0), .055, n)
    lashing(o + V(0, 0, .92), (0, 0, 1), .15, n, 3, .035)
    half_nut(o + V(0, 0, 2.38), .34, n)
    lashing(o + V(0, 0, 2.0), (0, 0, 1), .11, n, 2, .035)
    fire(o + V(0, 0, 2.30), n, .34)
    rosette(o + V(.26, .2, 0), .46, n, 6, seed=2)
    pebbles(o, [(.3, -.3, .15), (-.34, .22, .13)], n)


def lights():
    """Flowers that glow, on a liana between two posts, 4 m along y."""
    n = 'j_lights'
    o = spot(n)
    for s in (-1, 1):
        cane(o + V(0, s * 2.0, -.05), o + V(0, s * 2.0, 2.85), .13, n)
        lashing(o + V(0, s * 2.0, 2.55), (0, 0, 1), .13, n, 3, .035)
        rosette(o + V(0, s * 2.05, 0), .48, n, 7, seed=s + 3)
        big_leaf(o + V(0, s * 2.0, 2.80), (.3, s * .4, 1), .62, .30, n, GREENERY[1], n=4)
    way = [o + V(0, -1.95 + 3.9 * i / 16, 2.62 - .62 * math.sin(math.pi * i / 16)) for i in range(17)]
    tube('liana', way, .035, surface('liana', '#3f8a2e', rough=.8, edge=.6, edge_color='#a8e06a', wear=0, scratch=0, dirt=0, tone=.2, wheel=True), corner=0, sides=6, node=n)
    for i in range(7):
        d = (i + .5) / 7 * 16
        p = way[int(d)].lerp(way[int(d) + 1], d - int(d))
        color, light = (PINK, ORANGE, VIOLET)[i % 3]
        glow_ball(p - V(0, 0, .30), .135, light, n, rim=color, n=11, rows=7)
        for j in range(5):  # a bell of petals around every lamp
            a = math.tau * j / 5
            big_leaf(p - V(0, 0, .06), (math.cos(a), math.sin(a), -1.2), .34, .22, n, GREENERY[(i + j) % 3], droop=-.25, n=3, thick=.02)


def bridge():
    n = 'j_bridge'
    o, k, wood = spot(n), dict(node='j_bridge'), planks()
    rise = lambda x: .24 + .50 * math.cos(math.pi * x / 5.6)
    for i in range(14):
        x = (i - 6.5) * .37
        cane(o + V(x, -.95, rise(x)), o + V(x, .95, rise(x) + .02 * (-1) ** i), .15, n, cap=False)
    for s in (-1, 1):
        for x in (-2.35, 2.35):
            cane(o + V(x, s * 1.02, -.15), o + V(x, s * 1.02, 1.62), .14, n)
            lashing(o + V(x, s * 1.02, 1.26), (0, 0, 1), .14, n, 3, .035)
            pebbles(o, [(x * 1.06, s * 1.12, .24)], n, 5 + s)
        for high, r in ((1.25, .055), (.72, .04)):
            tube('rope', [o + V(x, s * 1.02, rise(x) * .8 + high - .42 * (1 - (x / 2.35) ** 2)) for x in [-2.35 + 4.7 * i / 12 for i in range(13)]], r, twine(), corner=0, sides=7, **k)
        for i in range(1, 8):
            x = -2.35 + 4.7 * i / 8
            z = rise(x)
            tube('knot', [o + V(x, s * 1.0, z), o + V(x, s * 1.02, z * .8 + 1.25 - .42 * (1 - (x / 2.35) ** 2))], .028, twine(), corner=0, sides=5, **k)
    hibiscus(frame(o + V(2.50, 1.06, 1.26), (1, .35, .25)), .34, n, *PINK)
    hibiscus(frame(o + V(2.50, -1.06, 1.26), (1, -.35, .25)), .34, n, *ORANGE)


def table():
    """A round table under a roof of straw, with drinks out of coconuts and four stumps."""
    n = 'j_table'
    o, k, wood = spot(n), dict(node='j_table'), planks()
    cane(o, o + V(0, 0, 3.0), .13, n)
    lathe('top', [(.86, .0001), (.86, .92), (.92, .98), (.98, .94), (.98, .0001)], wood, origin=o, axis=(0, 0, 1), seg=26, sharp=35, **k)
    lathe('foot', [(0, .0001), (0, .34), (.5, .17), (.86, .30), (.88, .0001)], bark_mat(), origin=o, axis=(0, 0, 1), seg=16, sharp=60, **k)
    skirt(o, 2.95, .22, 1.62, .78, n, 22, 5)
    skirt(o, 3.42, .06, .82, .62, n, 13, 6)
    lathe('knot', [(-.05, .12), (.12, .14), (.30, .0001)], thatch(), origin=o + V(0, 0, 3.36), axis=(0, 0, 1), seg=9, **k)
    for i, (a, color) in enumerate(((35, '#ff9a2a'), (155, '#ffd23a'), (275, '#ff5a7a'))):
        p = o + V(math.cos(math.radians(a)) * .58, math.sin(math.radians(a)) * .58, 1.16)
        half_nut(p, .19, n, filled=color)
        straw(p - V(0, 0, .02), .34, n, '#ffffff' if i % 2 else '#ff4a6a')
        if i != 1:
            parasol(p + V(.05, .05, 0), .16, n, ('#ff5a8a', '', '#3fa0ff')[i])
    for a in (0, 90, 180, 270):
        p = o + V(math.cos(math.radians(a + 45)) * 1.42, math.sin(math.radians(a + 45)) * 1.42, 0)
        lathe('stump', [(0, .0001), (0, .30), (.10, .26), (.48, .25), (.50, .0001)], bark_mat(), origin=p, axis=(0, 0, 1), seg=14, sharp=50, squash=lambda t: 1 + .06 * math.sin(5 * t), **k)
        lathe('ring', [(.50, .24), (.54, .20), (.55, .0001)], surface('stump_top', '#f0c88a', rough=.8, edge=.4, wear=0, scratch=.2, dirt=0, tone=.2, wheel=True), origin=p, axis=(0, 0, 1), seg=14, sharp=50, **k)


def arch():
    """Bamboo and hibiscus over the way, 4.4 m along y; the car fits under it."""
    n = 'j_arch'
    o = spot(n)
    for s in (-1, 1):
        for x, y, r in ((.16, 2.18, .16), (-.18, 2.22, .13)):
            cane(o + V(x, s * y, -.05), o + V(x, s * y, 2.75), r, n)
        for z in (.45, 2.3):
            lashing(o + V(0, s * 2.2, z), (0, 0, 1), .30, n, 3, .04)
        rosette(o + V(.12, s * 2.35, 0), .62, n, 8, seed=s + 2)
        pebbles(o, [(.40, s * 2.1, .18), (-.36, s * 2.4, .16)], n, 4 + s)
    arc = [o + V(0, math.cos(a) * 2.2, 2.68 + math.sin(a) * 1.05) for a in (math.pi * i / 8 for i in range(9))]
    for d in (-.17, .15):
        arm('cane', [p + V(d, 0, 0) for p in arc], [.13] * 9, bamboo_mat(), n, steps=2, sides=9)
    rnd = random.Random(8)
    for i in range(18):
        t = rnd.uniform(.2, 7.8)
        big_leaf(arc[int(t)].lerp(arc[int(t) + 1], t % 1), (rnd.uniform(-1, 1), rnd.uniform(-.8, .8), rnd.uniform(0, 1)), rnd.uniform(.5, .8), .32, n, GREENERY[i % 3], droop=.45, n=4)
    for i, q in enumerate((.2, 1.5, 2.8, 4.0, 5.2, 6.5, 7.8)):
        p = arc[int(q)].lerp(arc[int(q) + 1], q % 1)
        for s in (-1, 1):
            hibiscus(frame(p + V(s * .28, 0, .04), V(s, 0, .3)), .42 if i % 2 else .34, n, *(PINK, ORANGE, VIOLET)[i % 3])


def skin_drum(o, r, h, node, color, lean=(0, 0, 0)):
    """A drum: a painted barrel, a skin held by ropes that run up and down."""
    m = place(o, lean)
    up = m.to_3x3() @ V(0, 0, 1)
    zigzag = surface('drum' + color, color, rough=.6, edge=.7, edge_color='#ffe8b0', wear=0, scratch=.2, dirt=.1, tone=.2, wheel=True, ink=.05)
    lathe('barrel', smoothed([(0, r * .72), (h * .1, r * .74), (h * .45, r * .98), (h * .8, r * 1.0), (h, r * .98)], 2), zigzag, origin=o, axis=up, seg=22, sharp=180, node=node)
    lathe('skin', [(h - .02, r * 1.03), (h + .05, r * 1.0), (h + .07, r * .9), (h + .075, .0001)], surface('drum_skin', '#fbe4b8', rough=.7, edge=.4, wear=0, scratch=.2, dirt=.1, tone=.14, wheel=True), origin=o, axis=up, seg=22, sharp=60, node=node)
    ring('hoop', m @ V(0, 0, h - .04), up, r * 1.03, .05, twine(), seg=22, sides=7, node=node)
    ring('hoop', m @ V(0, 0, h * .12), up, r * .78, .04, twine(), seg=22, sides=7, node=node)
    count = 9
    for i in range(count):
        for d in (-1, 1):
            a, b = math.tau * i / count, math.tau * (i + d * .5) / count
            tube('cord', [m @ V(math.cos(a) * r * 1.05, math.sin(a) * r * 1.05, h - .06), m @ V(math.cos((a + b) / 2) * r * 1.04, math.sin((a + b) / 2) * r * 1.04, h * .5), m @ V(math.cos(b) * r * .82, math.sin(b) * r * .82, h * .14)], .02, twine(), corner=0, sides=5, node=node)


def drums():
    n = 'j_drums'
    o = spot(n)
    skin_drum(o + V(.05, .75, 0), .52, 1.25, n, '#d8452e')
    skin_drum(o + V(.15, -.55, 0), .62, .95, n, '#2f8fb8')
    skin_drum(o + V(-.75, .10, 0), .42, 1.65, n, '#e8a52c')
    for a, b in (((-.05, -.85, 1.06), (.55, -.20, 1.08)), ((.35, -.95, 1.07), (.05, -.15, 1.12))):
        cyl('stick', o + V(*a), o + V(*b), .035, planks(), seg=8, bevel=.01, node=n)
        ball('head', o + V(*b), .09, plain('drum_felt', '#fff0d8', '#ffffff', rough=.9), seg=(10, 7), node=n)
    for x, y, r in ((.55, .35, .5), (-.3, -1.05, .42), (-.9, .75, .46)):
        rosette(o + V(x, y, 0), r, n, 6, seed=int(x * 10) + 11)


def build():
    for make in (torch, lights, bridge, table, arch, drums):
        make()
