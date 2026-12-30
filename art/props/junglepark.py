"""The second half of the jungle garden: a swing with a seat of a leaf, an elephant whose trunk is a slide, a fountain of frogs, a hill with a palm."""
from junglebeasts import nail, rosy, skin
from junglegarden import ORANGE, PINK, VIOLET
from junglegreen import frond
from junglekit import *

PICTURE, SHARP = 2560, True


def swing():
    n = 'j_swing'
    o, k = spot(n), dict(node='j_swing')
    for s in (-1, 1):
        for d in (-1, 1):
            cane(o + V(d * .95, s * 1.75, -.05), o + V(-d * .10, s * 1.45, 3.15), .13, n)
        cane(o + V(-.55, s * 1.65, 1.15), o + V(.55, s * 1.65, 1.15), .08, n)
        lashing(o + V(0, s * 1.48, 2.82), (0, 0, 1), .19, n, 4, .04)
        rosette(o + V(.9, s * 1.9, 0), .55, n, 7, seed=s + 4)
        pebbles(o, [(-.95, s * 1.95, .19)], n, s + 6)
    cane(o + V(0, -1.95, 2.92), o + V(0, 1.95, 2.92), .15, n)
    for s in (-1, 1):  # ropes with leaves
        tube('rope', [o + V(0, s * .72, 2.95), o + V(.02, s * .70, .98), o + V(-.05, s * .30, .84)], .045, twine(), corner=.1, sides=7, **k)
        lashing(o + V(0, s * .72, 2.92), (0, 1, 0), .15, n, 3, .04)
        for i in range(4):
            big_leaf(o + V(0, s * .72, 1.35 + i * .42), (math.cos(i * 2.3), s * .5, .5), .34, .20, n, GREENERY[i % 3], n=3, thick=.02)
    rows = []  # the seat: a thick leaf, its edges turned up
    for i in range(9):
        t = i / 8
        w = .52 * math.sin(math.pi * (.10 + .84 * t)) ** .7
        rows.append([o + V(-.10 + u * w, -.98 + 1.96 * t, .86 + .16 * abs(u) ** 2 + .20 * (2 * t - 1) ** 2 - d) for d, line in ((0, (-1, -.5, 0, .5, 1)), (.09, (1, .5, 0, -.5, -1))) for u in line])
    loft('seat', rows, leaf_mat('#3cb63a', '#e4ff90'), bevel=0, sharp=40, **k)
    tube('rib', [o + V(-.10, -.98 + 1.96 * i / 8, .885 + .20 * (2 * i / 8 - 1) ** 2) for i in range(9)], .045, leaf_mat('#b4e85a', '#f8ffc0'), corner=0, sides=7, radii=[.02, .04, .05, .055, .055, .055, .05, .04, .02], **k)
    for s, c in ((-1, PINK), (1, ORANGE)):
        hibiscus(frame(o + V(.20, s * 1.46, 2.92), (1, 0, .2)), .40, n, *c)


