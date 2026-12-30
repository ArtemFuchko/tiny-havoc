"""The golden raccoon of the Yard, a cheerful mechanic 2.6 m high, +x is the front. In pieces like the penguin; `PLACES` says where they sit on the body (`src/secret/builds` has the same numbers).
He races on a rolling tyre. His footprints are golden paws in a puddle of oil."""
from ironkit import black, tread_tyre
from racergear import *
from paws import oil, paw

PICTURE, SHARP = 1024, True
PLACES = {'raccoon_head': (0, 0, 1.36), 'raccoon_eyes': (0, 0, 1.36), 'raccoon_laugh': (0, 0, 1.36), 'raccoon_arm': (0, .40, 1.20), 'raccoon_leg': (.02, .27, .36), 'raccoon_tail': (-.42, 0, .55), 'raccoon_ends': (-.40, 0, 1.36),
          'raccoon_wrench': (.10, .66, .62)}
NECK = 1.36
MIDDLE, DEEP, WIDE, HIGH = 1.93, .66, .80, .64  # the head is an egg that lies across
BROWN = '#4a2716'


def piece(name, height=1.0):
    return seat(PLACES, name, height)


def brown(name='raccoon_brown'):
    return plain(name, BROWN, '#9a6238', rough=.5, shadow='#1c0c08', tone=.2)


def wool():
    """The blue neckerchief with stains of oil."""
    def look(g, base):
        field = g.noise(5.0, 2.0)
        return g.mix(g.smooth(.64, .67, field), base, '#5a4a48')
    return plain('raccoon_blue', '#2b6fe0', '#8ec4ff', rough=.8, shadow='#102a78', custom=look)


def egg(z):
    """Radius of the head at this height, in front."""
    return DEEP * max(0, 1 - ((z - MIDDLE) / HIGH) ** 2) ** .5


def across(a):
    return 1 / math.hypot(math.cos(a), math.sin(a) * DEEP / WIDE)


def fur(name, o, pale=(), dark=()):
    """Gold with light and dark places in front: ellipses (y, z, half width, half height, turn in degrees) around `o`, the same on both sides. Dark ones lie on the light ones."""
    def look(g, base):
        c = polished(g)
        x, y, z = g.split(g.pos)
        x, y, z = g.add(x, -o.x), g.abs(g.add(y, -o.y)), g.add(z, -o.z)
        def near(places):
            best = None
            for cy, cz, ry, rz, turn in places:
                u, v, p, q = g.add(y, -cy), g.add(z, -cz), math.cos(math.radians(turn)), math.sin(math.radians(turn))
                d = far(g, g.mul(g.add(g.mul(u, p), g.mul(v, q)), 1 / ry), g.mul(g.add(g.mul(v, p), g.mul(u, -q)), 1 / rz))
                best = d if best is None else g.min(best, d)
            return best
        front = g.smooth(.02, .06, x)
        if pale:
            d = near(pale)
            c = g.mix(g.mul(g.inv(g.smooth(1.04, 1.06, d)), front), c, '#7a4206')
            c = g.mix(g.mul(g.inv(g.smooth(.985, 1.0, d)), front), c, g.mix(g.smooth(-.6, .5, g.split(g.normal)[2]), '#fbd98c', '#fff6d0'))
        if dark:
            c = g.mix(g.mul(g.inv(g.smooth(.97, 1.0, near(dark))), front), c, g.mix(g.smooth(-.3, .8, g.split(g.normal)[2]), '#331a10', '#5e3520'))
        return c
    return surface(name, '#ffb814', rough=.2, metal=.3, edge=.4, edge_color='#fff6c0', wear=0, scratch=0, dirt=0, tone=.05, gradient=0, shadow='#b8620a', wheel=True, custom=look, ink=.05)


