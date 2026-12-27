"""Large things of the car repair shop out of doors: the workshop, a look-out on tyres, the finish of two wrenches, a pipe. +x is the front."""
import paint
from thingkit import *
from ironkit import again, iron, patch, tyre_pile

PICTURE = 2048
paint.LINES = .07


def gable(o, x0, x1, half, z, rise, node, mat, board, along='x', over=.45):
    """Two slopes of tiles; the ridge lies along x or y."""
    slope = math.atan2(rise, half)
    long = math.hypot(half, rise) + over
    turn = 0 if along == 'x' else 90
    base = place(o, (0, 0, turn))
    for s in (-1, 1):
        mid = lambda d, up: V((x0 + x1) / 2, s * (half - math.cos(slope) * (d - over)) + s * math.sin(slope) * up, z + math.sin(slope) * (d - over) + math.cos(slope) * up)
        r = place((0, 0, 0), (0, 0, turn)) @ place((0, 0, 0), (-s * math.degrees(slope), 0, 0))
        for size, up, m, bevel in (((x1 - x0 + .1, long, .16), .06, board, .03), ((x1 - x0 + .34, long + .10, .18), .20, mat, .06)):
            part = box('roof', size, (0, 0, 0), m, bevel=bevel, node=node)
            part.mesh.transform(place(base @ mid(long / 2, up)) @ r)
    a, b = base @ V(x0 - .2, 0, z + rise + .28), base @ V(x1 + .2, 0, z + rise + .28)
    cyl('ridge', a, b, .17, mat, seg=12, bevel=.03, node=node)


def tinroof(name='tin_roof'):
    """Corrugated sheets, some painted red."""
    def look(g, base):
        x, y, z = g.split(g.pos)
        sheet_ = g.math('FLOOR', g.mul(x, 1.15))
        red = g.math('GREATER_THAN', g.math('FRACT', g.mul(g.math('SINE', g.add(g.mul(sheet_, 12.9), g.mul(g.math('SIGN', y), 3.1))), 43.7)), .52)
        base = g.mix(red, base, '#c23a28')
        base = g.scale(base, g.add(.72, g.mul(g.abs(g.math('SINE', g.mul(x, 11))), .36)))
        seam = g.inv(g.smooth(.03, .06, g.abs(g.sub(g.math('FRACT', g.mul(x, 1.15)), .5))))
        streak = g.noise(1.4, 5, .62, vec=(2.4, .25, .25), offset=4)
        base = g.mix(g.mul(g.smooth(.56, .68, streak), .75), base, '#8a4a26')
        return base
    return steel(name, '#a9b2c4', rust=.25, wear=.35, tone=.18, custom=look, wheel=True)


def workshop():
    o = spot('workshop')
    wood, post = surface('shop_wood', '#e0a048', rough=.75, edge=.8, edge_color='#ffe0a0', wear=.1, wear_metal=0, tone=.24, scratch=.35, dirt=.3, custom=lambda g, b: g.scale(b, g.sub(1, g.mul(g.smooth(.90, .96, g.math('FRACT', g.mul(g.add(g.split(g.pos)[1], g.split(g.pos)[0]), 1.9))), .5)))), dockwood()
    grey, stone = steel('own_steel', '#6f6c7a', rust=.25, wear=.4), surface('stone', '#8f8a94', rough=.9, edge=.8, edge_color='#e8e4ee', wear=0, tone=.26, scratch=.2, dirt=.25)
    k = dict(node='workshop')
    box('body', (5.6, 7.2, 3.4), o + V(0, 0, 1.7), wood, bevel=.04, **k)
    for x in (-2.75, 2.75):
        for y in (-3.55, 3.55):
            box('post', (.46, .46, 3.6), o + V(x, y, 1.8), post, bevel=.05, **k)
            box('foot', (.8, .8, .7), o + V(x, y, .35), stone, bevel=.08, **k)
    roof = tinroof()
    # Ridge along x: the front wall is a gable.
    for s in (-1, 1):
        rows = [[o + V(x, s * y, z) for y, z in ((0, 5.75), (4.35, 3.35), (4.35, 3.15), (0, 5.52))] for x in (-3.5, 3.6)]
        loft('roof', rows, roof, bevel=.04, sharp=30, **k)
    for x in (-2.7, 2.7):
        hull('gable', [o + V(x + d, y, z) for d in (-.1, .1) for y, z in ((-3.6, 3.3), (3.6, 3.3), (0, 5.45))], wood, bevel=.02, **k)
    for s in (-1, 1):
        beam('rafter', o + V(3.62, 0, 5.62), o + V(3.62, s * 4.3, 3.24), .18, .30, post, up=(1, 0, 0), bevel=.03, **k)
    box('ridge', (7.3, .34, .22), o + V(.05, 0, 5.78), grey, bevel=.05, **k)
    slat = steel('gate_grey', '#8e96ac', rust=.12, wear=.3, tone=.14)
    for i in range(9):
        box('slat', (.14, 3.7, .29), o + V(2.84, .35, .18 + i * .31), slat, bevel=.05, **k)
    box('header', (.4, 4.4, .42), o + V(2.9, .35, 3.05), post, bevel=.05, **k)
    for y in (-1.65, 2.35):
        box('jamb', (.3, .34, 2.9), o + V(2.9, y, 1.45), post, bevel=.04, **k)
    window(V(o.x, o.y, 0), (.2, -3.6, 1.9), 1.5, 1.2, post, 'workshop', -1)
    window(V(o.x, o.y, 0), (.2, 3.6, 1.9), 1.5, 1.2, post, 'workshop', 1)
    for x, y, h in ((-1.6, 1.9, 6.0), (.8, -1.6, 6.1)):
        cyl('chimney', o + V(x, y, 4.2), o + V(x, y, h), .24, grey, seg=14, **k)
        lathe('cap', [(0, .0001), (0, .46), (.10, .46), (.34, .12), (.36, .0001)], rusty(), origin=o + V(x, y, h + .06), axis=(0, 0, 1), seg=16, sharp=35, **k)
    red = surface('chest_red', '#d8261e', rough=.35, metal=.2, edge=.8, edge_color='#ffb8a8', wear=.25, tone=.14, scratch=.4, dirt=.2)
    box('chest', (.8, 1.1, 1.2), o + V(3.5, -2.7, .7), red, bevel=.06, **k)
    for z in (.42, .74, 1.06):
        box('drawer', (.06, .92, .24), o + V(3.92, -2.7, z), red, bevel=.02, **k)
        box('handle', (.06, .4, .06), o + V(3.97, -2.7, z + .02), steel('own_steel2', '#c8ccd8', rust=.05, wear=.1), bevel=.015, **k)
    tyre_pile(o, [(3.4, 3.2, 4), (2.6, 4.3, 2)], 'workshop', .62, .42)
    tread_tyre(o + V(3.35, -3.75, .60), 'workshop', r=.62, h=.40, axis=(.93, -.2, .2), rim='#e8a42a', plain=True)
    patch(o + V(2.80, 2.95, 1.9), (.9, .62), (1, 0, 0), iron('shop_iron', '#3f8f8a', .5), turn=6, thick=.06, node='workshop')
    for i, (x, y) in enumerate(((3.4, 1.9), (-1.5, 3.9), (1.4, -4.0), (3.3, -1.8))):
        tuft(o + V(x, y, 0), 'workshop', .45, i)


