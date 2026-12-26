"""Garages of the Drifter, the Speedster, the Rebel and the Military: walls, gate and roof of each are a separate thing."""
from garagekit import *

PICTURE = 1536


def spoiler(o, x, z, wide, mat, foot, node, h=.95):
    """A racing wing across the back of a roof."""
    for s in (-1, 1):
        beam('leg', o + V(x + .3, s * wide * .26, z), o + V(x, s * wide * .28, z + h), .42, .16, foot, up=(1, 0, 0), bevel=.03, node=node)
        hull('end', [o + V(x + a, s * (wide / 2 + d), z + h + b) for d in (-.07, .07) for a, b in ((-.75, -.30), (.62, -.24), (.74, .02), (.60, .34), (-.70, .46), (-.84, .10))], mat, bevel=.05, node=node)
    hull('wing', [o + V(x + a, s * wide / 2, z + h + b) for s in (-1, 1) for a, b in ((-.62, .20), (-.60, .34), (.10, .16), (.52, -.04), (.50, -.14), (.05, 0))], mat, bevel=.04, node=node)


def drifter():
    white = surface('drift_wall', '#f1eff2', rough=.5, edge=.6, edge_color='#ffffff', wear=.15, wear_color='#b0a8b4', tone=.12, scratch=.35, dirt=.15,
                    custom=lambda g, b: checkers_(g, g.mix(g.inv(g.smooth(.80, .82, g.split(g.pos)[2])), b, '#2ec4c8')))
    teal, dark_ = surface('drift_teal', '#22bfc6', rough=.35, edge=.7, edge_color='#c8ffff', wear=.1, tone=.14, scratch=.25, dirt=.1), dark('drift_dark', '#35333f', edge=.8, edge_color='#a0a0b8')
    o = walls('drifter_walls', white, teal, post=teal, post_size=.5)
    k = dict(node='drifter_walls')
    for s in (-1, 1):
        box('panel', (2.0, .06, .5), o + V(-1.2, s * (B / 2 + .02), 2.45), dark_, bevel=.02, **k)
        box('vent', (.9, .10, .9), o + V(1.7, s * (B / 2 + .03), 2.3), teal, bevel=.03, **k)
        for i in range(3):
            box('fin', (.72, .14, .10), o + V(1.7, s * (B / 2 + .06), 2.02 + i * .26), dark_, bevel=.02, **k)
    for at_, n in (((2.2, -3.35, 0), 2), ((1.0, -3.4, 0), 1), ((-2.3, -3.3, 0), 3), ((2.4, 3.3, 0), 2)):
        tyre(o + V(at_), 'drifter_walls', stack=n)
    tuft(o + V(-.4, -3.2, 0), 'drifter_walls', seed=3)
    gate('drifter_gate', surface('drift_white', '#f4f2f6', rough=.4, edge=.6, wear=.1, tone=.1), surface('drift_black', '#2c2a34', rough=.4, edge=.6, edge_color='#8a88a0', wear=.1, tone=.12))
    o, top = arched('drifter_roof', surface('drift_roof', '#eceaf0', rough=.4, edge=.6, edge_color='#ffffff', wear=.1, tone=.1, scratch=.25, dirt=.1), rise=.75, over=.32)
    k = dict(node='drifter_roof')
    for x, w in ((3.2, .62), (-3.2, .62)):
        n = 12
        half = B / 2 + .34
        loft('band', [[o + V(x + d, y, top(y * .99) + e) for d, e in ((-w / 2, -.28), (-w / 2, .10), (w / 2, .10), (w / 2, -.28))] for y in (-half + 2 * half * i / n for i in range(n + 1))], teal, bevel=.03, sharp=40, **k)
    for y in (-1.2, 1.2):
        box('stripe', (5.7, .55, .06), o + V(0, y, top(y) + .02), teal, rot=(-6 if y > 0 else 6, 0, 0), bevel=.02, **k)
    box('scoop', (1.5, 1.2, .42), o + V(.9, 0, top(0) + .12), dark_, bevel=.10, taper=(.8, .9), **k)
    tyre(o + V(-1.0, .2, top(.2)), 'drifter_roof', r=.62)
    for s in (-1, 1):
        box('camera', (.35, .30, .42), o + V(3.55, s * 2.85, H + .05), dark_, bevel=.05, **k)
        lamp('light', [o + V(3.74, s * 2.85 + a, H + .05 + b) for a, b in ((-.1, -.14), (.1, -.14), (.1, .14), (-.1, .14))], '#ffffff', '#9ff4ff', out=(1, 0, 0), node='drifter_roof')
    spoiler(o, -2.7, top(1.4) - .1, 6.2, teal, dark_, 'drifter_roof', 1.0)


