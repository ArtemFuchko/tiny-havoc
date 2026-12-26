"""Things that only the garage of the Rebel can have. +x is the front."""
import paint
from thingkit import *
from garagerebel import camp_lantern, log

PICTURE, SHARP = 2048, True
paint.LINES = .05


def campfire():
    o = spot('r_fire')
    wood, cut = surface('camp_log', '#7c4a24', rough=.85, edge=.6, edge_color='#d8a068', wear=0, tone=.3, scratch=.3, dirt=.3), surface('camp_cut', '#e0b070', rough=.8, edge=.4, wear=0, tone=.16)
    for i in range(10):
        a = math.tau * i / 10
        boulder(o + V(math.cos(a) * 1.25, math.sin(a) * 1.25, .20), .38 + .03 * math.sin(i * 2.3), 'r_fire', i)
    deck('ash', [(o.x + math.cos(t) * 1.1, o.y + math.sin(t) * 1.1) for t in (math.tau * i / 24 for i in range(24))], 0, .05, surface('ash', '#4a4048', rough=1, wear=0, scratch=0, tone=.3), bevel=.01, node='r_fire')
    for i in range(6):
        a = math.tau * i / 6 + .3
        d = V(math.cos(a), math.sin(a), 0)
        p, q = o + d * .98 + V(0, 0, .16), o + d * .10 + V(0, 0, .50)
        log(p, q, .16, 'r_fire', i, ends=(1, 0), seg=10)
    fire(o + V(0, 0, .22), 'r_fire', 1.25)


def tent():
    """Green tent, its way in looks along +x."""
    o = spot('r_tent')
    cloth, inner, wood = surface('r_canvas', '#5f8f2c', rough=.9, edge=.5, edge_color='#c8e88a', wear=0, scratch=.15, dirt=.2, tone=.18), surface('r_inner', '#26361a', rough=1, wear=0, scratch=0, tone=.2), dockwood()
    k = dict(node='r_tent')
    ridge = lambda x: 2.15 - .10 * math.cos(x / 1.7 * math.pi / 2)
    for s in (-1, 1):
        rows = []
        for i in range(9):
            x = -1.7 + 3.4 * i / 8
            rows.append([o + V(x, s * (.03 + 1.45 * v + .06 * math.sin(v * 5)), ridge(x) * (1 - v) ** 1.05 + .03) for v in (j / 8 for j in range(9))] + [o + V(x, s * (1.45 * v - .04), ridge(x) * (1 - v) ** 1.05 - .03) for v in (j / 8 for j in range(8, -1, -1))])
        loft('side', rows, cloth, sharp=75, **k)
        hull('flap', [o + V(x, s * y, z) for x, y, z in ((1.66, .05, 2.0), (1.76, .05, 2.0), (1.66, 1.4, .05), (1.76, 1.4, .05), (1.66, .62, .05), (1.95, .66, .05), (1.80, .40, 1.0))], cloth, bevel=.02, **k)
        for x in (-1.75, 1.75):
            tube('rope', [o + V(x, s * .75, 1.05), o + V(x * 1.25, s * 1.9, .05)], .025, twine(), sides=5, **k)
            cyl('peg', o + V(x * 1.25, s * 1.9, -.05), o + V(x * 1.30, s * 1.98, .28), .05, wood, seg=6, **k)
    hull('back', [o + V(x, y, z) for x in (-1.7, -1.64) for y, z in ((-1.42, .03), (1.42, .03), (0, 2.1))], cloth, bevel=.01, **k)
    hull('dark', [o + V(x, y, z) for x in (.6, .66) for y, z in ((-1.15, .03), (1.15, .03), (0, 1.7))], inner, bevel=0, **k)
    for x in (-1.72, 1.72):
        cyl('pole', o + V(x, 0, 0), o + V(x, 0, 2.35), .06, wood, seg=8, **k)
    woodcrate(o + V(2.05, 1.38, 0), .82, 'r_tent', 8, high=.8)
    camp_lantern(o + V(2.05, -1.45, .42), 'r_tent', hook=False)


