"""The things that only the garage of the Tank can have. +x is the front."""
from festive import glow_ball
from ironkit import *

PICTURE, SHARP = 2048, True


def flames(at, node, size=1.0, tongues=7):
    """Fire that shines by itself: round tongues that bend, yellow at the bottom and red at the tips."""
    for i in range(tongues):
        a, inner = i * 2.4, i % 3 == 0
        far = .08 if inner else .21
        h, r = (1.45 - .13 * i) if inner else (1.05 - .06 * i), .30 if inner else .22
        foot = V(math.cos(a) * far, math.sin(a) * far, 0)
        bend = V(math.cos(a + 1.2) * .16, math.sin(a + 1.2) * .16, 0)
        n, rows = 10, ((0, .62), (.12, .92), (.28, 1.0), (.46, .80), (.64, .52), (.82, .25), (1.0, .02))
        v = [V(at) + (foot + bend * math.sin(z * 3.0) * z * 2 + V(math.cos(t) * r * q, math.sin(t) * r * q, z * h)) * size for z, q in rows for t in (math.tau * j / n for j in range(n))]
        f = [(k * n + j, k * n + (j + 1) % n, (k + 1) * n + (j + 1) % n, (k + 1) * n + j) for k in range(len(rows) - 1) for j in range(n)] + [tuple((len(rows) - 1) * n + j for j in range(n))]
        shades = ('#fff6b0', '#ffe04a', '#ffc21c', '#ff9a1c', '#ff7414', '#f04a10', '#d92c0c')
        kit._glow('fire', v, f, [shades[min(6, k + (0 if inner else 1))] for k in range(len(rows)) for _ in range(n)], node=node)


def crane():
    """Crane with a spiked ball on a chain, its cab has a window and a door."""
    o = spot('t_crane')
    k = dict(node='t_crane')
    yellow = iron('crane_yellow', '#ef9a1c', .20, 11, edge_color='#fff0b8', metal=.15)
    dark_, grey = iron('crane_dark', '#4c4856', .25, 23), iron('crane_grey', '#8a8694', .35, 31)
    box('base', (2.6, 2.6, .34), o + V(0, 0, .17), dark_, bevel=.08, **k)
    box('step', (2.1, 2.1, .62), o + V(0, 0, .62), hazard(wide=.70), bevel=.08, taper=(.80, .80), detail=1.1, **k)
    bolts('bolt', [(o + V(x * 1.10, y * 1.10, .34), (0, 0, 1)) for x in (1, -1) for y in (-1, 1)], .09, bolt_mat(), detail=1.4, **k)
    lathe('turn', [(.90, .84), (1.02, .84), (1.06, .74), (1.22, .74), (1.26, .80), (1.36, .80)], grey, origin=o, axis=(0, 0, 1), seg=26, sharp=30, **k)
    # The cab: a big box, a window in front and at both sides, an engine behind
    cab = o + V(-.02, 0, 1.36)
    hull('cab', [cab + V(x, y, z) for y in (-.62, .62) for x, z in ((-.40, 0), (.74, 0), (.74, .70), (.46, 1.30), (-.40, 1.30))], yellow, bevel=.06, **k)
    box('engine', (.62, 1.04, .84), cab + V(-.66, 0, .44), dark_, bevel=.07, **k)
    for i in range(3):
        box('vent', (.06, .74, .09), cab + V(-.99, 0, .24 + i * .20), grey, bevel=.02, detail=1.3, **k)
    glass_ = surface('cab_glass', '#54b4f0', rough=.15, edge=.4, edge_color='#d8f4ff', wear=0, scratch=0, dirt=0, tone=.2, wheel=True, ink=.08)
    front = V(.60, 0, .28).normalized()
    f = frame(cab + V(.60, 0, 1.00), front)
    flat_shape('glass', [(-.44, -.26), (.44, -.26), (.44, .24), (-.44, .24)], f, glass_, 0, .035, bevel=.01, detail=1.3, **k)
    for s in (-1, 1):
        g = frame(cab + V(.14, s * .62, .82), (0, s, 0))
        flat_shape('glass', [(-.34, -.26), (.34, -.26), (.34, .28), (-.34, .28)], g, glass_, 0, .035, bevel=.01, detail=1.3, **k)
        box('door_step', (.40, .16, .07), cab + V(.14, s * .70, .06), grey, bevel=.02, detail=1.3, **k)
    box('roof', (.98, 1.36, .10), cab + V(.03, 0, 1.36), dark_, bevel=.04, **k)
    glow_ball(cab + V(-.22, .42, 1.52), .13, '#ffb03a', k['node'], rim='#ff7a10')
    # The arm: two girders with closed joints
    a, b, c = o + V(-.26, 0, 2.86), o + V(-.52, 0, 4.42), o + V(1.60, 0, 5.02)
    for p, q, w in ((a, b, .40), (b, c, .32)):
        for s in (-1, 1):
            beam('arm', p + V(0, s * .24, 0), q + V(0, s * .24, 0), .15, w, yellow, bevel=.03, **k)
        for i in range(4):
            u, v = p.lerp(q, (i + .15) / 4.3), p.lerp(q, (i + 1.0) / 4.3)
            s = 1 if i % 2 else -1
            beam('strut', u + V(0, s * .20, 0), v - V(0, s * .20, 0), .09, .09, dark_, bevel=.015, detail=1.2, **k)
    for p, r in ((a, .30), (b, .30), (c, .26)):
        cyl('pin', p + V(0, -.40, 0), p + V(0, .40, 0), r, dark_, seg=18, bevel=.03, **k)
        for s in (-1, 1):
            cyl('pin_cap', p + V(0, s * .38, 0), p + V(0, s * .46, 0), r * .52, bolt_mat(), seg=12, bevel=.02, detail=1.3, **k)
    ball_at = o + V(1.66, 0, 2.30)
    chain('chain', [c + V(.06, 0, -.16), ball_at + V(0, 0, .92)], .34, .075, iron('links', '#a09dab', .2, 13), detail=1.2, **k)
    mace(ball_at, .74, k, 18)


