"""Car parts and shop furniture: tyres, engine, plug, nut, bolt, gear, battery, lamp, jack."""
from props import *


def tyres():
    """Three off-road tyres on top of each other."""
    o = spot('tyres')
    r = surface('stack_rubber', '#3a363c', rough=.86, edge=.7, edge_color='#a08c80', wear=0, scratch=.15, tone=.24, dirt=.5, dirt_color='#5c4430')
    prof = [(-.40, .74), (-.42, .95), (-.36, 1.18), (-.24, 1.26), (.24, 1.26), (.36, 1.18), (.42, .95), (.40, .74), (.24, .68), (-.24, .68), (-.40, .74)]
    n = 16
    for i, (dx, dy, turn) in enumerate(((0, 0, 0), (.06, -.05, .13), (-.04, .04, .3))):
        c = o + V(dx, dy, .43 + i * .86)
        lathe('tyre', prof, r, origin=c, axis=(0, 0, 1), seg=36, sharp=38, node='tyres')
        at = lambda a, z: frame(c + V(math.cos(a) * 1.27, math.sin(a) * 1.27, z), (math.cos(a), math.sin(a), 0))
        for z, off, h in ((-.27, 0, .13), (0, .5, .11), (.27, 0, .13)):
            spots = [at(turn + 2 * math.pi * (k + off) / n, z) for k in range(n)]
            hull('block', [spots[0] @ V(x, y, q) for x in (-.06, .07) for y in (-.19, .19) for q in (-h, h)], r, bevel=.025, seg=1, node='tyres', copies=[m @ spots[0].inverted() for m in spots[1:]])
    lathe('hole', [(2.5, .69), (1.8, .69), (1.8, .0001)], black(), origin=o, axis=(0, 0, 1), seg=24, node='tyres')


def engine():
    o = spot('engine')
    iron = steel('iron', '#4b4954', rust=.26, wear=.34, scratch=.8)
    pale = steel('alloy', '#7f7d89', rust=.12, wear=.2)
    dk, bk = dark(), black()
    cover = steel('cover', '#6d6b76', rust=.18, wear=.3, scratch=.6)
    brass = gold('brass')
    hull('block', [o + V(x, y, z) for x, y, z in ((-1.5, -.8, .5), (1.5, -.8, .5), (-1.5, .8, .5), (1.5, .8, .5), (-1.6, -1.0, 1.5), (1.6, -1.0, 1.5), (-1.6, 1.0, 1.5), (1.6, 1.0, 1.5))], iron, bevel=.07, seg=2, node='engine')
    hull('sump', [o + V(x, y, z) for x, y, z in ((-1.3, -.6, 0), (1.2, -.6, 0), (-1.3, .6, 0), (1.2, .6, 0), (-1.45, -.75, .55), (1.45, -.75, .55), (-1.45, .75, .55), (1.45, .75, .55))], dk, bevel=.06, node='engine')
    for s in (-1, 1):
        m = Matrix.Translation(o + V(0, s * .62, 1.72)) @ Matrix.Rotation(-s * .55, 4, 'X')
        hull('head', [m @ V(x, y, z) for x in (-1.5, 1.5) for y in (-.42, .42) for z in (-.25, .28)], pale, bevel=.05, node='engine')
        hull('cover', [m @ V(x, y, z) for x, y, z in ((-1.4, -.34, .28), (1.4, -.34, .28), (-1.4, .34, .28), (1.4, .34, .28), (-1.3, -.24, .55), (1.3, -.24, .55), (-1.3, .24, .55), (1.3, .24, .55))], cover, bevel=.06, seg=3, node='engine')
        for k in range(4):
            x = -1.05 + k * .7
            tube('header', [m @ V(x, s * .42, 0), m @ V(x, s * .75, -.05), o + V(x + .1, s * 1.28, .9), o + V(x + .25, s * 1.22, .55)], .13, pale, corner=.18, sides=10, node='engine')
            cyl('plug', m @ V(x, s * .3, .2), m @ V(x, s * .62, .42), .06, brass, seg=8, bevel=.01, node='engine')
    lathe('intake', [(0, .42), (.12, .42), (.16, .5), (.34, .5), (.38, .42), (.42, .2), (.42, .0001)], pale, origin=o + V(-.1, 0, 2.05), axis=(0, 0, 1), seg=22, sharp=35, node='engine')
    for k in range(4):
        x = -1.05 + k * .7
        tube('runner', [o + V(x, -.5, 2.0), o + V(x * .7 - .02, 0, 2.18), o + V(x, .5, 2.0)], .11, iron, corner=.3, sides=8, node='engine')
    for y, z, r in ((0, .62, .42), (-.62, 1.35, .30), (.66, 1.2, .26), (0, 1.7, .22)):
        lathe('pulley', [(0, r * .5), (.05, r), (.10, r), (.13, r * .86), (.17, r * .86), (.20, r), (.25, r), (.27, r * .4), (.33, r * .3), (.33, .0001)], brass, origin=o + V(1.55, y, z), axis=(1, 0, 0), seg=22, sharp=35, node='engine')
    tube('belt', [o + V(1.70, 0, .20), o + V(1.70, -.90, 1.25), o + V(1.70, -.62, 1.66), o + V(1.70, .1, 1.93), o + V(1.70, .92, 1.25)], .05, dk, corner=.3, sides=6, closed=True, node='engine')
    lathe('flywheel', [(0, .0001), (0, .75), (.05, .82), (.18, .82), (.2, .75), (.2, .2)], iron, origin=o + V(-1.82, 0, .85), axis=(1, 0, 0), seg=30, sharp=35, node='engine')
    bolts('bolts', [(o + V(x, s * .98, z), (0, s, 0)) for s in (-1, 1) for x in (-1.3, -.45, .45, 1.3) for z in (.75,)], .07, brass, node='engine')
    box('pallet', (4.2, 2.6, .16), o + V(0, 0, -.02), surface('pallet', '#8a5a2c', rough=.75, edge=.8, edge_color='#f0c080', wear=.2, tone=.28, dirt=.4), bevel=.03, node='engine')


