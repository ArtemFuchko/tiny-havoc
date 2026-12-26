"""The garage of the Pirate, built like a ship: overlapping boards, brass portholes, a sail for a roof."""
import paint
from garagekit import *
from ironkit import timber

PICTURE, SHARP = 2560, True
paint.LINES = .065


def oak(i=0):
    return timber('ship_oak%d' % i, ('#a0612e', '#8a4f26', '#b4713a')[i % 3], '#ffc888', wear=.05)


def spar():
    return timber('ship_spar', '#c07c38', '#ffdca4', wear=.06)


def shoe():
    return dark('ship_iron', '#565365', edge=.9, edge_color='#c4c1d8', wear=.2)


def rope_():
    """Twisted strands."""
    return surface('ship_rope', '#e0bd80', rough=.95, edge=.5, wear=0, tone=.2, scratch=0, dirt=.1, wheel=True, custom=lambda g, b: g.scale(b, g.add(.66, g.mul(g.smooth(.1, .5, g.abs(g.sub(g.math('FRACT', g.mul(g.add(g.add(g.split(g.pos)[0], g.split(g.pos)[1]), g.mul(g.split(g.pos)[2], 1.6)), 6.0)), .5))), .5))))


def clinker(o, node, n=7):
    """Boards that lie over each other like on a boat, each made of two with nails at the ends."""
    h = (H - .14) / n
    nails = bolt_mat()
    for s in (-1, 1):
        for i in range(n):
            z = .10 + i * h
            cut = (-.9, .5, 1.3, -.3)[(i + (s > 0)) % 4]
            for j, (x0, x1) in enumerate(((-L / 2 + .12, cut - .012), (cut + .012, L / 2 - .12))):
                y = s * (B / 2 - .10)
                hull('board', [o + V(x, y + s * a, z + b) for x in (x0, x1) for a, b in ((0, -.02), (.17, -.02), (.17, .03), (.08, h + .03), (0, h + .03))], oak(i * 2 + j + (s > 0)), bevel=.02, seg=1, node=node)
                bolts('nail', [(o + V(x, y + s * .15, z + h * .42), V(0, s, .25)) for x in (x0 + .14, x1 - .14)], .035, nails, detail=1.3, node=node)
    for i in range(n):
        hull('board', [o + V(-L / 2 + .10 - a, y, .10 + i * h + b) for y in (-B / 2 + .1, B / 2 - .1) for a, b in ((0, -.02), (.17, -.02), (.08, h + .03), (0, h + .03))], oak(i), bevel=.02, seg=1, detail=.6, node=node)


def wheel_(c, r, mat, node):
    """Steering wheel, seen from +x."""
    k = dict(node=node, detail=1.3)
    ring('wheel', c, (1, 0, 0), r * .74, r * .11, mat, seg=32, sides=9, **k)
    ring('band', c + V(r * .06, 0, 0), (1, 0, 0), r * .74, r * .055, gold('brass'), seg=32, sides=6, **k)
    lathe('hub', [(-.06, r * .26), (.10, r * .26), (.16, r * .18), (.22, r * .10), (.24, .0001)], gold('brass'), origin=c, axis=(1, 0, 0), seg=18, sharp=35, **k)
    for i in range(8):
        a = math.tau * i / 8
        d = V(0, math.cos(a), math.sin(a))
        lathe('spoke', [(r * .2, r * .075), (r * .45, r * .05), (r * .66, r * .075), (r * .86, r * .065), (r * .92, r * .05), (r * 1.0, r * .085), (r * 1.14, r * .07), (r * 1.18, .0001)], mat, origin=c, axis=d, seg=9, sharp=60, **k)


def ship_lantern(p, node):
    """Hangs on a bent iron, its fire shines by itself."""
    iron, brass_ = shoe(), gold('brass')
    tube('hook', [p + V(-.42, 0, .62), p + V(0, 0, .70), p + V(0, 0, .46)], .045, iron, corner=.16, sides=7, node=node)
    k = dict(origin=p, axis=(0, 0, 1), node=node, seg=12, sharp=35, detail=1.3)
    lathe('cap', [(.26, .27), (.30, .27), (.42, .12), (.48, .10), (.50, .0001)], brass_, **k)
    lathe('dish', [(-.34, .0001), (-.34, .20), (-.28, .26), (-.24, .26), (-.24, .0001)], brass_, **k)
    glow_ball(p + V(0, 0, .0), .20, '#fff3b0', node, rim='#ffae2e')
    for i in range(4):
        a = math.tau * i / 4 + .4
        cyl('rib', p + V(math.cos(a) * .22, math.sin(a) * .22, -.26), p + V(math.cos(a) * .22, math.sin(a) * .22, .28), .028, brass_, seg=6, bevel=0, node=node)