def mace(c, r, k, n):
    """Iron ball with spikes on every side."""
    tip = surface('mace_tip', '#cfccd8', rough=.35, metal=.6, edge=.9, wear=.2, tone=.14, scratch=.4, dirt=.1, wheel=True, ink=.05)
    ball('ball', c, r, iron('mace', '#4e4854', .62, 9, edge_color='#b9aab0'), seg=(24, 16), **k)
    ring('eye', c + V(0, 0, r + .10), (0, 1, 0), .15, .055, tip, seg=14, sides=7, **k)
    ways = [V(math.cos(i * 2.39996) * math.sqrt(1 - z * z), math.sin(i * 2.39996) * math.sqrt(1 - z * z), z) for i, z in ((i, 1 - 2 * (i + .5) / n) for i in range(n)) if z < .84]
    first = ways[2]
    base = frame(c + first * r * .98, first)
    lathe('spike', [(-.02, r * .23), (.06, r * .22), (.08, r * .16), (r * .55, .0001)], tip, origin=c + first * r * .98, axis=first, seg=9, sharp=30, copies=[frame(c + d * r * .98, d) @ base.inverted() for d in ways if d is not first], detail=1.5, **k)


def scrap():
    """Heap of old iron: a dark mound that closes all gaps, large parts on it that can be told apart."""
    o = spot('t_scrap')
    k = dict(node='t_scrap')
    dark_, grey, rust_, blue, yellow = iron('heap_dark', '#454150', .4, 3), iron('heap_grey', '#8f8b99', .4, 17), iron('heap_rust', '#a04c26', .3, 41, edge_color='#ffc890'), iron('heap_blue', '#4f7fb0', .4, 29, edge_color='#d8ecff'), iron('heap_yellow', '#efa818', .25, 37, edge_color='#fff0b0', metal=.08)
    bump = lambda t: 1 + .10 * math.sin(3 * t + .6) + .08 * math.sin(5 * t)
    lathe('mound', [(-.02, .0001), (-.02, 1.34), (.12, 1.30), (.42, 1.00), (.76, .64), (.98, .30), (1.04, .0001)], dark_, origin=o, axis=(0, 0, 1), seg=16, squash=bump, sharp=20, **k)
    for at, size, rot, m in (((1.02, .34, .66), (1.20, 1.00, .10), (6, 42, 18), rust_), ((-.16, 1.12, .78), (1.10, 1.02, .10), (-44, 8, 24), grey), ((-.98, -.42, .84), (1.10, .92, .10), (18, -42, -12), blue), ((.10, -1.06, .70), (1.12, .92, .10), (42, 10, -8), yellow),
                             ((-.62, .72, 1.06), (.82, .70, .40), (18, 24, 38), rust_), ((.52, .62, 1.10), (.92, .66, .10), (-20, 26, -30), blue), ((.86, -.62, .40), (.70, .60, .46), (4, 10, 30), grey)):
        m4 = place(o + V(*at), rot)
        x, y, z = (s / 2 for s in size)
        hull('plate', [m4 @ V(a * x, b * y, c * z) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)], m, bevel=.028, **k)
        spots = [(m4 @ V(a * (x - .12), b * (y - .12), z), m4.to_3x3() @ V(0, 0, 1)) for a in (1, -1) for b in (1, -1)]
        bolts('bolt', spots, .055, bolt_mat(), detail=1.4, **k)
    gear(o + V(.92, -.44, 1.12), V(.80, -.42, .55), .54, grey, k)
    gear(o + V(-.30, -.30, 1.42), V(.40, -.45, .80), .44, yellow, k)
    cyl('pipe', o + V(-.10, .05, .90), o + V(.36, .34, 2.05), .18, rust_, seg=16, bevel=.02, **k)
    lathe('pipe_end', [(-.06, .18), (-.06, .26), (.08, .26), (.08, .15), (-.02, .14), (-.02, .0001)], grey, origin=o + V(.36, .34, 2.05), axis=(.46, .29, 1.15), seg=16, sharp=30, detail=1.3, **k)
    for h in (0, 1, 2, 3, 4):
        ring('spring', o + V(-.66, .02, 1.16 + h * .11), (0, 0, 1), .20, .045, rust_, seg=16, sides=6, **k)
    tread_tyre(o + V(1.30, -1.12, .16), k['node'], r=.56, h=.38, axis=(.62, -.40, .55), rim='#c98a2e')
    tread_tyre(o + V(.78, 1.46, .0), k['node'], r=.54, h=.38)


