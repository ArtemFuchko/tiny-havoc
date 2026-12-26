"""What all eight garages share: four walls with a gate in front (+x), a rolling gate, windows, small things at the corners. 6.4 long, 5.6 wide, 3 high."""
from festive import *

L, B, H, GATE, HIGH, T = 6.4, 5.6, 3.0, 3.8, 2.5, .28


def tyre(at, node, r=.52, stack=1, lean=None):
    dark_ = rubber('tyre', '#2e2c36')
    for i in range(stack):
        c = V(at) + V(.05 * math.sin(i * 2.4), .05 * math.cos(i * 1.7), .19 + i * .36)
        ring('tyre', c, lean or (0, 0, 1), r * .70, r * .33, dark_, seg=20, sides=10, node=node)
        ring('rim', c, lean or (0, 0, 1), r * .40, .035, steel('rim', '#8d8b98', rust=.2), seg=16, sides=6, node=node)


def barrel(at, node, color='#d8271f', r=.40, h=1.05, rings=True):
    mat = surface('barrel' + color, color, rough=.4, metal=.2, edge=.8, edge_color='#ffd0c0', wear=.3, tone=.16, scratch=.5, dirt=.25)
    lathe('barrel', [(0, .0001), (0, r), (.05, r * 1.04), (h * .33, r * 1.02), (h * .35, r * 1.09), (h * .38, r * 1.02), (h * .66, r * 1.02), (h * .68, r * 1.09), (h * .71, r * 1.02), (h - .05, r * 1.04), (h, r), (h - .04, r * .92), (h - .04, .0001)], mat, origin=at, axis=(0, 0, 1), seg=20, sharp=30, node=node)


def tuft(at, node, size=.4, seed=0):
    leaf = surface('leaf', '#4fa02a', rough=.8, edge=.8, edge_color='#c8f07a', wear=0, scratch=0, dirt=0, tone=.3)
    for i in range(6):
        a = math.tau * i / 6 + seed
        tip = V(at) + V(math.cos(a) * size * .7, math.sin(a) * size * .7, size * (1.0 + .3 * math.sin(i * 2.1 + seed)))
        spike('blade', V(at) + V(math.cos(a) * size * .15, math.sin(a) * size * .15, 0), tip, size * .16, leaf, sides=4, node=node)


def bush(at, node, r=.5, seed=0):
    leaf = surface('bush', '#3f8f2a', rough=.85, edge=.9, edge_color='#a8e05a', wear=0, scratch=0, dirt=0, tone=.36, custom=lambda g, b: g.scale(b, g.add(.70, g.mul(g.smooth(.1, .5, g.voronoi(5.0)), .6))))
    for i in range(5):
        a = math.tau * i / 5 + seed
        k = 0 if i == 4 else .5
        ball('bush', V(at) + V(math.cos(a) * r * k, math.sin(a) * r * k, r * (.95 if i == 4 else .55)), r * (.62 + .1 * math.sin(i + seed)), leaf, (1, 1, .9), seg=(12, 9), node=node)


def haze_warning(color='#f2b01c'):
    return surface('warning', color, rough=.5, edge=.7, edge_color='#fff0a0', wear=.3, tone=.14, scratch=.4, dirt=.25, wheel=True,
                   custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.add(g.add(g.split(g.pos)[1], g.split(g.pos)[0]), g.split(g.pos)[2]), 2.1)), .5), b, '#25222c'))


