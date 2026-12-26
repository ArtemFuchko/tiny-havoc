"""The giant present of Gift Run: cars jump right through it. Built four times smaller than it stands in the game. `bigskin` is the paper over the hole, it goes when the first car comes."""
from festive import *

PICTURE, SHARP = 2048, True
LONG, HALF, LOW, HIGH = 6.5, 2.5, -1.25, 4.55  # along the road, inside to both sides, down into the pond, up to the lid
HOLE = (1.62, 2.02, 1.72)  # its middle over the road, how far to the sides and up
N = 14


def torn(i, k=1.0):
    """A point on the ragged edge of the hole."""
    a = math.tau * i / N + .2
    r = k * (1.06 if i % 2 else .92) * (1 + .05 * math.sin(i * 5.3))
    return max(-HALF + .04, min(HALF - .04, math.sin(a) * HOLE[1] * r)), HOLE[0] + math.cos(a) * HOLE[2] * r


def rim(i):
    """The same direction on the edge of the front."""
    a = math.tau * i / N + .2
    dy, dz = math.sin(a), math.cos(a)
    k = min((HALF + .1) / max(abs(dy), 1e-3), (HIGH - HOLE[0]) / dz if dz > 1e-3 else 1e9, (LOW - HOLE[0]) / dz if dz < -1e-3 else 1e9)
    return dy * k, HOLE[0] + dz * k


def dotted(color, dot):
    """Wrapping paper with big soft dots."""
    def look(g, base):
        x, y, z = g.split(g.pos)
        side = g.add(x, y)
        u, v = g.math('FRACT', g.mul(side, 1.1)), g.math('FRACT', g.mul(z, 1.1))
        far = g.add(g.mul(g.add(u, -.5), g.add(u, -.5)), g.mul(g.add(v, -.5), g.add(v, -.5)))
        return g.mix(g.inv(g.smooth(.035, .045, far)), base, dot)
    return look


def loops(at, size, mat, turn):
    """Two open loops of a wide ribbon and its two tails."""
    m = place(at, (0, 0, turn), (size,) * 3)
    for s in (-1, 1):
        path = round_path([m @ V(0, s * y, z) for y, z in ((.02, .10), (.45, .22), (1.0, .42), (1.12, .72), (.86, .88), (.44, .66), (.04, .24))], .22 * size, steps=6)
        wide, thin = .27 * size, .028 * size
        sweep('loop', path, [(-thin, -wide), (thin, -wide), (thin, wide), (-thin, wide)], mat, up=m.to_3x3() @ V(1, 0, 0), bevel=0, node='bigbox')
        plate('tail', [m @ V(x, s * y, z) for x, y, z in ((-.22, .1, .05), (.22, .1, .05), (.30, 1.05, .02), (0, .88, .02), (-.30, 1.05, .02))], mat, thick=.05 * size, bevel=.01, node='bigbox')