def tower():
    """Watch tower with a red roof, 6 m high."""
    o = spot('r_tower')
    wood, red = dockwood(), surface('r_roof', '#d0302a', rough=.6, edge=.7, edge_color='#ffb8a8', wear=0, tone=.18, scratch=.15, dirt=.15, custom=lambda g, b: g.scale(b, g.sub(1, g.mul(g.smooth(.88, .95, g.math('FRACT', g.mul(g.split(g.pos)[2], 4))), .4))))
    k = dict(node='r_tower')
    for x in (-1, 1):
        for y in (-1, 1):
            beam('leg', o + V(x * 1.15, y * 1.15, 0), o + V(x * .85, y * .85, 3.0), .24, .24, wood, bevel=.03, **k)
            box('foot', (.5, .5, .24), o + V(x * 1.15, y * 1.15, .10), wood, bevel=.04, **k)
            cyl('post', o + V(x * .9, y * .9, 3.0), o + V(x * .9, y * .9, 4.75), .10, wood, seg=9, **k)
    for s in (-1, 1):
        beam('cross', o + V(-1.1, s * 1.1, .4), o + V(.9, s * .9, 2.6), .12, .12, wood, up=(0, 1, 0), bevel=.02, **k)
        beam('cross', o + V(1.1, s * 1.1, .4), o + V(-.9, s * .9, 2.6), .12, .12, wood, up=(0, 1, 0), bevel=.02, **k)
        beam('cross', o + V(-1.1 if s < 0 else -1.1, -1.1, .4), o + V(-.9, .9, 2.6), .12, .12, wood, up=(1, 0, 0), bevel=.02, **k)
        for z in (3.35, 3.75):
            box('rail', (2.3, .12, .26), o + V(0, s * 1.08, z), wood, bevel=.03, **k)
            box('rail', (.12, 2.3, .26), o + V(s * 1.08 if s < 0 or z > 0 else 0, 0, z), wood, bevel=.03, **k)
    for i in range(5):
        box('floor', (.46, 2.4, .14), o + V(-.96 + i * .48, 0, 3.05), wood, bevel=.03, **k)
    lathe('roof', [(4.65, .0001), (4.65, 1.85), (4.80, 1.80), (5.75, .16), (5.85, .0001)], red, origin=o, axis=(0, 0, 1), seg=4, sharp=25, xform=None, **k)
    cyl('pole', o + V(0, 0, 5.7), o + V(0, 0, 6.6), .05, wood, seg=8, **k)
    hull('flag', [o + V(x, y, z) for x in (-.02, .02) for y, z in ((0, 6.55), (0, 6.1), (.75, 6.32))], red, bevel=.01, **k)
    for y in (-.32, .32):
        beam('ladder', o + V(1.75, y, 0), o + V(1.05, y, 3.2), .10, .10, wood, bevel=.02, **k)
    for i in range(7):
        t = (i + .6) / 7.2
        cyl('rung', o + V(1.75 - .7 * t, -.32, 3.2 * t), o + V(1.75 - .7 * t, .32, 3.2 * t), .05, wood, seg=7, **k)


def kayak():
    """Red kayak on the grass with a paddle, 4 along y."""
    o = spot('r_kayak')
    red, dark_, yellow = surface('kayak', '#e0261e', rough=.25, edge=.6, edge_color='#ffb0a0', wear=.08, tone=.12, scratch=.25, dirt=.12), surface('kayak_dark', '#33303a', rough=.6, edge=.7, edge_color='#a0a0b0', wear=.05, tone=.15), surface('paddle', '#ffb81c', rough=.35, edge=.7, wear=.1, tone=.12, scratch=.2)
    rows = []
    for i in range(17):
        t = -1 + 2 * i / 16
        w, h = .62 * (1 - abs(t) ** 2.4) + .02, .50 * (1 - abs(t) ** 3.2) + .04
        lift_ = .30 + .42 * abs(t) ** 3
        rows.append([o + V(math.cos(a) * w, t * 2.05, lift_ + (math.sin(a) * h * (.48 if math.sin(a) > 0 else .62))) for a in (math.tau * j / 14 for j in range(14))])
    loft('hull', rows, red, sharp=70, node='r_kayak')
    lathe('seat', [(-.02, .40), (.10, .42), (.17, .37), (.14, .30), (-.02, .27), (-.03, .0001)], dark_, origin=o + V(0, 0, .50), axis=(0, 0, 1), seg=26, squash=lambda t: 1 + .55 * abs(math.sin(t)) ** 1.5, sharp=50, node='r_kayak')
    box('back', (.42, .12, .34), o + V(0, -.36, .72), dark_, rot=(-14, 0, 0), bevel=.045, node='r_kayak')
    for y in (-.92, .92):
        beam('strap', o + V(-.40, y, .47), o + V(.40, y, .47), .07, .05, yellow, up=(0, 0, 1), bevel=.015, node='r_kayak')
    for y in (-1.25, 1.25):
        cyl('hatch', o + V(0, y, .50), o + V(0, y, .57), .20, dark_, seg=18, bevel=.02, node='r_kayak')
    a, b = o + V(.55, -1.0, .75), o + V(-.15, 1.15, .95)
    cyl('shaft', a, b, .045, dark_, seg=9, node='r_kayak')
    for p, d in ((a, (a - b).normalized()), (b, (b - a).normalized())):
        ball('blade', p + d * .30, .34, yellow, (1.0, .48, .14), rot=(0, 0, math.degrees(math.atan2(d.y, d.x))), seg=(14, 8), node='r_kayak')


