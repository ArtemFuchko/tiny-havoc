"""The four shops of the jungle town: juice, explorer hats, flowers, drums. Huts of bamboo under straw, what they sell stands giant on the roof."""
from festive import glow_ball
from junglebig import planks, skirt, thatch
from junglegarden import ORANGE, PINK, VIOLET, half_nut, skin_drum, straw
from junglekit import *
from shopkit import DEEP, HIGH_, WIDE, front
from slothhat import hat

PICTURE, SHARP = 2560, True


def straw_roof(o, a, b, z, node, seed=1):
    """Two rows of straw all around a flat middle, where the sign stands."""
    rnd = random.Random(seed)
    for row, (out, z0, long) in enumerate(((.55, z + .30, 1.05), (.10, z + .72, .85))):
        for side in range(4):
            m = place(o, (0, 0, side * 90))
            deep, wide = (a, b) if side % 2 == 0 else (b, a)
            count = round((wide + 2 * out) / .50)
            for i in range(count):
                y = (i + .5) / count * 2 - 1
                w = (wide + out) / count * 1.12
                lift = .05 * (i % 2)
                far = long * rnd.uniform(.94, 1.10)
                top, low = m @ V(deep + out - .62, y * (wide + out - .35), z0 + lift), m @ V(deep + out - .62 + far * .72, y * (wide + out + .25), z0 - far * .68 + lift)
                side_ = m.to_3x3() @ V(0, 1, 0)
                plate('straw', [top - side_ * w, top + side_ * w, low + side_ * w, low - V(0, 0, .06), low - side_ * w], thatch(), thick=.10, bevel=.02, direction=m.to_3x3() @ V(.7, 0, 1), node=node)
    box('deck', (a * 2 - .1, b * 2 - .1, .20), o + V(0, 0, z + .78), planks(), bevel=.05, node=node)


def hut(o, n, stripes_, door_):
    """Walls of upright bamboo, tied at the corners; the front of all shops."""
    k = dict(node=n)
    box('wall', (DEEP - .2, WIDE - .2, HIGH_), o + V(0, 0, HIGH_ / 2 + .25), surface('hut_inside', '#8a5a24', rough=.9, tone=.2, wear=0), bevel=.02, **k)
    lathe('floor', [(0, .0001), (0, 3.55), (.18, 3.62), (.26, 3.5), (.27, .0001)], planks(), origin=o, axis=(0, 0, 1), seg=26, sharp=35, **k)
    for side in range(1, 4):  # the front has its door and window
        m = place(o, (0, 0, side * 90))
        deep, wide = (DEEP / 2, WIDE / 2) if side % 2 == 0 else (WIDE / 2, DEEP / 2)
        count = round(wide * 2 / .52)
        for i in range(count):
            p = m @ V(deep - .06, (i + .5) / count * 2 * wide - wide, .2)
            cane(p, p + V(0, 0, HIGH_ + .05 + .06 * math.sin(i * 2)), .27, n, step=1.05 + .2 * (i % 2), cap=False)
        cane(m @ V(deep + .24, -wide - .1, 1.55), m @ V(deep + .24, wide + .1, 1.55), .10, n)
    for y in (-WIDE / 2 + .10, -.72, WIDE / 2 - .10):
        cane(o + V(DEEP / 2 - .02, y, .2), o + V(DEEP / 2 - .02, y, HIGH_ + .2), .22, n, cap=False)
    box('sill', (.24, WIDE, .20), o + V(DEEP / 2 - .02, 0, HIGH_ - .05), planks(), bevel=.04, **k)
    for x in (-1, 1):
        for y in (-1, 1):
            lashing(o + V(x * DEEP / 2 * .98, y * WIDE / 2 * .98, HIGH_ - .25), (0, 0, 1), .28, n, 3, .05)
    front(o, n, stripes_, door_)
    straw_roof(o, DEEP / 2, WIDE / 2, HIGH_ + .30, n, len(n))
    for i, (x, y) in enumerate(((DEEP / 2 + .75, -WIDE / 2 - .35), (DEEP / 2 + .85, WIDE / 2 + .25), (-DEEP / 2 - .5, WIDE / 2 + .4), (-DEEP / 2 - .4, -WIDE / 2 - .5))):
        rosette(o + V(x, y, .05), .95, n, 8, seed=i, turn=i)
    for y, c in ((-WIDE / 2 - .30, PINK), (WIDE / 2 + .25, ORANGE)):
        hibiscus(frame(o + V(DEEP / 2 + 1.0, y, .85), (1, y * .1, .5)), .46, n, *c)


TOP = HIGH_ + 1.18


