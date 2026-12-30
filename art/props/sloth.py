"""The golden sloth of the jungle, an explorer 2.6 m high without his hat, +x is the front. In pieces like the penguin and the raccoon; `PLACES` says where they sit on the body (`src/secret/builds` has the same numbers).
He is far too lazy to run and races on a giant leaf. His footprints are golden, with three long claws, in moss full of flowers."""
from junglekit import arm as soft, leaf_mat
from racergear import *
from raccoon import across, fur
from slothhat import hat
from slothprint import claw_print, moss_rim

PICTURE, SHARP = 1024, True
PLACES = {'sloth_head': (0, 0, 1.38), 'sloth_eyes': (0, 0, 1.38), 'sloth_laugh': (0, 0, 1.38), 'sloth_arm': (0, .42, 1.20), 'sloth_leg': (.04, .28, .34), 'sloth_ends': (-.42, 0, 1.36)}
NECK = 1.38
MIDDLE, DEEP, WIDE, HIGH = 1.90, .66, .80, .62  # the head is an egg that lies across, as that of the raccoon
BROWN = '#5a2c14'


def piece(name, height=1.0):
    return seat(PLACES, name, height)


def claw():
    return plain('sloth_claw', '#ffe9bc', '#ffffff', rough=.3, shadow='#b87a34')


def green():
    return plain('sloth_green', '#2fae35', '#a6f07a', rough=.8, shadow='#0d5220')


def leather():
    return plain('penguin_leather', '#7a3f1c', '#d08a50', rough=.7, scratch=.3, tone=.25, shadow='#2a1008')


def dipped(name, o, edge, way=-1):
    """Golden fur whose end is dark brown, the edge between both is ragged; `edge`: height in metres over `o`."""
    def look(g, base):
        x, y, z = g.split(g.pos)
        ragged = g.mul(g.sub(g.noise(9.0, 1.0, vec=g.stretched(1, 1, .12)), .5), .42)
        low = g.smooth(-.012, .012, g.mul(g.add(g.add(z, -o.z - edge), ragged), way))
        return g.mix(low, polished(g), g.mix(g.smooth(-.3, .8, g.split(g.normal)[2]), '#3a1a0c', '#8a4a22'))
    return surface(name, '#ffb814', rough=.3, metal=.2, edge=.35, edge_color='#fff0b0', wear=0, scratch=0, dirt=0, tone=.05, gradient=0, shadow='#7a3a0a', wheel=True, custom=look, ink=.05)


