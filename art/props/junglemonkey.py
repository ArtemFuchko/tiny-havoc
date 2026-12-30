"""The toll of the jungle: a cheeky monkey that hangs from a liana by one hand (its other arm swings on its own), a small one that dances on a roof, a tree whose branch reaches over the road."""
from junglekit import *

PICTURE, SHARP = 2048, True
SHOULDER = (.02, -.36, 1.02)  # of the arm that reaches down, seen from the middle of the body


def fur(name='monkey_fur', color='#8f4a20', light='#d88a4a'):
    look = lambda g, b: g.mix(g.mul(g.smooth(.55, .70, g.noise(5, 3, .6, vec=g.stretched(2.5, 2.5, .8))), .35), b, '#b8682e')
    return surface(name, color, rough=.8, edge=.45, edge_color=light, wear=0, scratch=0, dirt=0, tone=.2, shadow='#35140a', wheel=True, custom=look, ink=.045)


def face_():
    return plain('monkey_face', '#ffc68a', '#fff0d0', rough=.6, shadow='#b8683a')


def hand(at, way, node, r=.15, grip=False):
    """Palm and four fingers; `grip` closes them around something that runs along y."""
    m = frame(V(at), V(way))
    ball('palm', m @ V(r * .5, 0, 0), r, fur(), (1, 1.05, .7), seg=(14, 10), node=node)
    for i in range(4):
        y = (-1.05, -.38, .32, 1.0)[i] * r
        far = r * (1.7 if i in (1, 2) else 1.45)
        path = [m @ V(r * .7, y * .8, 0), m @ V(r + far * .5, y * 1.25, r * (.25 if not grip else .55)), m @ V(r + far * (1 if not grip else .35), y * 1.4, r * (.1 if not grip else 1.15))]
        tube('finger', path, r * .33, face_(), corner=.05, sides=8, node=node)


def head(o, at, node, size=1.0, grin=1.0):
    """Looks along +x."""
    c = o + V(at)
    k, p = dict(node=node), lambda x, y, z: c + V(x, y, z) * size
    ball('head', c, .46 * size, fur(), (.92, 1.04, .98), seg=(24, 16), **k)
    ball('mask', p(.17, 0, .06), .36 * size, face_(), (.88, 1.12, .92), seg=(22, 14), **k)
    ball('muzzle', p(.32, 0, -.15), .28 * size, face_(), (.80, 1.22, .76), seg=(20, 12), **k)
    for s in (-1, 1):
        ball('ear', p(-.02, s * .52, .02), .20 * size, fur(), (.45, 1, 1.08), seg=(16, 10), **k)
        ball('inner', p(.055, s * .53, .02), .135 * size, plain('monkey_pink', '#ff9a78', '#ffd8c0', rough=.6), (.45, 1, 1.08), seg=(14, 8), **k)
        ball('eye', p(.41, s * .145, .12), .122 * size, plain('monkey_white', '#ffffff', '#ffffff', rough=.12, shadow='#c8b8c8'), (.6, .95, 1.22), seg=(16, 10), **k)
        ball('pupil', p(.475, s * .125, .11), .064 * size, plain('monkey_pupil', '#3a1c0c', '#7a4a2a', rough=.1), (.6, 1, 1.2), seg=(12, 8), **k)
        ball('spark', p(.512, s * .125 + .028, .155), .019 * size, plain('monkey_white', '#ffffff', '#ffffff'), seg=(7, 5), **k)
        tube('brow', [p(.40, s * .27, .36), p(.45, s * .15, .345), p(.47, s * .04, .29)], .036 * size, plain('monkey_brow', '#4a200c', '#8a5028', rough=.8), corner=.05, sides=7, **k)
        ball('nostril', p(.545, s * .035, -.06), .020 * size, black('monkey_nostril', '#4a1c10'), seg=(7, 5), **k)
    line = [p(.535 - y * y * .9, y, -.155 - .10 * grin * (1 - (y / .27) ** 2)) for y in (-.27, -.18, 0, .18, .27)]
    tube('mouth', line, .034 * size, plain('monkey_mouth', '#5a120c', '#a03828', ink=0), corner=.05, sides=8, **k)
    for i in range(5):  # a tuft of hair
        a = -.7 + i * .35
        lathe('tuft', [(0, .08 * size), (.12 * size, .062 * size), (.26 * size, .0001)], fur(), origin=p(-.02 + .03 * i, a * .28, .40), axis=(.35 - i * .12, a * .9, 1), seg=8, sharp=180, **k)
    hibiscus(frame(p(.12, .50, .27), V(.7, .6, .45)), .20 * size, node)


