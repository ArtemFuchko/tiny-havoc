"""Winter things: snowman, lost mitten, sled, snow shovel, fir tree, snowballs."""
from frost import *


def snowman():
    """Looks along +x."""
    o = spot('snowman')
    white, coal = snow(), black('coal', '#1c1a22', rough=.7, edge=.5, edge_color='#7a7690')
    wool = surface('scarf', '#c8201f', rough=.9, edge=.5, edge_color='#ff8a78', wear=0, scratch=0, dirt=0, tone=.12, custom=knitted(9))
    hat = surface('hat', '#33303c', rough=.8, edge=.8, edge_color='#8d86a4', wear=.05, tone=.2, scratch=.2, dirt=.1, custom=frosted(.2))
    band = surface('band', '#a3222a', rough=.8, edge=.4, wear=0, scratch=0, tone=.1)
    carrot = surface('carrot', '#f5801e', rough=.6, edge=.5, edge_color='#ffd090', wear=0, scratch=.2, dirt=.1, tone=.3)
    wood = surface('twig', '#5a3a26', rough=.9, edge=.6, edge_color='#b98c60', wear=0, tone=.3, custom=frosted(.3))
    k = dict(node='snowman')
    for z, r, q in ((.86, 1.08, .92), (2.16, .80, .94), (3.2, .60, .96)):
        ball('ball', o + V(0, 0, z), r, white, (1, 1, q), seg=(26, 16), **k)
    cap('foot', o + V(0, 0, -.03), 1.5, .34, 'snowman', seg=26, seed=2)
    ring('scarf', o + V(.02, 0, 2.78), (.08, 0, 1), .5, .17, wool, seg=24, sides=10, flat=.8, **k)
    for y, z, tilt in ((.26, 1.95, .1), (.46, 2.08, .22)):
        hull('tail', [o + V(x, y + dy + tilt * (2.7 - zz), zz) for zz, x0 in ((2.72, .56), (z, .84)) for x in (x0 - .05, x0 + .06) for dy in (-.14, .14)], wool, bevel=.04, seg=2, **k)
    for s in (-1, 1):
        ball('eye', o + V(.53, s * .2, 3.34), .075, coal, seg=(10, 8), **k)
        tube('arm', [o + V(0, s * .62, 2.3), o + V(.1, s * 1.2, 2.5), o + V(.1, s * 1.66, 2.96)], .06, wood, corner=.1, sides=7, **k)
        for a, b in (((.1, 1.46, 2.76), (.32, 1.72, 2.84)), ((.1, 1.4, 2.7), (-.1, 1.4, 3.04))):
            cyl('finger', o + V(a[0], s * a[1], a[2]), o + V(b[0], s * b[1], b[2]), .045, wood, r2=.025, seg=6, bevel=0, **k)
    for i in range(6):
        a = math.radians(-50 + i * 20)
        ball('smile', o + V(.55 - abs(i - 2.5) * .012, math.sin(a) * .3, 3.12 - math.cos(a) * .14 + .02), .04, coal, seg=(8, 6), **k)
    for z, x in ((1.84, .74), (2.16, .80), (1.2, 1.0), (.82, 1.07)):
        ball('button', o + V(x, 0, z), .08, coal, seg=(10, 8), **k)
    cyl('nose', o + V(.5, 0, 3.22), o + V(1.2, .04, 3.16), .11, carrot, r2=.012, seg=12, bevel=0, **k)
    h = dict(origin=o + V(-.04, 0, 3.66), axis=(-.12, .05, 1), node='snowman', seg=24, sharp=35)
    lathe('brim', [(0, .0001), (0, .66), (.05, .7), (.1, .68), (.1, .0001)], hat, **h)
    lathe('band', [(.09, .47), (.26, .47)], band, **h)
    lathe('hat', [(.26, .45), (.72, .48), (.78, .44), (.78, .0001)], hat, **h)
    cap('hat_snow', o + V(-.13, .04, 4.4), .4, .2, 'snowman', seg=16, seed=4)


