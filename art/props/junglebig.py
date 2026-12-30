"""Buildings of the jungle: a tree house, an arch of bamboo and hibiscus for the finish, the watering can that feeds the waterfall, half a coconut as large as a gate, and the cup of the jungle for the square."""
from housekit import lantern
from junglekit import *

PICTURE, SHARP = 2560, True


def thatch():
    look = lambda g, b: g.mix(g.mul(g.smooth(.50, .62, g.noise(7, 4, .7, vec=g.stretched(3.4, 3.4, .25), offset=2)), .7), b, '#fff0a8')
    return surface('thatch', '#dda83e', rough=.95, edge=.5, edge_color='#fff4c0', wear=0, scratch=0, dirt=.05, tone=.26, shadow='#7a4a14', wheel=True, custom=look, ink=.05)


def planks():
    return surface('jungle_plank', '#b06a34', rough=.75, edge=.85, edge_color='#ffcf94', wear=0, scratch=.3, dirt=.15, tone=.24, shadow='#4a2410', wheel=True, ink=.05,
                   custom=lambda g, b: g.scale(b, g.add(.80, g.mul(g.noise(3, 4, .6, vec=g.stretched(.5, 3, 3)), .42))))


def skirt(o, z, r0, r1, high, node, n=22, seed=1):
    """A ring of straw that hangs down like a roof."""
    rnd = random.Random(seed)
    for i in range(n):
        a = math.tau * i / n
        out, side = V(math.cos(a), math.sin(a), 0), V(-math.sin(a), math.cos(a), 0)
        w0, w1 = math.pi * r0 / n * 1.25, math.pi * r1 / n * 1.35
        drop = high * rnd.uniform(.94, 1.12)
        a0, a1 = o + V(0, 0, z) + out * r0, o + V(0, 0, z - drop) + out * r1 * rnd.uniform(.97, 1.04)
        lift = V(0, 0, .05 * (i % 2)) + out * .05 * (i % 2)
        plate('straw', [a0 - side * w0 + lift, a0 + side * w0 + lift, a1 + side * w1 + lift, a1 + out * .02 - V(0, 0, .07) + lift, a1 - side * w1 + lift], thatch(), thick=.09, bevel=.02, direction=out + V(0, 0, .8), node=node)


