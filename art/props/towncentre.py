"""The tower of tyres in the middle of the summer town, storey by storey, and the yellow truck that drives through its streets."""
from ironkit import hazard, tread_tyre
from thingkit import *
from yardrows import pale

PICTURE, SHARP = 2560, True


def grey():
    return grey_()


def cog(at, d, r, node, mat, deep=.30, count=10):
    teeth = [(math.cos(math.tau * (i + j) / count) * q, math.sin(math.tau * (i + j) / count) * q) for i in range(count) for j, q in ((.06, r * .78), (.15, r), (.38, r), (.47, r * .78))]
    m = frame(at, d)
    flat_shape('cog', teeth, m, mat, 0, deep, bevel=.045, node=node)
    lathe('eye', [(deep - .02, r * .42), (deep + .08, r * .38), (deep + .08, r * .18), (deep - .02, .0001)], grey(), origin=at, axis=d, seg=18, sharp=35, node=node)


def base():
    """A round foot of stone with halves of tyres around it, 1.5 m high."""
    n = 'tower_base'
    o, k = spot(n), dict(node=n)
    stone_ = pale()
    lathe('step', [(0, .0001), (0, 3.6), (.26, 3.6), (.34, 3.5), (.34, .0001)], stone_, origin=o, axis=(0, 0, 1), seg=40, sharp=35, **k)
    for i in range(12):
        a, w = math.tau * i / 12, math.tau / 12 * .47
        hull('block', [o + V(math.cos(a + s * w) * r, math.sin(a + s * w) * r, z) for s in (-1, 1) for r, z in ((2.3, .30), (3.0, .30), (2.65, 1.40), (2.1, 1.40))], grey() if i % 2 else dark('tower_dark', '#4a4858', edge=.95, edge_color='#b9b6ce', wheel=True), bevel=.07, seg=2, **k)
        d = V(math.cos(a), math.sin(a), 0)
        bolts('bolt', [(o + d * (2.98 - .16) + V(0, 0, .62), d), (o + d * (2.78 - .10) + V(0, 0, 1.10), d)], .10, bright(), **k)
    lathe('top', [(1.36, .0001), (1.36, 2.5), (1.50, 2.5), (1.56, 2.4), (1.56, .0001)], stone_, origin=o, axis=(0, 0, 1), seg=36, sharp=35, **k)


def storey():
    """Three large tyres with a gear at the side, 2.4 m high."""
    n = 'tower_tyres'
    o = spot(n)
    brass = surface('tower_brass', '#d9922c', rough=.45, metal=.4, edge=.9, edge_color='#ffe0a0', wear=.2, tone=.2, rust=.1, wheel=True)
    for i, (r, dx, dy) in enumerate(((2.05, .05, -.04), (1.95, -.07, .05), (2.0, .04, .06))):
        tread_tyre(o + V(dx, dy, i * .80), n, r, .80, turn=i * .5, n=17)
    lathe('core', [(0, .0001), (0, 1.25), (2.38, 1.25), (2.40, .0001)], dark('tower_dark', '#4a4858', edge=.95, edge_color='#b9b6ce', wheel=True), origin=o, axis=(0, 0, 1), seg=18, node=n)
    for a, z, r in ((28, 1.3, .92), (205, 1.0, .78), (118, 1.75, .60)):
        d = V(math.cos(math.radians(a)), math.sin(math.radians(a)), 0)
        cog(o + d * 1.98 + V(0, 0, z), d, r, n, brass if a != 205 else bright())


def drumring():
    """A drum with yellow and black stripes between two storeys, 1 m high."""
    n = 'tower_band'
    o, k = spot(n), dict(node=n)
    lathe('drum', [(0, .0001), (0, 1.75), (.12, 1.86), (.88, 1.86), (1.0, 1.75), (1.0, .0001)], hazard('tower_hazard', wide=.75), origin=o, axis=(0, 0, 1), seg=36, sharp=35, **k)
    for z in (.10, .90):
        ring('hoop', o + V(0, 0, z), (0, 0, 1), 1.86, .08, grey(), seg=36, sides=7, **k)
    for i in range(8):
        a = math.tau * i / 8
        d = V(math.cos(a), math.sin(a), 0)
        bolts('bolt', [(o + d * 1.86 + V(0, 0, .5), d)], .13, bright(), **k)


def top():
    """A cap with a flag and a lamp."""
    n = 'tower_top'
    o, k = spot(n), dict(node=n)
    tread_tyre(o, n, 1.45, .70, turn=.3, n=15)
    lathe('cap', [(.5, .0001), (.5, 1.0), (.95, .95), (1.25, .55), (1.35, .30), (1.35, .0001)], grey(), origin=o, axis=(0, 0, 1), seg=24, sharp=35, **k)
    cog(o + V(.62, 0, 1.55), (1, 0, 0), .62, n, surface('tower_brass', '#d9922c', rough=.45, metal=.4, edge=.9, edge_color='#ffe0a0', wear=.2, tone=.2, rust=.1, wheel=True), .22)
    cyl('pole', o + V(0, 0, 1.2), o + V(0, 0, 5.0), .11, bright(), seg=12, **k)
    ball('knob', o + V(0, 0, 5.08), .22, gold('tower_gold', '#e8b02c'), seg=(14, 9), **k)
    red = enamel('tower_red', '#e0302a', '#ffc4b4')
    loft('flag', [[o + V(.14 * math.sin(u * 2.4), .10 + u * 1.9, z - (0 if s else 1) * (1.35 - .30 * u) + .10 * math.sin(u * 3)) + V(e, 0, 0) for s in (1, 0) for e in ((-.03, .03) if s else (.03, -.03))] for u, z in ((0, 4.85), (.33, 4.80), (.66, 4.72), (1.0, 4.62))], red, closed=True, sharp=50, **k)