def mitten():
    """Lies on its back, fingers along +x."""
    o = spot('mitten')
    red = surface('wool_red', '#cf1f1f', rough=.95, edge=.35, edge_color='#ff8a78', wear=0, scratch=0, dirt=0, tone=.14, custom=knitted(7))
    white = surface('wool_white', '#f3e9e2', rough=.95, edge=.3, edge_color='#ffffff', wear=0, scratch=0, dirt=0, tone=.1, custom=knitted(7))
    def slice_(x, w, z0, z1, y=0.0, n=14):
        return [o + V(x, y + math.cos(t) * w, (z0 + z1) / 2 + math.sin(t) * (z1 - z0) / 2) for t in (2 * math.pi * i / n for i in range(n))]
    k = dict(node='mitten', sharp=70)
    loft('hand', [slice_(-1.0, .62, .06, .62), slice_(-.7, .74, .02, .78), slice_(-.1, .92, 0, .92), slice_(.6, .96, 0, .94), slice_(1.2, .82, .04, .84), slice_(1.55, .52, .14, .68), slice_(1.7, .18, .3, .5)], red, sub=1, **k)
    loft('thumb', [[o + V(x + math.sin(a) * math.cos(t) * -r, y + math.cos(a) * math.cos(t) * r, .42 + math.sin(t) * r * .9) for t in (2 * math.pi * i / 12 for i in range(12))] for x, y, r, a in ((-.75, .35, .30, .9), (-.35, .72, .36, .8), (.1, 1.04, .36, .6), (.5, 1.22, .32, .4), (.8, 1.3, .2, .3), (.9, 1.32, .07, .3))], red, sub=1, **k)
    loft('cuff', [slice_(-1.75, .74, 0, .84), slice_(-1.7, .82, -.02, .9), slice_(-1.15, .82, -.02, .9), slice_(-.8, .78, 0, .84), slice_(-.74, .6, .1, .7)], white, sub=1, **k)
    loft('hole', [slice_(-1.772, .56, .13, .69), slice_(-1.70, .5, .18, .62)], black(), node='mitten')
    cap('snow', o + V(.9, -.2, .84), .5, .2, 'mitten', stretch=(1.2, .9), seed=2)
    cap('foot', o + V(0, .1, -.03), 1.5, .2, 'mitten', stretch=(1.45, 1), seg=26, seed=5)


def sled():
    """Wooden sled, front at +x."""
    o = spot('sled')
    wood = surface('sled_wood', '#c27a33', rough=.55, edge=.8, edge_color='#ffd79c', wear=.14, wear_color='#7a4a22', tone=.26, scratch=.35, dirt=.15, custom=frosted(.18))
    iron = surface('sled_red', '#b3201c', rough=.35, metal=.2, edge=.8, edge_color='#ff9a80', wear=.3, tone=.14, scratch=.3, dirt=.1, custom=frosted(.1))
    for s in (-1, 1):
        tube('runner', [o + V(-1.9, s * .62, .07), o + V(1.3, s * .62, .07), o + V(2.0, s * .62, .3), o + V(2.1, s * .6, .9), o + V(1.7, s * .55, 1.06)], .075, iron, corner=.4, sides=8, node='sled')
        for x in (-1.3, 0, 1.2):
            tube('leg', [o + V(x - .14, s * .62, .1), o + V(x, s * .52, .62), o + V(x + .14, s * .62, .1)], .055, iron, corner=.1, sides=7, node='sled')
    for x in (-1.3, 0, 1.2):
        beam('cross', o + V(x, -.66, .64), o + V(x, .66, .64), .2, .1, wood, bevel=.02, node='sled')
    for i in range(5):
        y = (i - 2) * .29
        n = 1.75 - abs(i - 2) * .1
        beam('board', o + V(-1.8, y, .74), o + V(n, y, .74), .25, .09, wood, bevel=.025, node='sled')
    rope = surface('rope', '#d8c49a', rough=.95, edge=.4, wear=0, tone=.3, scratch=0)
    tube('rope', [o + V(1.75, -.55, 1.05), o + V(2.7, -.35, .4), o + V(3.2, 0, .1), o + V(2.7, .4, .2), o + V(1.75, .55, 1.05)], .045, rope, corner=.5, sides=6, node='sled')
    slab('snow', (1.3, 1.2, .3), o + V(-1.0, .05, .78), 'sled')
    slab('snow', (.7, .7, .2), o + V(.7, -.2, .78), 'sled')
    cap('foot', o + V(-.2, 0, -.03), 1.2, .14, 'sled', stretch=(1.9, 1), seg=26, seed=1)