def body():
    o = piece('sloth', 1.2)
    k = dict(node='sloth')
    lathe('body', smoothed([(.18, .0001), (.20, .34), (.38, .56), (.62, .61), (.90, .55), (1.16, .45), (1.34, .32), (1.42, .0001)], 3), fur('sloth_body', o, [(0, .72, .43, .56, 0)]), origin=o, axis=(0, 0, 1), seg=36, sharp=180, **k)
    ball('tail', o + V(-.58, 0, .40), .13, gold('sloth_gold'), (1, 1.1, .9), seg=(12, 8), **k)
    # The strap from the right shoulder to the bag on his left hip
    skin, brass = leather(), plain('sloth_brass', '#ffc83a', '#fff0a8', rough=.25, metal=.5, shadow='#8a5208')
    across_, wide = V(.06, .62, .78).normalized(), .055
    side = V(0, across_.z, -across_.y)
    rows = []
    for i in range(37):
        a = math.tau * i / 36
        way = V(math.cos(a), side.y * math.sin(a), side.z * math.sin(a)).normalized()
        c, best = o + V(0, 0, .78), .5
        for _ in range(12):  # until it lies on the fur
            q = c + way * best
            r = math.hypot(q.x - o.x, q.y - o.y)
            best *= (outline(q.z - o.z) + .012) / max(.05, r) if r > .2 else 1
        p = c + way * best
        out = V(p.x - o.x, p.y - o.y, 0).normalized()
        rows.append([p + across_ * u * wide + out * d for u, d in ((-1, -.02), (-1, .022), (1, .022), (1, -.02))])
    loft('strap', rows, skin, caps=False, bevel=0, sharp=40, **k)
    m = place(o + V(-.47, .47, .64), (0, 0, 136))
    pouch(m, .22, .46, (-.21, .17), skin, 'sloth')
    pouch(m @ place(V(.012, 0, .10), (0, 0, 0)), .25, .50, (-.13, .10), plain('sloth_flap', '#8c4a20', '#e0a060', rough=.7, scratch=.3, tone=.2, shadow='#2a1008'), 'sloth')
    box('buckle', (.04, .12, .13), m @ V(.135, 0, -.02), brass, rot=(0, 0, 136), bevel=.025, **k)
    paper = plain('sloth_map', '#fff0c8', '#ffffff', rough=.8, shadow='#b08a50')
    a, b = m @ V(.0, -.06, .08), m @ V(-.04, -.13, .52)
    lathe('map', [(0, .0001), (0, .092), ((b - a).length, .092), ((b - a).length, .062), ((b - a).length - .06, .056), ((b - a).length - .06, .0001)], paper, origin=a, axis=(b - a).normalized(), seg=14, sharp=40, **k)
    ring('band', a + (b - a) * .72, b - a, .094, .018, plain('tool#e0312b', '#e0312b', '#ff9a8a'), seg=14, sides=6, **k)
    # The neckerchief, its point in front
    cloth_ = green()
    ring('collar', o + V(.02, 0, 1.335), (.10, 0, 1), .43, .10, cloth_, seg=30, sides=9, flat=1.0, **k)
    hull('cloth', [o + V(*p) for p in ((.36, .44, 1.36), (.36, -.44, 1.36), (.30, .46, 1.28), (.30, -.46, 1.28), (.60, .22, 1.30), (.60, -.22, 1.30), (.72, .05, .90), (.72, -.05, .90), (.66, .04, .87), (.66, -.04, .87), (.50, .20, 1.16), (.50, -.20, 1.16))], cloth_, bevel=.03, **k)
    ball('knot', o + V(-.45, 0, 1.36), .12, cloth_, (.8, 1.1, 1.0), seg=(12, 9), **k)


def pouch(m, deep, wide, heights, mat, node, n=28):
    """A soft leather bag with round edges around the matrix `m`, its front looks along +x."""
    low, high = heights
    rows = []
    for t, q in ((0, .02), (0, .72), (.05, .90), (.18, 1.0), (.50, 1.04), (.82, 1.0), (.95, .90), (1, .72), (1, .02)):
        loop = []
        for i in range(n):
            a = math.tau * i / n
            c, d = math.cos(a), math.sin(a)
            loop.append(m @ V(math.copysign(abs(c) ** .55, c) * deep * .5 * q, math.copysign(abs(d) ** .55, d) * wide * .5 * q, low + (high - low) * t))
        rows.append(loop)
    loft('pouch', rows, mat, caps=False, bevel=0, sharp=180, node=node)


PROFILE = [(.18, .0), (.20, .34), (.38, .56), (.62, .61), (.90, .55), (1.16, .45), (1.34, .32), (1.42, .0)]


def outline(z):
    """Radius of the body at this height."""
    for (a, r), (b, s) in zip(PROFILE, PROFILE[1:]):
        if a <= z <= b:
            return r + (s - r) * (z - a) / (b - a)
    return .1


def head():
    base = piece('sloth_head', 1.0)
    o = base - V(0, 0, NECK)
    k = dict(node='sloth_head')
    # A cream face, dark patches that droop from the eyes to the cheeks
    face = fur('sloth_face', o, [(0, 1.80, .60, .42, 0), (.25, 1.95, .36, .28, -10)], [(.39, 1.88, .33, .165, -27)])
    ball('head', o + V(0, 0, MIDDLE), 1, face, (DEEP, WIDE, HIGH), seg=(40, 24), detail=1.4, **k)
    light = plain('sloth_cream', '#fff0c8', '#ffffff', rough=.45, shadow='#d8a050')
    ball('muzzle', o + V(.56, 0, 1.75), .27, light, (.86, 1.25, .78), seg=(24, 14), **k)
    ball('nose', o + V(.795, 0, 1.86), .098, plain('sloth_nose', '#3a1c14', '#a07060', rough=.12), (.75, 1.35, .80), seg=(16, 10), **k)
    hat(o, k)


def eye_at(o, s):
    return place(o + V(.565, s * .285, 1.905), (0, 0, s * 26))


