"""Rows that a player draws around a yard in the jungle town (one link of each, along x), and what lies at the water there."""
from junglegarden import ORANGE, PINK, VIOLET
from junglekit import *
from leafkit import foliage

PICTURE, SHARP = 2048, True


def hedge():
    """A metre of a hedge full of hibiscus."""
    n = 'j_hedge'
    o = spot(n)
    foliage(o, ((-.26, .02, .42, .42), (.26, -.03, .44, .43), (0, .04, .58, .36)), n, 'bush', .27, ground=.08, painted=4)
    for x, y, z, way, c, s in ((-.22, -.40, .56, (-.1, -1, .5), PINK, .25), (.26, -.38, .36, (.2, -1, .3), ORANGE, .20), (.16, .40, .62, (.1, 1, .5), PINK, .25), (-.30, .38, .40, (-.2, 1, .3), VIOLET, .20), (.02, .02, .92, (.1, -.2, 1), PINK, .24)):
        hibiscus(frame(o + V(x, y, z), way), s, n, *c)


def fence():
    """A metre of low bamboo, tied with rope."""
    n = 'j_fence'
    o = spot(n)
    for i, h in enumerate((.86, .74, .92, .78)):
        cane(o + V(-.375 + i * .25, 0, -.05), o + V(-.375 + i * .25, 0, h), .105, n, step=.42)
    for z, y in ((.30, -.13), (.60, .13)):
        cane(o + V(-.5, y, z), o + V(.5, y, z), .06, n, cap=False)
        for x in (-.125, .375):
            lashing(o + V(x, 0, z), (0, 0, 1), .105, n, 2, .035)


def toadstool():
    """A red mushroom of the first track, small enough for a border."""
    n = 'j_shroom'
    o, k = spot(n), dict(node='j_shroom')
    lathe('stem', smoothed([(-.05, .20), (.10, .17), (.40, .13), (.62, .17), (.66, .0001)], 2), plain('shroom_stem', '#fff2d8', '#ffffff', rough=.8, shadow='#c8a070'), origin=o, axis=(0, 0, 1), seg=14, sharp=180, **k)
    red = plain('shroom_red', '#e8261c', '#ff9a80', rough=.25, shadow='#8a0c14')
    lathe('cap', smoothed([(.50, .0001), (.50, .30), (.56, .42), (.70, .40), (.86, .27), (.95, .0001)], 2), red, origin=o, axis=(0, 0, 1), seg=20, sharp=180, **k)
    white_ = plain('shroom_dot', '#fff8ec', '#ffffff', rough=.4, ink=.02)
    for a, r, z, q in ((0, 0, .945, .095), (20, .27, .82, .08), (95, .28, .81, .065), (165, .26, .83, .085), (235, .29, .80, .065), (300, .27, .82, .08), (55, .39, .65, .05), (200, .39, .65, .055), (330, .39, .65, .05), (130, .39, .66, .05), (265, .39, .66, .05)):
        ball('dot', o + V(math.cos(math.radians(a)) * r, math.sin(math.radians(a)) * r, z), q, white_, (1, 1, .55), rot=(0, 0, a), seg=(10, 6), **k)
    rosette(o + V(.12, .16, 0), .24, n, 5, seed=3)


def stones():
    n = 'j_stone'
    o = spot(n)
    pebbles(o, [(0, 0, .40), (.36, .24, .22), (-.30, .28, .17)], n, 4)
    ball('moss', o + V(-.06, .02, .36), .24, moss_mat(), (1.2, 1, .35), seg=(12, 7), node=n)
    rosette(o + V(-.30, -.26, 0), .34, n, 6, seed=9)


def reed():
    n = 'j_reed'
    o = spot(n)
    for i in range(6):
        a, r = i * 2.4, .08 + .05 * i
        p = o + V(math.cos(a) * r, math.sin(a) * r, 0)
        cane(p, p + V(math.cos(a) * .12, math.sin(a) * .12, 1.0 + .35 * math.sin(i * 1.7)), .045, n, step=.34)
        big_leaf(p + V(math.cos(a) * .10, math.sin(a) * .10, .82), (math.cos(a), math.sin(a), .8), .55, .16, n, GREENERY[i % 3], n=4, thick=.02)


def lily():
    """Round leaves on the water and a pink flower."""
    n = 'j_lily'
    o, k = spot(n), dict(node='j_lily')
    pad = leaf_mat('#38b04a', '#d8ff9a')
    for x, y, r, turn in ((-.18, .05, .42, .4), (.36, .26, .28, 2.2), (.25, -.36, .24, 4.4)):
        edge = [(math.cos(turn + .22 + (math.tau - .44) * i / 18) * r, math.sin(turn + .22 + (math.tau - .44) * i / 18) * r) for i in range(19)]
        points = [(x, y)] + [(x + a, y + b) for a, b in edge]
        loft('pad', [[o + V(a, b, z + (.03 if j else 0)) for j, (a, b) in enumerate(points)] for z in (.0, .035)], pad, bevel=0, sharp=40, **k)
    hibiscus(frame(o + V(-.18, .05, .06), (.1, 0, 1)), .30, n, *PINK)


def build():
    for make in (hedge, fence, toadstool, stones, reed, lily):
        make()
