"""Pencil case with a road through it, a metal ruler to drive on, a bottle of ink.

The pencil case lies along x, open at both ends. Its inside is empty: about 1.3 wide and .95 high for a road 0.1 above the ground."""
from paper import *

N = 24


def arch(x, w, z0, z1, k=2.5):
    pts = []
    for i in range(N + 1):
        t = math.pi * i / N
        c, s = math.cos(t), math.sin(t)
        pts.append(V(x, math.copysign(abs(c) ** (2 / k), c) * w, z0 + abs(s) ** (2 / k) * (z1 - z0)))
    return pts


def pencilcase():
    o = spot('pencilcase')
    kit.KEEP.add('lining')
    k = dict(node='pencilcase')

    def patches(g, base):
        x, y, z = g.split(g.pos)
        u, v = g.sub(x, o.x), g.add(g.abs(y), g.mul(z, 1.0))
        cell = lambda a, n, s: g.sub(g.math('FRACT', g.add(g.mul(a, n), s)), .5)
        a, b = cell(u, 1.1, .3), cell(v, 1.5, .1)
        odd = g.math('FRACT', g.mul(g.math('FLOOR', g.add(g.mul(u, 1.1), .3)), .5))
        dot = g.inv(g.smooth(.20, .215, g.math('SQRT', g.add(g.mul(a, a), g.mul(b, b)))))
        weave = g.mul(g.sub(g.noise(40, 1, offset=3), .5), .35)
        return g.scale(g.mix(dot, base, g.mix(g.math('GREATER_THAN', odd, .25), '#ffd23c', '#ffffff')), g.add(1.0, weave))
    cloth = surface('case_cloth', '#2f63d6', rough=.85, edge=.5, edge_color='#a8c8ff', wear=.05, wear_metal=0, tone=.2, scratch=0, dirt=.25, custom=patches, wheel=True)
    lining = surface('case_lining', '#f2a43a', rough=.95, edge=.2, wear=0, tone=.25, scratch=0, dirt=.2, wheel=True)
    trim_ = surface('case_trim', '#e8402f', rough=.7, edge=.6, edge_color='#ffb0a0', wear=.05, wear_metal=0, tone=.15, scratch=.1, dirt=.15, wheel=True)
    brass = gold('zip', '#e2bb58', wear=.05)
    out = [(-2.0, .98, 1.18), (-1.9, 1.02, 1.24), (-1.2, 1.06, 1.33), (-.2, 1.08, 1.36), (.9, 1.06, 1.33), (1.7, 1.02, 1.24), (2.0, .98, 1.18)]
    skin = [[o + p for p in arch(x, w, .05, h)] for x, w, h in out]
    inner = [[o + p for p in arch(x, w - .10, .05, h - .10)] for x, w, h in out]
    loft('cloth', skin, cloth, caps=False, closed=False, sub=1, **k)
    loft('lining', [r[::-1] for r in inner], lining, caps=False, closed=False, sub=1, **k)
    for a, b in ((skin[0], inner[0]), (skin[-1], inner[-1])):
        tube('lip', [p.lerp(q, .5) for p, q in zip(a, b)], .095, trim_, corner=0, sides=8, **k)
    deck('floor', [(o.x - 2.0, o.y - 1.0), (o.x + 2.0, o.y - 1.0), (o.x + 2.0, o.y + 1.0), (o.x - 2.0, o.y + 1.0)], 0, .085, cloth, bevel=.03, **k)
    # Zip along the top: tape, teeth and a slider with a tag.
    top = lambda x: next(a[2] + (b[2] - a[2]) * (x - a[0]) / (b[0] - a[0]) for a, b in zip(out, out[1:]) if a[0] <= x <= b[0])
    path = [o + V(-1.96 + i * .28, 0, top(-1.96 + i * .28)) for i in range(15)]
    sweep('tape', path, [(-.17, -.02), (.17, -.02), (.17, .03), (-.17, .03)], trim_, bevel=.01, **k)
    for i in range(44):
        x = -1.92 + i * .0893
        box('tooth', (.05, .15, .06), o + V(x, .025 * (-1) ** i, top(x) + .05), brass, bevel=.012, **k)
    x = 1.15
    hull('slider', [o + V(x + a, b, top(x) + c) for a, b in ((-.2, -.12), (-.2, .12), (.2, -.17), (.2, .17)) for c in (.05, .16)], brass, bevel=.03, **k)
    m = place(o + V(x + .12, .1, top(x) + .16), (0, 14, 28))
    hull('tag', [m @ V(a, b, c) for a, b in ((0, -.09), (0, .09), (.62, -.14), (.62, .14), (.70, 0)) for c in (0, .05)], trim_, bevel=.02, **k)
    # Badge on both sides
    for s in (-1, 1):
        f = frame(o + V(-.75, s * 1.075, .62), V(0, s, .1))
        lathe('badge', [(-.03, .0001), (-.03, .30), (.03, .30), (.05, .26), (.05, .0001)], lacquer('badge', '#ffffff'), origin=f.translation, axis=f.col[0].to_3d(), seg=26, sharp=40, **k)
        star = [(math.sin(math.pi * i / 5) * (.21 if i % 2 == 0 else .09), math.cos(math.pi * i / 5) * (.21 if i % 2 == 0 else .09)) for i in range(10)]
        flat_shape('star', star, f, trim_, .045, .075, bevel=.008, **k)