def ink():
    return plain('penguin_pupil', '#17101a', '#17101a', rough=.06, ink=0, tone=0)


def lids():
    return plain('sloth_lid', '#a8662c', '#f0c080', rough=.5, shadow='#5a2c10')


def eyes():
    """Half shut, he has all the time of the world; below them a crooked smile."""
    o = piece('sloth_eyes', 1.0) - V(0, 0, NECK)
    k = dict(node='sloth_eyes')
    for s in (-1, 1):
        m = eye_at(o, s)
        ball('white', m @ V(0, 0, -.005), .150, plain('penguin_white', '#ffffff', '#ffffff', rough=.12, ink=0, tone=0, shadow='#8a94c0'), (.62, 1.0, .95), rot=(0, 0, s * 26), seg=(18, 12), **k)
        ball('iris', m @ V(.060, -s * .02, -.020), .115, plain('sloth_iris', '#4a240e', '#c08040', rough=.08, ink=0), (.45, 1.0, 1.0), rot=(0, 0, s * 26), seg=(16, 10), **k)
        ball('pupil', m @ V(.088, -s * .022, -.020), .076, ink(), (.42, .95, 1.0), rot=(0, 0, s * 26), seg=(14, 10), **k)
        glow_ball(m @ V(.120, -s * .022 + .028, .000), .017, '#ffffff', 'sloth_eyes')
        # The heavy upper lid: a cap that lies over the ball
        ball('lid', m @ V(-.004, 0, .060), .160, lids(), (.68, 1.0, .74), rot=(s * -9, 0, s * 26), seg=(20, 10), **k)
    smile = [o + V(*p) for p in ((.700, -.215, 1.735), (.765, -.150, 1.675), (.795, -.06, 1.650), (.795, .06, 1.652), (.758, .165, 1.690), (.690, .245, 1.765))]
    soft('smile', smile, [.006, .012, .016, .016, .013, .006], ink(), 'sloth_eyes', steps=3, sides=7)


def laugh():
    """Eyes shut with joy, the mouth wide open."""
    o = piece('sloth_laugh', 1.0) - V(0, 0, NECK)
    k = dict(node='sloth_laugh')
    for s in (-1, 1):
        m = eye_at(o, s)
        ball('lid', m @ V(.0, 0, .0), .155, lids(), (.66, 1.0, .95), rot=(0, 0, s * 26), seg=(18, 10), **k)
        path = [m @ V(.120 - abs(y) * .42, s * y, .045 - 4.6 * y * y) for y in (-.15, -.10, -.05, 0, .05, .10, .15)]
        tube('shut', path, .030, ink(), corner=0, sides=8, radii=[.014, .026, .034, .036, .034, .026, .014], **k)
    ball('mouth', o + V(.625, 0, 1.665), .19, plain('penguin_mouth', '#8c1226', '#c8405a', ink=0), (.92, 1.12, .80), seg=(20, 12), **k)
    ball('tongue', o + V(.700, 0, 1.595), .115, plain('penguin_tongue', '#ff5a5a', '#ffc0b0', ink=0), (.95, 1.15, .55), seg=(14, 8), **k)
    lip = [o + V(.60 + .17 * math.cos(a), .235 * math.sin(a), 1.665 - .14 * math.cos(a) - .02) for a in (math.radians(d) for d in range(-100, 101, 20))]
    soft('lip', lip, [.02, .035, .042, .046, .048, .048, .048, .046, .042, .035, .02], plain('sloth_cream', '#fff0c8', '#ffffff', rough=.45, shadow='#d8a050'), 'sloth_laugh', steps=2, sides=8)


def arms():
    """Long and heavy, it reaches the ground: gold down to the elbow, then brown, three claws at its end; +y is outside."""
    o = piece('sloth_arm', 2.0)
    k = dict(node='sloth_arm')
    path = [(0, -.10, .10), (0, .02, .02), (.0, .12, -.18), (.02, .17, -.42), (.06, .18, -.64), (.12, .16, -.82), (.16, .14, -.92)]
    soft('arm', [o + V(*p) for p in path], [.10, .205, .215, .20, .19, .175, .06], dipped('sloth_arm', o, -.50), 'sloth_arm', steps=4, sides=16, sharp=180)
    for j in (-1, 0, 1):
        a = o + V(.17 + j * .10, .16 - abs(j) * .02, -.86)
        soft('claw', [a, a + V(.03 + j * .02, .03, -.11), a + V(.02 + j * .015, .01, -.23), a + V(-.03, -.05, -.32)], [.052, .050, .036, .008], claw(), 'sloth_arm', steps=3, sides=9, sharp=180)