def plug():
    """Spark plug lying along x."""
    o = spot('plug') + V(0, 0, .5)
    st, white = steel(rust=.14, wear=.25), surface('ceramic', '#d8d2c8', rough=.3, edge=.6, wear=.14, tone=.14, scratch=.3, dirt=.3)
    k = dict(origin=o, axis=(1, 0, 0), node='plug')
    ribs = [q for i in range(5) for q in ((-1.55 + i * .2, .24), (-1.50 + i * .2, .29), (-1.42 + i * .2, .29), (-1.37 + i * .2, .24))]
    lathe('tip', [(-2.0, .0001), (-2.0, .13), (-1.94, .17), (-1.72, .17), (-1.70, .1), (-1.58, .1)], st, seg=16, sharp=35, **k)
    lathe('body', [(-1.6, .0001), (-1.6, .2), *ribs, (-.5, .24), (-.1, .30)], white, seg=22, sharp=40, **k)
    lathe('nut', [(-.2, .3), (-.2, .46), (-.12, .5), (.32, .5), (.40, .46), (.40, .3)], st, seg=6, sharp=25, bevel=.02, **k)
    lathe('washer', [(.4, .44), (.48, .46), (.56, .44), (.56, .3)], gold('washer'), seg=22, sharp=35, **k)
    thread = [q for i in range(8) for q in ((.6 + i * .12, .27), (.66 + i * .12, .33))]
    lathe('thread', [(.56, .28), *thread, (1.56, .26), (1.56, .0001)], st, seg=20, sharp=60, **k)
    cyl('pin', o + V(1.5, 0, 0), o + V(1.78, 0, 0), .07, white, seg=10, bevel=.01, node='plug')
    tube('hook', [o + V(1.5, 0, .22), o + V(1.95, 0, .22), o + V(1.95, 0, -.02)], .05, st, corner=.1, sides=6, node='plug')


def hexagon(r, turn=0.0):
    return [(math.cos(math.pi / 3 * i + turn) * r, math.sin(math.pi / 3 * i + turn) * r) for i in range(6)]


def nut():
    o = spot('nut')
    st = steel('nut', '#87858f', rust=.2, wear=.3, scratch=.7)
    m = frame(o, (0, 0, 1))
    flat_shape('nut', hexagon(1.0), m, st, 0, .85, bevel=.10, hole=.50, node='nut')
    thread = [q for i in range(6) for q in ((.08 + i * .125, .52), (.14 + i * .125, .47))]
    lathe('thread', [(.02, .56), *thread, (.83, .56)], dark('thread', '#3b3841', metal=.5), origin=o, axis=(0, 0, 1), seg=20, sharp=60, node='nut')