def limb(points, r, node, corner=.18):
    tube('limb', points, r, fur(), corner=corner, sides=11, node=node)


def monkey():
    """Hangs at the origin by its left hand and lets its head look at the road ahead (+x): everything lies below z = 0."""
    n = 'monkey'
    o = spot(n, 3.4, turns=True)
    b = o + V(0, 0, -2.35)  # the middle of the body
    ball('body', b + V(0, 0, .45), .46, fur(), (.86, .95, 1.30), rot=(-10, 6, 0), seg=(24, 16), node=n)
    ball('belly', b + V(.17, .02, .40), .34, face_(), (.80, .92, 1.22), rot=(-10, 6, 0), seg=(20, 14), node=n)
    head(o, (.12, -.10, -2.35 + 1.34), n)
    limb([b + V(0, .32, .98), b + V(-.04, .62, 1.50), o + V(0, .06, -.14)], .115, n)
    hand(o + V(0, .05, -.18), (0, -.1, 1), n, .15, grip=True)
    ball('shoulder', b + V(*SHOULDER), .17, fur(), seg=(12, 8), node=n)
    for s in (-1, 1):  # one leg pulled up, one kicks
        knee = b + V(.42, s * .36, -.02 if s > 0 else .12)
        foot = b + V(.10 if s > 0 else .50, s * .42, -.52)
        limb([b + V(.04, s * .24, .04), knee, foot], .12, n)
        ball('foot', foot + V(.12, 0, -.03), .15, face_(), (1.5, .85, .55), seg=(14, 8), node=n)
        for i in range(3):
            ball('toe', foot + V(.33, (i - 1) * .10, -.03), .055, face_(), (1.2, 1, .9), seg=(8, 6), node=n)
    tail = [b + V(-.34, .05, .08)] + [b + V(-.62 - .30 * math.cos(a) * (1 - i * .10), .10 + i * .012, .42 + .34 * math.sin(a) * (1 - i * .09)) for i, a in enumerate(math.radians(q) for q in range(-90, 380, 47))]
    tube('tail', tail, .062, fur(), corner=.08, sides=9, node=n)


def monkey_arm():
    """The arm that reaches for charges, from the shoulder (origin) down along -z, a little forward."""
    n = 'monkey_arm'
    o = spot(n, 1.8, turns=True)
    limb([o, o + V(.05, -.10, -.52), o + V(.12, -.02, -1.06)], .115, n)
    hand(o + V(.12, -.02, -1.04), (.15, .02, -1), n, .18)


def monkey_dance():
    """0.95 high, stands on one leg with both arms in the air."""
    n = 'monkey_dance'
    o, s_ = spot(n, 0, turns=True), .62
    b = o + V(0, 0, .16)
    ball('body', b + V(0, 0, .30), .27, fur(), (.88, .95, 1.16), seg=(18, 12), node=n)
    ball('belly', b + V(.10, 0, .27), .20, face_(), (.80, .92, 1.12), seg=(16, 10), node=n)
    head(o, (.04, 0, .96), n, .68, 1.3)
    limb([b + V(0, .15, .10), b + V(.06, .20, -.04), b + V(0, .14, -.12)], .072, n, .05)
    limb([b + V(0, -.15, .12), b + V(.24, -.30, .08), b + V(.12, -.40, -.08)], .072, n, .06)
    for at in (b + V(.04, .14, -.13), b + V(.16, -.41, -.09)):
        ball('foot', at, .085, face_(), (1.5, .85, .5), seg=(10, 6), node=n)
    for s in (-1, 1):
        limb([b + V(0, s * .20, .48), b + V(.02, s * .52, .62), b + V(.05, s * .56, 1.02)], .066, n, .1)
        hand(b + V(.05, s * .56, 1.0), (0, s * .1, 1), n, .085)
    tail = [b + V(-.20, 0, .06)] + [b + V(-.38 - .19 * math.cos(a) * (1 - i * .10), .02 * i, .26 + .21 * math.sin(a) * (1 - i * .09)) for i, a in enumerate(math.radians(q) for q in range(-90, 380, 47))]
    tube('tail', tail, .038, fur(), corner=.05, sides=8, node=n)


