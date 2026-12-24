"""Winter words for the props: snow lying on things, icicles, brick and knitting patterns."""
from props import *

SNOW = '#f1f6ff'


def snow():
    return surface('snow', SNOW, rough=.9, edge=.3, edge_color='#ffffff', wear=0, scratch=0, dirt=0, tone=.05, shade=.8, shadow='#7c98e0', gradient=.12, wheel=True)


def frosted(amount=.5, then=None):
    """Snow stuck to everything that looks up. `amount` 0..1, `then` paints a pattern below it."""
    def paint_(g, base):
        if then:
            base = then(g, base)
        nz = g.split(g.normal)[2]
        level = .82 - amount * .3
        cover = g.smooth(level, level + .05, g.add(g.mul(nz, .55), g.mul(g.noise(3.2, 4, .6, offset=41), .6)))
        return g.mix(cover, base, SNOW)
    return paint_


def bricks(rows=7.0, mortar='#4a3a44', side='y'):
    """Brick wall across `side` and z."""
    def paint_(g, base):
        x, y, z = g.split(g.pos)
        v = g.mul(z, rows)
        row = g.math('FLOOR', v)
        u = g.add(g.mul(y if side == 'y' else x, rows * .46), g.mul(row, .5))
        tint = g.noise(1.0, 0.0, vec=g.vec(g.mul(g.math('FLOOR', u), 3.7), g.mul(row, 5.3), 0.0), offset=3.0)
        one = g.mix(g.smooth(.35, .65, tint), g.scale(base, .72), g.scale(base, 1.22))
        line = g.max(g.smooth(.86, .93, g.math('FRACT', v)), g.smooth(.93, .965, g.math('FRACT', u)))
        return g.mix(g.mul(line, .7), one, mortar)
    return paint_


def knitted(rows=11.0):
    """Rows of V-shaped stitches."""
    def paint_(g, base):
        x, y, z = g.split(g.pos)
        u = g.math('FRACT', g.mul(y, rows))
        lean = g.abs(g.sub(u, .5))
        v = g.math('FRACT', g.add(g.mul(g.add(x, g.mul(z, .7)), rows * .8), lean))
        gap = g.max(g.smooth(.36, .5, lean), g.smooth(.72, .95, v))
        return g.mix(g.mul(gap, .62), g.scale(base, 1.18), g.scale(base, .35))
    return paint_


def cap(name, at, r, h, node, stretch=(1, 1), seg=20, seed=0.0):
    """Rounded heap of snow on top of something: `at` is the middle of its underside."""
    wave = lambda t: 1 + .05 * math.sin(3 * t + seed) + .04 * math.sin(5 * t + seed * 2.3)
    return lathe(name, [(-.03, .0001), (-.05, r * .9), (0, r * 1.02), (h * .3, r * 1.05), (h * .62, r * .92), (h * .86, r * .62), (h, r * .28), (h * 1.02, .0001)], snow(),
                 axis=(0, 0, 1), seg=seg, squash=wave, sharp=80, node=node, xform=None if stretch == (1, 1) else place(at, (0, 0, 0), (*stretch, 1)), **({'origin': at} if stretch == (1, 1) else {}))


def slab(name, size, at, node, **kw):
    """Long pillow of snow on a flat ledge."""
    x, y, z = size
    return box(name, size, V(at) + V(0, 0, z / 2 - .01), snow(), bevel=min(x, y, z) * .46, seg=3, taper=(.92, .97), node=node, **kw)


def icicles(name, spots, node, r=.035):
    """Spots: [(position of the root, length)...]."""
    ice = surface('ice', '#bfe0ff', rough=.15, edge=.5, edge_color='#ffffff', wear=0, scratch=0, dirt=0, tone=.1, shade=.4, shadow='#6a8fe0', wheel=True)
    for at, length in spots:
        cyl(name, V(at), V(at) - V(0, 0, length), r * (.6 + length), ice, r2=.004, seg=6, bevel=0, node=node)
