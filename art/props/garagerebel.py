"""The garage of the Rebel: a camp hut of thick logs, a green canvas tied over poles, lanterns, firewood."""
import paint
from garagekit import *
from ironkit import timber

PICTURE, SHARP = 2560, True
paint.LINES = .07


def bark(i=0):
    """Round log: long cracks, light where the bark is gone."""
    def look(g, base):
        crack = g.noise(1.5, 5, .65, vec=g.stretched(.45, 5, 5), offset=4 + i)
        base = g.scale(base, g.add(.70, g.mul(crack, .62)))
        return g.mix(g.mul(g.smooth(.60, .615, g.noise(1.2, 3, .6, vec=g.stretched(.6, 2.2, 2.2), offset=12 + i)), .55), base, '#eebd78')
    return surface('log%d' % (i % 3), ('#a4662e', '#8e5426', '#b87838')[i % 3], rough=.85, edge=.6, edge_color='#ffd9a0', wear=0, tone=.18, scratch=.35, dirt=.15, wheel=True, custom=look)


def cut():
    """Sawn end with rings."""
    return surface('log_cut', '#f0c280', rough=.85, edge=.7, edge_color='#fff0d0', wear=0, tone=.14, scratch=.15, dirt=.08, wheel=True, ink=.05)


def log(a, b, r, node, i=0, ends=(1, 1), seg=12, detail=1.0):
    """A log with sawn ends that show their rings."""
    a, b = V(a), V(b)
    d = (b - a).normalized()
    wob = lambda t: 1 + .035 * math.sin(3 * t + i * 1.7)
    long = (b - a).length
    lathe('log', [(0, r * .97), (long * .33, r * 1.03), (long * .66, r * .98), (long, r)], bark(i), origin=a, axis=d, seg=seg, squash=wob, detail=detail, node=node)
    for p, n, on in ((a, -d, ends[0]), (b, d, ends[1])):
        if not on:
            continue
        lathe('cut', [(0, r * .99), (.035, r * .90), (.035, r * .62), (.02, r * .58), (.02, r * .36), (.035, r * .32), (.035, .0001)], cut(), origin=p, axis=n, seg=seg, sharp=35, detail=1.2, node=node)


def iron_():
    return dark('camp_iron', '#565462', edge=.9, edge_color='#c4c2d4', wear=.2, wheel=True)


def camp_lantern(p, node, hook=True):
    """Storm lantern of green sheet iron, its flame shines by itself."""
    iron, green = iron_(), surface('lantern_green', '#4f8a38', rough=.4, edge=.9, edge_color='#d8f0a8', wear=.2, tone=.14, scratch=.4, wheel=True, ink=.045)
    if hook:
        tube('hook', [p + V(-.46, 0, .66), p + V(0, 0, .72), p + V(0, 0, .52)], .045, iron, corner=.14, sides=7, node=node)
    k = dict(origin=p, axis=(0, 0, 1), node=node, seg=14, sharp=35, detail=1.3)
    lathe('cap', [(.24, .22), (.28, .24), (.36, .15), (.42, .16), (.48, .08), (.50, .0001)], green, **k)
    lathe('dish', [(-.40, .0001), (-.40, .24), (-.28, .25), (-.24, .18), (-.22, .0001)], green, **k)
    glow_ball(p, .19, '#fff0a8', node, rim='#ffae2e')
    for s in (-1, 1):
        tube('wire', [p + V(0, s * .22, -.28), p + V(0, s * .29, 0), p + V(0, s * .20, .30)], .026, iron, corner=.1, sides=6, node=node)
    tube('bail', [p + V(0, -.20, .30), p + V(0, -.16, .56), p + V(0, .16, .56), p + V(0, .20, .30)], .022, iron, corner=.1, sides=6, node=node)