def checkers_(g, base):
    """Black and white squares in the middle of the side walls."""
    x, y, z = g.split(g.pos)
    band = g.mul(g.smooth(1.18, 1.20, z), g.inv(g.smooth(1.98, 2.0, z)))
    odd = g.math('GREATER_THAN', g.math('FRACT', g.mul(g.add(g.math('FLOOR', g.mul(x, 2.5)), g.math('FLOOR', g.mul(z, 2.5))), .5)), .25)
    return g.mix(g.mul(g.mul(band, odd), g.smooth(.7, .8, g.abs(g.split(g.normal)[1]))), base, '#2b2934')


def speedster():
    red = surface('speed_wall', '#d8221c', rough=.4, edge=.7, edge_color='#ffb0a0', wear=.12, wear_color='#7a2018', tone=.14, scratch=.25, dirt=.12, custom=lambda g, b: g.scale(b, g.sub(1, g.mul(g.smooth(.92, .97, g.math('FRACT', g.mul(g.split(g.pos)[0], 1.1))), .4))))
    grey, white = steel('speed_steel', '#8a8794', rust=.1, wear=.3), surface('speed_white', '#f6f2f0', rough=.35, edge=.6, wear=.08, tone=.08, scratch=.2, dirt=.08)
    o = walls('speedster_walls', red, surface('speed_trim', '#c88a4a', rough=.6, edge=.8, edge_color='#ffe0b0', wear=.1, tone=.2), post=red, post_size=.46, foot=grey)
    k = dict(node='speedster_walls')
    for s in (-1, 1):
        window(o, (.9, s * B / 2, 1.8), 1.5, .95, grey, 'speedster_walls', s)
        box('stripe', (.55, .06, H - .1), o + V(-1.6, s * (B / 2 + .01), H / 2), white, bevel=.015, **k)
    tyre(o + V(-1.7, -3.35, 0), 'speedster_walls', stack=2)
    barrel(o + V(.4, -3.35, 0), 'speedster_walls')
    barrel(o + V(1.35, -3.4, 0), 'speedster_walls')
    tuft(o + V(3.3, -3.2, 0), 'speedster_walls', seed=2)
    tuft(o + V(3.2, 3.2, 0), 'speedster_walls', seed=5)
    gate('speedster_gate', steel('speed_slat', '#6e6b7a', rust=.05, wear=.2, edge=.8))
    paint_ = surface('speed_roof', '#dd241d', rough=.25, edge=.6, edge_color='#ffc0b0', wear=.08, tone=.10, scratch=.2, dirt=.08,
                     custom=lambda g, b: g.mix(g.mul(g.smooth(.62, .64, g.abs(g.split(g.pos)[1])), g.inv(g.smooth(1.50, 1.52, g.abs(g.split(g.pos)[1])))), b, '#fbf6f2'))
    o = spot('speedster_roof')
    k = dict(node='speedster_roof')
    # Like the bonnet of a sports car: flat sides, a hump in the middle.
    prof = lambda q: [(-3.15, -.30), (-3.2, .02), (-2.6, .42), (-1.75, .52), (-1.55, .52 + .42 * q), (1.55, .52 + .42 * q), (1.75, .52), (2.6, .42), (3.2, .02), (3.15, -.30)]
    loft('roof', [[o + V(x, y, H + z * h) for y, z in prof(q)] for x, h, q in ((-3.6, .85, .3), (-3.0, 1.0, .8), (0, 1.15, 1.2), (2.4, 1.05, .9), (3.5, .75, .2), (3.62, .55, 0))], paint_, bevel=.05, sharp=32, **k)
    for s in (-1, 1):
        for i in range(3):
            box('slot', (.9, .12, .06), o + V(1.4 - i * .5, s * 2.2, H + .56), dark('speed_dark', '#2c2a34'), rot=(-s * 7, 0, 24 * s), bevel=.02, **k)
    spoiler(o, -2.5, H + .55, 6.3, red_('speed_wing'), dark('speed_dark', '#2c2a34'), 'speedster_roof', 1.05)