def truck(n, yellow, wheel='#d8dce8'):
    """Wheels, bonnet and cab of a truck that drives along +x; what it carries comes behind the cab."""
    o, k = spot(n), dict(node=n)
    dark_, iron_ = dark('tow_dark', '#3a3844', edge=.95, edge_color='#b9b6ce', wheel=True), grey()
    for x in (1.75, -1.35):
        for s in (-1, 1):
            tread_tyre(o + V(x, s * .78, .56), n, .56, .40, axis=(0, s, 0), n=13, rim=wheel)
    box('frame', (5.0, 1.3, .30), o + V(.0, 0, .66), dark_, bevel=.05, **k)
    box('hood', (1.35, 1.70, .78), o + V(2.05, 0, 1.14), yellow, bevel=.14, seg=3, taper=(.94, .92), **k)
    box('grill', (.10, 1.10, .46), o + V(2.72, 0, 1.06), dark_, bevel=.03, **k)
    box('bumper', (.26, 1.95, .30), o + V(2.74, 0, .62), iron_, bevel=.06, **k)
    for s in (-1, 1):
        lamp('light', [o + V(2.75, s * .70 + y, 1.12 + z) for y, z in ((-.13, -.11), (.13, -.11), (.13, .11), (-.13, .11))], '#fff8d0', '#ffd060', out=(1, 0, 0), inset=.6, **k)
        for x in (1.75, -1.35):
            tube('arch', [o + V(x + math.cos(a) * .72, s * .98, .56 + math.sin(a) * .70) for a in (math.pi * i / 8 for i in range(9))], .11, yellow, corner=0, sides=8, **k)
    box('cab', (1.45, 1.85, .72), o + V(.75, 0, 1.18), yellow, bevel=.08, **k)
    glass_ = surface('cab_glass', '#5fb4e8', rough=.12, edge=.3, wear=0, scratch=0, dirt=0, tone=.3, wheel=True)
    box('glass', (1.22, 1.70, .74), o + V(.72, 0, 1.88), glass_, bevel=.06, taper=(.86, .92), **k)
    for x in (.12, 1.30):
        for s in (-1, 1):
            beam('pillar', o + V(x, s * .86, 1.50), o + V(.72 + (x - .72) * .86, s * .80, 2.28), .13, .12, yellow, bevel=.02, **k)
    box('roof', (1.30, 1.78, .16), o + V(.72, 0, 2.30), yellow, bevel=.06, **k)
    return o, k, dark_, iron_


def tow():
    """The yellow truck of the workshop with a crane on its back."""
    n, yellow = 'towtruck', enamel('tow_yellow', '#ffb31e', '#fff0b8')
    o, k, dark_, iron_ = truck(n, yellow)
    box('bar', (.24, 1.20, .12), o + V(.72, 0, 2.44), dark_, bevel=.03, **k)
    for s in (-1, 1):
        glow_ball(o + V(.72, s * .38, 2.58), .15, '#ffb02a', n, rim='#ff7a14', n=11, rows=7)
    box('bed', (2.60, 1.95, .30), o + V(-1.30, 0, 1.02), yellow, bevel=.05, **k)
    box('stripe', (.08, 1.85, .24), o + V(-2.62, 0, 1.02), hazard('tow_hazard', wide=.42), bevel=.02, **k)
    box('chest', (.55, 1.70, .60), o + V(-.30, 0, 1.44), iron_, bevel=.05, **k)
    a, b = o + V(-.55, 0, 1.2), o + V(-2.45, 0, 2.95)  # the crane
    for s in (-1, 1):
        beam('boom', a + V(0, s * .42, 0), b + V(0, s * .10, 0), .17, .15, dark_, bevel=.03, **k)
        beam('strut', o + V(-1.75, s * .60, 1.15), o + V(-1.85, s * .20, 2.35), .13, .12, dark_, bevel=.02, **k)
    lathe('wheel', [(-.10, .0001), (-.10, .24), (0, .18), (.10, .24), (.10, .0001)], iron_, origin=b, axis=(0, 1, 0), seg=16, sharp=35, **k)
    cyl('cable', b + V(-.18, 0, 0), b + V(-.20, 0, -1.05), .03, dark_, seg=6, bevel=0, **k)
    ring('hook', b + V(-.20, 0, -1.22), (0, 1, 0), .16, .05, bright(), seg=16, sides=7, arc=(-60, 220), **k)


def build():
    for make in (base, storey, drumring, top, tow):
        make()