def body():
    o = piece('raccoon', 1.2)
    k = dict(node='raccoon')
    lathe('body', smoothed([(.22, .0001), (.24, .32), (.40, .52), (.66, .57), (.94, .50), (1.18, .40), (1.36, .28), (1.42, .0001)], 3), fur('raccoon_body', o, [(0, .74, .40, .56, 0)]), origin=o, axis=(0, 0, 1), seg=36, sharp=180, **k)
    leather = plain('penguin_leather', '#7a3f1c', '#d08a50', rough=.7, scratch=.3, tone=.25, shadow='#2a1008')
    steel_ = plain('penguin_steel', '#a9b2c4', '#ffffff', rough=.22, metal=.6, chrome=.7, shadow='#3a3a50')
    # The belt with its buckle, two pouches with tools and a spanner that looks out of one
    lathe('belt', [(-.09, .555), (-.09, .605), (-.06, .625), (.06, .620), (.09, .60), (.09, .545)], leather, origin=o + V(0, 0, .62), axis=(0, 0, 1), seg=36, sharp=60, **k)
    box('buckle', (.05, .26, .23), o + V(.64, 0, .62), steel_, bevel=.03, **k)
    box('hole', (.05, .15, .12), o + V(.652, 0, .62), leather, bevel=.02, **k)
    beam('pin', o + V(.69, -.01, .62), o + V(.69, .11, .62), .035, .035, steel_, bevel=.01, **k)
    for s in (-1, 1):
        a = math.radians(s * 48)
        at, turn = o + V(math.cos(a) * .68, math.sin(a) * .68, .58), math.degrees(a)
        box('pouch', (.17, .30, .32), at, leather, rot=(0, 0, turn), bevel=.05, **k)
        box('flap', (.20, .33, .12), at + V(0, 0, .13), leather, rot=(0, 0, turn), bevel=.045, **k)
        ball('stud', at + V(math.cos(a) * .11, math.sin(a) * .11, .10), .03, steel_, seg=(8, 6), **k)
    a = math.radians(-48)
    spanner(o + V(math.cos(a) * .82, math.sin(a) * .82, .66), V(0, .10, 1), .60, 'raccoon', steel_)
    for j, color in enumerate(('#e0312b', '#ffd02e')):
        cyl('handle', o + V(.42 + j * .07, .54 - j * .07, .72), o + V(.43 + j * .07, .56 - j * .07, .93), .038, plain(f'tool{color}', color, '#ffffff'), seg=8, bevel=.014, **k)
    # The neckerchief
    blue = wool()
    ring('collar', o + V(.02, 0, 1.335), (.10, 0, 1), .40, .10, blue, seg=30, sides=9, flat=1.0, **k)
    hull('cloth', [o + V(*p) for p in ((.34, .42, 1.36), (.34, -.42, 1.36), (.28, .44, 1.28), (.28, -.44, 1.28), (.56, .20, 1.30), (.56, -.20, 1.30), (.66, .05, .86), (.66, -.05, .86), (.60, .04, .84), (.60, -.04, .84), (.46, .20, 1.18), (.46, -.20, 1.18))], blue, bevel=.025, sharp=60, **k)
    ball('knot', o + V(-.43, 0, 1.36), .12, blue, (.8, 1.1, 1.0), seg=(12, 9), **k)


def spanner(at, way, long, node, mat):
    """An open spanner that stands on `at` and points along `way`; its jaw opens at the end."""
    way = V(way).normalized()
    side = V(0, 1, 0) if abs(way.y) < .7 else V(1, 0, 0)
    side = (side - way * side.dot(way)).normalized()
    out = way.cross(side)
    tip = V(at) + way * long
    flat = lambda points: [[V(at) + side * u + way * w + out * d for u, w in points] for d in (-.032, .032)]
    beam('shaft', V(at), tip - way * long * .16, .075, .05, mat, up=out, bevel=.014, node=node)
    for s in (-1, 1):
        arc = [(s * .03, long * .80), (s * .15, long * .84), (s * .20, long * .98), (s * .15, long * 1.14), (s * .08, long * 1.10), (s * .09, long * .98), (s * .01, long * .93)]
        rows = flat(arc)
        loft('jaw', rows, mat, bevel=.012, sharp=40, node=node)
    ring('eye', V(at), out, .075, .032, mat, seg=14, sides=6, node=node)