def warnblock(o, size, node):
    """Concrete with yellow stripes on its upper half."""
    box('block', size, o + V(0, 0, size[2] / 2), surface('stone', '#8f8a94', rough=.9, edge=.8, edge_color='#e8e4ee', wear=0, tone=.26, scratch=.2, dirt=.25), bevel=.10, node=node)
    box('stripes', (size[0] + .06, size[1] + .06, size[2] * .5), o + V(0, 0, size[2] * .52), haze_warning(), bevel=.05, node=node)


def lookout():
    """A little house on a tower of tyres."""
    o = spot('lookout')
    wood = dockwood()
    red = enamel('r_roof', '#d0302a', '#ffb8a8')
    warnblock(o, (2.9, 2.9, .9), 'lookout')
    tyre_pile(o + V(0, 0, .88), [(0, 0, 6)], 'lookout', 1.16, .56, n=12)
    k = dict(node='lookout')
    for i in range(5):
        box('floor', (.60, 3.0, .18), o + V(-1.2 + i * .60, 0, 4.55), wood, bevel=.03, **k)
    for x in (-1, 1):
        for y in (-1, 1):
            cyl('post', o + V(x * 1.2, y * 1.2, 4.5), o + V(x * 1.2, y * 1.2, 7.0), .13, wood, seg=10, **k)
    for s in (-1, 1):
        for z in (4.95, 5.4):
            box('rail', (2.8, .13, .28), o + V(0, s * 1.36, z), wood, bevel=.03, **k)
            box('rail', (.13, 2.8, .28), o + V(s * 1.36, 0, z), wood, bevel=.03, **k)
    lathe('roof', [(6.85, .0001), (6.85, 2.35), (7.02, 2.30), (8.15, .20), (8.25, .0001)], red, origin=o, axis=(0, 0, 1), seg=8, sharp=20, **k)
    for i in range(8):
        t = math.tau * i / 8
        beam('rib', o + V(math.cos(t) * 2.34, math.sin(t) * 2.34, 7.02), o + V(math.cos(t) * .2, math.sin(t) * .2, 8.20), .15, .10, bright(), bevel=.02, **k)
    patch(o + V(1.43, .1, 5.18), (1.5, .62), (1, 0, 0), hazard('shop_hazard', wide=.62), turn=3, thick=.07, **k)
    bolts('bolt', [(o + V(1.43, y, z), (1, 0, 0)) for y in (-1.2, 1.2) for z in (4.95, 5.4)], .06, bolt_mat(), node='lookout')
    ball('knob', o + V(0, 0, 8.3), .16, wood, seg=(12, 8), **k)
    tube('arm', [o + V(1.3, 1.3, 5.9), o + V(1.9, 1.9, 5.9), o + V(1.9, 1.9, 5.5)], .05, steel('own_steel', '#6f6c7a', rust=.25, wear=.4), corner=.12, sides=7, **k)
    glow_ball(o + V(1.9, 1.9, 5.2), .26, '#fff0a0', 'lookout', rim='#ffae2e')
    tuft(o + V(1.6, -.5, 0), 'lookout', .4, 1)
    tuft(o + V(-.8, 1.6, 0), 'lookout', .4, 3)


