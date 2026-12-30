"""The golden penguin of the winter world, a cheeky racer 2.6 m high, +x is the front. He moves, so he comes in pieces: the body with his scarf, the head with goggles, open eyes and laughing ones,
a wing, a foot, the end of the scarf that flies behind him. `PLACES` says where they sit on the body (`src/secret/figure` has the same numbers). And one of his footprints: molten gold in a rim of snow."""
from goldpaint import *

PICTURE, SHARP = 1024, True
PLACES = {'penguin_head': (0, 0, 1.46), 'penguin_eyes': (0, 0, 1.46), 'penguin_laugh': (0, 0, 1.46), 'penguin_wing': (-.02, .60, 1.33), 'penguin_foot': (.06, .37, .13), 'penguin_scarf': (-.42, .46, 1.44)}
TOGETHER = [False]  # the icons and pictures build him in one piece
NECK = PLACES['penguin_head'][2]
BODY = [(.10, .0001), (.10, .40), (.20, .62), (.42, .78), (.72, .845), (1.02, .80), (1.28, .69), (1.50, .54), (1.62, .30), (1.65, .0001)]
HEAD = [(1.32, .0001), (1.34, .30), (1.44, .52), (1.60, .645), (1.80, .695), (2.00, .69), (2.20, .62), (2.36, .48), (2.47, .28), (2.51, .0001)]


def piece(name, height=1.0):
    """Origin of a piece: a place of its own, or on the body."""
    if not TOGETHER[0]:
        return spot(name, height, turns=True)
    pivot(name, V(PLACES.get(name, (0, 0, 0))))
    return V(PLACES.get(name, (0, 0, 0)))


def wide(z):
    """Radius of the head at this height."""
    for (a, r), (b, q) in zip(HEAD[1:], HEAD[2:]):
        if a <= z <= b:
            return r + (q - r) * (z - a) / (b - a)
    return .0001


def bill(o, rows, mat, node, n=16):
    """Skin over ellipses (x, z, half width, half height)."""
    loft('bill', [[o + V(x, math.cos(a) * w, z + math.sin(a) * h) for a in (math.tau * i / n for i in range(n))] for x, z, w, h in rows], mat, bevel=0, sharp=80, node=node, detail=1.3)


def body():
    o = piece('penguin', 1.2)
    k = dict(node='penguin')
    lathe('body', smoothed(BODY, 3), gold('penguin_body', o, [(0, .72, .665, .60)]), origin=o, axis=(0, 0, 1), seg=40, sharp=180, **k)
    lathe('tail', smoothed([(-.10, .0001), (-.08, .20), (.08, .215), (.24, .15), (.38, .06), (.43, .0001)]), gold(), origin=o + V(-.70, 0, .40), axis=(-1, 0, .42), seg=16, sharp=180, **k)
    # Two turns of the scarf, the knot and the end in front
    red = cloth()
    ring('scarf', o + V(.01, 0, 1.49), (.04, .03, 1), .60, .115, red, seg=34, sides=10, flat=1.0, **k)
    ring('scarf', o + V(.015, 0, 1.36), (-.05, -.05, 1), .655, .12, red, seg=34, sides=10, flat=1.0, **k)
    ball('knot', o + V(.68, .30, 1.40), .15, red, (.75, 1.0, 1.1), rot=(0, 0, 24), seg=(16, 12), **k)
    rows = [(1.40, .70, .31, .09), (1.22, .82, .34, .13), (1.02, .89, .36, .16), (.84, .93, .38, .185)]
    loft('end', [[o + V(x + dx, y + dy * w, z + dz) for dx, dy, dz in ((.045, -1, 0), (.075, -.35, 0), (.05, 0, 0), (.075, .35, 0), (.045, 1, 0), (-.04, 1, 0), (-.05, 0, 0), (-.04, -1, 0))] for z, x, y, w in rows], red, bevel=.015, sharp=60, **k)