def treehouse():
    """5.6 high; its door and the ladder look along +x."""
    n = 'treehouse'
    o, k, bark_, wood = spot(n), dict(node='treehouse'), bark_mat(), planks()
    lathe('trunk', smoothed([(-.1, 1.05), (.15, .78), (.7, .56), (1.6, .50), (2.6, .46), (4.6, .30), (4.7, .0001)], 3), bark_, origin=o, axis=(0, 0, 1), seg=20, sharp=180, squash=lambda t: 1 + .14 * math.sin(5 * t), **k)
    foliage(o, ((-1.0, 0, 4.5, 1.15), (-.7, 1.2, 4.0, .95), (-.7, -1.25, 4.1, .95), (.1, .75, 5.0, .85), (.0, -.7, 5.05, .85), (-1.5, .7, 3.6, .7)), n, 'bush', .48, ground=2.8)
    for y in (-1.2, -.72, -.24, .24, .72, 1.2):  # the deck
        box('board', (3.1, .44, .13), o + V(.35, y, 2.0 + .012 * (-1) ** round(y * 4)), wood, bevel=.035, **k)
    for s in (-1, 1):
        beam('strut', o + V(.2, s * .35, 1.0), o + V(1.5, s * 1.0, 1.92), .16, .16, wood, bevel=.03, **k)
        cane(o + V(1.85, s * 1.35, 1.9), o + V(1.85, s * 1.35, 2.85), .09, n)
        cane(o + V(.2, s * 1.38, 1.9), o + V(.2, s * 1.38, 2.85), .09, n)
        cane(o + V(.1, s * 1.40, 2.66), o + V(1.95, s * 1.40, 2.66), .065, n)
        lashing(o + V(1.85, s * 1.35, 2.66), (0, 0, 1), .09, n)
    cane(o + V(1.90, .55, 2.66), o + V(1.90, 1.45, 2.66), .065, n)
    cane(o + V(1.90, -1.45, 2.66), o + V(1.90, -.55, 2.66), .065, n)
    for i in range(9):  # the hut, boards around a ring
        a = math.radians(-160 + i * 40)
        if i == 4:
            continue
        box('wall', (.13, .60, 1.35), o + V(.35 + math.cos(a) * .86, math.sin(a) * .86, 2.72), wood, rot=(0, 0, math.degrees(a)), bevel=.04, **k)
    box('dark', (.30, .62, 1.2), o + V(1.0, 0, 2.66), black('hut_inside', '#1f120c'), bevel=.02, **k)
    for s in (-1, 1):
        box('jamb', (.18, .12, 1.36), o + V(1.17, s * .36, 2.72), bamboo_mat(), bevel=.03, **k)
    box('lintel', (.20, .92, .14), o + V(1.17, 0, 3.42), bamboo_mat(), bevel=.03, **k)
    skirt(o + V(.35, 0, 0), 3.82, .72, 1.42, .62, n, 22, 1)
    skirt(o + V(.35, 0, 0), 4.36, .10, .92, .68, n, 14, 2)
    lathe('knot', [(-.05, .15), (.10, .17), (.22, .08), (.42, .0001)], thatch(), origin=o + V(.35, 0, 4.32), axis=(0, 0, 1), seg=10, sharp=40, **k)
    lashing(o + V(.35, 0, 4.36), (0, 0, 1), .15, n, 2, .035)
    for s in (-1, 1):  # the ladder
        cane(o + V(2.62, s * .30, 0), o + V(1.98, s * .30, 2.25), .07, n)
    for i in range(5):
        t = (i + .7) / 5.6
        cane(o + V(2.62 - .64 * t, -.40, 2.25 * t), o + V(2.62 - .64 * t, .40, 2.25 * t), .05, n)
    lantern(frame(o + V(1.0, 1.35, 3.3), (0, 1, 0)), (0, 0, 0), n, .9)
    pebbles(o, [(math.cos(a) * r, math.sin(a) * r, q) for a, r, q in ((1.0, 1.05, .22), (2.2, 1.1, .28), (3.4, 1.0, .20), (4.4, 1.1, .24))], n)
    for i in range(6):
        rosette(o + V(math.cos(i + .3) * 1.1, math.sin(i + .3) * 1.1, 0), .66, n, 7, seed=i, turn=i)


def flower_arch():
    """Over the road at the finish: 8.6 wide, 5.2 high, +x is the way through."""
    n = 'flower_arch'
    o, k = spot(n), dict(node='flower_arch')
    for s in (-1, 1):
        for x, y, r in ((0, 4.15, .30), (.42, 4.42, .20), (-.40, 4.40, .20)):
            cane(o + V(x, s * y, -.1), o + V(x * .9, s * y * .985, 3.9 + r * 2), r, n)
        for z in (.55, 2.0, 3.5):
            lashing(o + V(0, s * 4.28, z), (0, 0, 1), .50, n, 4, .055)
        pebbles(o, [(.75, s * 4.2, .32), (-.75, s * 4.3, .28), (.3, s * 4.95, .24), (.35, s * 3.6, .20)], n, 3 + s)
        for i, (x, y) in enumerate(((.6, 3.8), (-.6, 3.85), (.65, 4.8), (-.6, 4.8))):
            rosette(o + V(x, s * y, 0), .85, n, 7, seed=i + s, turn=i)
    arc = [o + V(0, math.cos(a) * 4.2, 3.95 + math.sin(a) * 1.05) for a in (math.pi * i / 10 for i in range(11))]
    for d in (-.2, .2):
        arm('cane', [p + V(d, 0, 0) for p in arc], [.19] * 11, bamboo_mat(), n, steps=2, sides=10)
        for i in range(10):
            ring('joint', arc[i].lerp(arc[i + 1], .5) + V(d, 0, 0), arc[i + 1] - arc[i], .185, .04, bamboo_mat(), seg=12, sides=5, node=n)
    for i in range(1, 10):
        lashing(arc[i], arc[i + 1] - arc[i - 1], .36, n, 2, .05)
    rnd = random.Random(4)
    for i in range(30):  # leaves over the bamboo
        t = rnd.uniform(0, 10)
        a, b = arc[int(min(9, t))], arc[int(min(9, t)) + 1]
        p = a.lerp(b, t % 1)
        way = V(rnd.uniform(-1, 1), rnd.uniform(-.8, .8), rnd.uniform(-.1, 1))
        big_leaf(p, way, rnd.uniform(.7, 1.05), .42, n, GREENERY[i % 3], droop=.45, n=4)
    for i, t in enumerate((.02, .16, .32, .5, .68, .84, .98)):
        q = t * 10
        p = arc[int(min(9, q))].lerp(arc[int(min(9, q)) + 1], q - int(min(9, q)))
        for s in (-1, 1):
            hibiscus(frame(p + V(s * .42, 0, .05), V(s, 0, .35)), .62 if i % 2 else .50, n, *(('#ff2e74', '#ffa0bc') if i % 2 else ('#ffa012', '#ffe08a')))