def bolt():
    """Lies on its side, the head at +x."""
    o = spot('bolt') + V(0, 0, .82)
    st = steel('bolt', '#7c7a85', rust=.3, wear=.3, scratch=.7)
    ax = V(-1, 0, .10).normalized()
    m = frame(o + V(1.3, 0, 0), ax)
    flat_shape('head', hexagon(.95, math.pi / 6), m, st, 0, .62, bevel=.09, node='bolt')
    k = dict(origin=o + V(1.3, 0, 0), axis=ax, node='bolt')
    lathe('collar', [(.6, .78), (.7, .78), (.72, .5)], st, seg=24, sharp=35, **k)
    thread = [q for i in range(11) for q in ((1.05 + i * .15, .44), (1.125 + i * .15, .54))]
    lathe('shaft', [(.7, .50), (1.02, .50), *thread, (2.74, .44), (2.80, .38), (2.80, .0001)], st, seg=22, sharp=60, **k)


def gear():
    """Lies flat."""
    o = spot('gear')
    au = surface('gear', '#a8622c', rough=.55, metal=.35, edge=.9, edge_color='#ffc890', wear=.3, wear_color='#8f8a92', rust=.45, tone=.24, scratch=.6)
    st = steel('teeth', '#7a7680', rust=.4, wear=.3, scratch=.6)
    teeth, pts = 14, []
    for i in range(teeth):
        a = 2 * math.pi * i / teeth
        for da, r in ((-.14, 1.36), (-.09, 1.66), (.09, 1.66), (.14, 1.36)):
            pts.append((math.cos(a + da) * r, math.sin(a + da) * r))
    flat_shape('rim', pts, frame(o, (0, 0, 1)), st, 0, .46, bevel=.04, hole=.70, node='gear')
    lathe('band', [(.40, 1.30), (.52, 1.28), (.52, 1.0), (.40, .96)], au, origin=o, axis=(0, 0, 1), seg=36, sharp=35, node='gear')
    lathe('hub', [(0, .26), (0, .58), (.52, .58), (.62, .52), (.62, .26), (0, .26)], au, origin=o, axis=(0, 0, 1), seg=24, sharp=35, node='gear')
    for i in range(4):
        a = math.pi / 2 * i + .4
        beam('spoke', o + V(math.cos(a) * .5, math.sin(a) * .5, .26), o + V(math.cos(a) * 1.16, math.sin(a) * 1.16, .26), .46, .38, au, bevel=.04, node='gear')


def battery():
    """The side with the flash looks along +y."""
    o = spot('battery')
    case = surface('case', '#2b2a33', rough=.5, edge=.8, edge_color='#a8a0a8', wear=.3, rust=.12, tone=.2, scratch=.5, dirt=.4)
    blue = surface('lid_blue', '#2a4fa0', rough=.4, edge=.9, edge_color='#a8c4ff', wear=.36, tone=.18, scratch=.6, dirt=.3)
    red = surface('plus', '#c8241c', rough=.4, edge=.8, edge_color='#ff9a80', wear=.2)
    flash = surface('flash', '#f0a818', rough=.4, edge=.5, wear=.25, tone=.15)
    st = steel(rust=.2)
    box('case', (2.7, 1.8, 1.7), o + V(0, 0, 1.0), case, bevel=.06, node='battery')
    box('foot', (2.86, 1.96, .3), o + V(0, 0, .17), case, bevel=.05, node='battery')
    for s in (-1, 1):
        box('panel', (2.0, .06, 1.1), o + V(0, s * .92, 1.02), case, bevel=.03, node='battery')
        bolt_ = [(.10, .42), (-.24, -.04), (-.03, -.02), (-.14, -.42), (.24, .08), (.03, .06), (.16, .42)]
        flat_shape('flash', bolt_, frame(o + V(0, s * .95, 1.02), (0, s, 0)), flash, 0, .03, bevel=0, node='battery')
    box('lid', (2.86, 1.96, .34), o + V(0, 0, 1.95), blue, bevel=.07, seg=3, node='battery')
    for x, m in ((-1.0, red), (1.0, case)):
        cyl('ring', o + V(x, .3, 2.10), o + V(x, .3, 2.2), .32, st, seg=18, bevel=.03, node='battery')
        cyl('pole', o + V(x, .3, 2.15), o + V(x, .3, 2.52), .22, m, r2=.19, seg=18, bevel=.05, node='battery')
    tube('grip', [o + V(-.5, -.3, 2.1), o + V(-.45, -.3, 2.34), o + V(.45, -.3, 2.34), o + V(.5, -.3, 2.1)], .08, case, corner=.1, sides=8, node='battery')


