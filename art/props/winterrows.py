"""Rows that a player draws around a yard in the winter town (one link of each, along x), and what lies at the ice."""
from snowkit import *

PICTURE, SHARP = 2048, True


def hedge():
    n = 'n_hedge'
    o = spot(n)
    foliage(o, ((-.26, .02, .44, .42), (.26, -.03, .46, .43), (0, .04, .60, .36)), n, 'spruce', .26, ground=.08, painted=4)
    pillow(o, (-.56, 0, .84), (.56, .02, .86), .66, n, h=.24, seed=2)
    drifts(o, ((-.28, -.42, .30), (.30, -.44, .26), (.02, .46, .32)), n)


def wall(name, seed):
    """One metre of stones with a pillow of snow."""
    o = spot(name)
    r_ = random.Random(seed)
    mats = [surface(f'wallstone{i}', c, rough=.9, edge=.9, edge_color='#f0ecf6', wear=0, tone=.24, scratch=.3, dirt=.2, wheel=True) for i, c in enumerate(('#9a93a2', '#857f90', '#aaa2ac'))]
    for row in range(2):
        cut = r_.uniform(.35, .65)
        for k, (a, b) in enumerate(((0, cut), (cut, 1))):
            box('stone', (b - a - .02, .52 - row * .05, .33), o + V(-.5 + (a + b) / 2, 0, .17 + row * .34), mats[(row * 2 + k + seed) % 3], rot=(0, r_.uniform(-2, 2), 0), bevel=.06, seg=2, node=name)
    pillow(o, (-.55, 0, .68), (.55, 0, .68), .60, name, h=.24, seed=seed)
    drifts(o, ((-.25, -.34, .24), (.28, .36, .26)), name, seed)


def icepost():
    n = 'n_icepost'
    o = spot(n)
    ice = clear()
    hull('block', [o + V(sx * w, sy * w, z) for sx in (-1, 1) for sy in (-1, 1) for z, w in ((.05, .20), (.98, .185))], ice, bevel=.05, seg=2, node=n)
    cap('foot', o + V(0, 0, -.03), .36, .16, n, seg=12)
    cap('hat', o + V(0, 0, .96), .21, .13, n, seg=10, seed=2)


def stone_():
    n = 'n_stone'
    o = spot(n)
    boulder(o + V(0, 0, .14), .42, n, 3)
    boulder(o + V(.36, .24, .05), .22, n, 5)
    cap('hat', o + V(0, 0, .38), .36, .20, n, seg=13, seed=1)
    drifts(o, ((-.30, .22, .26), (.12, -.38, .24)), n, 3)


def reed():
    n = 'n_reed'
    o, k = spot(n), dict(node='n_reed')
    straw = surface('dry_reed', '#c79a4e', rough=.9, edge=.8, edge_color='#ffe6a8', wear=0, scratch=0, dirt=0, tone=.3)
    brown = surface('reed_head', '#8a4a22', rough=.95, edge=.5, edge_color='#d99a5c', wear=0, scratch=.3, dirt=.1, tone=.2)
    for i in range(8):
        a, r, h = i * 2.4, .10 + .22 * (i % 3) / 2, .9 + .4 * math.sin(i * 1.7)
        p = o + V(math.cos(a) * r, math.sin(a) * r, 0)
        spike('blade', p, p + V(math.cos(a) * .34, math.sin(a) * .34, h), .07, straw, sides=4, **k)
    for i, (x, y, h) in enumerate(((.05, .08, 1.5), (-.16, -.10, 1.25), (.18, -.16, 1.1))):
        p = o + V(x, y, 0)
        cyl('stem', p, p + V(x * .3, y * .3, h + .1), .022, straw, seg=6, bevel=0, **k)
        cyl('head', p + V(x * .25, y * .25, h - .26), p + V(x * .29, y * .29, h + .06), .065, brown, seg=9, bevel=.02, **k)
        cap('hat', p + V(x * .29, y * .29, h + .05), .075, .08, n, seg=8)
    drifts(o, ((0, 0, .34),), n, 4)


def build():
    hedge()
    wall('n_wall_a', 1)
    wall('n_wall_b', 4)
    for make in (icepost, stone_, reed):
        make()
