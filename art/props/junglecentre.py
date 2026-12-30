"""What grows in the middle of the jungle town with every medal: a flower in a cracked pot, metre by metre; its bud opens in the end. Ladybirds come to look."""
from junglekit import *

PICTURE, SHARP = 2560, True


def pot():
    """Terracotta, 2.1 high, as large as a car: this jungle was a flower bed once. The stem grows out at 1.95."""
    n = 'bloom_pot'
    o, k = spot(n), dict(node='bloom_pot')
    clay = surface('terracotta', '#d9713a', rough=.85, edge=.9, edge_color='#ffc89a', wear=0, scratch=.3, dirt=.2, tone=.26, shadow='#7a2f14', wheel=True, ink=.055,
                   custom=lambda g, b: g.mix(g.mul(g.smooth(.55, .66, g.noise(1.3, 5, .62, offset=8)), .4), b, '#f4a878'))
    lathe('step', [(0, .0001), (0, 3.3), (.16, 3.35), (.22, 3.2), (.22, .0001)], surface('temple_stone', '#b9ab98', rough=.9, edge=.9, edge_color='#fff4dc', wear=0, scratch=.3, dirt=.15, tone=.24, shadow='#5a4a48', wheel=True, ink=.05), origin=o, axis=(0, 0, 1), seg=40, sharp=35, **k)
    lathe('pot', [(.22, .0001), (.22, 1.45), (.30, 1.52), (1.45, 2.02), (1.50, 2.24), (2.02, 2.34), (2.12, 2.28), (2.12, 2.06), (1.86, 1.98), (1.86, .0001)], clay, origin=o, axis=(0, 0, 1), seg=40, sharp=35, **k)
    earth = plain('bloom_earth', '#5a3418', '#a8703a', rough=.95, shadow='#241006')
    lathe('earth', smoothed([(1.86, 1.99), (1.98, 1.5), (2.10, .7), (2.14, .0001)], 3), earth, origin=o, axis=(0, 0, 1), seg=30, sharp=180, **k)
    crack = plain('pot_crack', '#5a2412', '#8a4422', rough=.95, ink=0)
    for a, line in ((.5, ((1.95, 0), (1.62, .10), (1.40, -.04), (1.05, .08), (.80, .0))), (-2.2, ((1.42, 0), (1.12, .10), (.90, -.02), (.62, .06)))):
        tube('crack', [o + V(math.cos(a + d) * r, math.sin(a + d) * r, z) for z, d in line for r in [1.52 + (z - .30) / 1.15 * .5 + .01 if z < 1.48 else 2.30]], .028, crack, corner=0, sides=5, **k)
    # A wooden label with a flower painted on it
    m = place(o + V(1.35, -1.15, 2.05), (0, 0, -40))
    wood = surface('label_wood', '#c98a48', rough=.8, edge=.8, edge_color='#ffdca8', wear=0, scratch=.3, dirt=.1, tone=.2, wheel=True)
    box('stick', (.12, .16, 1.3), m @ V(0, 0, .35), wood, rot=(0, -6, -40), bevel=.03, **k)
    box('label', (.12, 1.15, .74), m @ V(.09, 0, .92), wood, rot=(0, -6, -40), bevel=.05, **k)
    hibiscus(frame(m @ V(.16, 0, .92), m.to_3x3() @ V(1, 0, .1)), .30, n)
    for i in range(7):
        a = math.tau * i / 7 + .4
        rosette(o + V(math.cos(a) * 2.75, math.sin(a) * 2.75, .2), .72, n, 7, seed=i, turn=a)
        if i % 2:
            hibiscus(frame(o + V(math.cos(a) * 2.8, math.sin(a) * 2.8, .72), (math.cos(a), math.sin(a), .5)), .36, n, *(('#ff2e74', '#ffa0bc') if i % 4 == 1 else ('#ffa012', '#ffe08a')))
    for a in (.0, 2.1, 4.2):
        rosette(o + V(math.cos(a) * 1.3, math.sin(a) * 1.3, 2.0), .6, n, 6, seed=20 + int(a))