def walls_():
    node = 'pirate_walls'
    o = walls(node, oak(1), spar(), post=oak(2), foot=shoe(), skin=False, inner=oak(1), floor='#9a8c80')
    k = dict(node=node)
    clinker(o, node)
    for s in (-1, 1):
        y = s * (B / 2 + .10)
        beam('wale', o + V(-L / 2 - .02, y, 2.86), o + V(L / 2 + .02, y, 2.86), .24, .26, spar(), bevel=.04, **k)
        for x in (-1.45, .75):
            window(o, (x, s * (B / 2 + .06), 1.62), 1.32, 1.32, gold('brass'), node, s, round_=True)
    # A barrel with hoops, a coil of rope with an anchor in it, a box of balls
    c = o + V(1.95, -3.52, 0)
    staves = [(0, .36), (.10, .40), (.55, .49), (1.0, .40), (1.10, .36), (1.10, .31), (1.04, .30), (1.04, .0001)]
    lathe('keg', staves, timber('keg', '#b06a30', '#ffcf90', custom=lambda g, b: g.mix(g.mul(g.smooth(.40, .47, g.abs(g.sub(g.math('FRACT', g.mul(g.math('ARCTAN2', g.sub(g.split(g.pos)[1], c.y), g.sub(g.split(g.pos)[0], c.x)), 14 / math.tau)), .5))), .85), b, '#3a1c10')), origin=c, axis=(0, 0, 1), seg=28, sharp=40, detail=1.4, **k)
    for z, r in ((.16, .43), (.36, .475), (.74, .475), (.94, .43)):
        ring('hoop', c + V(0, 0, z), (0, 0, 1), r, .035, shoe(), seg=28, sides=6, **k)
    q = o + V(.35, -3.48, 0)
    for i in range(4):
        ring('coil', q + V(.02 * math.sin(i * 2), .02 * math.cos(i * 3), .09 + i * .15), (0, 0, 1), .46 - i * .035, .088, rope_(), seg=24, sides=8, detail=1.3, **k)
    tube('end', [q + V(.42, 0, .10), q + V(.72, -.10, .08), q + V(.86, .12, .08), q + V(1.0, .02, .08)], .07, rope_(), corner=.12, sides=8, **k)
    a = place(o + V(-1.0, -3.24, .02), (0, 0, 0)) @ place((0, 0, 0), (12, 0, 6))
    iron = shoe()
    cyl('shank', a @ V(0, -.18, .16), a @ V(0, .0, 1.42), .075, iron, seg=10, detail=1.3, **k)
    ring('eye', a @ V(0, .02, 1.54), (0, 1, 0), .13, .04, iron, seg=16, sides=7, detail=1.3, **k)
    cyl('stock', a @ V(-.36, -.02, 1.22), a @ V(.36, -.02, 1.22), .055, iron, seg=9, detail=1.3, **k)
    tube('arms', [a @ V(math.sin(t) * .56, -.18, .72 - math.cos(t) * .56) for t in (math.radians(d) for d in range(-72, 73, 18))], .08, iron, corner=.1, sides=9, detail=1.3, **k)
    for s in (-1, 1):
        t = math.radians(74 * s)
        hull('fluke', [a @ V(math.sin(t) * .56 + x, -.18 + y, .72 - math.cos(t) * .56 + z) for x, y, z in ((s * .15, 0, .22), (-s * .20, -.05, .04), (-s * .20, .05, .04), (s * .05, 0, -.14))], iron, bevel=.02, detail=1.3, **k)
    ship_lantern(o + V(L / 2 + .62, 2.62, 2.18), node)
    tuft(o + V(3.4, -3.25, 0), node, seed=1)
    tuft(o + V(2.75, -3.35, 0), node, .32, seed=3)
    tuft(o + V(3.5, 3.2, 0), node, seed=5)