def wrench(a, b, wide, mat, node):
    """From its ring at `a` to its open jaws at `b`; it lies in the plane across x."""
    d = (b - a).normalized()
    s = V(0, -d.z, d.y)
    long = (b - a).length
    at = lambda along, out: a + d * along + s * out
    flat = lambda name, pts, half: loft(name, [[p + V(x, 0, 0) for p in pts] for x in (-half, half)], mat, bevel=.05, sharp=40, node=node)
    flat('shaft', [at(wide * .5, wide * .26), at(long - wide * .7, wide * .22), at(long - wide * .7, -wide * .22), at(wide * .5, -wide * .26)], .13)
    ring('ring', a, (1, 0, 0), wide * .46, wide * .17, mat, seg=24, sides=8, flat=1.0, node=node)
    r = wide * .74
    jaw = []
    for i in range(19):
        t = math.radians(38 + 284 * i / 18)
        jaw.append(at(long + math.cos(t) * r, math.sin(t) * r))
    inner = [at(long + r * .72, -r * .38), at(long - r * .10, -r * .36), at(long - r * .36, 0), at(long - r * .10, r * .36), at(long + r * .72, r * .38)]
    # Two halves, so every face stays convex.
    half = len(jaw) // 2
    flat('jaw', jaw[:half + 1] + [inner[2], inner[3], inner[4]], .20)
    flat('jaw', jaw[half:] + [inner[0], inner[1], inner[2]], .20)


def yarch():
    """The finish: two giant wrenches hold a striped beam. The way through is along x, 8.6 wide."""
    o = spot('yarch')
    silver = steel('wrench', '#b9c0d2', rust=.08, wear=.2, edge=.9, tone=.16)
    for s in (-1, 1):
        warnblock(o + V(0, s * 4.2, 0), (1.9, 1.9, .9), 'yarch')
        tyre_pile(o + V(0, s * 4.2, .90), [(0, 0, 3)], 'yarch', .90, .44)
        wrench(o + V(0, s * 4.15, 2.4), o + V(0, s * 2.95, 5.3), 1.15, silver, 'yarch')
        tuft(o + V(.4, s * 5.3, 0), 'yarch', .4, s)
    stripe = surface('beam_stripes', '#e22a22', rough=.45, edge=.8, edge_color='#ffc0b0', wear=.2, wear_metal=0, tone=.14, scratch=.35, dirt=.15, wheel=True,
                     custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.add(g.split(g.pos)[1], g.split(g.pos)[2]), .95)), .5), b, '#fbf4ec'))
    box('beam', (.34, 5.2, 1.0), o + V(0, 0, 5.1), stripe, bevel=.06, node='yarch')
    for y in (-2.2, 2.2):
        box('clamp', (.46, .34, 1.2), o + V(0, y, 5.1), steel('own_steel', '#6f6c7a', rust=.25, wear=.4), bevel=.05, node='yarch')


def bigpipe():
    """A rusty pipe on concrete feet, 7 along y."""
    o = spot('bigpipe')
    rust, silver = rusty(), steel('pipe_silver', '#9aa2b6', rust=.35, wear=.35, tone=.18)
    c = o + V(0, -3.4, 2.0)
    lathe('pipe', [(0, 1.30), (0, 1.58), (.35, 1.58), (.36, 1.50), (6.4, 1.50), (6.41, 1.58), (6.8, 1.58), (6.8, 1.30), (6.4, 1.28), (.4, 1.28)], rust, origin=c, axis=(0, 1, 0), seg=30, sharp=35, node='bigpipe')
    lathe('band', [(2.4, 1.50), (2.4, 1.60), (4.3, 1.60), (4.3, 1.50)], silver, origin=c, axis=(0, 1, 0), seg=30, sharp=35, node='bigpipe')
    for y in (2.4, 4.3):
        lathe('ring', [(y - .14, 1.5), (y - .14, 1.70), (y + .14, 1.70), (y + .14, 1.5)], silver, origin=c, axis=(0, 1, 0), seg=30, sharp=35, node='bigpipe')
        bolts('bolt', [(c + V(math.cos(t) * 1.70, y, math.sin(t) * 1.70), (math.cos(t), 0, math.sin(t))) for t in (math.tau * i / 14 for i in range(14))], .07, bolt_mat(), node='bigpipe')
    for y in (-2.2, 2.2):
        for s in (-1, 1):
            warnblock(o + V(s * 1.46, y, 0), (1.3, 1.5, 1.0), 'bigpipe')
    tyre_pile(o, [(2.30, -.74, 3), (2.34, .74, 1)], 'bigpipe', .70, .44)
    tuft(o + V(2.3, 2.3, 0), 'bigpipe', .5, 2)


def build():
    for make in (workshop, lookout, yarch, bigpipe):
        make()