def juice():
    n = 'shop_juice'
    o = spot(n)
    hut(o, n, ('#ff8a1c', '#fff6ea'), '#3f8a3a')
    c = o + V(0, 0, TOP + 1.32)
    half_nut(c, 1.35, n, filled='#ffb02e')
    straw(c + V(-.35, .3, -.2), 1.7, n, '#ff4a6a', (-.15, .35))
    m = frame(c + V(.35, -.95, .35), (1, -.15, .15))  # a slice of an orange on the rim
    lathe('peel', [(-.10, .0001), (-.10, .74), (.10, .74), (.10, .0001)], plain('orange_peel', '#ff8a14', '#ffd08a', rough=.6), origin=m.translation, axis=m.to_3x3() @ V(1, 0, 0), seg=28, sharp=40, node=n)
    for i in range(8):
        a0, a1 = math.tau * (i + .08) / 8, math.tau * (i + .92) / 8
        hull('segment', [m @ V(x, math.cos(a) * r, math.sin(a) * r) for x in (.08, .14) for a, r in ((a0, .60), ((a0 + a1) / 2, .64), (a1, .60), ((a0 + a1) / 2, .10))], plain('orange_flesh', '#ffc04a', '#fff0b0', rough=.4), bevel=.02, node=n)
    for i in range(3):
        big_leaf(o + V(-.4 + i * .4, 1.2 * (-1) ** i, TOP + .05), (.2, (-1) ** i, .5), 1.0, .5, n, GREENERY[i], n=5)


def hats():
    n = 'shop_hats'
    o = spot(n)
    hut(o, n, ('#c9873a', '#fff6ea'), '#7a4a24')
    before = len(kit.PARTS)
    hat(o, dict(node=n))
    by = Matrix.Translation(o + V(0, 0, TOP + .05)) @ Matrix.Rotation(math.radians(-10), 4, 'Y') @ Matrix.Scale(1.95, 4) @ Matrix.Translation(-(o + V(-.05, 0, 2.31)))
    for part in kit.PARTS[before:]:
        part.mesh.transform(by)
    glow_ball(o + V(DEEP / 2 + .2, 0, HIGH_ + .55), .16, '#ffdf7a', n, rim='#ff9a1c')


def flowers():
    n = 'shop_flowers'
    o, k = spot(n), dict(node='shop_flowers')
    hut(o, n, ('#ff4f9a', '#fff6ea'), '#a83a6a')
    clay = plain('flower_pot', '#e07a3e', '#ffd0a8', rough=.8, shadow='#7a2f14')
    c = o + V(-.2, 0, TOP)
    lathe('pot', [(0, .0001), (0, .55), (.70, .82), (.72, .96), (1.02, 1.02), (1.06, .96), (1.04, .80), (.9, .0001)], clay, origin=c, axis=(0, 0, 1), seg=26, sharp=35, **k)
    arm('stem', [c + V(0, 0, .8), c + V(-.1, 0, 1.4), c + V(.15, 0, 1.95)], [.14, .12, .10], leaf_mat('#4fb02e'), n, sides=9)
    for s in (-1, 1):
        big_leaf(c + V(0, s * .1, 1.0), (.2, s, .7), 1.35, .62, n, GREENERY[1 if s > 0 else 2], droop=.4, n=6)
    hibiscus(frame(c + V(.18, 0, 1.95), (1, 0, .35)), 1.35, n, *PINK)
    for x, y, s, col in ((2.95, 1.9, .5, ORANGE), (3.3, 2.45, .42, VIOLET), (2.9, -2.55, .46, ORANGE)):
        p = o + V(x, y, .0)
        lathe('small', [(0, .0001), (0, s * .5), (s * .7, s * .72), (s * .9, s * .74), (s * .85, .0001)], clay, origin=p, axis=(0, 0, 1), seg=16, sharp=35, **k)
        rosette(p + V(0, 0, s * .8), s * 1.1, n, 6, seed=int(x * 9))
        hibiscus(frame(p + V(.05, 0, s * 1.6), (.8, 0, .7)), s * .8, n, *col)


def drums_():
    n = 'shop_drums'
    o = spot(n)
    hut(o, n, ('#2f8fb8', '#fff6ea'), '#8a3a24')
    skin_drum(o + V(-.15, 0, TOP - .05), 1.30, 1.75, n, '#d8452e')
    for a, b in (((.75, -.95, 1.80), (-.45, .15, 1.92)), ((.95, .75, 1.80), (-.35, -.25, 2.06))):
        cyl('stick', o + V(a[0], a[1], TOP + a[2]), o + V(b[0], b[1], TOP + b[2]), .09, planks(), seg=10, bevel=.02, node=n)
        ball('head', o + V(b[0], b[1], TOP + b[2] + .02), .23, plain('drum_felt', '#fff0d8', '#ffffff', rough=.9), seg=(14, 9), node=n)
    skin_drum(o + V(3.05, 2.05, 0), .46, .95, n, '#e8a52c')
    skin_drum(o + V(2.55, -3.25, 0), .38, 1.15, n, '#3f9a4a')


def build():
    for make in (juice, hats, flowers, drums_):
        make()