def toll_tree():
    """Stands on the left (+y) and holds a thick branch over the road, five times smaller than in the game: 9.6 from its middle to the end, 2.75 over the ground."""
    n = 'toll_tree'
    o, k, bark_ = spot(n), dict(node='toll_tree'), bark_mat()
    base = o + V(0, 5.3, 0)
    lathe('trunk', smoothed([(-.1, 1.15), (.10, .86), (.5, .62), (1.4, .50), (2.4, .47), (3.3, .40), (3.9, .0001)], 3), bark_, origin=base, axis=(0, 0, 1), seg=22, sharp=180, squash=lambda t: 1 + .13 * math.sin(5 * t) + .05 * math.sin(11 * t), **k)
    path = [base + V(0, 0, 2.5), o + V(.1, 3.6, 2.86), o + V(-.12, 1.4, 2.74), o + V(.08, -1.2, 2.90), o + V(-.05, -3.4, 2.72), o + V(.15, -4.6, 2.98)]
    arm('branch', path, [.40, .32, .27, .24, .19, .09], bark_, n)
    for i, (y, z, s) in enumerate(((3.2, 2.9, 1), (.6, 2.82, -1), (-1.9, 2.84, 1), (-3.6, 2.8, -1))):
        arm('twig', [o + V(0, y, z), o + V(s * .5, y - .3, z + .25), o + V(s * .85, y - .35, z + .15)], [.10, .07, .05], bark_, n, sides=7)
        for j in range(5):
            a = j * 1.26 + i
            big_leaf(o + V(s * .85, y - .35, z + .15), (math.cos(a), math.sin(a), .35), .95, .46, n, GREENERY[(i + j) % 3], droop=.45, n=5)
    foliage(o, ((.1, 5.3, 4.5, 1.25), (.9, 4.6, 4.1, .9), (-.9, 4.9, 4.2, .95), (.2, 6.3, 4.1, .95), (.1, 3.7, 3.75, .6)), n, 'bush', .52, ground=3.2)
    for i, (y, long) in enumerate(((4.2, 1.0), (2.2, .75), (-.4, .55), (-2.7, .8), (-4.2, .5))):  # lianas with a bud
        x = .12 * (-1) ** i
        tube('liana', [o + V(x, y, 2.72), o + V(x + .1, y + .05, 2.72 - long * .5), o + V(x - .05, y - .02, 2.72 - long)], .045, plain('liana', '#4a9a34', '#a8e060', rough=.7), corner=.2, sides=7, **k)
        hibiscus(frame(o + V(x - .05, y - .02, 2.72 - long), V(.9, 0, -.4)), .24, n, *(('#ff2e74', '#ffa0bc') if i % 2 else ('#ff8a1a', '#ffd08a')))
    pebbles(base, [(math.cos(a) * r, math.sin(a) * r, s) for a, r, s in ((.2, 1.15, .28), (1.2, 1.1, .20), (3.0, 1.2, .30), (4.0, 1.1, .22), (5.3, 1.2, .26))], n, 9)
    for i in range(6):
        rosette(base + V(math.cos(i * 1.05 + .5) * 1.15, math.sin(i * 1.05 + .5) * 1.15, 0), .62, n, 6, seed=20 + i, turn=i)


def build():
    for make in (monkey, monkey_arm, monkey_dance, toll_tree):
        make()