def head():
    base = piece('penguin_head', 1.0)
    o = base - V(0, 0, NECK)
    k = dict(node='penguin_head')
    lathe('head', smoothed(HEAD, 3), gold('penguin_face', o, [(.275, 1.985, .335, .335), (0, 1.79, .60, .33)]), origin=o, axis=(0, 0, 1), seg=40, sharp=180, detail=1.4, **k)
    # A wide open laughing beak, its tip turned up
    mouth = plain('penguin_mouth', '#8c1226', '#c8405a', ink=0)
    bill(o, [(.46, 1.80, .27, .125), (.66, 1.80, .265, .115), (.82, 1.785, .205, .085), (.96, 1.79, .125, .058), (1.06, 1.815, .06, .036), (1.10, 1.83, .012, .012)], orange(), 'penguin_head')
    bill(o, [(.46, 1.57, .20, .07), (.64, 1.525, .195, .06), (.79, 1.505, .14, .048), (.89, 1.515, .06, .028), (.915, 1.52, .01, .01)], orange(), 'penguin_head')
    ball('mouth', o + V(.58, 0, 1.665), .21, mouth, (1.0, 1.0, .68), seg=(18, 12), **k)
    ball('tongue', o + V(.70, 0, 1.58), .11, plain('penguin_tongue', '#ff5a5a', '#ffc0b0', ink=0), (1.0, 1.1, .4), seg=(14, 8), **k)
    goggles(o)


def goggles(o):
    """Old racing goggles pushed up on his forehead; the strap follows the head and has a buckle behind."""
    k = dict(node='penguin_head')
    leather = plain('penguin_leather', '#7a3f1c', '#d08a50', rough=.7, scratch=.3, tone=.25, shadow='#2a1008')
    steel_ = plain('penguin_steel', '#a9b2c4', '#ffffff', rough=.22, metal=.6, chrome=.7, shadow='#3a3a50')
    def strap(a, h, out):
        z = 2.12
        for _ in range(8):
            z = 2.12 + .30 * wide(z) * math.cos(a)
        r = wide(z + h) + out
        return o + V(math.cos(a) * r, math.sin(a) * r, z + h)
    rows = [[strap(a, h, out) for h, out in ((-.10, .0), (-.10, .035), (-.06, .055), (.06, .055), (.10, .035), (.10, .0))] for a in (math.tau * i / 36 for i in range(36))]
    loft('strap', rows + [rows[0]], leather, caps=False, sharp=70, **k)
    back, up = strap(math.pi, 0, .07), (strap(math.pi, .08, 0) - strap(math.pi, -.08, 0)).normalized()
    for s in (-1, 1):
        cyl('buckle', back + V(0, s * .13, 0) - up * .14, back + V(0, s * .13, 0) + up * .14, .028, steel_, seg=8, bevel=.008, **k)
        cyl('buckle', back + up * s * .13 - V(0, .15, 0), back + up * s * .13 + V(0, .15, 0), .028, steel_, seg=8, bevel=.008, **k)
    cyl('pin', back - V(.02, .12, 0), back + V(-.02, .06, 0), .022, steel_, seg=8, bevel=.006, **k)
    for s in (-1, 1):
        at, way = o + V(.40, s * .275, 2.385), V(1, s * .30, .62).normalized()
        h = dict(origin=at - way * .10, axis=way, seg=24, sharp=40, **k)
        lathe('pad', [(-.10, .0001), (-.08, .22), (.03, .262), (.07, .25), (.07, .0001)], leather, **h)
        lathe('rim', [(.06, .235), (.10, .252), (.19, .245), (.215, .222), (.205, .190), (.16, .182), (.15, .0001)], steel_, **h)
        lathe('glass', [(.165, .186), (.185, .13), (.195, .0001)], lens(at), detail=1.6, **h)
        side = strap(s * 1.02, 0, .06)
        box('slide', (.07, .11, .22), side, steel_, rot=(0, -14, math.degrees(s * 1.02)), bevel=.02, **k)
    beam('bridge', o + V(.60, -.09, 2.36), o + V(.60, .09, 2.36), .07, .08, leather, bevel=.02, **k)


def eye_at(o, s):
    return place(o + V(.560, s * .258, 1.975), (0, 0, s * 20))


