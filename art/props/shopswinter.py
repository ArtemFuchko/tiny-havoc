"""The four shops of the winter town: cocoa, skates, presents, gingerbread. Log houses with snow on their roofs and light in their windows."""
from icerebel import snowroof
from shopkit import *
from snowkit import *

PICTURE, SHARP = 2560, True


def soft_line(points, r, steps=4):
    """An outline with round corners."""
    out, n = [], len(points)
    for i in range(n):
        a, b, c = (V(*points[(i + d) % n], 0) for d in (-1, 0, 1))
        p, q = b + (a - b).normalized() * min(r, (a - b).length * .45), b + (c - b).normalized() * min(r, (c - b).length * .45)
        for k in range(steps + 1):
            t = k / steps
            out.append(tuple((p * (1 - t) ** 2 + b * 2 * t * (1 - t) + q * t * t)[:2]))
    return out


def hut(o, n, stripes_, door_, wall_='#a86a34'):
    """Log walls, a gable roof that looks to the front, a flat ledge for the sign in the middle of the snow."""
    from festive import logs
    k, beam_ = dict(node=n), dockwood()
    footing(o, DEEP + .4, WIDE + .4, n, seed=len(n))
    box('wall', (DEEP, WIDE, HIGH_), o + V(0, 0, HIGH_ / 2 + .25), logs('hut_logs' + wall_, wall_, 2.6), bevel=.05, **k)
    for x in (-1, 1):
        for y in (-1, 1):
            box('post', (.34, .34, HIGH_ + .1), o + V(x * DEEP / 2, y * WIDE / 2, HIGH_ / 2 + .28), beam_, bevel=.05, **k)
    box('plate', (DEEP + .9, WIDE + .9, .22), o + V(0, 0, HIGH_ + .36), beam_, bevel=.06, **k)
    a, b = DEEP / 2 + .48, WIDE / 2 + .48
    snowroof(o, ((-a, -b, HIGH_ + .50), (a, -b, HIGH_ + .50), (a, b, HIGH_ + .50), (-a, b, HIGH_ + .50)), n, len(n) + 2, .34)
    r_ = random.Random(len(n))
    icicles('icicle', [(o + V(a, -b + .2 + i * .42, HIGH_ + .36), r_.choice((.16, .26, .42, .55))) for i in range(12)] + [(o + V(-a + .3 + i * .5, b, HIGH_ + .36), r_.choice((.16, .26, .42))) for i in range(9)], n, r=.06)
    front(o, n, stripes_, door_)
    pillow(o, (DEEP / 2 + 1.12, -WIDE / 2 + .2, 1.98), (DEEP / 2 + 1.12, WIDE / 2 - .2, 1.98), .34, n, h=.14, seed=4)
    string([o + V(a + .04, y, HIGH_ + .22 - .16 * math.sin(math.pi * ((y + b) * 1.5 % 1))) for y in (-b + i * b / 6 for i in range(13))], n, 11, .10)
    ringed(o, DEEP / 2 + .5, WIDE / 2 + .5, n, 14, .42, 6, gap=(-42, 34))


def cocoa_():
    n = 'shop_cocoa'
    o = spot(n)
    hut(o, n, ('#8a4a2a', '#fff2e0'), '#6a3a20')
    cup_sign(o, n, '#e84a3a', '#6a3418', foam=True)


def skates():
    n = 'shop_skates'
    o, k = spot(n), dict(node=n)
    hut(o, n, ('#3f9ae0', '#fff6ea'), '#3a5a88', '#9a6a40')
    boot, steel_, lace = enamel('skate_red', '#e0342a', '#ffc4b4', wear=0), bright(), enamel('skate_white', '#fff6ea', wear=0)
    c = o + V(0, 0, HIGH_ + .95)
    prof = [(-1.05, .55), (-1.10, 1.4), (-1.02, 2.35), (-.10, 2.35), (-.12, 1.55), (.35, 1.30), (1.05, 1.12), (1.28, .85), (1.22, .55)]
    loft('boot', [[c + V(d, x * q, .55 + (z - .55) * (1 if q == 1 else .97)) for x, z in prof] for d, q in ((-.64, .90), (-.54, 1), (.54, 1), (.64, .90))], boot, closed=True, sharp=50, **k)
    box('sole', (1.12, 2.5, .18), c + V(0, .08, .48), lace, bevel=.05, **k)
    tube('cuff', [c + V(x, y, 2.36) for x, y in ((-.52, -.98), (.52, -.98), (.52, -.14), (-.52, -.14))], .20, snow(), corner=.12, sides=8, closed=True, **k)
    for y in (-.75, .75):
        box('stand', (.16, .30, .42), c + V(0, y, .22), steel_, bevel=.03, **k)
    hull('blade', [c + V(d, y, z) for d in (-.05, .05) for y, z in ((-1.25, .10), (-1.1, -.10), (1.1, -.10), (1.48, .12), (1.44, .24), (-1.2, .20))], steel_, bevel=.02, **k)
    for i in range(4):
        z, y = 2.12 - i * .22, -.10 + (i > 2) * .16
        for s in (-1, 1):
            beam('lace', c + V(-.60 * s, y - .10, z), c + V(.60 * s, y + .06, z - .16), .13, .08, lace, up=(0, 1, 0), bevel=.015, **k)


