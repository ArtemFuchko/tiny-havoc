"""What all eight garages share: four walls with a gate in front (+x), a rolling gate, windows, small things at the corners. 6.4 long, 5.6 wide, 3 high."""
from festive import *
from ironkit import bolt_mat, drum, tread_tyre
from leafkit import foliage, petals

L, B, H, GATE, HIGH, T = 6.4, 5.6, 3.0, 3.8, 2.5, .28


def tyre(at, node, r=.56, stack=1, rim='#8d8b98', lean=None):
    """Tyres with lugs, one on the other; the upper ones lie a little crooked, the last one has a wheel in it."""
    for i in range(stack):
        c = V(at) + V(.05 * math.sin(i * 2.4), .05 * math.cos(i * 1.7), i * r * .74)
        tread_tyre(c, node, r=r, h=r * .70, turn=i * .3, rim=rim if stack == 1 else None, axis=lean or (.04 * math.sin(i * 2), .04 * math.cos(i * 3), 1), detail=.9)


def barrel(at, node, color='#d8271f', r=.44, h=1.12, **kw):
    drum(at, node, r=r, h=h, color=color, band=False, detail=.9)


def tuft(at, node, size=.4, seed=0):
    leaf = surface('leaf', '#4fa02a', rough=.8, edge=.8, edge_color='#c8f07a', wear=0, scratch=0, dirt=0, tone=.3)
    for i in range(6):
        a = math.tau * i / 6 + seed
        tip = V(at) + V(math.cos(a) * size * .7, math.sin(a) * size * .7, size * (1.0 + .3 * math.sin(i * 2.1 + seed)))
        spike('blade', V(at) + V(math.cos(a) * size * .15, math.sin(a) * size * .15, 0), tip, size * .16, leaf, sides=4, node=node)


def bush(at, node, r=.5, seed=0, flowers=('#ff5f90', '#fff4f8')):
    """Round bush at a wall, with some flowers in it."""
    o = V(at)
    lumps = [(math.cos(a) * r * k, math.sin(a) * r * k, r * z, r * (.60 + .08 * math.sin(i * 2.1 + seed))) for i, (a, k, z) in enumerate(((seed, .55, .58), (seed + 2.1, .55, .52), (seed + 4.2, .55, .62), (0, .05, 1.02)))]
    foliage(o, lumps, node, 'bush', r * .44, seed=int(seed * 10) + 3, painted=2)
    for i in range(5 if flowers else 0):
        x, y, z, q = lumps[i % 4]
        d = V(.75, -.55 + .5 * (i % 3), .75).normalized()
        petals(frame(o + V(x, y, z) + d * q * 1.02, d), node, flowers[i % len(flowers)], r * .2)


def haze_warning(color='#f2b01c'):
    return surface('warning', color, rough=.5, edge=.7, edge_color='#fff0a0', wear=.3, tone=.14, scratch=.4, dirt=.25, wheel=True,
                   custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.add(g.add(g.split(g.pos)[1], g.split(g.pos)[0]), g.split(g.pos)[2]), 2.1)), .5), b, '#25222c'))


def window(o, at, w, h, frame_, node, side, round_=False, lit=False):
    """In a side wall: `side` -1 or 1 along y. A fat frame with bolts, a sill, a cross."""
    p = o + V(at)
    glass_ = surface('garage_glass', '#3f9fe6', rough=.15, edge=0, wear=0, scratch=0, dirt=0, tone=.2, wheel=True, ink=.09, custom=lambda g, b: g.mix(g.smooth(.60, .63, g.math('FRACT', g.mul(g.add(g.split(g.pos)[0], g.split(g.pos)[2]), .95))), b, '#a8e4ff'))
    k = dict(node=node, detail=1.2)
    if round_:
        cyl('glass', p, p + V(0, side * .05, 0), w * .46, glass_, seg=26, bevel=0, node=node)
        lathe('frame', [(-.02, w * .58), (.14, w * .58), (.20, w * .54), (.20, w * .44), (.14, w * .41), (.03, w * .41)], frame_, origin=p, axis=(0, side, 0), seg=30, sharp=35, **k)
        bolts('bolt', [(p + V(math.cos(a) * w * .495, side * .20, math.sin(a) * w * .495), (0, side, 0)) for a in (math.tau * i / 8 + 1.2 for i in range(8))], .05, bolt_mat(), detail=1.5, node=node)
        for size, turn in (((w * .86, .07, .08), 0), ((.08, .07, w * .86), 0)):
            box('bar', size, p + V(0, side * .07, 0), frame_, bevel=.018, seg=1, **k)
        return
    if lit:
        lamp('glass', [p + V(x, side * .05, z) for x, z in ((-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2))], *lit, out=(0, side, 0), inset=.6, node=node)
    else:
        box('glass', (w, .06, h), p + V(0, side * .02, 0), glass_, bevel=0, detail=.8, node=node)
    m = frame(p, (0, side, 0))
    flat_shape('frame', [(-w / 2 - .17, -h / 2 - .17), (w / 2 + .17, -h / 2 - .17), (w / 2 + .17, h / 2 + .17), (-w / 2 - .17, h / 2 + .17)], m, frame_, -.02, .18, bevel=.035, hole=.70, **k)
    box('bar', (.09, .08, h + .1), p + V(0, side * .09, 0), frame_, bevel=.018, seg=1, **k)
    box('bar', (w + .1, .06, .09), p + V(0, side * .08, 0), frame_, bevel=.018, seg=1, **k)
    box('sill', (w + .62, .24, .13), p + V(0, side * .12, -h / 2 - .22), frame_, bevel=.035, seg=1, **k)
    bolts('bolt', [(m @ V(.18, a * (w / 2 + .08), b * (h / 2 + .08)), V(0, side, 0)) for b in (1, -1) for a in (-1, 1)], .05, bolt_mat(), detail=1.5, node=node)