def wateringcan():
    """Tilted, 5 long: its spout looks along +x and down, the origin is the hole of the spout's head."""
    n = 'wateringcan'
    o, k = spot(n, 3.4, turns=True), dict(node='wateringcan')
    paint_ = surface('can_yellow', '#f0b416', rough=.28, edge=.8, edge_color='#fff4b0', wear=.14, wear_color='#b8a890', scratch=.35, dirt=.12, tone=.16, shadow='#8a4a0c', wheel=True, ink=.05)
    m = Matrix.Translation(o) @ Matrix.Rotation(math.radians(26), 4, 'Y')
    p = lambda x, y, z: m @ V(x, y, z)
    axis = (m.to_3x3() @ V(0, 0, 1))
    lathe('can', [(-1.45, .0001), (-1.45, 1.22), (-1.36, 1.32), (-1.22, 1.30), (-1.16, 1.24), (.30, 1.14), (.36, 1.22), (.48, 1.22), (.52, 1.12), (.46, 1.02), (.20, 1.0), (.18, .0001)], paint_, origin=p(-3.3, 0, .1), axis=axis, seg=34, sharp=40, **k)
    ball('water', p(-3.3, 0, .32), .98, plain('can_water', '#3aa8f0', '#e0fbff', rough=.05, ink=0), (1, 1, .06), rot=(0, 26, 0), seg=(24, 6), **k)
    arm('spout', [p(-2.2, 0, -.95), p(-1.6, 0, -.55), p(-.9, 0, -.15), p(-.35, 0, .02)], [.36, .28, .24, .24], paint_, n, sides=14)
    lathe('rose', [(-.42, .23), (-.10, .52), (0, .56), (.06, .54), (.06, .0001)], paint_, origin=p(-.02, 0, .05), axis=(m.to_3x3() @ V(1, 0, .25)), seg=22, sharp=40, **k)
    tube('handle', [p(-4.35, 0, -.9), p(-5.15, 0, -.4), p(-4.95, 0, .75), p(-4.2, 0, .5)], .15, paint_, corner=.5, sides=10, **k)
    tube('handle', [p(-3.3, -1.1, .4), p(-3.3, -.95, 1.35), p(-3.3, .95, 1.35), p(-3.3, 1.1, .4)], .15, paint_, corner=.55, sides=10, **k)
    band = surface('can_band', '#ff7a2e', rough=.3, edge=.8, edge_color='#ffd8b0', wear=.1, scratch=.3, tone=.14, shadow='#8a2a0c', wheel=True, ink=.05)
    lathe('band', [(-.72, 1.225), (-.72, 1.262), (-.38, 1.243), (-.38, 1.20)], band, origin=p(-3.3, 0, .1), axis=axis, seg=34, sharp=40, **k)