def walls_():
    node = 'rebel_walls'
    beam_ = timber('camp_beam', '#94582a', '#f6c88a', wear=.05)
    o = walls(node, beam_, beam_, skin=False, inner=timber('camp_inner', '#9a6230', '#f0c088', wear=0), floor='#8c8074')
    k = dict(node=node)
    n, r = 7, .222
    for i in range(n):
        z = r + .08 + i * (H - .06) / n
        for s in (-1, 1):
            long = .34 + .10 * ((i + (s > 0)) % 2)
            log(o + V(-L / 2 - long, s * (B / 2 - .04), z), o + V(L / 2 + long, s * (B / 2 - .04), z), r, node, i + (s > 0))
        if i < n - 1:
            zz = z + (H - .06) / n / 2
            log(o + V(-L / 2 + .04, -B / 2 - .40, zz), o + V(-L / 2 + .04, B / 2 + .40, zz), r, node, i + 1, detail=.6)
            for s in (-1, 1):  # short logs beside the gate
                log(o + V(L / 2 - .04, s * (GATE / 2 + .26), zz), o + V(L / 2 - .04, s * (B / 2 + .40), zz), r, node, i, ends=(0, 1))
    for s in (-1, 1):
        window(o, (-.45, s * (B / 2 + .17), 1.66), 1.45, 1.05, iron_(), node, s)
        camp_lantern(o + V(L / 2 + .66, s * 2.48, 2.22), node)
    # Firewood, a block with an axe, a green can
    for i, (x, z) in enumerate(((-1.35, .22), (-1.80, .22), (-2.25, .22), (-1.58, .60), (-2.03, .60), (-1.80, .98))):
        log(o + V(x, -4.02 + .05 * math.sin(i * 2), z), o + V(x, -3.12, z), .215, node, i)
    c = o + V(1.95, -3.58, 0)
    lathe('stump', [(0, .56), (.10, .50), (.40, .46), (.74, .47)], bark(1), origin=c, axis=(0, 0, 1), seg=18, squash=lambda t: 1 + .06 * math.sin(5 * t), detail=1.2, **k)
    lathe('stump_top', [(.74, .465), (.78, .43), (.78, .30), (.765, .28), (.765, .16), (.78, .14), (.78, .0001)], cut(), origin=c, axis=(0, 0, 1), seg=18, sharp=35, detail=1.3, **k)
    m = place(c + V(.02, .04, .76), (0, -34, 28))
    tube('handle', [m @ V(-.02, 0, .10), m @ V(.03, 0, .60), m @ V(0, 0, 1.10)], .042, timber('axe', '#d89a54', '#ffe2b0', wear=0), corner=.2, sides=8, detail=1.3, **k)
    hull('axe', [m @ V(x, y, z) for x, y, z in ((-.10, .05, .02), (-.10, -.05, .02), (-.10, .05, .24), (-.10, -.05, .24), (.10, .05, .04), (.10, -.05, .04), (.10, .05, .22), (.10, -.05, .22), (.36, 0, -.06), (.40, 0, .12), (.36, 0, .32))], steel('axe_steel', '#c4c2d0', rust=.05, wear=.2, wheel=True), bevel=.015, detail=1.4, **k)
    q = o + V(.75, -3.45, 0)
    green = surface('can_green', '#4f8a38', rough=.45, edge=.9, edge_color='#d8f0a8', wear=.25, tone=.16, scratch=.5, dirt=.2, wheel=True, ink=.05)
    box('can', (.72, .34, .86), q + V(0, 0, .45), green, bevel=.08, detail=1.3, **k)
    for s in (-1, 1):
        beam('cross', q + V(-.24, -.185, .45 - s * .28), q + V(.24, -.185, .45 + s * .28), .06, .05, green, bevel=.012, detail=1.3, **k)
    for y in (-.09, 0, .09):
        tube('grip', [q + V(-.20, y, .88), q + V(-.17, y, 1.02), q + V(.06, y, 1.02), q + V(.09, y, .88)], .028, green, corner=.05, sides=6, detail=1.3, **k)
    cyl('lid', q + V(.23, 0, .86), q + V(.30, 0, 1.00), .085, iron_(), seg=12, detail=1.4, **k)
    bush(o + V(-3.1, -3.40, 0), node, .46, 2, None)
    tuft(o + V(2.85, -3.35, 0), node, .40, seed=2)
    tuft(o + V(3.5, 3.3, 0), node, .40, seed=5)