def joints(o, size=1.62, dark='#17121c'):
    """Lines between the plates of a floor."""
    def draw(g, base):
        x, y, _ = g.split(g.pos)
        line = lambda v, c: g.inv(g.smooth(.010, .016, g.abs(g.sub(g.math('FRACT', g.add(g.mul(g.sub(v, c), 1 / size), .5)), .5))))
        return g.mix(g.mul(g.max(line(x, o.x + .4), line(y, .0)), .7), base, dark)
    return draw


def walls(node, wall, trim_, post=None, post_size=.46, header=.46, floor='#8d8790', foot=None, inner=None, cap=True, skin=True):
    """Four walls, posts with caps at the corners, a fat frame around the gate, the slab under everything. Inside: studs and a rail that one sees without the roof. Without `skin` the outer side is left to the garage."""
    o = spot(node)
    k = dict(node=node)
    slab_ = surface('slab' + node, floor, rough=.9, edge=.7, edge_color='#e4dcd8', wear=.12, wear_metal=0, scratch=.35, dirt=.28, tone=.22, wheel=True, custom=joints(o))
    box('slab', (L + 1.0, B + .8, .20), o + V(.1, 0, -.01), slab_, bevel=.06, detail=.75, **k)
    inner = inner or wall
    t = T if skin else .14
    box('back', (t, B, H), o + V(-L / 2 + T / 2, 0, H / 2), wall if skin else inner, bevel=.03, detail=.7, **k)
    for s in (-1, 1):
        box('side', (L, t, H), o + V(0, s * (B / 2 - T / 2), H / 2), wall if skin else inner, bevel=.03, **k)
        w = (B - GATE) / 2
        box('front', (T, w, H), o + V(L / 2 - T / 2, s * (GATE / 2 + w / 2), H / 2), wall, bevel=.03, **k)
        box('jamb', (.42, .36, HIGH), o + V(L / 2 + .04, s * (GATE / 2 + .10), HIGH / 2), trim_, bevel=.05, **k)
        bolts('bolt', [(o + V(L / 2 + .25, s * (GATE / 2 + .10), z), (1, 0, 0)) for z in (2.0, .5, 1.25)], .055, bolt_mat(), detail=1.5, **k)
        for x in (-1.6, 0, 1.6):
            box('stud', (.16, .10, H - .1), o + V(x, s * (B / 2 - T - .03), H / 2), trim_, bevel=.025, seg=1, detail=.7, **k)
        box('rail', (L - .5, .12, .18), o + V(0, s * (B / 2 - T - .03), H - .07), trim_, bevel=.03, seg=1, detail=.8, **k)
    box('rail', (.12, B - .6, .18), o + V(-L / 2 + T + .03, 0, H - .07), trim_, bevel=.03, seg=1, detail=.8, **k)
    box('lintel', (T, GATE, H - HIGH), o + V(L / 2 - T / 2, 0, (H + HIGH) / 2), wall, bevel=.03, **k)
    box('header', (.50, GATE + 1.0, header), o + V(L / 2 + .06, 0, HIGH + .12), trim_, bevel=.06, **k)
    for x in (-1, 1) if post else ():
        for y in (-1, 1):
            p = o + V(x * (L / 2 - .10), y * (B / 2 - .10), 0)
            box('post', (post_size, post_size, H + .10), p + V(0, 0, H / 2 + .05), post, bevel=.05, **k)
            if cap:
                box('cap', (post_size + .18, post_size + .18, .16), p + V(0, 0, H + .16), foot or post, bevel=.045, taper=(.86, .86), detail=1.2, **k)
            if foot:
                box('foot', (post_size + .36, post_size + .36, .66), p + V(0, 0, .37), foot, bevel=.06, taper=(.86, .86), detail=1.3, **k)
                bolts('bolt', [(p + V(dx * (post_size / 2 + .15), dy * (post_size / 2 + .15), .42), (dx, dy, 0)) for dx, dy in ((1, 0), (0, -1), (-1, 0), (0, 1))], .06, bolt_mat(), detail=1.5, **k)
    return o