def red_(name):
    return surface(name, '#d8221c', rough=.3, edge=.7, edge_color='#ffb0a0', wear=.08, tone=.12, scratch=.2, dirt=.08)


def rebel():
    wood = surface('rebel_log', '#a3672f', rough=.8, edge=.7, edge_color='#ffd9a0', wear=.05, tone=.28, scratch=.3, dirt=.2, custom=lambda g, b: g.scale(b, g.add(.76, g.mul(g.noise(1.6, 5, .62, vec=g.stretched(.6, 5, 5), offset=4), .5))))
    cut = surface('rebel_cut', '#e0b070', rough=.8, edge=.6, edge_color='#fff0d0', wear=0, tone=.14, scratch=.2, dirt=.1, custom=lambda g, b: g.scale(b, g.add(.82, g.mul(g.math('FRACT', g.mul(g.noise(1.2, 2), 9)), .22))))
    trim_, grey = surface('rebel_trim', '#7c4a22', rough=.7, edge=.9, edge_color='#f0c088', wear=.1, tone=.26, scratch=.3, dirt=.2), dark('rebel_iron', '#5a5966', edge=.8, edge_color='#c0c0d0')
    o = walls('rebel_walls', wood, trim_)
    k = dict(node='rebel_walls')
    n, r = 7, .225
    for i in range(n):
        z = r + i * (H - .02) / n
        for s in (-1, 1):
            y = s * (B / 2 - .06)
            long = .32 + .10 * ((i + (s > 0)) % 2)
            cyl('log', o + V(-L / 2 - long, y, z), o + V(L / 2 + long, y, z), r, wood, seg=10, bevel=.02, **k)
            for e in (-1, 1):
                cyl('end', o + V(e * (L / 2 + long - .01), y, z), o + V(e * (L / 2 + long + .02), y, z), r * .86, cut, seg=10, bevel=0, **k)
        cyl('log', o + V(-L / 2 + .02, -B / 2 - .38, z), o + V(-L / 2 + .02, B / 2 + .38, z), r, wood, seg=10, bevel=.02, **k)
    for s in (-1, 1):
        window(o, (-.6, s * (B / 2 + .16), 1.65), 1.4, 1.1, grey, 'rebel_walls', s)
        lamp_(o + V(L / 2 + .45, s * 2.45, 2.45), 'rebel_walls')
    for i, (x, z) in enumerate(((2.0, .22), (1.55, .22), (1.78, .60))):
        cyl('stack', o + V(x - .2, -3.5 + i * .02, z), o + V(x - .2, -3.15 + .4, z), .22, wood, seg=10, **k)
    cyl('stump', o + V(3.0, -3.45, 0), o + V(3.0, -3.45, .75), .46, wood, seg=16, **k)
    cyl('stump_top', o + V(3.0, -3.45, .74), o + V(3.0, -3.45, .78), .40, cut, seg=16, bevel=0, **k)
    barrel(o + V(3.0, 3.4, 0), 'rebel_walls', '#8a5a2c')
    bush(o + V(-2.4, -3.45, 0), 'rebel_walls', .5, 2)
    gate('rebel_gate', surface('rebel_slat', '#94592a', rough=.75, edge=.8, edge_color='#f0c088', wear=.05, tone=.3, scratch=.35, dirt=.25))
    o = spot('rebel_roof')
    k = dict(node='rebel_roof')
    box('under', (L + .1, B + .1, .16), o + V(0, 0, H + .08), trim_, bevel=.03, **k)
    for s in (-1, 1):
        cyl('side', o + V(-3.7, s * 2.95, H + .55), o + V(3.8, s * 2.95, H + .30), .24, wood, seg=12, bevel=.03, **k)
        cyl('cross', o + V(s * 3.35, -3.5, H + (.36 if s > 0 else .58)), o + V(s * 3.35, 3.5, H + (.36 if s > 0 else .58)), .24, wood, seg=12, bevel=.03, **k)
        for e in (-1, 1):
            cyl('end', o + V(3.8, s * 2.95, H + .30), o + V(3.83, s * 2.95, H + .30), .20, cut, seg=12, bevel=0, **k)
    cloth = surface('canvas', '#5f8f2c', rough=.9, edge=.5, edge_color='#c8e88a', wear=0, scratch=.15, dirt=.2, tone=.2)
    sag = lambda x, y: H + .62 + .05 * x * -1 - .20 * math.cos(x / 3.4 * math.pi / 2) * math.cos(y / 2.9 * math.pi / 2) + .22
    xs = [-3.2 + 6.9 * i / 12 for i in range(13)] + [3.95, 4.02]
    def hang(x, y):
        return sag(min(x, 3.7), y) - (0 if x <= 3.7 else (.35 if x < 4 else 1.05 + .22 * math.sin(y * 2.1)))
    ys = [-2.95 + 5.9 * i / 12 for i in range(13)]
    loft('cloth', [[o + V(x, y, hang(x, y)) for y in ys] + [o + V(x - (.08 if x > 3.7 else 0), y, hang(x, y) - (.08 if x <= 3.7 else 0)) for y in reversed(ys)] for x in xs], cloth, sharp=75, **k)
    lathe('chimney', [(0, .30), (1.1, .30), (1.1, .42), (1.22, .42), (1.22, .26), (1.38, .26), (1.38, .48), (1.62, .10), (1.63, .0001)], grey, origin=o + V(-2.6, 1.9, H + .5), axis=(0, 0, 1), seg=16, sharp=30, **k)


