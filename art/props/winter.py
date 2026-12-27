"""Winter things: snowman, sled, fir tree."""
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


def build():
    for make in (snowman, sled, fir):
        make()