def roof_():
    """A striped sail between two bent spars, laced with rope; a gable with the steering wheel, two masts."""
    o = spot('pirate_roof')
    k = dict(node='pirate_roof')
    cream, tan = [surface('sail' + c, c, rough=.9, edge=.5, edge_color='#ffffff', wear=0, scratch=.1, dirt=.14, tone=.16, wheel=True, ink=.05) for c in ('#f8ecd2', '#dfa564')]
    dip = lambda x: H + .62 + 1.25 * ((-x + 3.0) / 6.0) ** 2.0
    n, w = 7, 5.1 / 7
    xs = [3.05 - 6.25 * i / 12 for i in range(13)]
    for j in range(n):
        ys = [-2.55 + w * (j + t) for t in (0, .5, 1)]
        belly = lambda x, y: dip(x) - .16 * math.cos(y / 2.7 * math.pi / 2) * math.sin((3.05 - x) / 6.25 * math.pi) + (.012 if j % 2 else 0)
        loft('strip', [[o + V(x, y, belly(x, y)) for y in ys] + [o + V(x, y, belly(x, y) - .07) for y in reversed(ys)] for x in xs], tan if j % 2 else cream, sharp=60, **k)
    patch_ = surface('sail_patch', '#c8743c', rough=.9, edge=.7, edge_color='#ffe0b0', wear=0, tone=.2, wheel=True, ink=.05)
    m = frame(o + V(1.2, -1.35, dip(1.2) + .02), V(dip(1.0) - dip(1.4), 0, .4).normalized(), (1, .2, 0))
    flat_shape('patch', [(-.36, -.30), (.34, -.34), (.38, .30), (-.32, .34)], m, patch_, -.10, .035, bevel=.012, detail=1.3, **k)
    for i in range(8):  # stitches around it
        t = math.tau * i / 8
        p = m @ V(.04, math.cos(t) * .33, math.sin(t) * .30)
        d = (m.to_3x3() @ V(0, math.cos(t), math.sin(t))) * .09
        cyl('stitch', p - d, p + d, .018, cream, seg=5, bevel=0, detail=1.3, **k)
    wood = spar()
    for y in (-2.85, 2.85):
        tube('spar', [o + V(3.65, y, H + .55), o + V(1.0, y, H + .66), o + V(-1.6, y, H + 1.34), o + V(-3.5, y, H + 2.35)], .17, wood, corner=.8, sides=10, **k)
        for i in range(9):  # lacing
            x = 2.6 - i * .66
            z = dip(x) + .02
            ring('lace', o + V(x, y, z - .02), (1, .25, .15), .235, .04, rope_(), seg=14, sides=6, detail=1.2, **k)
    tube('yard', [o + V(-3.15, -3.35, H + 2.12), o + V(-3.15, 3.35, H + 2.12)], .17, wood, sides=10, **k)
    tube('yard', [o + V(3.15, -3.35, H + .52), o + V(3.15, 3.35, H + .52)], .17, wood, sides=10, **k)
    for y in (-2.85, 2.85):
        lathe('mast', [(-.55, .22), (2.75, .19), (2.80, .28), (2.92, .28), (2.98, .18), (3.12, .16), (3.2, .0001)], wood, origin=o + V(-3.15, y, H), axis=(0, 0, 1), seg=14, sharp=40, **k)
        for z in (1.98, 2.10, 2.22):
            ring('tie', o + V(-3.15, y, H + z), (0, 0, 1), .235, .045, rope_(), seg=14, sides=6, **k)
    flag = surface('pennant', '#d8301f', rough=.8, edge=.6, edge_color='#ffc0a0', wear=0, tone=.18, wheel=True, ink=.04)
    for y in (2.85,):
        cyl('pole', o + V(-3.15, y, H + 3.1), o + V(-3.15, y, H + 4.2), .05, wood, seg=8, **k)
        loft('flag', [[o + V(-3.15 + t * 1.15, y + .12 * math.sin(t * 6), H + 4.12 - t * .30), o + V(-3.15 + t * 1.15, y + .12 * math.sin(t * 6), H + 3.52 + t * .28), o + V(-3.15 + t * 1.15, y + .03 + .12 * math.sin(t * 6), H + 3.52 + t * .28), o + V(-3.15 + t * 1.15, y + .03 + .12 * math.sin(t * 6), H + 4.12 - t * .30)] for t in (i / 7 for i in range(8))], flag, sharp=60, detail=1.3, **k)
    # The gable: upright boards behind two rafters
    top = lambda y: H + 2.12 - abs(y) * .78
    for i in range(9):
        y0, y1 = -2.7 + i * .6, -2.7 + (i + 1) * .6 - .02
        hull('plank', [o + V(x, y, z) for x in (2.98, 3.12 + .02 * (i % 2)) for y, z in ((y0, H + .02), (y1, H + .02), (y0, top(y0) - .12), (y1, top(y1) - .12), ((y0 + y1) / 2, top((y0 + y1) / 2) - .12))], oak(i), bevel=.02, seg=1, **k)
    for s in (-1, 1):
        beam('rafter', o + V(3.28, s * 3.12, H - .02), o + V(3.28, -s * .16, H + 2.34), .30, .28, wood, bevel=.05, **k)
        beam('brace', o + V(3.26, s * 2.25, H + .10), o + V(3.26, s * 1.0, H + 1.20), .18, .18, wood, bevel=.035, **k)
    cyl('knot', o + V(3.10, 0, H + 2.14), o + V(3.50, 0, H + 2.14), .27, shoe(), seg=14, bevel=.04, detail=1.2, **k)
    box('tie', (.30, 5.9, .26), o + V(3.26, 0, H + .06), wood, bevel=.05, **k)
    wheel_(o + V(3.50, 0, H + .98), .74, timber('wheel_wood', '#8f4c22', '#ffc080', wear=.05), 'pirate_roof')
    box('under', (L - .1, B - .1, .12), o + V(0, 0, H + .02), oak(1), bevel=.02, detail=.4, **k)


def build():
    walls_()
    gate('pirate_gate', timber('ship_gate', '#8f5228', '#f6bc80', wear=.05), bar=spar())
    roof_()