def bigbox():
    o = spot('bigbox')
    k = dict(node='bigbox')
    red = surface('wrap_red', '#d81f2c', rough=.32, edge=.7, edge_color='#ffb0a0', wear=0, scratch=.1, dirt=.04, tone=.12, custom=dotted('#d81f2c', '#ffd24a'))
    plain = surface('wrap_lid', '#e02a34', rough=.32, edge=.7, edge_color='#ffb0a0', wear=0, scratch=.1, dirt=.04, tone=.12)
    gold = surface('tape_gold', '#ffc22a', rough=.22, metal=.15, edge=.7, edge_color='#fff4c8', wear=0, scratch=.1, dirt=.04, tone=.14)
    inner = surface('lining', '#ff8fb8', rough=.6, edge=.4, edge_color='#ffffff', wear=0, scratch=0, dirt=.03, tone=.12, shadow='#c0457a', custom=dotted('#ff8fb8', '#fff2c4'))
    paper = surface('torn', '#fff6ec', rough=.7, edge=.5, edge_color='#ffffff', wear=0, scratch=0, dirt=.03, tone=.08, shadow='#d8a89a')
    for s in (-1, 1):
        box('side', (LONG, .12, HIGH - LOW), o + V(0, s * (HALF + .10), (HIGH + LOW) / 2), red, bevel=.03, **k)
        box('lining', (LONG - .1, .04, HIGH - LOW), o + V(0, s * (HALF + .02), (HIGH + LOW) / 2), inner, bevel=.01, **k)
        box('band', (.95, .10, HIGH - LOW), o + V(0, s * (HALF + .19), (HIGH + LOW) / 2), gold, bevel=.03, **k)
        box('lid', (LONG + .55, .16, 1.05), o + V(0, s * (HALF + .30), HIGH - .32), plain, bevel=.05, seg=3, **k)
        box('lid', (.16, HALF * 2 + .76, 1.05), o + V(s * (LONG / 2 + .20), 0, HIGH - .32), plain, bevel=.05, seg=3, **k)
        box('lid_band', (1.0, .12, 1.12), o + V(0, s * (HALF + .40), HIGH - .32), gold, bevel=.03, **k)
        box('lid_band', (.12, 1.0, 1.12), o + V(s * (LONG / 2 + .31), 0, HIGH - .32), gold, bevel=.03, **k)
    box('ceiling', (LONG - .1, HALF * 2, .04), o + V(0, 0, HIGH - .06), inner, bevel=.01, **k)
    box('top', (LONG + .5, HALF * 2 + .7, .16), o + V(0, 0, HIGH + .20), plain, bevel=.05, seg=3, **k)
    box('top_band', (LONG + .54, 1.0, .10), o + V(0, 0, HIGH + .28), gold, bevel=.03, **k)
    box('top_band', (1.0, HALF * 2 + .74, .10), o + V(0, 0, HIGH + .29), gold, bevel=.03, **k)
    for turn in (45, 135):
        loops(o + V(0, 0, HIGH + .32), 1.7 if turn > 90 else 1.95, gold, turn)
    ball('knot', o + V(0, 0, HIGH + .62), .5, gold, (1, 1, .8), seg=(20, 14), node='bigbox')
    for i, (x, y, r) in enumerate(((2.3, 1.7, 1.0), (-2.2, -1.6, 1.1), (-2.5, 1.8, .8), (2.4, -1.8, .75))):
        cap('snow', o + V(x, y, HIGH + .27), r, .26, 'bigbox', seg=20, seed=i)
    # Both fronts with their hole; the paper is bent outwards where cars come in and where they leave.
    for s in (-1, 1):
        x = s * LONG / 2
        at = lambda p, dx=0.0: o + V(x + s * dx, *p)
        for i in range(N):
            a, b, c, d = torn(i), torn(i + 1), rim(i + 1), rim(i)
            plate('front', [at(a), at(b), at(c), at(d)], red, thick=.05, bevel=.008, direction=(s, 0, 0), **k)
            m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
            out = 1.34 + .12 * math.sin(i * 3.1)
            tip = (m[0] * out, HOLE[0] + (m[1] - HOLE[0]) * out)
            plate('petal', [at(a, .05), at(b, .05), at(tip, .50 + .14 * math.sin(i * 2.3))], paper, thick=.035, bevel=.006, direction=(s, 0, 0), **k)


def bigskin():
    """Paper with a golden star over the hole."""
    o = spot('bigskin')
    k = dict(node='bigskin')
    red = surface('skin_red', '#ee3a40', rough=.35, edge=.5, edge_color='#ffb0a0', wear=0, scratch=.1, dirt=.04, tone=.12)
    gold = surface('skin_gold', '#ffc22a', rough=.25, edge=.8, edge_color='#fff4c8', wear=0, scratch=.05, dirt=.03, tone=.12)
    middle = o + V(0, 0, HOLE[0])
    for i in range(N):
        a, b = torn(i, 1.10), torn(i + 1, 1.10)
        plate('skin', [middle, o + V(0, *a), o + V(0, *b)], red, thick=.02, bevel=.004, direction=(-1, 0, 0), **k)
    star_ = [(math.sin(math.pi * i / 5) * (1.35 if i % 2 == 0 else .62), math.cos(math.pi * i / 5) * (1.35 if i % 2 == 0 else .62)) for i in range(10)]
    for s in (-1, 1):
        for i in range(10):
            a, b = star_[i], star_[(i + 1) % 10]
            plate('star', [middle + V(s * .12, 0, 0), middle + V(s * .03, *a), middle + V(s * .03, *b)], gold, thick=.03, bevel=.006, direction=(s, 0, 0), **k)


def build():
    bigbox()
    bigskin()