def lamp_():
    """Hangs: the hook is at the top, the pivot too."""
    o = spot('lamp', height=2.2)
    shade = surface('shade', '#4a3f3c', rough=.45, metal=.3, edge=.9, edge_color='#e0b890', wear=.28, rust=.2, tone=.24, scratch=.4)
    pale = surface('shade_in', '#f0c878', rough=.4, edge=.3, wear=0, tone=.1, scratch=0, dirt=0)
    dk = dark()
    k = dict(origin=o, axis=(0, 0, -1), node='lamp')
    ring('eye', o + V(0, 0, -.12), (0, 1, 0), .13, .045, dk, seg=14, sides=6, node='lamp')
    lathe('cap', [(.22, .0001), (.22, .18), (.34, .24), (.36, .32), (.62, .34), (.66, .42), (.80, .44)], dk, seg=20, sharp=35, **k)
    lathe('shade', [(.76, .40), (.84, .62), (1.02, .95), (1.30, 1.22), (1.52, 1.32), (1.58, 1.38), (1.66, 1.38)], shade, seg=32, sharp=60, **k)
    lathe('inside', [(1.66, 1.36), (1.52, 1.26), (1.28, 1.14), (1.02, .84), (1.0, .0001)], pale, seg=32, sharp=60, **k)
    bulb('bulb', o + V(0, 0, -1.55), (0, 0, -1), .66, '#fff6d0', '#ffb63a', dome=.85, seg=20, node='lamp')
    for i in range(4):
        a = math.pi / 4 * i
        c, s = math.cos(a), math.sin(a)
        tube('cage', [o + V(c * r * q, s * r * q, -z) for r, z, q in ((.92, 1.5, 1), (.88, 1.95, 1), (.55, 2.3, 1), (0, 2.42, 1), (.55, 2.3, -1), (.88, 1.95, -1), (.92, 1.5, -1))], .035, dk, corner=.2, sides=6, node='lamp')
    ring('hoop', o + V(0, 0, -1.92), (0, 0, 1), .90, .035, dk, seg=24, sides=6, node='lamp')


def jack():
    """Red floor jack on wheels; the plate is over the origin, the handle goes to +x."""
    o = spot('jack')
    red = surface('jack_red', '#b8221c', rough=.42, edge=.85, edge_color='#ff8f70', wear=.4, rust=.1, tone=.2, scratch=.6, dirt=.35)
    st, bk, rb = steel(rust=.2), dark(), rubber('jack_rubber')
    for s in (-1, 1):
        prism('side', [(-.55, .30), (-.62, .62), (-.30, .86), (1.7, 1.18), (2.6, 1.22), (2.7, .95), (2.5, .42), (.4, .26)], red, .42 * s + o.y, .55 * s + o.y, bevel=.03, node='jack', xform=Matrix.Translation((o.x, 0, 0)))
        for x, r in ((-.35, .34), (2.35, .26)):
            lathe('wheel', [(-.13, .0001), (-.13, r * .7), (-.12, r), (.12, r), (.13, r * .7), (.13, r * .3), (.17, r * .25), (.17, .0001)], rb, origin=o + V(x, s * .75, r), axis=(0, s, 0), seg=20, sharp=35, node='jack')
    box('floor', (2.7, .9, .12), o + V(1.1, 0, .42), red, bevel=.03, node='jack')
    hull('arm', [o + V(x, y, z) for x, y, z in ((1.9, -.3, .7), (1.9, .3, .7), (1.9, -.3, 1.0), (1.9, .3, 1.0), (-.25, -.24, 1.0), (-.25, .24, 1.0), (-.25, -.24, 1.3), (-.25, .24, 1.3))], red, bevel=.05, node='jack')
    lathe('plate', [(0, .26), (.18, .28), (.22, .46), (.40, .48), (.44, .40), (.44, .0001)], bk, origin=o + V(0, 0, 1.24), axis=(0, 0, 1), seg=22, sharp=35, node='jack')
    a, d = o + V(2.3, 0, 1.05), V(1.5, 0, .95).normalized()
    cyl('socket', a, a + d * .7, .16, bk, seg=14, bevel=.02, node='jack')
    cyl('rod', a + d * .6, a + d * 1.5, .08, st, seg=12, bevel=.01, node='jack')
    cyl('grip', a + d * 1.4, a + d * 2.0, .13, red, seg=14, bevel=.04, node='jack')


def build():
    for make in (tyres, engine, plug, nut, bolt, gear, battery, lamp_, jack):
        make()