def slide():
    """A stone elephant sits there, stairs lead up its back, one comes down its trunk, along +x."""
    n = 'j_slide'
    o, k, hide = spot(n), dict(node='j_slide'), skin('slide_skin', '#8f88b0', '#e0daf6')
    lathe('body', smoothed([(0, .0001), (.02, 1.15), (.35, 1.38), (.95, 1.30), (1.55, 1.0), (1.95, .62), (2.02, .0001)], 3), hide, origin=o + V(-1.05, 0, 0), axis=(0, 0, 1), seg=30, sharp=180, squash=lambda t: 1 + .06 * math.cos(2 * t), **k)
    for s in (-1, 1):
        ball('knee', o + V(.10, s * 1.02, .42), .50, hide, (1.35, .85, .85), seg=(20, 12), **k)
        lathe('foot', [(-.12, .36), (.10, .44), (.26, .42), (.30, .0001)], hide, origin=o + V(.55, s * 1.08, .42), axis=(1, 0, .10), seg=18, sharp=60, **k)
        ball('sole', o + V(.83, s * 1.08, .45), .30, rosy(), (.12, 1, 1), seg=(14, 8), **k)
        for i in range(3):
            ball('nail', o + V(.76, s * 1.08 + (i - 1) * .24, .74 if i == 1 else .66), .11, nail(), (.7, 1, .55), seg=(10, 7), **k)
        rim = [(-.72, .66, 2.62), (-.85, 1.16, 2.80), (-.95, 1.60, 2.47), (-.95, 1.65, 1.95), (-.87, 1.32, 1.58), (-.75, .82, 1.62)]
        for q, mat, x in ((1.0, hide, 0), (.80, rosy(), .07)):
            c = V(-.79, 1.12, 2.18)
            hull('ear', [o + V(c.x + (a - c.x) * q + x + d, s * (c.y + (b - c.y) * q), c.z + (z - c.z) * q) for a, b, z in rim for d in (-.07, .05)], mat, bevel=.05, seg=2, **k)
        eye = o + V(-.02, s * .76, 2.42)
        ball('eye', eye, .15, plain('slide_eye', '#1c1626', '#8a80b0', rough=.08, ink=0), (.85, .7, 1.1), seg=(14, 10), **k)
        ball('gleam', eye + V(.08, s * .08, .07), .040, plain('slide_gleam', '#ffffff', '#ffffff', ink=0), seg=(8, 6), **k)
        lathe('tusk', [(0, .13), (.30, .12), (.52, .07), (.60, .0001)], nail(), origin=o + V(.12, s * .74, 1.62), axis=(1, s * .12, .10), seg=14, sharp=60, **k)
    ball('head', o + V(-.42, 0, 2.20), .86, hide, (.95, 1.0, .86), seg=(28, 18), **k)
    line = [(-.30, 2.72), (.10, 2.46), (.55, 2.02), (1.05, 1.44), (1.60, .86), (2.15, .46), (2.70, .26), (3.05, .24)]
    rows = []
    for i, (x, z) in enumerate(line):  # the trunk is a chute with soft edges
        w = .60 - .012 * i
        rows.append([o + V(x, y * w, z + h) for y, h in ((-1.18, .02), (-1.14, .24), (-.94, .26), (-.80, .06), (-.4, -.04), (0, -.06), (.4, -.04), (.80, .06), (.94, .26), (1.14, .24), (1.18, .02), (.95, -.26), (0, -.36), (-.95, -.26))])
    loft('trunk', rows, skin('slide_trunk', '#9a93ba', '#ece6ff', rings=.34), bevel=0, sharp=60, **k)
    bamboo_ = bamboo_mat()
    for s in (-1, 1):
        cane(o + V(-3.10, s * .52, -.05), o + V(-1.10, s * .52, 2.60), .09, n)
        cane(o + V(-3.05, s * .56, .85), o + V(-1.55, s * .56, 2.90), .06, n)
        for t in (.12, .55, .95):
            cane(o + V(-3.05 + 1.5 * t, s * .56, .0 + 2.0 * t), o + V(-3.05 + 1.5 * t, s * .56, .95 + 2.05 * t), .06, n)
    for i in range(7):
        box('step', (.26, 1.05, .10), o + V(-2.92 + i * .255, 0, .22 + i * .34), bamboo_, bevel=.03, **k)
    for i, (x, y) in enumerate(((-2.2, 1.0), (-2.3, -1.05), (-.3, 1.5), (.0, -1.6), (2.3, .85), (2.2, -.9))):
        rosette(o + V(x, y, 0), .52, n, 7, seed=i + 20, turn=i)
    hibiscus(frame(o + V(-.15, .42, 3.0), (.5, .4, 1)), .34, n, *PINK)