def gear(at, axis, r, mat, k, teeth=9):
    m = frame(at, axis)
    line = []
    for i in range(teeth):
        a = math.tau * i / teeth
        for d, q in ((-.24, .80), (-.17, 1.0), (.17, 1.0), (.24, .80)):
            t = a + d * math.tau / teeth
            line.append((math.cos(t) * r * q, math.sin(t) * r * q))
    flat_shape('gear', line, m, mat, -.09, .09, bevel=.02, detail=1.2, **k)
    lathe('hub', [(.08, r * .46), (.14, r * .42), (.14, r * .24), (.02, r * .22), (.02, .0001)], iron('heap_dark', '#454150', .4, 3), origin=at, axis=V(axis).normalized(), seg=16, sharp=30, detail=1.2, **k)


def firebarrel():
    o = spot('t_fire')
    k = dict(node='t_fire')
    drum(o, 't_fire', r=.60, h=1.46, lid=False)
    lathe('coal', [(1.12, .465), (1.20, .30), (1.24, .0001)], surface('coal', '#3a1a14', rough=.9, edge=.9, edge_color='#ff9a3a', wear=0, tone=.4), origin=o, axis=(0, 0, 1), seg=14, **k)
    n = 20
    kit._glow('ember', [o + V(math.cos(t) * r, math.sin(t) * r, z) for r, z in ((.474, 1.34), (.462, 1.18)) for t in (math.tau * i / n for i in range(n))], [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)], ['#ff7a14'] * n + ['#ffd04a'] * n, **k)
    flames(o + V(0, 0, 1.16), k['node'], 1.12)


def gearflag():
    """Black flag with a gear on a bent pipe, two tyres hold it."""
    o = spot('t_flag')
    k = dict(node='t_flag')

    def look(g, base):
        y, z = g.sub(g.split(g.pos)[1], o.y + 1.05), g.sub(g.split(g.pos)[2], 3.42)
        r = g.math('SQRT', g.add(g.pow(y, 2), g.pow(z, 2)))
        a = g.math('FRACT', g.mul(g.math('ARCTAN2', z, y), 8 / math.tau))
        teeth = g.add(.40, g.mul(g.math('GREATER_THAN', a, .5), .13))
        mark = lambda grow: g.mul(g.inv(g.smooth(-.006, .006, g.sub(r, g.add(teeth, grow)))), g.smooth(.17 - grow, .182 - grow, r))
        return g.mix(mark(0), g.mix(mark(.045), base, '#121018'), '#f1ead8')
    cloth = surface('black_flag', '#34303d', rough=.9, edge=.8, edge_color='#a9a3bd', wear=0, scratch=.25, dirt=.25, tone=.28, custom=look, wheel=True)
    pole = iron('pole', '#8f8b99', .35, 47)
    path = [V(0, 0, .1), V(.02, 0, 1.6), V(-.05, .02, 3.0), V(.03, 0, 4.42)]
    tube('pole', [o + p for p in path], .085, pole, corner=.8, sides=10, **k)
    ball('knob', o + V(.03, 0, 4.48), .16, gold('brass', ink=.05), seg=(14, 10), **k)
    for z in (4.18, 2.72):
        cyl('clamp', o + V(.02 if z > 4 else -.03, 0, z - .07), o + V(.02 if z > 4 else -.03, 0, z + .07), .125, iron('crane_dark', '#4c4856', .25, 23), seg=12, bevel=.02, detail=1.3, **k)
    wave = lambda u: V(.24 * math.sin(u * 4.6) * (.3 + u), .08 + u * 2.15, 0)
    torn = (0, .02, -.02, .01, .04, 0, .06, -.02, .16, .05, .30, .10, .42, .16)
    rows = []
    for i in range(14):
        u = i / 13
        rows.append([o + wave(u) + V(d, 0, z) for d, z in ((.03, 4.20 - .08 * u), (.03, 2.70 + torn[i]), (-.03, 2.70 + torn[i]), (-.03, 4.20 - .08 * u))])
    loft('flag', rows, cloth, sharp=70, detail=1.3, **k)
    tread_tyre(o, k['node'], r=.56, h=.40, turn=.1)
    tread_tyre(o + V(.02, .03, .42), k['node'], r=.52, h=.38, turn=.35, axis=(.06, -.05, 1))


def build():
    for make in (crane, scrap, firebarrel, gearflag):
        make()