def presents():
    n = 'shop_gifts'
    o, k = spot(n), dict(node=n)
    hut(o, n, ('#e0342a', '#fff6ea'), '#a03a2a')
    red, gold_ = enamel('gift_red2', '#e8322c', '#ffc4b4', wear=0), enamel('gift_gold', '#ffc21c', '#fff4b0', wear=0)
    c = o + V(0, 0, HIGH_ + .72)
    m = place(c, (0, 0, 14))
    box('gift', (1.9, 1.9, 1.35), m @ V(0, 0, .70), red, rot=(0, 0, 14), bevel=.06, **k)
    box('lid', (2.1, 2.1, .34), m @ V(0, 0, 1.50), red, rot=(0, 0, 14), bevel=.06, **k)
    for turn in (0, 90):
        box('ribbon', (2.14, .40, 1.72), m @ V(0, 0, .84), gold_, rot=(0, 0, 14 + turn), bevel=.03, **k)
    bow(m @ V(0, 0, 1.70), 1.05, gold_, n, 14)
    for x, y, s, color, t in ((3.0, 2.0, .62, '#2f8fe0', 20), (3.35, 2.5, .44, '#3fb83a', -14), (2.95, -2.6, .56, '#a24ae0', 8)):
        q = place(o + V(x, y, 0), (0, 0, t))
        box('small', (s, s, s * .8), q @ V(0, 0, s * .4), enamel('gift' + color, color, wear=0), rot=(0, 0, t), bevel=.04, **k)
        for u in (0, 90):
            box('ribbon', (s * 1.05, s * .22, s * .85), q @ V(0, 0, s * .41), gold_, rot=(0, 0, t + u), bevel=.02, **k)
        bow(q @ V(0, 0, s * .82), s * .55, gold_, n, t)


def gingerbread():
    n = 'shop_ginger'
    o, k = spot(n), dict(node=n)
    hut(o, n, ('#3f9a4a', '#fff6ea'), '#8f4a22', '#b87440')
    dough, icing = surface('dough', '#c47a34', rough=.8, edge=.8, edge_color='#f4c080', wear=0, scratch=.1, dirt=.1, tone=.24, wheel=True), enamel('icing', '#fff8f0', wear=0, scratch=0)
    c = o + V(-.20, 0, HIGH_ + 1.95)
    body = []  # a small man of dough: head, arms, legs as one outline
    for y, z in ((0, 1.62), (.42, 1.50), (.58, 1.12), (.42, .74), (.52, .56), (1.12, .72), (1.36, .46), (1.18, .16), (.58, .04), (.56, -.40), (.88, -1.02), (.70, -1.32), (.34, -1.24), (0, -.62)):
        body.append((y, z))
    outline = body + [(-y, z) for y, z in reversed(body[1:-1])]
    flat_shape('man', soft_line(outline, .16), frame(c, (1, 0, 0)), dough, 0, .44, bevel=.07, **k)
    for line in ([(-1.12, .28), (-1.02, .62)], [(1.12, .28), (1.02, .62)], [(-.80, -1.00), (-.46, -1.12)], [(.80, -1.00), (.46, -1.12)], [(-.24, .98), (-.10, .88), (.10, .88), (.24, .98)]):
        tube('icing', [c + V(.46, y, z) for y, z in line], .055, icing, corner=.05, sides=7, **k)
    for y, z, r, mat in ((-.20, 1.24, .08, icing), (.20, 1.24, .08, icing), (0, .38, .11, enamel('china_red', '#e0342a', '#ffc4b4', wear=0)), (0, .06, .11, enamel('candy_green', '#3fb83a', wear=0)), (0, -.26, .11, enamel('china_red', '#e0342a', '#ffc4b4', wear=0))):
        ball('dot', c + V(.45, y, z), r, mat, (.6, 1, 1), seg=(12, 8), **k)
    for s in (-1, 1):
        box('foot', (.7, .40, .26), o + V(0, s * .60, HIGH_ + .72), dockwood(), bevel=.05, **k)


def build():
    for make in (cocoa_, skates, presents, gingerbread):
        make()