def window(o, at, w, h, frame_, node, side, round_=False, lit=False):
    """In a side wall: `side` -1 or 1 along y."""
    p = o + V(at)
    glass_ = surface('garage_glass', '#4aa8e8', rough=.15, edge=.4, edge_color='#d8f4ff', wear=0, scratch=0, dirt=0, tone=.3, wheel=True, custom=lambda g, b: g.mix(g.smooth(.5, .9, g.math('FRACT', g.mul(g.add(g.split(g.pos)[0], g.split(g.pos)[2]), .9))), b, '#9fe0ff'))
    if round_:
        cyl('glass', p, p + V(0, side * .06, 0), w * .45, glass_, seg=24, bevel=0, node=node)
        ring('frame', p + V(0, side * .06, 0), (0, 1, 0), w * .48, .10, frame_, seg=26, sides=8, node=node)
    elif lit:
        lamp('glass', [p + V(x, side * .04, z) for x, z in ((-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2))], *lit, out=(0, side, 0), inset=.6, node=node)
    else:
        box('glass', (w, .06, h), p + V(0, side * .02, 0), glass_, bevel=0, node=node)
    if not round_:
        for s in (-1, 1):
            box('jamb', (.16, .16, h + .30), p + V(s * (w / 2 + .07), side * .06, 0), frame_, bevel=.03, node=node)
            box('jamb', (w + .30, .16, .16), p + V(0, side * .06, s * (h / 2 + .07)), frame_, bevel=.03, node=node)
    box('bar', (.08, .10, h if not round_ else w * .9), p + V(0, side * .06, 0), frame_, bevel=.015, node=node)
    box('bar', (w if not round_ else w * .9, .10, .08), p + V(0, side * .06, 0), frame_, bevel=.015, node=node)


def walls(node, wall, trim_, post=None, post_size=.42, header=.42, floor='#a39c98', foot=None):
    """Four walls, posts at the corners, a frame around the gate and the slab under everything."""
    o = spot(node)
    k = dict(node=node)
    slab_ = surface('slab' + floor, floor, rough=.9, edge=.5, edge_color='#e0d8d0', wear=.15, wear_metal=0, scratch=.3, dirt=.25, tone=.2, wheel=True)
    box('slab', (L + 1.0, B + .8, .16), o + V(.1, 0, .0), slab_, bevel=.05, **k)
    box('back', (T, B, H), o + V(-L / 2 + T / 2, 0, H / 2), wall, bevel=.03, **k)
    for s in (-1, 1):
        box('side', (L, T, H), o + V(0, s * (B / 2 - T / 2), H / 2), wall, bevel=.03, **k)
        w = (B - GATE) / 2
        box('front', (T, w, H), o + V(L / 2 - T / 2, s * (GATE / 2 + w / 2), H / 2), wall, bevel=.03, **k)
        box('jamb', (.34, .30, HIGH), o + V(L / 2 + .02, s * (GATE / 2 + .10), HIGH / 2), trim_, bevel=.04, **k)
    box('lintel', (T, GATE, H - HIGH), o + V(L / 2 - T / 2, 0, (H + HIGH) / 2), wall, bevel=.03, **k)
    box('header', (.40, GATE + .9, header), o + V(L / 2 + .04, 0, HIGH + .12), trim_, bevel=.05, **k)
    if post:
        for x in (-1, 1):
            for y in (-1, 1):
                box('post', (post_size, post_size, H + .06), o + V(x * (L / 2 - .10), y * (B / 2 - .10), H / 2), post, bevel=.05, **k)
                if foot:
                    box('foot', (post_size + .22, post_size + .22, .62), o + V(x * (L / 2 - .10), y * (B / 2 - .10), .31), foot, bevel=.06, **k)
    return o


def gate(node, mat, other=None, n=8):
    """Rolling gate of slats; `other` makes it checkered."""
    o = spot(node)
    h = HIGH / n
    for i in range(n):
        z = (i + .5) * h
        if other:
            m = 8
            for j in range(m):
                box('slat', (.12, GATE / m, h * .92), o + V(L / 2 - .12, -GATE / 2 + (j + .5) * GATE / m, z), mat if (i // 1 + j) % 2 else other, bevel=.012, node=node)
        else:
            box('slat', (.14, GATE, h * .90), o + V(L / 2 - .12, 0, z), mat, bevel=.035, node=node)
    box('handle', (.10, .5, .10), o + V(L / 2 + .0, 0, h * .9), steel('handle', '#b8b8c6', rust=0), bevel=.03, node=node)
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