def nutgate():
    """The road goes through half a coconut: 9.6 wide, 6.4 long, 5 high; +x is the way through."""
    from junglestunts import husk
    n = 'nutgate'
    o, k = spot(n), dict(node='nutgate')
    flesh = plain('gate_flesh', '#fff6dc', '#ffffff', rough=.5, shadow='#c8a878', ink=0)
    def rib(x, r, sink=.0):
        return [o + V(x, math.cos(a) * r * 1.0, max(-.05, math.sin(a) * r * .98 - sink)) for a in (math.pi * i / 26 for i in range(27))]
    outside = [(-3.2, 4.55), (-2.4, 4.95), (-1.2, 5.25), (0, 5.35), (1.2, 5.25), (2.4, 4.95), (3.2, 4.55)]
    loft('husk', [rib(x, r) for x, r in outside], husk('gate_husk'), caps=False, closed=False, bevel=0, sharp=180, detail=1.0, **k)
    loft('flesh', [list(reversed(rib(x, r - .62))) for x, r in outside], flesh, caps=False, closed=False, bevel=0, sharp=180, **k)
    for s in (-1, 1):
        x = 3.2 * s
        a, b, c = rib(x, 4.57), rib(x + .10 * s, 4.28), rib(x, 3.92)
        loft('rim', [a, b, c] if s > 0 else [c, b, a], flesh, caps=False, closed=False, bevel=0, sharp=60, **k)
        arc = rib(x + .02 * s, 4.60)
        tube('edge', arc, .10, plain('gate_edge', '#6a3818', '#c88a50', rough=.85), corner=0, sides=7, **k)
    for i, (x, y) in enumerate(((2.9, 4.9), (-2.9, 4.95), (0, 5.7), (1.6, 5.5), (-1.7, 5.5))):
        for s in (-1, 1):
            rosette(o + V(x, s * y, 0), 1.0, n, 7, seed=i, turn=i)
            if i < 3:
                pebbles(o, [(x * .8, s * (y + .55), .36)], n, i)
    for i, (x, y) in enumerate(((.3, .2), (-.9, -.6), (1.1, -.9), (-.2, 1.1))):  # leaves on top
        for j in range(5):
            a = j * 1.26 + i
            big_leaf(o + V(x, y, 5.18 - abs(y) * .12), (math.cos(a), math.sin(a), .45), 1.2, .55, n, GREENERY[(i + j) % 3], droop=.5, n=5)
    hibiscus(frame(o + V(3.15, .5, 5.0), V(1, 0, .3)), .62, n)
    hibiscus(frame(o + V(3.10, -.6, 4.85), V(1, -.1, .2)), .50, n, '#ffa012', '#ffe08a')


def cup_jungle():
    """A golden cup around which a snake winds, on a stone of the temple."""
    from junglebeasts import GREEN
    n = 'cup_jungle'
    o = spot(n)
    k = dict(node=n)
    shine = plain('cup_gold', '#ffc21c', '#fffbd0', rough=.18, metal=.4, shadow='#b8600a')
    box('stone', (1.5, 1.5, .34), o + V(0, 0, .17), surface('temple', '#c8b490', rough=.9, edge=.9, edge_color='#fff0d0', wear=0, scratch=.3, tone=.22, shadow='#5a4a38', wheel=True, ink=.05), bevel=.07, **k)
    lathe('cup', smoothed([(0, .46), (.10, .48), (.16, .30), (.42, .13), (.58, .16), (.74, .36), (1.02, .58), (1.42, .66), (1.62, .70), (1.68, .66), (1.60, .60), (1.0, .42), (.9, .0001)], 2), shine, origin=o + V(0, 0, .34), axis=(0, 0, 1), seg=30, sharp=50, **k)
    coil = [o + V(math.cos(a) * (.30 + .30 * min(1, i / 16)), math.sin(a) * (.30 + .30 * min(1, i / 16)), .48 + i * .062) for i, a in enumerate(q * .62 for q in range(25))]
    arm('snake', coil, [.05 + .07 * min(1, i / 10) for i in range(25)], plain('cup_snake', GREEN, '#d4ff8a', rough=.4, shadow='#1c5a20'), n, steps=2, sides=10)
    ball('head', coil[-1] + V(-.02, .06, .08), .17, plain('cup_snake', GREEN, '#d4ff8a'), (1.25, 1, .8), seg=(16, 10), **k)
    for s in (-1, 1):
        ball('eye', coil[-1] + V(.10, .06 + s * .085, .17), .045, plain('cup_eye', '#ffffff', '#ffffff'), seg=(8, 6), **k)
        ball('pupil', coil[-1] + V(.135, .06 + s * .085, .18), .022, black('cup_pupil', '#1c1208'), seg=(6, 5), **k)
    for i in range(3):
        hibiscus(frame(o + V(math.cos(i * 2.1) * .72, math.sin(i * 2.1) * .72, .40), V(math.cos(i * 2.1), math.sin(i * 2.1), .7)), .26, n, *(('#ff2e74', '#ffa0bc') if i else ('#ffa012', '#ffe08a')))


def build():
    for make in (treehouse, flower_arch, wateringcan, nutgate, cup_jungle):
        make()