def head():
    base = piece('raccoon_head', 1.0)
    o = base - V(0, 0, NECK)
    k = dict(node='raccoon_head')
    face = fur('raccoon_face', o, [(0, 1.66, .74, .34, 0), (.36, 2.02, .36, .30, -24)], [(.37, 1.90, .30, .215, 24)])
    ball('head', o + V(0, 0, MIDDLE), 1, face, (DEEP, WIDE, HIGH), seg=(40, 24), detail=1.4, **k)
    for s in (-1, 1):  # cheeks end in two points each
        for z, long, up, r in ((1.80, .42, -.16, .30), (1.60, .34, -.36, .25)):
            way = V(-.10, s, up).normalized()
            lathe('cheek', [(-.22, .0001), (-.18, r * .82), (-.04, r), (long * .45, r * .52), (long * .95, .03), (long, .0001)], fur('raccoon_cheek', o, [(0, 1.60, 1.6, .20, 0)]), origin=o + V(.02, s * .58, z), axis=way, seg=16, sharp=180, **k)
        ear = V(-.05, s * .56, 2.44)
        ball('ear', o + ear, .27, gold('raccoon_ear'), (.52, 1.0, 1.08), rot=(s * -18, 0, 0), seg=(20, 12), **k)
        ball('inner', o + ear + V(.085, 0, -.01), .19, brown(), (.45, 1.0, 1.08), rot=(s * -18, 0, 0), seg=(16, 10), **k)
    # The muzzle, a wide open laugh with two teeth
    light = plain('raccoon_cream', '#fff0c4', '#ffffff', rough=.4, shadow='#d8a050')
    ball('muzzle', o + V(.60, 0, 1.78), .27, light, (.92, 1.12, .66), seg=(22, 12), **k)
    ball('nose', o + V(.845, 0, 1.865), .098, plain('raccoon_nose', '#1c1216', '#8a7a84', rough=.12), (.8, 1.25, .85), seg=(16, 10), **k)
    ball('mouth', o + V(.54, 0, 1.63), .235, plain('penguin_mouth', '#8c1226', '#c8405a', ink=0), (1.0, 1.12, .72), seg=(20, 12), **k)
    ball('tongue', o + V(.66, 0, 1.55), .13, plain('penguin_tongue', '#ff5a5a', '#ffc0b0', ink=0), (1.0, 1.15, .42), seg=(14, 8), **k)
    bill = [(.42, 1.52, .24, .07), (.58, 1.475, .22, .062), (.72, 1.465, .15, .05), (.79, 1.48, .06, .03), (.81, 1.49, .01, .01)]
    loft('jaw', [[o + V(x, math.cos(a) * w, z + math.sin(a) * h) for a in (math.tau * i / 16 for i in range(16))] for x, z, w, h in bill], light, bevel=0, sharp=80, **k)
    for s in (-1, 1):
        cyl('tooth', o + V(.735, s * .135, 1.685), o + V(.75, s * .135, 1.625), .036, plain('raccoon_tooth', '#ffffff', '#ffffff', ink=0), r2=.006, seg=8, bevel=0, **k)
    goggles(o, egg, 2.17, .28, .37, .275, 2.41, 'raccoon_head', glass=lambda at: lens(at, '#0a6a4a', '#7af0b0'), flat=across)


def eye_at(o, s):
    return place(o + V(.555, s * .285, 1.93), (0, 0, s * 24))