def lamp_(at, node):
    p, iron = V(at), dark('rebel_iron', '#5a5966', edge=.8, edge_color='#c0c0d0')
    tube('hook', [p + V(-.35, 0, .52), p + V(0, 0, .56), p + V(0, 0, .36)], .04, iron, corner=.1, sides=6, node=node)
    for z, r in ((-.32, .22), (.34, .20)):
        cyl('plate', p + V(0, 0, z - .05), p + V(0, 0, z + .05), r, iron, seg=12, node=node)
    glow_ball(p + V(0, 0, 0), .19, '#fff0a8', node, rim='#ffae2e')
    for i in range(4):
        a = math.tau * i / 4 + .4
        cyl('rib', p + V(math.cos(a) * .19, math.sin(a) * .19, -.3), p + V(math.cos(a) * .19, math.sin(a) * .19, .32), .025, iron, seg=5, bevel=0, node=node)


def camo(g, base):
    a = g.noise(.62, 2, .5, offset=3)
    base = g.mix(g.smooth(.50, .52, a), base, '#8a8a3a')
    base = g.mix(g.smooth(.56, .58, g.noise(.70, 2, .5, offset=11)), base, '#3f5a26')
    return g.mix(g.smooth(.62, .64, g.noise(.80, 2, .5, offset=23)), base, '#8c6a3a')