def eyes():
    """Bold: the lids hang low towards the beak."""
    o = piece('penguin_eyes', 1.0) - V(0, 0, NECK)
    k = dict(node='penguin_eyes')
    white = plain('penguin_white', '#ffffff', '#ffffff', rough=.12, ink=0, tone=0, shadow='#8a94c0')
    black_ = plain('penguin_pupil', '#17101a', '#17101a', rough=.06, ink=0, tone=0)
    for s in (-1, 1):
        m = eye_at(o, s)
        lid = lambda y: .085 + .36 * s * y
        shape = []
        for i in range(9):
            for j in range(16):
                b, a = math.pi / 2 * i / 8, math.tau * j / 16
                y, z = math.sin(b) * math.cos(a) * .182, math.sin(b) * math.sin(a) * .222
                shape.append(m @ V(.02 + math.cos(b) * .13, y, min(z, lid(y))))
        hull('eye', shape, white, bevel=0, sharp=50, **k)
        ball('pupil', m @ V(.118, -s * .02, -.035), .112, black_, (.45, .86, 1.0), rot=(0, 0, s * 20), seg=(16, 12), detail=1.5, **k)
        glow_ball(m @ V(.164, -s * .02 + .035, .018), .032, '#ffffff', 'penguin_eyes')
        tube('lid', [m @ V(.135 - abs(y) * .35, s * y, lid(s * y) + .012) for y in (-.165, -.06, .04, .12, .20)], .027, black_, corner=.04, sides=8, **k)


def laugh():
    """Eyes shut with joy."""
    o = piece('penguin_laugh', 1.0) - V(0, 0, NECK)
    ink_ = plain('penguin_pupil', '#17101a', '#17101a', rough=.06, ink=0, tone=0)
    for s in (-1, 1):
        m = eye_at(o, s)
        path = [m @ V(.12 - abs(y) * .32, s * y, .06 - 5.2 * y * y + .1 * y) for y in (-.16, -.11, -.05, 0, .05, .11, .16)]
        tube('shut', path, .036, ink_, corner=0, sides=8, radii=[.018, .034, .042, .044, .042, .034, .018], node='penguin_laugh')


def wing():
    """Hangs down from the shoulder, its outer side looks along +y."""
    o = piece('penguin_wing', 2.0)
    rows = smoothed([(-1.13, .0001), (-1.11, .07), (-.98, .22), (-.74, .345), (-.45, .37), (-.18, .28), (.02, .15), (.09, .0001)], 3)
    thick = lambda z: .115 * math.sin(math.pi * min(1, max(0, (z + 1.16) / 1.32))) ** .6 + .004
    loft('wing', [[o + V(math.cos(a) * w - .05 * z, math.sin(a) * min(w, thick(z)) + .10 * z * z, z) for a in (math.tau * i / 20 for i in range(20))] for z, w in rows], gold('penguin_wing', o, gleam=(.08, -.42, .15, .42)), bevel=0, sharp=180, node='penguin_wing')


def foot():
    """Three fat toes with a web between them; the ankle is the origin."""
    o = piece('penguin_foot', 1.0)
    k = dict(node='penguin_foot')
    ball('sole', o + V(.20, 0, -.005), .37, orange(), (1.14, 1.0, .42), seg=(18, 8), **k)
    for turn, far_ in ((-27, .37), (0, .43), (27, .37)):
        a = math.radians(turn)
        ball('toe', o + V(.04 + math.cos(a) * far_, math.sin(a) * far_, -.012), .175, orange(), (1.6, 1.0, .72), rot=(0, 0, turn), seg=(14, 8), **k)
    cyl('ankle', o + V(-.02, 0, -.02), o + V(-.05, 0, .16), .16, orange(), r2=.13, seg=12, bevel=0, **k)


def scarf():
    """The end that flies behind him, a wave in it; tied at the origin, along -x."""
    o = piece('penguin_scarf', 1.0)
    rows = []
    for i in range(9):
        t = i / 8
        x, y, z, w = -.98 * t, .10 * math.sin(t * 6.0) * (.3 + t), .10 * math.sin(t * 4.2) - .05 * t, .085 + .125 * min(1, t * 1.7)
        cut = .07 if i == 8 else 0  # the end is cut like a swallow's tail
        rows.append([o + V(x + (cut if abs(h) < .5 else 0), y + d, z + h * w) for h, d in ((-1, .02), (-.4, .038), (0, .03), (.4, .038), (1, .02), (1, -.02), (0, -.03), (-1, -.02))])
    loft('flag', rows, cloth(), bevel=.012, sharp=60, node='penguin_scarf')