def eyes():
    """Large and curious."""
    o = piece('raccoon_eyes', 1.0) - V(0, 0, NECK)
    k = dict(node='raccoon_eyes')
    white = plain('penguin_white', '#ffffff', '#ffffff', rough=.12, ink=0, tone=0, shadow='#8a94c0')
    for s in (-1, 1):
        m = eye_at(o, s)
        ball('white', m @ V(.0, 0, 0), .172, white, (.70, .96, 1.10), rot=(0, 0, s * 24), seg=(18, 12), **k)
        ball('iris', m @ V(.070, -s * .018, .0), .140, plain('raccoon_iris', '#7a3f16', '#d08a40', rough=.1, ink=0), (.45, .95, 1.0), rot=(0, 0, s * 24), seg=(16, 10), **k)
        ball('pupil', m @ V(.106, -s * .020, .0), .100, plain('penguin_pupil', '#17101a', '#17101a', rough=.06, ink=0, tone=0), (.42, .95, 1.0), rot=(0, 0, s * 24), seg=(14, 10), **k)
        glow_ball(m @ V(.146, -s * .020 + .036, .052), .036, '#ffffff', 'raccoon_eyes')


def laugh():
    """Eyes shut with joy: lids of gold and a line of lashes."""
    o = piece('raccoon_laugh', 1.0) - V(0, 0, NECK)
    ink_ = plain('penguin_pupil', '#17101a', '#17101a', rough=.06, ink=0, tone=0)
    for s in (-1, 1):
        m = eye_at(o, s)
        ball('lid', m @ V(.02, 0, .01), .172, gold('raccoon_ear'), (.66, .96, 1.0), rot=(0, 0, s * 24), seg=(16, 10), node='raccoon_laugh')
        path = [m @ V(.135 - abs(y) * .42, s * y, .055 - 5.2 * y * y) for y in (-.16, -.11, -.05, 0, .05, .11, .16)]
        tube('shut', path, .036, ink_, corner=0, sides=8, radii=[.018, .034, .042, .044, .042, .034, .018], node='raccoon_laugh')


def arm():
    """Hangs down from the shoulder, a dark glove at its end; +y is outside."""
    o = piece('raccoon_arm', 2.0)
    k = dict(node='raccoon_arm')
    path = [o + V(*p) for p in ((0, -.10, .08), (0, -.02, .03), (0, .06, -.06), (.01, .12, -.16), (.03, .17, -.26), (.05, .20, -.34), (.07, .23, -.42))]
    tube('sleeve', path, .16, gold('raccoon_ear'), corner=0, sides=12, radii=[.09, .14, .165, .168, .162, .155, .150], sharp=180, **k)
    dark = brown()
    lathe('glove', smoothed([(-.10, .0001), (-.09, .165), (.02, .180), (.16, .172), (.26, .10), (.29, .0001)], 3), dark, origin=o + V(.075, .235, -.42), axis=(.10, .10, -1), seg=16, sharp=180, **k)
    ball('thumb', o + V(.20, .19, -.52), .075, dark, (1.2, .9, 1.3), rot=(0, 30, 0), seg=(10, 8), **k)
    for j in (-1, 0, 1):
        ball('finger', o + V(.10 + j * .085, .27, -.68), .068, dark, (1.0, 1.0, 1.25), seg=(10, 8), **k)


def leg():
    """Short, with a broad dark foot; the hip is the origin."""
    o = piece('raccoon_leg', 1.0)
    k = dict(node='raccoon_leg')
    ball('thigh', o + V(0, 0, -.06), .235, gold('raccoon_ear'), (1.0, .95, 1.05), seg=(16, 10), **k)
    dark = brown()
    ball('foot', o + V(.10, .02, -.255), .20, dark, (1.45, .98, .58), seg=(18, 9), **k)
    for j in (-1, 0, 1):
        ball('toe', o + V(.33 - abs(j) * .03, .02 + j * .105, -.275), .085, dark, (1.15, 1.0, .85), seg=(10, 7), **k)


