"""Things of the jungle town that only one car has: a catapult for coconuts and an iron totem for Tank, a raft and a skull rock with treasure for Pirate."""
from ironkit import *
from junglebig import planks
from junglegarden import ORANGE, PINK
from junglekit import *
from junglestunts import husk

PICTURE, SHARP = 2560, True


def catapult():
    """Throws coconuts along +x: a beam of a trunk with a spoon, on wheels of scrap."""
    n = 'a_catapult'
    o, k, wood = spot(n), dict(node='a_catapult'), timber()
    for s in (-1, 1):
        beam('frame', o + V(-2.1, s * .85, .62), o + V(2.1, s * .85, .62), .30, .30, wood, bevel=.05, **k)
        for x in (-1.45, 1.45):
            tread_tyre(o + V(x, s * 1.28, .58), n, .58, .38, axis=(0, s, 0), n=12, rim='#d9962c')
        beam('leg', o + V(-.75, s * .85, .70), o + V(.15, s * .72, 2.45), .24, .24, wood, bevel=.04, **k)
        beam('leg', o + V(1.05, s * .85, .70), o + V(.20, s * .72, 2.45), .24, .24, wood, bevel=.04, **k)
        lashing(o + V(.17, s * .72, 2.36), (0, s, 0), .24, n, 3, .05)
    for x in (-1.9, 0, 1.9):
        beam('cross', o + V(x, -.95, .62), o + V(x, .95, .62), .26, .24, wood, bevel=.04, **k)
    cyl('axle', o + V(.17, -.98, 2.42), o + V(.17, .98, 2.42), .15, grey_(), seg=12, bevel=.03, **k)
    a, b = o + V(1.05, 0, 3.05), o + V(-2.0, 0, .98)
    arm('beam', [a, o + V(.17, 0, 2.42), b], [.17, .20, .14], bark_mat(), n, steps=5, sides=11)
    for t in (.2, .5, .8):
        lashing(a.lerp(b, t), b - a, .17, n, 3, .05)
    lathe('spoon', [(-.32, .0001), (-.28, .34), (-.05, .56), (.06, .60), (.06, .50), (-.12, .42), (-.18, .0001)], iron('spoon_rust', '#a85a26', .4, 11, edge_color='#ffc890'), origin=b + V(-.42, 0, .16), axis=(-.25, 0, 1), seg=20, sharp=40, **k)
    ball('nut', b + V(-.44, 0, .50), .42, husk(), (1, 1, 1.08), seg=(18, 12), **k)
    drum(o + V(1.35, 0, 2.05), n, .40, .85, color='#d9722c', lid=True)  # the weight
    tube('rope', [a, o + V(1.35, 0, 2.85)], .05, twine(), corner=0, sides=6, **k)
    for x, y, r in ((-.55, 2.15, .32), (.10, 2.25, .28), (-.22, 2.10, .30), (-.25, 1.85, .26)):
        ball('nut', o + V(x, y, r + (.42 if y < 2 else 0)), r, husk(), (1, 1, 1.08), seg=(14, 9), **k)
    for i, (x, y) in enumerate(((2.3, 1.5), (-2.4, -1.4), (.4, -1.75))):
        rosette(o + V(x, y, 0), .6, n, 7, seed=i, turn=i)