def gate(node, mat, other=None, n=7, bar=None):
    """Rolling gate: thick slats, a bar at the ground with a grip; `other` makes it checkered."""
    o = spot(node)
    k = dict(node=node)
    low, x = .34, L / 2 - .10
    h = (HIGH - low) / n
    prof = ((-.05, -.47), (.05, -.47), (.10, -.24), (.10, .28), (.05, .47), (-.05, .47))
    for i in range(n):
        z = low + (i + .5) * h
        m = 8 if other else 1
        for j in range(m):
            y0, y1 = -GATE / 2 + .02 + j * (GATE - .04) / m, -GATE / 2 + .02 + (j + 1) * (GATE - .04) / m - (.012 if other else 0)
            loft('slat', [[o + V(x + a, y, z + b * h) for a, b in prof] for y in (y0, y1)], (mat if (i + j) % 2 else other) if other else mat, bevel=.012, sharp=50, **k)
    box('bar', (.26, GATE - .04, .32), o + V(x + .02, 0, .18), bar or mat, bevel=.05, detail=1.3, **k)
    grip = steel('grip', '#c9c6d2', rust=.05, wear=.2)
    for y in (-.55, .55):
        box('grip_foot', (.10, .12, .16), o + V(x + .16, y, .70), grip, bevel=.02, seg=1, detail=1.4, **k)
    cyl('grip', o + V(x + .20, -.62, .70), o + V(x + .20, .62, .70), .055, grip, seg=10, bevel=.015, detail=1.4, **k)
    return o


def arched(node, mat, rise=1.0, thick=.24, over=.4, n=18, power=1.0, x_over=.35, sub=0):
    """Barrel roof; returns its origin and a function that finds a point of its top."""
    o = spot(node)
    half = B / 2 + over
    top = lambda y: H + rise * max(0, 1 - abs(y / half) ** (2 * power))
    low = lambda y: top(y) - thick
    ys = [-half + 2 * half * i / n for i in range(n + 1)]
    ring_ = lambda x: [o + V(x, y, top(y)) for y in ys] + [o + V(x, y, low(y)) for y in reversed(ys)]
    loft('roof', [ring_(-L / 2 - x_over), ring_(L / 2 + x_over)], mat, bevel=.05, sharp=45, node=node)
    # The two round ends between the wall and the roof.
    for x in (-L / 2 + T / 2, L / 2 - T / 2):
        ins = [y for y in ys if abs(y) <= B / 2]
        loft('end', [[o + V(x + d, y, low(y) + .02) for y in ins] + [o + V(x + d, y, H - .05) for y in reversed(ins)] for d in (-T / 2, T / 2)], mat, bevel=0, sharp=45, node=node)
    return o, top


def rusty(name='own_rust', color='#a85a2c'):
    return steel(name, color, rust=.6, wear=.4, edge=.8)


def fire(at, node, size=1.0):
    """Flames that shine by themselves."""
    for i, (x, y, h, r, c) in enumerate(((0, 0, 1.5, .42, '#ff7a14'), (.18, .22, 1.05, .30, '#ff9a1c'), (-.20, .16, 1.15, .30, '#ff8a18'), (.05, -.26, 1.0, .30, '#ff9a1c'), (.08, .02, .95, .26, '#ffe04a'))):
        n = 9
        rows = ((0, .55), (.18, 1.0), (.42, .82), (.68, .42), (.88, .15))
        p = V(at) + V(x, y, 0) * size
        lean = V(.10 * math.sin(i * 2.1), .10 * math.cos(i * 1.7), 0) * size
        v = [p + lean * (z * 1.5) + V(math.cos(t) * r * q, math.sin(t) * r * q, z * h) * size for z, q in rows for t in (math.tau * j / n for j in range(n))] + [p + lean * 1.6 + V(0, 0, h * size)]
        f = [(a * n + j, a * n + (j + 1) % n, (a + 1) * n + (j + 1) % n, (a + 1) * n + j) for a in range(4) for j in range(n)] + [(4 * n + j, 4 * n + (j + 1) % n, 5 * n) for j in range(n)]
        kit._glow('fire', v, f, [('#fff0a0' if q == 0 else c) for q in range(5) for _ in range(n)] + ['#ff5a10'], node=node)