def shovel():
    """Snow shovel stuck in a heap."""
    o = spot('shovel')
    blade = surface('blade', '#e8a81c', rough=.4, edge=.8, edge_color='#fff0a0', wear=.22, wear_color='#8a6a30', tone=.16, scratch=.5, dirt=.15, custom=frosted(.15))
    wood = surface('shaft', '#a8662c', rough=.6, edge=.7, edge_color='#ffd090', wear=.1, tone=.28, scratch=.35, dirt=.1)
    up = V(-.26, .05, 1).normalized()
    m = frame(o + V(.3, 0, .35), up, up=(1, 0, 0))
    rows = []
    for h, w, sag in ((-.3, .85, .0), (.4, .9, .03), (1.0, .86, .06), (1.25, .5, .0), (1.3, .2, -.05)):
        line = [(math.cos(math.pi * i / 8) * w, sag + .22 * (math.cos(math.pi * i / 8)) ** 2) for i in range(9)]
        rows.append([m @ V(h, y, z) for y, z in line] + [m @ V(h, y, z - .07) for y, z in reversed(line)])
    loft('blade', rows, blade, bevel=.015, node='shovel')
    for y in (-.4, 0, .4):
        beam('rib', m @ V(.0, y, .02), m @ V(1.0, y, .05), .06, .08, blade, bevel=.02, node='shovel')
    cyl('shaft', m @ V(.7, 0, -.03), m @ V(4.0, 0, -.03), .085, wood, seg=12, node='shovel')
    grip = dark('grip', '#2c2c36', edge=.7, edge_color='#9d97b0')
    tube('grip', [m @ V(3.9, 0, -.03), m @ V(4.1, .3, -.03), m @ V(4.5, .3, -.03), m @ V(4.5, -.3, -.03), m @ V(4.1, -.3, -.03), m @ V(3.9, 0, -.03)], .075, grip, corner=.12, sides=8, node='shovel')
    cap('heap', o + V(0, 0, -.05), 1.5, .8, 'shovel', seg=26, seed=3)
    cap('heap', o + V(.7, .6, -.05), .9, .55, 'shovel', seg=20, seed=7)


def fir():
    o = spot('fir')
    green = surface('needles', '#1f6b45', rough=.9, edge=.9, edge_color='#8fe0a8', wear=0, scratch=0, dirt=0, tone=.3, custom=frosted(.35), shade=.9)
    bark = surface('bark', '#5a3c28', rough=.9, edge=.6, edge_color='#b98c60', wear=0, tone=.35, custom=frosted(.2))
    lathe('trunk', [(0, .34), (.3, .26), (1.2, .2)], bark, origin=o, axis=(0, 0, 1), seg=12, node='fir')
    for i, (z, r, h) in enumerate(((.9, 1.75, 1.5), (1.9, 1.42, 1.4), (2.85, 1.08, 1.3), (3.7, .74, 1.3))):
        star = lambda t, i=i: 1 + .13 * math.sin(9 * t + i) + .05 * math.sin(4 * t + i * 2)
        lathe('tier', [(z + .16, .0001), (z + .1, r * .55), (z, r), (z + .1, r * .96), (z + h * .45, r * .52), (z + h, r * .16), (z + h * 1.02, .0001)], green, origin=o, axis=(0, 0, 1), seg=36, squash=star, sharp=60, node='fir')
        for j in range(4):
            a = 1.57 * j + i * .8
            cap('load', o + V(math.cos(a) * r * .66, math.sin(a) * r * .66, z + h * .2), r * .32, .24, 'fir', seg=12, seed=i + j)
    cap('tip', o + V(0, 0, 4.72), .2, .4, 'fir', seg=12)
    cap('foot', o + V(0, 0, -.03), 1.4, .3, 'fir', seg=24, seed=4)


def snowballs():
    o = spot('snowballs')
    for x, y, z, r in ((0, 0, .72, .8), (1.35, .3, .5, .58), (.5, -1.1, .42, .5), (.6, -.1, 1.7, .42)):
        ball('ball', o + V(x, y, z), r, snow(), (1, 1, .94), (0, 0, r * 90), seg=(20, 12), node='snowballs')
    cap('foot', o + V(.4, -.2, -.03), 1.6, .24, 'snowballs', seg=24, seed=8)


def build():
    for make in (snowman, mitten, sled, shovel, fir, snowballs):
        make()