def totem():
    """Three faces of scrap on top of each other, wings of sheet iron; +x looks at you."""
    n = 'a_totem'
    o, k = spot(n), dict(node='a_totem')
    red, yellow, teal = iron('totem_red', '#c8402a', .3, 7, edge_color='#ffc0a0'), iron('totem_yellow', '#e0a028', .3, 21, edge_color='#fff0b0'), iron('totem_teal', '#2f8f94', .3, 33, edge_color='#b0f4ec')
    tread_tyre(o + V(0, 0, .02), n, 1.35, .55, n=15)
    pale_, dark_ = enamel('totem_white', '#fff2dc'), black()
    for i, (mat, z, r) in enumerate(((red, .50, .82), (yellow, 1.95, .76), (teal, 3.40, .70))):
        lathe('drum', [(0, .0001), (0, r), (.10, r + .06), (.20, r), (1.20, r), (1.30, r + .06), (1.40, r), (1.42, .0001)], mat, origin=o + V(0, 0, z), axis=(0, 0, 1), seg=24, sharp=35, **k)
        for s in (-1, 1):
            c = o + V(r * .86, s * r * .44, z + .92)
            ring('eye', c, (1, s * .45, 0), .20, .065, bright(), seg=16, sides=6, **k)
            ball('white', c, .18, pale_, (.45, 1, 1), rot=(0, 0, s * 25), seg=(14, 9), **k)
            ball('pupil', c + V(.07, s * .02, 0), .085, dark_, (.5, 1, 1), seg=(10, 6), **k)
            beam('brow', c + V(.10, -s * .22, .16 - i * .02), c + V(.02, s * .24, .30), .10, .10, dark_, bevel=.02, **k)
        hull('nose', [o + V(r + d, y, z + h) for d, y, h in ((-.05, -.13, .52), (-.05, .13, .52), (.26, -.10, .55), (.26, .10, .55), (-.05, 0, .98))], mat, bevel=.03, **k)
        mouth = [o + V(r * (1 - .28 * (u * .44) ** 2 * 2) + .02, u * r * .52, z + .28 + (-.05 if i == 1 else .05) * (1 - abs(u))) for u in (-1, -.5, 0, .5, 1)]
        tube('mouth', mouth, .11, dark_, corner=0, sides=8, **k)
        for u in (-.7, -.25, .25, .7):
            box('tooth', (.10, .13, .15), o + V(r * .97 + .05, u * r * .5, z + .32), pale_, rot=(0, 0, u * 28), bevel=.02, **k)
    for s in (-1, 1):  # wings
        for j in range(4):
            a, z = math.radians(18 + j * 17), 4.35 - j * .05
            tip = o + V(-.05, s * (.55 + math.cos(a) * 1.55), z + math.sin(a) * 1.0 - .45)
            root = o + V(-.05, s * .55, z - .35 + j * .16)
            hull('feather', [root + V(d, 0, h) for d in (-.04, .04) for h in (-.14, .14)] + [tip + V(d, 0, h) for d in (-.04, .04) for h in (-.10, .10)] + [tip + V(d, s * .18, .02) for d in (-.03, .03)], (red, yellow, teal, red)[j], bevel=.02, **k)
    lathe('crown', [(0, .0001), (0, .62), (.08, .60), (.10, .30), (.35, .16), (.62, .0001)], yellow, origin=o + V(0, 0, 4.82), axis=(0, 0, 1), seg=18, sharp=35, **k)
    for i in range(6):
        a = math.tau * i / 6
        rosette(o + V(math.cos(a) * 1.55, math.sin(a) * 1.55, 0), .55, n, 6, seed=i, turn=a)
    hibiscus(frame(o + V(1.45, .75, .62), (1, .3, .6)), .36, n, *PINK)


def raft():
    """Bamboo tied together, a barrel and a chest on it, a striped sail."""
    n = 'a_raft'
    o, k, wood = spot(n), dict(node='a_raft'), planks()
    for i in range(9):
        y = (i - 4) * .42
        long = 2.35 + .22 * math.sin(i * 2.4)
        cane(o + V(-long, y, .26), o + V(long, y, .26 + .02 * math.sin(i)), .215, n, step=1.0)
    for x in (-1.6, 0, 1.6):
        cane(o + V(x, -1.95, .55), o + V(x, 1.95, .55), .11, n)
        for i in range(9):
            lashing(o + V(x, (i - 4) * .42, .55), (1, 0, 0), .13, n, 1, .045)
    arm('mast', [o + V(-.2, 0, .4), o + V(-.2, 0, 4.3)], [.13, .09], wood, n, sides=10)
    cane(o + V(-.12, -1.45, 3.85), o + V(-.12, 1.45, 3.85), .08, n)
    cane(o + V(-.12, -1.35, 1.65), o + V(-.12, 1.35, 1.65), .08, n)
    sail = surface('raft_sail', '#fff0d0', rough=.9, edge=.6, edge_color='#ffffff', wear=0, scratch=.2, dirt=.2, tone=.2, wheel=True, custom=lambda g, b: g.mix(g.smooth(.48, .52, g.math('FRACT', g.mul(g.split(g.pos)[2], 1.35))), b, '#d8402c'))
    loft('sail', [[o + V(-.12 + .42 * math.sin(math.pi * t) * math.cos(u * 1.3) + d, u * 1.3, 3.80 - 2.1 * t) for d, line in ((0, (-1, -.5, 0, .5, 1)), (-.05, (1, .5, 0, -.5, -1))) for u in line] for t in (0, .2, .4, .6, .8, 1)], sail, bevel=0, sharp=80, **k)
    big_leaf(o + V(-.2, 0, 4.2), (-1, .3, .3), .9, .42, n, GREENERY[1], n=5)
    drum(o + V(-1.55, .95, .48), n, .42, 1.0, color='#8a4a20', band=False)
    chest, gold_ = surface('chest_wood', '#8a4a20', rough=.75, edge=.9, edge_color='#ffd8a0', wear=.05, tone=.3, scratch=.4, dirt=.2, wheel=True), gold('chest_gold', '#d8a032')
    m = place(o + V(.95, -.75, .70), (0, 0, 18))
    box('chest', (.70, 1.05, .50), m @ V(0, 0, .25), chest, rot=(0, 0, 18), bevel=.05, **k)
    cyl('lid', m @ V(0, -.52, .50), m @ V(0, .52, .50), .35, chest, seg=16, bevel=.04, **k)
    for y in (-.38, .38):
        ring('band', m @ V(0, y, .50), m.to_3x3() @ V(0, 1, 0), .35, .045, gold_, seg=18, sides=6, **k)
        box('band', (.76, .11, .50), m @ V(0, y, .25), gold_, rot=(0, 0, 18), bevel=.02, **k)
    box('lock', (.10, .18, .20), m @ V(.38, 0, .48), gold_, rot=(0, 0, 18), bevel=.03, **k)
    beam('oar', o + V(-1.9, -1.3, .75), o + V(1.2, -1.75, .85), .10, .08, wood, bevel=.02, **k)
    box('blade', (.75, .32, .06), o + V(1.45, -1.78, .87), wood, rot=(0, 0, -8), bevel=.03, **k)
    for i in range(3):
        p = o + V(.35 + i * .32, 1.15 + .12 * (i % 2), .70)
        ball('nut', p, .20, husk(), seg=(12, 9), **k)


