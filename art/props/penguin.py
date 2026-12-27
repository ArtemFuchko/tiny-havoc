"""The golden penguin of the winter world, 2.6 m high, +x is the front: the body, a wing (it hangs from its shoulder), a golden footprint."""
from thingkit import *

PICTURE, SHARP = 1024, True


def coat(name, color, light, **kw):
    return surface(name, color, **{**dict(rough=.24, metal=.35, edge=.7, edge_color=light, wear=0, scratch=.06, dirt=0, tone=.14, shadow='#b8620a', wheel=True, ink=.05), **kw})


def body():
    o = spot('penguin')
    k = dict(node='penguin')
    up = dict(origin=o, axis=(0, 0, 1), seg=44, sharp=70, **k)
    gold_, pale = coat('penguin_gold', '#ffb814', '#fff3a8'), coat('penguin_belly', '#fff0b8', '#ffffff', metal=.1, shadow='#d08a2a')
    orange = coat('penguin_beak', '#ff7a14', '#ffd08a', metal=0)
    red = velvet_red()
    lathe('body', [(.10, .0001), (.10, .50), (.22, .78), (.50, .96), (.90, 1.0), (1.30, .88), (1.60, .72), (1.80, .68), (2.05, .69), (2.28, .60), (2.46, .40), (2.56, .16), (2.58, .0001)], gold_, squash=lambda t: 1 - .05 * math.cos(t) ** 2, **up)
    ball('belly', o + V(.36, 0, .88), .90, pale, (.80, .88, .90), seg=(40, 28), **k)
    for s in (-1, 1):
        ball('cheek', o + V(.38, s * .23, 1.99), .40, pale, (.86, .86, 1.0), seg=(32, 22), **k)
        ball('eye', o + V(.675, s * .26, 2.07), .115, surface('penguin_eye', '#1c1420', rough=.08, edge=0, wear=0, scratch=0, dirt=0, tone=0, ink=0), (.55, 1, 1.2), seg=(18, 14), detail=2, **k)
        kit._glow('shine', *bead(o + V(.745, s * .26 + .035, 2.125), .034), node='penguin')
        # Webbed feet with three toes
        for turn in (-26, 0, 26):
            m = place(o + V(.30, s * .40, .10), (0, 0, turn + s * 10))
            hull('toe', [m @ V(x, y, z) for x, y, z in ((-.34, -.13, -.08), (-.34, .13, -.08), (.44, -.12, -.08), (.44, .12, -.08), (-.28, -.10, .10), (-.28, .10, .10), (.36, -.08, .04), (.36, .08, .04))], orange, bevel=.05, seg=3, **k)
    lathe('beak', [(0, .0001), (0, .20), (.10, .20), (.30, .11), (.40, .04), (.42, .0001)], orange, origin=o + V(.64, 0, 1.92), axis=(1, 0, -.12), seg=22, sharp=60, squash=lambda t: 1 - .22 * math.sin(t) ** 2, detail=1.4, **k)
    hull('tail', [o + V(x, y, z) for x, y, z in ((-.78, -.24, .42), (-.78, .24, .42), (-.82, -.20, .62), (-.82, .20, .62), (-1.32, -.07, .30), (-1.32, .07, .30))], gold_, bevel=.05, seg=3, **k)
    # A tuft on the head and the red scarf
    for i, (y, z) in enumerate(((-.10, .24), (0, .34), (.10, .24))):
        tube('tuft', [o + V(-.02, y * .5, 2.54), o + V(-.06, y, 2.54 + z * .7), o + V(-.18, y * 1.5, 2.54 + z)], .05, gold_, corner=.05, sides=8, radii=None, **k)
    ring('scarf', o + V(0, 0, 1.62), (0, 0, 1), .74, .15, red, seg=40, sides=14, flat=.9, **k)
    plate('end', [o + V(x, y, z) for x, y, z in ((.62, .34, 1.62), (.58, .62, 1.62), (.92, .72, .92), (.98, .42, .92))], red, thick=.10, bevel=.03, **k)
    plate('end', [o + V(x, y, z) for x, y, z in ((.66, .24, 1.62), (.64, .50, 1.62), (1.00, .40, 1.02), (1.02, .12, 1.02))], red, thick=.10, bevel=.03, **k)
    ball('knot', o + V(.70, .38, 1.62), .19, red, (.8, 1, .95), seg=(16, 12), **k)


def velvet_red():
    def look(g, base):
        stripe = g.math('FRACT', g.mul(g.split(g.pos)[2], 5.2))
        return g.mix(g.mul(g.inv(g.smooth(.16, .20, stripe)), .8), base, '#fff2e0')
    return surface('penguin_scarf', '#dc2230', rough=.8, edge=.7, edge_color='#ff9a90', wear=0, scratch=0, dirt=0, tone=.14, wheel=True, ink=.04, custom=look)


def bead(center, r, n=8, rows=5):
    v = [V(center) + V(math.sin(b) * math.cos(a) * r, math.sin(b) * math.sin(a) * r, math.cos(b) * r) for b in (math.pi * (i + .5) / rows for i in range(rows)) for a in (math.tau * j / n for j in range(n))]
    f = [((i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n, i * n + j) for i in range(rows - 1) for j in range(n)] + [tuple(range(n)), tuple((rows - 1) * n + j for j in reversed(range(n)))]
    return v, f, ['#ffffff'] * len(v)


def wing():
    """Hangs down from the shoulder, its outer side looks along +y."""
    o = spot('penguin_wing', 2.0)
    gold_ = coat('penguin_gold', '#ffb814', '#fff3a8')
    rings = []
    for z, w, t in ((.08, .10, .06), (0, .26, .10), (-.25, .34, .12), (-.55, .34, .11), (-.82, .26, .08), (-1.0, .12, .05), (-1.06, .02, .02)):
        rings.append([o + V(math.cos(a) * w - .06 * z, math.sin(a) * t - .02 + .10 * z * z, z) for a in (math.tau * i / 18 for i in range(18))])
    loft('wing', rings, gold_, bevel=0, sharp=80, node='penguin_wing')


def footprint():
    """A flat golden track of one foot, .9 m long."""
    o = spot('penguin_print')
    k = dict(node='penguin_print', bevel=.03, seg=2)
    shine = coat('print_gold', '#ffcf2a', '#fffbd0', ink=.03)
    ball('heel', o + V(-.22, 0, .02), .20, shine, (1.1, 1, .30), seg=(18, 10), node='penguin_print')
    for turn in (-30, 0, 30):
        m = place(o + V(-.20, 0, .02), (0, 0, turn))
        hull('toe', [m @ V(x, y, z) for x, y, z in ((0, -.10, -.02), (0, .10, -.02), (.46, -.12, -.02), (.46, .12, -.02), (.62, 0, -.02), (.05, -.07, .05), (.05, .07, .05), (.44, -.08, .05), (.44, .08, .05))], shine, **k)


def build():
    body()
    wing()
    footprint()