def hammock():
    """Between two posts, 4 along y."""
    o = spot('r_hammock')
    wood, rope = dockwood(), twine()
    cloth = surface('hammock', '#3a8fe0', rough=.9, edge=.4, wear=0, scratch=0, dirt=.08, tone=.12, custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.split(g.pos)[0], 2.6)), .5), b, '#f6f8ff'))
    k = dict(node='r_hammock')
    for s in (-1, 1):
        cyl('post', o + V(0, s * 2.0, -.05), o + V(0, s * 2.05, 2.4), .17, wood, seg=12, bevel=.03, **k)
        ring('knot', o + V(0, s * 2.02, 1.95), (0, 0, 1), .20, .05, rope, seg=14, sides=6, **k)
        for x in (-.55, -.2, .2, .55):
            tube('rope', [o + V(0, s * 1.88, 1.92), o + V(x, s * 1.25, 1.40)], .022, rope, sides=5, **k)
        cyl('bar', o + V(-.62, s * 1.25, 1.40), o + V(.62, s * 1.25, 1.40), .05, wood, seg=8, **k)
        tuft(o + V(.25, s * 2.0, 0), 'r_hammock', .34, s)
        tuft(o + V(-.2, s * 2.1, 0), 'r_hammock', .28, s + 2)
    sag = lambda x, y: 1.38 - .72 * (1 - (y / 1.25) ** 2) + .22 * (x / .6) ** 2 * (1 - (y / 1.25) ** 2)
    xs = [-.6 + 1.2 * i / 8 for i in range(9)]
    loft('cloth', [[o + V(x, y, sag(x, y)) for x in xs] + [o + V(x, y, sag(x, y) - .05) for x in reversed(xs)] for y in (-1.25 + 2.5 * i / 12 for i in range(13))], cloth, sharp=75, **k)


def crates_():
    """Boxes, a lantern and a canister."""
    o = spot('r_crates')
    wood, green = dockwood(), surface('canister', '#5a6a2c', rough=.5, metal=.2, edge=.8, edge_color='#d0d890', wear=.25, tone=.16, scratch=.4, dirt=.25)
    k = dict(node='r_crates')
    for x, y, z, s, t in ((-.4, .55, 0, 1.2, 4), (-.3, -.75, 0, 1.05, -8), (.75, .95, 0, .8, 12)):
        woodcrate(o + V(x, y, z), s, 'r_crates', t)
    camp_lantern(o + V(-.3, -.75, 1.45), 'r_crates', hook=False)
    m = place(o + V(.85, -.35, .55), (0, 0, 24))
    box('can', (.42, .85, 1.0), m @ V(0, 0, 0), green, rot=(0, 0, 24), bevel=.09, seg=3, **k)
    beam('mark', m @ V(.22, -.3, -.35), m @ V(.22, .3, .35), .08, .04, green, up=(1, 0, 0), bevel=.01, **k)
    beam('mark', m @ V(.22, .3, -.35), m @ V(.22, -.3, .35), .08, .04, green, up=(1, 0, 0), bevel=.01, **k)
    tube('grip', [m @ V(0, -.22, .5), m @ V(0, -.20, .68), m @ V(0, .20, .68), m @ V(0, .22, .5)], .05, green, corner=.06, sides=7, **k)
    cyl('cap', m @ V(0, -.34, .48), m @ V(0, -.40, .66), .09, green, seg=10, **k)


def build():
    for make in (campfire, tent, tower, kayak, hammock, crates_):
        make()