def skull():
    """A rock like a skull; treasure glitters in its mouth, +x."""
    n = 'a_skull'
    o, k = spot(n), dict(node='a_skull')
    bone = surface('skull_rock', '#cfc4b0', rough=.9, edge=.9, edge_color='#fff8e8', wear=0, scratch=.3, dirt=.25, tone=.3, shadow='#5a4c48', wheel=True, ink=.055)
    lathe('dome', smoothed([(-.1, 1.75), (.35, 1.80), (1.0, 1.95), (1.9, 1.98), (2.8, 1.60), (3.35, .90), (3.55, .0001)], 3), bone, origin=o + V(-.35, 0, 0), axis=(0, 0, 1), seg=30, sharp=180, squash=lambda t: 1 + .035 * math.sin(3 * t + 1) + .03 * math.sin(7 * t), **k)
    deep = black('skull_dark', '#241a1e')
    for s in (-1, 1):
        ball('brow', o + V(1.05, s * .72, 2.52), .62, bone, (.62, 1.05, .52), rot=(s * 10, 0, 0), seg=(18, 12), **k)
        ball('socket', o + V(1.14, s * .72, 2.0), .50, deep, (.70, 1, 1.02), seg=(18, 12), **k)
        glow_ball(o + V(1.42, s * .72, 1.98), .13, '#fff0a0', n, rim='#ff9a1c')
        ball('cheek', o + V(1.05, s * 1.12, 1.30), .48, bone, (.75, .9, .8), seg=(16, 10), **k)
        ball('nostril', o + V(1.52, s * .15, 1.52), .16, deep, (.6, .75, 1.35), seg=(10, 7), **k)
    ball('mouth', o + V(1.05, 0, .52), .85, deep, (.75, 1.12, .82), seg=(20, 12), **k)
    for i in range(6):
        y = (i - 2.5) * .29
        box('tooth', (.24, .24, .34), o + V(1.62 - abs(y) * .22, y, 1.04 - abs(y) * .05), surface('skull_tooth', '#f4ead4', rough=.6, edge=.8, wear=0, tone=.16, scratch=.2, dirt=.15, wheel=True), rot=(0, 0, -y * 24), bevel=.05, **k)
    coin = surface('coin_gold', '#ffd030', rough=.25, metal=.1, ink=.03, wheel=True, edge=.8, edge_color='#fff8c8', wear=0, tone=.16, scratch=.1, dirt=0)
    lathe('gold', smoothed([(-.02, 1.05), (.18, .85), (.42, .40), (.50, .0001)], 2), coin, origin=o + V(1.35, 0, 0), axis=(0, 0, 1), seg=20, sharp=180, **k)
    for i in range(20):
        a, q = i * 2.4, .95 * math.sqrt(i / 20)
        p = o + V(1.45 + math.cos(a) * q * .85, math.sin(a) * q, .50 - q * q * .42)
        cyl('coin', p, p + V(.02 * math.cos(a), .02 * math.sin(a), .05), .13, coin, seg=11, bevel=.01, **k)
    for y, color in ((-.35, '#e0342a'), (.42, '#2f8fe0'), (.05, '#3fb83a')):
        ball('gem', o + V(1.85, y, .34), .13, plain('gem' + color, color, '#ffffff', rough=.1), (1, 1, .85), seg=(6, 4), **k)
    for i, (x, y, z, r) in enumerate(((-.6, .3, 3.42, .9), (-1.6, -.6, 2.7, .7), (.1, -.9, 3.1, .6), (1.7, 1.6, 0, .7), (1.3, -1.9, 0, .75), (-2.2, .9, 0, .8), (-1.2, -2.0, 0, .7))):
        rosette(o + V(x, y, z), r, n, 7, seed=i + 3, turn=i)
    for a, b in (((-.4, 1.5, 3.0), (.9, 1.62, 1.2)), ((.2, -1.4, 3.0), (.8, -1.7, 1.4))):
        tube('vine', [o + V(*a), o + (V(*a) + V(*b)) * .5 + V(.25, .15, .1), o + V(*b)], .06, plain('liana', '#4a9a34', '#a8e060', rough=.7), corner=.3, sides=7, **k)
    pebbles(o, [(2.1, 1.1, .28), (2.2, -1.2, .24), (-1.9, -1.4, .34), (-1.5, 1.8, .30)], n, 6)


def build():
    for make in (catapult, totem, raft, skull):
        make()