TOES = ((-50, .43), (0, .50), (50, .43))


def outline(n=72):
    """Around one footprint, .95 m long, the toes along +x: three fat rounded toes on one palm, seen from its middle."""
    out = []
    for i in range(n):
        a = math.tau * i / n
        r = .27 + .035 * math.cos(a) ** 2  # the palm
        for turn, tip in TOES:
            d = abs((math.degrees(a) - turn + 180) % 360 - 180)
            if d < 80:
                side, w = math.sin(math.radians(d)), .148
                r = max(r, tip * math.cos(math.radians(d)) + math.sqrt(w * w - (tip * side) ** 2) if tip * side < w else w / side * .96)
        out.append((math.cos(a) * r - .13, math.sin(a) * r))
    return [tuple((q[k] + 2 * p[k] + r[k]) / 4 for k in (0, 1)) for q, p, r in zip(out[-1:] + out, out, out[1:] + out[:1])]


def footprint():
    """Molten gold, brightest in the middle."""
    o = spot('penguin_print', 1.0)
    def look(g, base):
        x, y, z = g.split(g.pos)
        x, y, z = g.add(x, -o.x), g.add(y, -o.y), g.add(z, -o.z)
        d = g.pow(g.add(g.pow(g.abs(g.add(x, -.08)), 2.0), g.pow(g.abs(y), 2.0)), .5)
        c = g.mix(g.smooth(.03, .44, d), '#ffd948', '#ffa20a')
        return g.mix(g.smooth(.050, .068, z), c, '#a04e04')
    metal = surface('print_gold', '#ffcf2a', rough=.2, metal=.2, edge=0, wear=0, scratch=0, dirt=0, tone=.06, gradient=0, shade=.35, shadow='#c86a08', wheel=True, custom=look, ink=0)
    line = outline(54)
    rows = ((.002, .04), (.5, .045), (.86, .05), (.95, .07), (1.01, .09), (1.05, .09), (1.05, -.02), (.002, -.02))  # a closed bowl, so its inner side is the one that is seen
    loft('gold', [[o + V(-.13 + (x + .13) * k, y * k, z) for x, y in line] for k, z in rows], metal, caps=False, sharp=50, node='penguin_print', detail=1.4)


def snowrim():
    """The snow he has pressed aside, soft and uneven; the further out, the less it knows of the toes."""
    o = spot('penguin_snow', 1.0)
    line = [(math.atan2(y, x + .13), math.hypot(x + .13, y)) for x, y in outline()]
    n = len(line)
    far = lambda i, k: sum(line[(i + d) % n][1] for d in range(-k, k + 1)) / (2 * k + 1)
    rows = []
    for i, (a, r) in enumerate(line):
        fat = 1 + .15 * math.sin(math.tau * i * 7 / n) + .10 * math.sin(math.tau * i * 11 / n)
        way = [(r - .006, .06), (r - .002, .10), (r * .5 + far(i, 2) * .5 + .05, .12 * fat), (far(i, 3) + .09, .12 * fat), (far(i, 5) + .15 * fat, .08), (far(i, 6) + .20 * fat, -.01)]
        rows.append([o + V(math.cos(a) * q - .13, math.sin(a) * q, z) for q, z in way])
    loft('rim', rows + [rows[0]], pressed(), caps=False, bevel=0, sharp=180, node='penguin_snow')
    for a, r, q in ((-150, .50, .10), (165, .50, .12), (104, .54, .09), (-96, .52, .08), (25, .66, .08), (-22, .68, .07)):
        ball('lump', o + V(math.cos(math.radians(a)) * r - .13, math.sin(math.radians(a)) * r, .02), q, pressed(), (1.1, 1, .8), seg=(12, 8), node='penguin_snow')


def build():
    for part in (body, head, eyes, laugh, wing, foot, scarf, footprint, snowrim):
        part()