def military():
    camo_ = surface('army', '#66803a', rough=.7, edge=.6, edge_color='#d8dc90', wear=.15, wear_color='#a08a5a', wear_metal=0, tone=.12, scratch=.25, dirt=.25, custom=camo)
    grey = steel('army_steel', '#8b8d92', rust=.15, wear=.35, edge=.8)
    o = walls('military_walls', camo_, haze_warning('#c98a3a'), post=grey, post_size=.36, foot=haze_warning())
    k = dict(node='military_walls')
    for s in (-1, 1):
        window(o, (.1, s * B / 2, 1.75), 1.5, 1.0, grey, 'military_walls', s)
    sack = surface('sack', '#cbb48a', rough=.95, edge=.6, edge_color='#fff0d0', wear=0, tone=.2, scratch=.1, dirt=.25)
    for i, (x, y, z) in enumerate(((3.1, -3.35, 0), (2.2, -3.4, 0), (1.35, -3.35, 0), (2.7, -3.38, .36), (1.8, -3.38, .36), (2.2, -3.36, .72), (3.3, 3.2, 0), (2.5, 3.3, 0), (2.9, 3.25, .36))):
        box('sack', (.92, .56, .40), o + V(x, y, z + .22), sack, rot=(0, 0, 8 * math.sin(i * 2.1)), bevel=.17, seg=3, **k)
    crate_ = surface('army_crate', '#a8783e', rough=.8, edge=.8, edge_color='#f0d0a0', wear=.05, tone=.26, scratch=.3, dirt=.25)
    box('crate', (1.0, .9, .8), o + V(-2.0, -3.4, .4), crate_, bevel=.04, **k)
    for x in (-.42, .42):
        box('batten', (.14, .98, .86), o + V(-2.0 + x, -3.4, .42), crate_, bevel=.03, **k)
    tuft(o + V(.2, -3.3, 0), 'military_walls', seed=2)
    gate('military_gate', steel('army_slat', '#5d5f66', rust=.1, wear=.25, edge=.8))
    o, top = arched('military_roof', camo_, rise=1.45, over=.25, power=1.0)
    k = dict(node='military_roof')
    for x in (-3.45, -.1, 3.45):
        n = 20
        half = B / 2 + .30
        loft('rib', [[o + V(x + d, y, top(y * .985) + e) for d, e in ((-.15, -.22), (-.15, .10), (.15, .10), (.15, -.22))] for y in (-half + 2 * half * i / n for i in range(n + 1))], grey, bevel=.02, sharp=40, **k)
    box('mount', (.9, .9, .25), o + V(.9, 0, top(0) + .08), grey, bevel=.04, **k)
    cyl('mast', o + V(.9, .25, top(0)), o + V(.9, .25, top(0) + .95), .08, grey, seg=10, **k)
    m = place(o + V(1.0, .25, top(0) + 1.35), (0, -34, 24))
    rows = [[m @ V(.55 * (r / .95) ** 2 - .2 + d, math.cos(t) * r, math.sin(t) * r) for t in (math.tau * i / 24 for i in range(24))] for r, d in ((.02, 0), (.35, 0), (.7, 0), (.95, 0), (.97, -.06), (.7, -.08), (.35, -.08), (.02, -.08))]
    loft('dish', rows, surface('dish', '#d8dad4', rough=.4, edge=.6, wear=.15, tone=.12, scratch=.25, dirt=.15), sharp=50, **k)
    cyl('feed', m @ V(-.2, 0, 0), m @ V(.55, 0, 0), .035, grey, seg=8, **k)
    ball('head', m @ V(.58, 0, 0), .09, grey, seg=(10, 8), **k)
    cyl('antenna', o + V(.5, -.7, top(.7)), o + V(.5, -.7, top(.7) + 2.3), .05, grey, seg=8, **k)
    box('tip', (.2, .2, .42), o + V(.5, -.7, top(.7) + 2.35), dark('army_dark', '#33343a'), bevel=.05, **k)


def build():
    drifter()
    speedster()
    rebel()
    military()