def frog(o, turn, size, node):
    """Sits and spits a stream of water along its front."""
    m = Matrix.Translation(V(o)) @ Matrix.Rotation(math.radians(turn), 4, 'Z') @ Matrix.Scale(size, 4)
    skin_, belly = plain('frog_green', '#4cc23a', '#d8ff9a', rough=.3, shadow='#1a6a24'), plain('frog_belly', '#fff0b0', '#ffffff', rough=.4, shadow='#c8a050')
    rot = (0, -24, turn)
    ball('body', m @ V(0, 0, .30), .36 * size, skin_, (1.15, 1.0, .85), rot=rot, seg=(18, 12), node=node)
    ball('belly', m @ V(.17, 0, .26), .27 * size, belly, (.9, .95, .85), rot=rot, seg=(14, 9), node=node)
    ball('head', m @ V(.20, 0, .58), .31 * size, skin_, (1.05, 1.15, .72), rot=(0, 0, turn), seg=(18, 12), node=node)
    for s in (-1, 1):
        ball('lid', m @ V(.20, s * .19, .79), .125 * size, skin_, seg=(12, 8), node=node)
        ball('eye', m @ V(.28, s * .20, .81), .10 * size, plain('frog_eye', '#fff8e8', '#ffffff', rough=.1, ink=0), seg=(12, 8), node=node)
        ball('pupil', m @ V(.35, s * .205, .815), .055 * size, plain('frog_pupil', '#1c1410', '#1c1410', rough=.1, ink=0), seg=(8, 6), node=node)
        ball('thigh', m @ V(-.08, s * .32, .16), .20 * size, skin_, (1.4, .7, .8), rot=(0, 0, turn), seg=(14, 9), node=node)
        ball('toes', m @ V(.18, s * .36, .05), .11 * size, plain('frog_toe', '#ffb02e', '#ffe9a8', rough=.4), (1.5, 1.0, .45), rot=(0, 0, turn), seg=(10, 6), node=node)
    lathe('lips', [(0, .05 * size), (.03 * size, .085 * size), (.05 * size, .05 * size)], plain('frog_toe', '#ffb02e', '#ffe9a8', rough=.4), origin=m @ V(.50, 0, .56), axis=m.to_3x3() @ V(1, 0, .2), seg=10, node=node)


def water_mat():
    return surface('fountain_water', '#7fe0ff', rough=.1, edge=.9, edge_color='#ffffff', wear=0, scratch=0, dirt=0, tone=.2, shade=.3, shadow='#2f9ae0', wheel=True)


def fountain():
    """Four frogs around a stone bowl spit into it, a flower of water in the middle."""
    n = 'j_fountain'
    o, k = spot(n), dict(node='j_fountain')
    stone_ = surface('temple_stone', '#b9ab98', rough=.9, edge=.9, edge_color='#fff4dc', wear=0, scratch=.3, dirt=.15, tone=.24, shadow='#5a4a48', wheel=True, ink=.05)
    lathe('bowl', [(0, .0001), (0, 2.2), (.18, 2.25), (.24, 2.05), (.52, 2.02), (.60, 2.16), (.72, 2.14), (.74, 1.74), (.40, 1.68), (.38, .0001)], stone_, origin=o, axis=(0, 0, 1), seg=36, sharp=35, **k)
    lathe('pool', [(.50, .0001), (.50, 1.72)], water_mat(), origin=o, axis=(0, 0, 1), seg=36, **k)
    lathe('foot', [(.4, .60), (.9, .30), (1.5, .26), (1.62, .85), (1.80, .98), (1.86, .90), (1.74, .0001)], stone_, origin=o, axis=(0, 0, 1), seg=26, sharp=40, **k)
    lathe('dish', [(1.79, .0001), (1.79, .90)], water_mat(), origin=o, axis=(0, 0, 1), seg=26, **k)
    for i in range(8):  # what runs over
        a = math.tau * i / 8 + .2
        d = V(math.cos(a), math.sin(a), 0)
        soft = [o + d * .85 + V(0, 0, 1.84), o + d * 1.05 + V(0, 0, 1.62), o + d * 1.16 + V(0, 0, 1.05), o + d * 1.20 + V(0, 0, .50)]
        arm('fall', soft, [.03, .055, .06, .075], water_mat(), n, steps=2, sides=6)
    arm('jet', [o + V(0, 0, 1.75), o + V(0, 0, 2.45), o + V(0, 0, 2.75)], [.14, .10, .13], water_mat(), n, steps=2, sides=8)
    for i in range(6):
        a = math.tau * i / 6
        d = V(math.cos(a), math.sin(a), 0)
        arm('spray', [o + V(0, 0, 2.66), o + d * .28 + V(0, 0, 2.92), o + d * .52 + V(0, 0, 2.66), o + d * .62 + V(0, 0, 2.2)], [.07, .06, .05, .012], water_mat(), n, steps=2, sides=6)
    for i in range(4):
        a = i * 90 + 45
        d = V(math.cos(math.radians(a)), math.sin(math.radians(a)), 0)
        frog(o + d * 1.94 + V(0, 0, .71), a + 180, .82, n)
        p = o + d * 1.94 + V(0, 0, .71 + .46)
        arm('stream', [p - d * .42, p - d * .75 + V(0, 0, .16), p - d * 1.05 + V(0, 0, -.12), p - d * 1.18 + V(0, 0, -.62)], [.035, .05, .05, .06], water_mat(), n, steps=3, sides=6)
        rosette(o + V(math.cos(math.radians(a - 45)) * 2.25, math.sin(math.radians(a - 45)) * 2.25, 0), .48, n, 6, seed=i + 40)