def roof_():
    """The canvas is tied with ropes to four thick poles; it hangs down over the gate. Under it a deck of logs, a stove pipe in the corner."""
    node = 'rebel_roof'
    o = spot(node)
    k = dict(node=node)
    for i in range(12):
        y = -2.64 + i * .48
        log(o + V(-L / 2 - .05, y, H + .06), o + V(L / 2 + .08, y, H + .06), .235, node, i, ends=(0, 1), seg=9, detail=.55)
    for s in (-1, 1):
        log(o + V(-3.85, s * 2.98, H + .62), o + V(3.95, s * 2.98, H + .42), .25, node, 1 + s)
    for x, z in ((3.40, .74), (-3.35, .98)):
        log(o + V(x, -3.62, H + z), o + V(x, 3.62, H + z), .25, node, int(x > 0))
    rope = surface('camp_rope', '#e6c88c', rough=.95, edge=.5, wear=0, tone=.2, scratch=0, dirt=.1, wheel=True, ink=.045)
    for x, z in ((3.40, .60), (-3.35, .82)):
        for s in (-1, 1):
            for a in (-.10, .0, .10):
                ring('tie', o + V(x + a, s * 2.98, H + z), (1, .5 * s, .55), .36, .042, rope, seg=16, sides=6, **k)

    def weave(g, base):
        fold = g.noise(.9, 2, .5, vec=g.stretched(.6, 2.4, 1), offset=5)
        base = g.scale(base, g.add(.80, g.mul(fold, .42)))
        y, x = g.sub(g.split(g.pos)[1], o.y), g.sub(g.split(g.pos)[0], o.x)
        seam = g.max(g.inv(g.smooth(.018, .028, g.abs(g.sub(g.abs(y), .98)))), g.inv(g.smooth(.018, .028, g.abs(g.sub(g.abs(y), 2.72)))))
        return g.mix(g.mul(seam, .75), base, '#24400f')
    cloth = surface('canvas', '#6a9f30', rough=.9, edge=.7, edge_color='#dcf4a0', wear=0, scratch=.15, dirt=.15, tone=.18, wheel=True, ink=.05, custom=weave)
    sag = lambda x, y: H + 1.10 - .036 * (x + 3.3) - .30 * math.cos(x / 3.5 * math.pi / 2) * math.cos(y / 3.0 * math.pi / 2) + .035 * math.sin(y * 3.1 + x)
    xs = [-3.35 + 6.8 * i / 12 for i in range(13)] + [3.66, 3.72, 3.74]
    ys = [-2.92 + 5.84 * i / 14 for i in range(15)]

    def hang(x, y):
        if x <= 3.46:
            return sag(x, y)
        t = (x - 3.46) / .28
        return sag(3.45, y) - (.12 if t < .75 else .52 if t < .95 else .98 + .16 * math.sin(y * 2.4) + .06 * math.sin(y * 7))
    loft('cloth', [[o + V(x, y, hang(x, y)) for y in ys] + [o + V(x - (.07 if x > 3.5 else 0), y, hang(x, y) - (.07 if x <= 3.5 else 0)) for y in reversed(ys)] for x in xs], cloth, sharp=70, **k)
    brass_ = gold('brass', ink=.04)
    for s in (-1, 1):
        for i in range(6):  # eyelets with ropes to the poles
            x = -2.9 + i * 1.16
            z = sag(x, s * 2.80)
            ring('eyelet', o + V(x, s * 2.80, z + .02), (0, 0, 1), .08, .026, brass_, seg=14, sides=6, detail=1.4, **k)
            tube('lash', [o + V(x, s * 2.80, z + .02), o + V(x + .05, s * 3.06, z + .02), o + V(x + .08, s * 3.24, H + .50), o + V(x + .06, s * 3.02, H + .26)], .035, rope, corner=.08, sides=6, **k)
    # The stove pipe with a hat
    p = o + V(-2.45, 1.75, H + .75)
    pipe = steel('stove', '#77748a', rust=.25, wear=.25, edge=.95, wheel=True)
    lathe('pipe', [(-.4, .30), (.55, .30), (.56, .35), (.66, .35), (.67, .30), (1.15, .30), (1.15, .24)], pipe, origin=p, axis=(0, 0, 1), seg=18, sharp=35, **k)
    for i in range(3):
        a = math.tau * i / 3
        cyl('leg', p + V(math.cos(a) * .24, math.sin(a) * .24, 1.1), p + V(math.cos(a) * .24, math.sin(a) * .24, 1.36), .03, pipe, seg=6, bevel=0, **k)
    lathe('hat', [(1.32, .0001), (1.32, .52), (1.38, .53), (1.62, .10), (1.66, .0001)], pipe, origin=p, axis=(0, 0, 1), seg=18, sharp=35, **k)
    lathe('skirt', [(-.02, .52), (.04, .50), (.16, .32)], pipe, origin=p, axis=(0, 0, 1), seg=18, sharp=35, **k)
    # Crossed paddles over the gate
    for s in (-1, 1):
        a, b = o + V(3.86, -s * 1.05, H - .28), o + V(3.86, s * 1.05, H + .42)
        d = (b - a).normalized()
        cyl('paddle', a, b, .045, timber('axe', '#d89a54'), seg=8, detail=1.2, **k)
        flat_shape('blade', [(-.02, -.10), (.45, -.15), (.56, 0), (.45, .15), (-.02, .10)], frame(b, V(1, 0, 0), d) @ place((0, 0, 0), (-90, 0, 0)), surface('paddle_red', '#e0391f', rough=.4, edge=.8, edge_color='#ffd0b0', wear=.15, tone=.14, scratch=.3, wheel=True), -.03, .03, bevel=.015, detail=1.3, **k)


def build():
    walls_()
    gate('rebel_gate', timber('camp_gate', '#a86c34', '#ffd79c', wear=.05), bar=iron_())
    roof_()