def tail():
    """As big as he is, with rings: it rises behind him."""
    o = piece('raccoon_tail', 1.2)
    spine = [(.10, 0, .0, .10), (-.12, 0, -.02, .19), (-.34, 0, .02, .30), (-.55, 0, .13, .375), (-.72, 0, .31, .415), (-.83, 0, .53, .42), (-.87, 0, .76, .385), (-.84, 0, .97, .30), (-.76, 0, 1.13, .17), (-.70, 0, 1.20, .0001)]
    line = []  # softly through all points
    for i in range(len(spine) - 1):
        p = [spine[max(0, min(len(spine) - 1, i + d))] for d in (-1, 0, 1, 2)]
        for j in range(3):
            t = j / 3
            line.append([.5 * (2 * p[1][c] + (p[2][c] - p[0][c]) * t + (2 * p[0][c] - 5 * p[1][c] + 4 * p[2][c] - p[3][c]) * t * t + (3 * p[1][c] - p[0][c] - 3 * p[2][c] + p[3][c]) * t ** 3) for c in range(4)])
    line.append(list(spine[-1]))
    rings = []
    for i, (x, y, z, r) in enumerate(line):
        a, b = line[max(0, i - 1)], line[min(len(line) - 1, i + 1)]
        t = V(b[0] - a[0], 0, b[2] - a[2]).normalized()
        n = V(-t.z, 0, t.x)
        rings.append([o + V(x, 0, z) + n * math.cos(q) * max(r, .0001) + V(0, 1, 0) * math.sin(q) * max(r, .0001) for q in (math.tau * m / 20 for m in range(20))])
    cuts = [0, 6, 9, 13, 16, 20, 23, len(rings) - 1]
    for j, (a, b) in enumerate(zip(cuts, cuts[1:])):
        loft('tail', rings[a:b + 1], brown('raccoon_ring') if j % 2 else gold('raccoon_ear'), caps=False, bevel=0, sharp=180, node='raccoon_tail')


def ends():
    """Both ends of the neckerchief, they fly behind him; tied at the origin, along -x."""
    o = piece('raccoon_ends', 1.0)
    for s in (-1, 1):
        rows = []
        for i in range(7):
            t = i / 6
            x, y, z, w = -.62 * t, s * (.04 + .20 * t) + .05 * math.sin(t * 6), .05 * math.sin(t * 5) - s * .03 * t, .05 + .13 * math.sin(math.pi * min(1, t * .8 + .1))
            w = max(.012, w * (1 - max(0, t - .7) * 3.1))
            rows.append([o + V(x, y + d, z + h * w) for h, d in ((-1, .018), (0, .03), (1, .018), (1, -.018), (0, -.03), (-1, -.018))])
        loft('end', rows, wool(), bevel=.01, sharp=60, node='raccoon_ends')


def wrench():
    """The big spanner he waves with, in the fist of a hanging arm: it points down and ahead."""
    o = piece('raccoon_wrench', 2.0)
    spanner(o + V(-.10, 0, .10), V(.55, .1, -1), .95, 'raccoon_wrench', plain('penguin_steel', '#a9b2c4', '#ffffff', rough=.22, metal=.6, chrome=.7, shadow='#3a3a50'))


def tyre():
    """What he races on: .80 m high to its middle, it rolls around the y axis."""
    o = piece('raccoon_tyre', 1.0)
    tread_tyre(o + V(0, -.34, 0), 'raccoon_tyre', r=.80, h=.68, rim='#f0a818', axis=(0, 1, 0), n=11, plain=True)
    lathe('back', [(.20, .0001), (.24, .20), (.16, .22), (.14, .44), (.30, .49), (.32, .46)], gold('raccoon_hub'), origin=o, axis=(0, -1, 0), seg=16, sharp=40, node='raccoon_tyre')


def build():
    for part in (body, head, eyes, laugh, arm, leg, tail, ends, wrench, tyre, paw, oil):
        part()