def hill():
    """A little hill with a palm to lie under."""
    n = 'j_hill'
    o, k = spot(n), dict(node='j_hill')
    grass = surface('hill_grass', '#5cb62e', rough=.95, edge=.4, edge_color='#d8f47a', wear=0, scratch=0, dirt=0, tone=.3, shadow='#1f5a18', wheel=True, custom=lambda g, b: g.mix(g.smooth(.50, .62, g.noise(1.1, 4, .6, offset=5)), b, '#8ad03c'))
    for x, y, r, h in ((0, 0, 2.3, 1.15), (1.3, .8, 1.3, .60), (-1.2, -.9, 1.35, .62)):
        lathe('hill', smoothed([(-.02, r), (h * .18, r * .96), (h * .62, r * .66), (h * .92, r * .30), (h, .0001)], 3), grass, origin=o + V(x, y, 0), axis=(0, 0, 1), seg=26, sharp=180, squash=lambda t: 1 + .05 * math.sin(3 * t + r), **k)
    way = [o + V(-.35 + .9 * t * t, .15, 1.0 + 2.9 * t) for t in (0, .25, .5, .75, 1)]
    arm('trunk', way, [.30, .24, .20, .18, .17], surface('palm_trunk', '#a86c3a', rough=.85, edge=.8, edge_color='#f4c890', wear=0, scratch=.2, dirt=.1, tone=.24, shadow='#4a2610', wheel=True, ink=.055), n, steps=3, sides=11)
    for i in range(12):
        t = i / 11.5
        ring('joint', o + V(-.35 + .9 * t * t, .15, 1.05 + 2.8 * t), (1.6 * t, 0, 2.9), .28 - .11 * min(1, t * 1.6), .035, surface('palm_joint', '#8a5228', rough=.9, tone=.2, wheel=True), seg=12, sides=5, **k)
    for i in range(8):
        a = math.tau * i / 8 + .2
        frond(way[-1], (math.cos(a), math.sin(a), .6 + .3 * (i % 2)), 1.75 if i % 3 else 1.45, n, GREENERY[i % 3])
    for i in range(3):
        ball('nut', way[-1] + V(math.cos(i * 2.1) * .22, math.sin(i * 2.1) * .22, -.16), .17, plain('palm_nut', '#7a4422', '#d89a60', rough=.8, shadow='#30140a'), seg=(12, 9), **k)
    for i, (x, y, z, c) in enumerate(((1.25, -.7, .50, PINK), (.9, 1.25, .52, ORANGE), (-1.35, .55, .52, VIOLET), (.2, -1.6, .30, PINK))):
        rosette(o + V(x, y, z), .42, n, 6, seed=i + 60, turn=i)
        hibiscus(frame(o + V(x, y, z + .24), (.8, 0, .7)), .28, n, *c)
    pebbles(o, [(2.0, -.5, .24), (-1.9, 1.1, .26), (-.4, 2.1, .22)], n, 8)


def build():
    for make in (swing, slide, fountain, hill):
        make()