def stalk():
    return surface('bloom_stalk', '#4fb02e', rough=.5, edge=.7, edge_color='#d4ff8a', wear=0, scratch=0, dirt=0, tone=.24, shadow='#1a5a18', wheel=True, ink=.05, custom=lambda g, b: g.mix(g.smooth(.52, .62, g.noise(2.4, 3, .6, vec=g.stretched(3, 3, .3), offset=4)), b, '#86d048'))


def stem():
    """1.5 m of the stem with two leaves; the next one stands on it, turned."""
    n = 'bloom_stem'
    o = spot(n)
    arm('stem', [o + V(0, 0, -.08), o + V(.07, 0, .5), o + V(-.05, .03, 1.05), o + V(0, 0, 1.58)], [.40, .33, .32, .37], stalk(), n, steps=3, sides=16)
    ring('knot', o + V(0, 0, .02), (0, 0, 1), .36, .10, stalk(), seg=18, sides=7, node=n)
    for s, z, long in ((1, .10, 2.7), (-1, .55, 2.1)):
        big_leaf(o + V(0, s * .22, z), (.25 * s, s, .75), long, long * .40, n, GREENERY[1 if s > 0 else 2], droop=.42, thick=.06, n=8)


def petals_(o, count, long, wide, up, z, node, color, light, droop=.30, thick=.06, turn=0.0):
    mat = surface('bloom_petal' + color, color, rough=.45, edge=.6, edge_color=light, wear=0, scratch=0, dirt=0, tone=.18, shade=.45, shadow='#8a1040', wheel=True, ink=.035)
    for i in range(count):
        a = math.tau * i / count + turn
        way = V(math.cos(a), math.sin(a), up).normalized()
        side = way.cross(V(0, 0, 1)).normalized()
        top = side.cross(way)
        rows = []
        for j in range(8):
            t = j / 7
            w = wide * .5 * max(.05, math.sin(math.pi * min(1, .12 + t * .84)) ** .7)
            c = o + V(0, 0, z) + way * (long * t + .25) + top * long * (.20 * math.sin(t * 2.4) - droop * t * t)
            front = [c + side * w * s + top * (.22 * w * abs(s) ** 1.6 + .05 * math.sin(s * 6 + j)) for s in (-1, -.5, 0, .5, 1)]
            rows.append(front + [q - top * thick for q in reversed(front)])
        loft('petal', rows, mat, bevel=0, sharp=60, node=node, detail=1.1)


def bud():
    n = 'bloom_bud'
    o = spot(n)
    lathe('bud', smoothed([(-.05, .34), (.35, .80), (1.0, .95), (1.7, .62), (2.25, .20), (2.45, .0001)], 3), surface('bloom_petal#ff4f9a', '#ff4f9a', rough=.45, edge=.6, edge_color='#ffc4de', wear=0, tone=.2, shadow='#8a1040', wheel=True, ink=.04,
          custom=lambda g, b: g.mix(g.smooth(.40, .75, g.math('FRACT', g.add(g.mul(g.math('ARCTAN2', g.add(g.split(g.pos)[1], -o.y), g.add(g.split(g.pos)[0], -o.x)), .9549), g.mul(g.split(g.pos)[2], .45)))), b, '#d01a68')), origin=o, axis=(0, 0, 1), seg=26, sharp=180, node=n)
    for i in range(6):
        a = math.tau * i / 6
        big_leaf(o + V(math.cos(a) * .30, math.sin(a) * .30, -.02), (math.cos(a) * .75, math.sin(a) * .75, 1), 1.35, .74, n, GREENERY[i % 3], droop=-.28, thick=.05, n=6)