def ruler():
    """Steel ruler, 10 long and 1 wide, its top is a road."""
    o = spot('ruler')

    def marks(g, base):
        x, y, z = g.split(g.pos)
        u, side = g.sub(x, o.x), g.sub(.5, g.abs(g.sub(y, o.y)))
        line = lambda n, w: g.math('GREATER_THAN', g.abs(g.sub(g.math('FRACT', g.mul(u, n)), .5)), .5 - w * n)
        up = g.math('GREATER_THAN', g.split(g.normal)[2], .7)
        near = lambda d: g.math('LESS_THAN', side, d)
        ink = g.max(g.mul(line(1.0, .045), near(.30)), g.mul(line(4.0, .022), near(.17)))
        return g.mix(g.mul(g.mul(ink, up), .85), base, '#2a3050')
    st = steel('ruler', '#b9c0d2', rust=0, wear=.08, scratch=.8, custom=marks)
    box('ruler', (10.0, 1.0, .10), o + V(0, 0, .05), st, bevel=.02, seg=2, node='ruler')
    cyl('hole', o + V(-4.8, 0, .098), o + V(-4.8, 0, .106), .10, black(), seg=20, bevel=0, node='ruler')


def ink():
    """Tipped ink bottle; the puddle is made by the map."""
    o = spot('ink')
    k = dict(node='ink')
    glass_ = surface('ink_glass', '#2d3fa6', rough=.12, edge=.7, edge_color='#b8c8ff', wear=0, scratch=.1, dirt=0, tone=.2, wheel=True)
    label = lacquer('ink_label', '#fbf3df', rough=.7)
    cap_ = black('ink_cap', '#23202e', rough=.4, edge=.6)
    lathe('bottle', [(-1.0, .0001), (-1.0, .72), (-.92, .82), (.55, .82), (.78, .66), (.86, .40), (1.18, .40), (1.18, .30), (.9, .30), (.9, .0001)], glass_, origin=o + V(0, 0, .82), axis=(1, 0, 0), seg=36, sharp=40, **k)
    lathe('label', [(-.66, .835), (.32, .835)], label, origin=o + V(0, 0, .82), axis=(1, 0, 0), seg=36, **k)
    drop_ = [(math.sin(t) * .26 * (1 - .55 * max(0, math.cos(t)) ** 2), math.cos(t) * .34 + (.12 if math.cos(t) > .9 else 0)) for t in (math.tau * i / 22 for i in range(22))]
    for a in (0, 180):
        f = frame(o + V(-.17, 0, .82), V(0, math.cos(math.radians(a)), 0))
        flat_shape('drop', drop_, f @ Matrix.Translation((.80, 0, 0)), glass_, .0, .075, bevel=.01, **k)
    lathe('cap', [(0, .0001), (0, .46), (.08, .5), (.42, .5), (.48, .46), (.48, .0001)], cap_, origin=o + V(1.9, -1.1, 0), axis=(0, 0, 1), seg=28, sharp=40, **k)


def build():
    for make in (pencilcase, ruler, ink):
        make()