def leg():
    """Short, the foot is broad and brown with three claws; the hip is the origin."""
    o = piece('sloth_leg', 1.0)
    k = dict(node='sloth_leg')
    ball('thigh', o + V(0, 0, -.04), .26, gold('sloth_gold'), (1.05, .95, 1.0), seg=(18, 12), **k)
    dark = plain('sloth_brown', BROWN, '#a8683a', rough=.5, shadow='#2a1008', tone=.2)
    ball('foot', o + V(.09, .02, -.215), .20, dark, (1.45, 1.05, .66), seg=(20, 10), **k)
    for j in (-1, 0, 1):
        ball('claw', o + V(.34 - abs(j) * .035, .02 + j * .115, -.265), .070, claw(), (1.45, .85, .90), rot=(0, 0, j * 12), seg=(12, 8), **k)


def ends():
    """Both ends of the neckerchief behind him; tied at the origin, along -x."""
    o = piece('sloth_ends', 1.0)
    for s in (-1, 1):
        rows = []
        for i in range(7):
            t = i / 6
            x, y, z, w = -.46 * t, s * (.03 + .22 * t), .05 * math.sin(t * 5) - s * .03 * t, .05 + .14 * math.sin(math.pi * min(1, t * .8 + .1))
            w = max(.012, w * (1 - max(0, t - .65) * 2.8))
            rows.append([o + V(x, y + d, z + h * w) for h, d in ((-1, .018), (0, .03), (1, .018), (1, -.018), (0, -.03), (-1, -.018))])
        loft('end', rows, green(), bevel=.01, sharp=60, node='sloth_ends')


def glider():
    """The leaf he races on: 4 m long, its edges turned up, its tip rolled up in front, the stalk behind; the ground is z = 0."""
    o = piece('sloth_leaf', 1.6)
    k = dict(node='sloth_leaf')
    n, sides = 18, (-1, -.72, -.38, 0, .38, .72, 1)
    skin = leaf_mat('#3cb63a', '#e4ff90')
    rows, line = [], []
    for i in range(n + 1):
        t = i / n
        x = -1.85 + 3.7 * t
        w = .98 * max(.03, math.sin(math.pi * min(1, t * .97 + .03) ** .82)) ** .8
        lift = .10 + .95 * max(0, t - .70) ** 2 / .09 * .55 + .35 * max(0, .16 - t) ** 1.2 * 5
        saw = .05 * (i % 2)
        top = [o + V(x - abs(s) * .16, s * (w - saw * (abs(s) == 1)), lift + .30 * abs(s) ** 2.2 * w) for s in sides]
        rows.append(top + [q - V(0, 0, .055) for q in reversed(top)])
        line.append(o + V(x, 0, lift + .012))
    loft('glider', rows, skin, bevel=0, sharp=32, detail=1.3, **k)
    rib = leaf_mat('#b4e85a', '#f8ffc0')
    soft('rib', [o + V(-2.35, 0, .52), o + V(-2.10, 0, .34), *line[:-1:2], line[-1]], [.050, .062, .066, .062, .058, .052, .046, .040, .034, .028, .02, .015][:len(line[:-1:2]) + 3], rib, 'sloth_leaf', steps=2, sides=8)
    for i in range(3, n - 2, 2):  # veins run outwards and ahead
        for s in (-1, 1):
            a, b = rows[i], rows[min(n, i + 1)]
            q = (lambda r, j: r[3 + s * j] + V(0, 0, .012))
            soft('vein', [q(a, 0), q(a, 1) + (b[3 + s] - a[3 + s]) * .4, q(b, 2)], [.026, .020, .008], rib, 'sloth_leaf', steps=2, sides=6)


def build():
    for part in (body, head, eyes, laugh, arms, leg, ends, glider, claw_print, moss_rim):
        part()