def bloom():
    """7 m from tip to tip; it smiles."""
    n = 'bloom_head'
    o, k = spot(n), dict(node='bloom_head')
    for i in range(7):
        a = math.tau * i / 7 + .2
        big_leaf(o + V(math.cos(a) * .3, math.sin(a) * .3, -.05), (math.cos(a), math.sin(a), .12), 1.9, .95, n, GREENERY[i % 3], droop=.35, thick=.05, n=6)
    petals_(o, 9, 2.75, 1.85, .30, .22, n, '#ff4f9a', '#ffc4de', turn=.1)
    petals_(o, 7, 1.95, 1.45, .85, .42, n, '#ff86bc', '#ffe0ee', droop=.38, turn=.3)
    yellow = surface('bloom_heart', '#ffc21c', rough=.8, edge=.6, edge_color='#fff4a0', wear=0, tone=.24, shadow='#c8641a', wheel=True, custom=lambda g, b: g.mix(g.inv(g.smooth(.10, .30, g.voronoi(5.5))), b, '#ffe87a'))
    ball('heart', o + V(0, 0, .95), .95, yellow, (1, 1, .72), seg=(28, 16), **k)
    # Its face looks to the camera of the town, along +x and up
    m = place(o + V(0, 0, .95), (0, -38, 0))
    dark_ = plain('bloom_eye', '#2a1420', '#8a6a7a', rough=.1, ink=0)
    for s in (-1, 1):
        ball('eye', m @ V(.86, s * .27, .10), .13, dark_, (.6, .85, 1.25), rot=(0, -38, 0), seg=(14, 9), **k)
        ball('gleam', m @ V(.95, s * .27 + .04, .17), .04, plain('bloom_gleam', '#ffffff', '#ffffff', ink=0), seg=(8, 5), **k)
        ball('cheek', m @ V(.80, s * .50, -.12), .11, plain('bloom_cheek', '#ff8a5a', '#ffc0a0', ink=0), (.4, 1.2, .8), rot=(0, -38, 0), seg=(10, 6), **k)
    tube('smile', [m @ V(.90, -.24, -.10), m @ V(.95, 0, -.27), m @ V(.90, .24, -.10)], .045, dark_, corner=.18, sides=8, **k)


def ladybird():
    """1.1 long, walks along +x; the origin is under its belly."""
    n = 'ladybird'
    o, k = spot(n), dict(node='ladybird')
    red, dark_ = plain('bird_red', '#e8261c', '#ff9a80', rough=.2, shadow='#8a0c14'), plain('bird_dark', '#241a26', '#7a6a80', rough=.4)
    ball('belly', o + V(0, 0, .20), .44, dark_, (1.1, .95, .35), seg=(16, 8), **k)
    for s in (-1, 1):
        rim = [V(math.cos(a) * .52 - .04, math.sin(a) * .47, 0) for a in (math.pi * i / 14 for i in range(15))]
        rows = [[o + V(-.04 + (p.x + .04) * q, s * (p.y * q + .012), .18 + z) for p in rim] for q, z in ((1, .0), (.96, .14), (.80, .30), (.52, .42), (.2, .47), (.01, .48))]
        loft('wing', rows, red, caps=False, closed=False, bevel=0, sharp=180, **k)
        for x, y, z, r in ((.20, .20, .555, .10), (-.18, .25, .54, .11), (-.38, .12, .46, .08), (.02, .38, .40, .075)):
            ball('dot', o + V(x, s * y, z), r, dark_, (1, 1, .4), rot=(s * -28, 0, 0), seg=(10, 6), **k)
        for x in (-.28, .02, .30):
            tube('leg', [o + V(x, s * .36, .20), o + V(x * 1.25, s * .58, .18), o + V(x * 1.4, s * .66, .0)], .035, dark_, corner=.04, sides=6, **k)
        ball('eye', o + V(.62, s * .13, .36), .085, plain('penguin_white', '#ffffff', '#ffffff', rough=.12, ink=0), seg=(10, 7), **k)
        ball('pupil', o + V(.69, s * .13, .37), .045, dark_, seg=(8, 6), **k)
        tube('feeler', [o + V(.55, s * .10, .48), o + V(.70, s * .20, .72)], .02, dark_, corner=0, sides=5, **k)
        ball('knob', o + V(.70, s * .20, .74), .045, dark_, seg=(8, 6), **k)
    ball('head', o + V(.52, 0, .30), .24, dark_, (.9, 1.15, .9), seg=(16, 10), **k)


def build():
    for make in (pot, stem, bud, bloom, ladybird):
        make()
