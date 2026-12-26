"""Things that only the garages of the Drifter and the Speedster can have. +x is the front."""
from garagekit import *

PICTURE = 1536


def kerbs(name, o, n, color='#e22a22'):
    """Red and white pieces around `o`."""
    return surface(name, color, rough=.5, edge=.7, edge_color='#ffffff', wear=.2, wear_metal=0, tone=.12, scratch=.3, dirt=.2, wheel=True,
                   custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.math('ARCTAN2', g.sub(g.split(g.pos)[1], o.y), g.sub(g.split(g.pos)[0], o.x)), n / math.tau)), .5), b, '#f8f3ee'))


def checked(name, size=2.0, a='#f6f2ee', b='#2c2a34', axes='yz'):
    pick = {'x': 0, 'y': 1, 'z': 2}
    def look(g, base):
        p = g.split(g.pos)
        s = g.add(g.math('FLOOR', g.mul(p[pick[axes[0]]], size)), g.math('FLOOR', g.mul(p[pick[axes[1]]], size)))
        return g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(s, .5)), .25), base, b)
    return surface(name, a, rough=.45, edge=.6, wear=.1, wear_metal=0, tone=.1, scratch=.25, dirt=.15, custom=look, wheel=True)


def driftpad():
    """Round place with tyre marks, tyres around it. 5 across."""
    o = spot('d_pad')
    def swirl(g, base):
        x, y = g.sub(g.split(g.pos)[0], o.x), g.sub(g.split(g.pos)[1], o.y)
        r = g.math('SQRT', g.add(g.pow(x, 2), g.pow(y, 2)))
        a = g.math('ARCTAN2', y, x)
        base = g.scale(base, g.add(.8, g.mul(g.noise(5, 3), .35)))
        for r0, w in ((.75, .07), (1.05, .06), (1.45, .08), (1.75, .06)):
            band = g.inv(g.smooth(w * .6, w, g.abs(g.sub(r, g.add(r0, g.mul(g.math('SINE', g.add(a, r0 * 5)), .16))))))
            base = g.mix(g.mul(g.mul(band, g.smooth(.35, .6, g.noise(1.2, 2, offset=r0))), .8), base, '#1c1922')
        return base
    pad = surface('d_asphalt', '#6d6878', rough=.9, edge=.2, wear=0, scratch=0, dirt=.15, tone=.14, custom=swirl, wheel=True)
    k = dict(origin=o, axis=(0, 0, 1), node='d_pad', seg=44)
    lathe('pad', [(0, .0001), (0, 2.2), (.13, 2.15), (.14, .0001)], pad, sharp=50, **k)
    lathe('kerb', [(0, 2.1), (.20, 2.12), (.26, 2.25), (.24, 2.46), (0, 2.52)], kerbs('d_kerb', o, 12), sharp=60, **k)
    for a in (40, 140, 215, 320):
        t = math.radians(a)
        tyre(o + V(math.cos(t) * 2.35, math.sin(t) * 2.35, .1), 'd_pad', r=.42, stack=2 if a != 140 else 1)
    red = kerbs('d_board', V(o.x - 40, o.y, 0), 90)
    box('board', (.12, 1.7, .42), o + V(-2.3, 0, 1.0), checked('d_checks', 2.4, '#f8f3ee', '#e22a22'), bevel=.03, node='d_pad')
    for y in (-.8, .8):
        box('post', (.14, .14, 1.1), o + V(-2.36, y, .55), steel('own_steel2', '#c8ccd8', rust=.05, wear=.1), bevel=.03, node='d_pad')


def tyretower():
    """Lights on a tower of tyres."""
    o = spot('d_tower')
    grey, dark_ = steel('own_steel', '#6f6c7a', rust=.25, wear=.4), dark('drift_dark', '#35333f', edge=.8, edge_color='#a0a0b8')
    k = dict(node='d_tower')
    for x in (-1, 1):
        for y in (-1, 1):
            beam('leg', o + V(x * .85, y * .85, 0), o + V(x * .62, y * .62, 1.8), .16, .16, grey, bevel=.03, **k)
        beam('cross', o + V(x * .80, -.80, .15), o + V(x * .64, .64, 1.65), .08, .08, grey, up=(1, 0, 0), bevel=.02, **k)
        beam('cross', o + V(-.80, x * .80, .15), o + V(.64, x * .64, 1.65), .08, .08, grey, up=(0, 1, 0), bevel=.02, **k)
    box('floor', (1.7, 1.7, .16), o + V(0, 0, 1.85), grey, bevel=.04, **k)
    tyre(o + V(0, 0, 1.92), 'd_tower', r=.72, stack=5)
    cyl('pole', o + V(0, 0, 1.9), o + V(0, 0, 4.4), .12, grey, seg=10, **k)
    for y, turn in ((-.62, -24), (0, 0), (.62, 24)):
        m = place(o + V(.12, y, 4.35), (0, 8, turn))
        box('lamp', (.4, .52, .44), m @ V(0, 0, 0), dark_, rot=(0, 8, turn), bevel=.05, **k)
        lamp('light', [m @ V(.21, a, b) for a, b in ((-.2, -.16), (.2, -.16), (.2, .16), (-.2, .16))], '#fffbe0', '#ffd45a', out=m.to_3x3() @ V(1, 0, 0), node='d_tower')
    cyl('bar', o + V(0, -.9, 4.1), o + V(0, .9, 4.1), .06, grey, seg=8, **k)
    for y, x, n in ((-1.2, .3, 2), (1.25, .2, 1), (.5, 1.25, 1)):
        tyre(o + V(x, y, 0), 'd_tower', r=.44, stack=n)


def alloy(c, axis, r, mat, node):
    """Tyre with a rim of five spokes."""
    axis = V(axis).normalized()
    ring('tyre', c, axis, r * .78, r * .24, rubber('tyre', '#2e2c36'), seg=24, sides=10, flat=1.25, node=node)
    ring('rim', c, axis, r * .56, r * .07, mat, seg=24, sides=6, flat=2.0, node=node)
    m = frame(c, axis)
    for i in range(5):
        a = math.tau * i / 5
        d = m.to_3x3() @ V(0, math.cos(a), math.sin(a))
        beam('spoke', c + axis * r * .10, c + axis * r * .06 + d * r * .55, r * .14, r * .10, mat, up=axis, bevel=.01, node=node)
    cyl('hub', c - axis * r * .05, c + axis * r * .16, r * .13, mat, seg=12, node=node)


def rack():
    """Shelf with six wheels, 2.6 along y."""
    o = spot('d_rack')
    grey, warn = steel('own_steel', '#6f6c7a', rust=.25, wear=.4), haze_warning()
    k = dict(node='d_rack')
    for x in (-.45, .45):
        for y in (-1.35, 1.35):
            box('post', (.12, .12, 2.9), o + V(x, y, 1.45), grey, bevel=.02, **k)
    for y in (-1.35, 1.35):
        beam('cross', o + V(-.45, y, .3), o + V(.45, y, 1.5), .06, .06, grey, up=(0, 1, 0), bevel=.01, **k)
        beam('cross', o + V(.45, y, 1.5), o + V(-.45, y, 2.7), .06, .06, grey, up=(0, 1, 0), bevel=.01, **k)
    for z in (.42, 1.62):
        box('shelf', (1.0, 2.8, .20), o + V(0, 0, z), warn if z < 1 else grey, bevel=.03, **k)
    rims = (steel('own_steel2', '#c8ccd8', rust=.05, wear=.1), gold('rim_gold', '#e8a42a'))
    for j, z in enumerate((1.02, 2.22)):
        for i in range(3):
            alloy(o + V(.05, -.86 + i * .86, z), (1, 0, 0), .50, rims[(i + j) % 2 if i == 1 or j else 0], 'd_rack')


def carlift():
    """Two blue columns with arms that lift a car. 3.6 along y."""
    o = spot('d_lift')
    blue, warn, yellow = surface('lift_blue', '#2a66c8', rough=.4, metal=.2, edge=.8, edge_color='#b8d8ff', wear=.25, tone=.14, scratch=.4, dirt=.2), haze_warning(), surface('lift_yellow', '#f0b020', rough=.45, edge=.8, edge_color='#fff0a0', wear=.25, tone=.14, scratch=.4, dirt=.2)
    k = dict(node='d_lift')
    box('plate', (1.4, 4.2, .08), o + V(0, 0, .04), steel('own_steel', '#6f6c7a', rust=.25, wear=.4), bevel=.02, **k)
    for s in (-1, 1):
        y = s * 1.75
        box('foot', (1.0, .8, .3), o + V(0, y, .2), blue, bevel=.05, **k)
        box('column', (.55, .5, 3.6), o + V(0, y, 1.95), blue, bevel=.06, **k)
        box('rail', (.30, .12, 3.3), o + V(0, y - s * .27, 1.9), steel('own_steel2', '#c8ccd8', rust=.05, wear=.1), bevel=.02, **k)
        box('cap', (.7, .65, .2), o + V(0, y, 3.8), blue, bevel=.05, **k)
        box('carriage', (.62, .36, .7), o + V(0, y - s * .34, 1.35), warn, bevel=.04, **k)
        box('motor', (.4, .3, .55), o + V(0, y + s * .36, 3.0), dark('drift_dark', '#35333f'), bevel=.04, **k)
        for x in (-1, 1):
            a, b = o + V(x * .15, y - s * .45, 1.15), o + V(x * 1.0, y - s * 1.15, 1.15)
            beam('arm', a, b, .22, .16, yellow, bevel=.03, **k)
            cyl('pad', b, b + V(0, 0, .18), .18, rubber('tyre', '#2e2c36'), seg=14, **k)


def trafficlight():
    o = spot('d_traffic')
    dark_ = dark('drift_dark', '#35333f', edge=.8, edge_color='#a0a0b8')
    k = dict(node='d_traffic')
    box('foot', (1.0, 1.0, .42), o + V(0, 0, .21), haze_warning(), bevel=.07, taper=(.86, .86), **k)
    cyl('pole', o + V(0, 0, .4), o + V(0, 0, 1.5), .13, dark_, seg=14, **k)
    box('case', (.62, .92, 2.4), o + V(0, 0, 2.6), dark_, bevel=.12, seg=3, **k)
    for z, c, rim_ in ((3.36, '#ff5a40', '#c01810'), (2.60, '#ffe060', '#e89a10'), (1.84, '#6aff70', '#18a030')):
        p = o + V(.31, 0, z)
        n = 20
        pts = [p + V(.04, math.cos(math.tau * i / n) * .27, math.sin(math.tau * i / n) * .27) for i in range(n)]
        kit._glow('light', pts + [p + V(.10, math.cos(math.tau * i / n) * .14, math.sin(math.tau * i / n) * .14) for i in range(n)], [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)] + [tuple(range(n, 2 * n))], [rim_] * n + [c] * n, node='d_traffic')
        loft('hood', [[p + V(x, math.cos(t) * r, math.sin(t) * r) for r, ts in ((.31, range(11)), (.35, range(10, -1, -1))) for t in (math.pi * (j / 10) for j in ts)] for x in (0, .32)], dark_, sharp=60, **k)


def vending():
    """Machine with drinks."""
    o = spot('d_drinks')
    blue, red, dark_ = surface('vend_blue', '#2a62c0', rough=.35, edge=.8, edge_color='#b8d8ff', wear=.15, tone=.12, scratch=.3, dirt=.12), surface('vend_red', '#e0302a', rough=.35, edge=.8, edge_color='#ffc0b0', wear=.1, tone=.12, scratch=.25, dirt=.1), dark('drift_dark', '#35333f', edge=.8, edge_color='#a0a0b8')
    k = dict(node='d_drinks')
    box('case', (1.2, 1.9, 3.1), o + V(0, 0, 1.6), blue, bevel=.09, **k)
    box('top', (1.0, 1.5, .24), o + V(0, 0, 3.26), red, bevel=.07, **k)
    box('side', (.08, .46, 2.5), o + V(.60, .66, 1.75), red, bevel=.03, **k)
    lamp('window', [o + V(.61, a, 2.0 + b) for a, b in ((-.82, -.95), (.36, -.95), (.36, .95), (-.82, .95))], '#e8f8ff', '#8ac8f0', out=(1, 0, 0), inset=.86, node='d_drinks')
    for i in range(3):
        box('shelf', (.10, 1.2, .06), o + V(.66, -.23, 1.28 + i * .62), dark_, bevel=.01, **k)
        for j in range(4):
            c = ('#ff8a1c', '#3fc84a', '#ffd23a', '#e83a8a', '#3a9aff')[(i * 2 + j) % 5]
            p = o + V(.70, -.68 + j * .30, 1.31 + i * .62)
            cyl('bottle', p, p + V(0, 0, .30), .09, surface('drink' + c, c, rough=.2, wear=0, scratch=0, dirt=0), seg=10, **k)
            cyl('cap', p + V(0, 0, .30), p + V(0, 0, .40), .045, red, seg=8, bevel=0, **k)
    box('slot', (.08, 1.3, .36), o + V(.60, -.2, .55), dark_, bevel=.03, **k)
    for z in (2.6, 2.3):
        box('button', (.10, .26, .16), o + V(.65, .66, z), surface('vend_white', '#f4f2f0', rough=.4), bevel=.02, **k)
    box('coin', (.10, .22, .32), o + V(.65, .66, 1.75), dark_, bevel=.02, **k)


def rocket():
    """A rocket ready to start, 5.4 high."""
    from ownthings1 import fire
    o = spot('s_rocket')
    white, red, grey = surface('rocket_white', '#f4f1f2', rough=.35, edge=.6, wear=.1, tone=.1, scratch=.2, dirt=.1), surface('rocket_red', '#e02a20', rough=.3, edge=.7, edge_color='#ffc0b0', wear=.1, tone=.12, scratch=.2, dirt=.08), steel('own_steel', '#6f6c7a', rust=.25, wear=.4)
    k = dict(node='s_rocket')
    lathe('pad', [(0, .0001), (0, 1.9), (.25, 1.9), (.32, 1.75), (.32, .0001)], steel('pad_rust', '#6a5a58', rust=.6, wear=.4), origin=o, axis=(0, 0, 1), seg=8, sharp=25, **k)
    for i in range(6):
        a = math.tau * i / 6
        box('clamp', (.5, .5, .42), o + V(math.cos(a) * 1.75, math.sin(a) * 1.75, .3), grey, rot=(0, 0, math.degrees(a)), bevel=.05, **k)
    for y in (-1.75, 1.75):
        box('post', (.24, .24, 2.0), o + V(-.3, y, 1.0), grey, bevel=.03, **k)
        ball('knob', o + V(-.3, y, 2.1), .18, grey, seg=(10, 8), **k)
    fire(o + V(0, 0, .25), 's_rocket', .75)
    k2 = dict(origin=o + V(0, 0, 1.0), axis=(0, 0, 1), node='s_rocket', seg=26, sharp=35)
    lathe('nozzle', [(0, .34), (.35, .26), (.36, .0001)], grey, **k2)
    lathe('body', [(.3, .0001), (.3, .40), (.8, .66), (1.6, .78), (2.4, .70), (2.8, .58), (2.8, .0001)], white, **k2)
    lathe('nose', [(2.8, .58), (2.82, .60), (3.4, .42), (4.0, .16), (4.25, .04), (4.26, .0001)], red, **k2)
    ring('band', o + V(0, 0, 1.95), (0, 0, 1), .73, .05, red, seg=26, sides=6, **k)
    cyl('port', o + V(.70, 0, 3.0), o + V(.80, 0, 3.0), .24, surface('port', '#3a9ae0', rough=.15, wear=0, scratch=0, tone=.2), seg=18, bevel=.02, **k)
    ring('port_rim', o + V(.77, 0, 3.0), (1, 0, 0), .26, .06, grey, seg=20, sides=8, **k)
    for i in range(4):
        a = math.tau * i / 4 + math.pi / 4
        d, s = V(math.cos(a), math.sin(a), 0), V(-math.sin(a), math.cos(a), 0)
        hull('fin', [o + d * r + s * e + V(0, 0, z) for e in (-.07, .07) for r, z in ((.60, 1.45), (.62, 2.5), (1.15, 1.75), (1.45, .55), (1.15, .75))], red, bevel=.03, **k)


def pump():
    """Fuel pump of old times."""
    o = spot('s_pump')
    red, white, dark_ = surface('rocket_red', '#e02a20', rough=.3, edge=.7, edge_color='#ffc0b0', wear=.1, tone=.12, scratch=.2, dirt=.08), surface('rocket_white', '#f4f1f2', rough=.35, edge=.6, wear=.1, tone=.1, scratch=.2, dirt=.1), dark('drift_dark', '#35333f', edge=.8, edge_color='#a0a0b8')
    k = dict(node='s_pump')
    box('foot', (1.5, 1.7, .4), o + V(0, 0, .2), haze_warning(), bevel=.06, **k)
    box('body', (1.0, 1.2, 2.2), o + V(0, 0, 1.5), red, bevel=.12, seg=3, **k)
    box('front', (.10, .86, 1.0), o + V(.50, 0, 1.15), white, bevel=.04, **k)
    lamp('screen', [o + V(.53, a, 2.12 + b) for a, b in ((-.38, -.24), (.38, -.24), (.38, .24), (-.38, .24))], '#d8f4ff', '#6ab8e8', out=(1, 0, 0), node='s_pump')
    cyl('neck', o + V(0, 0, 2.6), o + V(0, 0, 2.85), .28, white, seg=16, **k)
    cyl('sign', o + V(-.16, 0, 3.35), o + V(.16, 0, 3.35), .56, surface('sign_yellow', '#ffb81c', rough=.35, edge=.7, wear=.05, tone=.12), seg=30, bevel=.05, **k)
    ring('sign_rim', o + V(.14, 0, 3.35), (1, 0, 0), .54, .07, red, seg=30, sides=8, **k)
    pts = [(math.cos(math.pi / 2 + math.pi * i / 5) * (.34 if i % 2 == 0 else .15), math.sin(math.pi / 2 + math.pi * i / 5) * (.34 if i % 2 == 0 else .15)) for i in range(10)]
    flat_shape('star', pts, place(o + V(.16, 0, 3.35)), white, 0, .06, bevel=.02, **k)
    tube('hose', [o + V(0, .60, 2.2), o + V(.1, .95, 2.1), o + V(.15, 1.05, .9), o + V(.2, .90, .55), o + V(.25, .78, .9), o + V(.3, .74, 1.7)], .07, dark_, corner=.2, sides=8, **k)
    box('gun', (.42, .16, .22), o + V(.35, .74, 1.8), dark_, bevel=.04, **k)
    cyl('spout', o + V(.5, .74, 1.8), o + V(.78, .74, 1.62), .045, steel('own_steel2', '#c8ccd8', rust=.05, wear=.1), seg=8, **k)


def drums():
    """Oil drums, one has fallen over."""
    o = spot('s_drums')
    for (x, y), c in zip(((-.5, -.8), (-.6, .5), (.45, -.15)), ('#d8271f', '#2a62c0', '#f0a81c')):
        barrel(o + V(x, y, 0), 's_drums', c, .52, 1.4 if c != '#f0a81c' else 1.15)
    red = surface('barrel#d8271f', '#d8271f')
    r, h = .5, 1.3
    lathe('fallen', [(0, .0001), (0, r), (.05, r * 1.04), (h * .33, r * 1.02), (h * .35, r * 1.09), (h * .38, r * 1.02), (h * .66, r * 1.02), (h * .68, r * 1.09), (h * .71, r * 1.02), (h - .05, r * 1.04), (h, r), (h - .04, r * .92), (h - .30, r * .9), (h - .30, .0001)], red, origin=o + V(.2, 1.35, .55), axis=(.92, .35, -.10), seg=20, sharp=30, node='s_drums')
    deck('oil', [(o.x + 1.95 + math.cos(t) * (.62 + .10 * math.sin(3 * t + 1)), o.y + 1.85 + math.sin(t) * (.46 + .08 * math.sin(5 * t))) for t in (math.tau * i / 28 for i in range(28))], 0, .035, surface('oil', '#1c1a26', rough=.05, edge=.3, edge_color='#8a86d0', wear=0, scratch=0, dirt=0, tone=.1), bevel=.01, node='s_drums')


def starpodium():
    """Winner's steps with a golden star, 3.4 across."""
    o = spot('s_podium')
    k = dict(origin=o, axis=(0, 0, 1), node='s_podium', sharp=30)
    lathe('ring', [(0, .0001), (0, 1.75), (.30, 1.75), (.38, 1.65), (.38, .0001)], kerbs('s_kerb', o, 9), seg=40, **k)
    red = surface('rocket_red', '#e02a20', rough=.3, edge=.7, edge_color='#ffc0b0', wear=.1, tone=.12, scratch=.2, dirt=.08)
    for s in (-1, 1):
        box('step', (.9, .9, .5), o + V(0, s * 1.0, .6), red, bevel=.05, node='s_podium')
    lathe('drum', [(.3, .0001), (.3, .72), (1.35, .72), (1.35, .0001)], surface('s_checks', '#f6f2ee', rough=.45, edge=.6, wear=.1, wear_metal=0, tone=.1, scratch=.2, dirt=.12, wheel=True, custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.add(g.math('FLOOR', g.mul(g.math('ARCTAN2', g.sub(g.split(g.pos)[1], o.y), g.sub(g.split(g.pos)[0], o.x)), 14 / math.tau)), g.math('FLOOR', g.mul(g.split(g.pos)[2], 3))), .5)), .25), b, '#2c2a34')), seg=30, **k)
    lathe('top', [(1.35, .0001), (1.35, .86), (1.5, .86), (1.54, .78), (1.54, .0001)], surface('lift_yellow', '#f0b020', rough=.45, edge=.8, edge_color='#fff0a0', wear=.25, tone=.14, scratch=.4, dirt=.2), seg=30, **k)
    pts = [(math.cos(math.pi / 2 + math.pi * i / 5) * (.80 if i % 2 == 0 else .38), math.sin(math.pi / 2 + math.pi * i / 5) * (.80 if i % 2 == 0 else .38)) for i in range(10)]
    c = o + V(0, 0, 2.2)
    gold_ = surface('star_gold', '#ffc42a', rough=.2, metal=.3, edge=.8, edge_color='#fff8c8', wear=0, tone=.1, scratch=.05, dirt=0)
    v = [c + V(0, a, b) for a, b in pts] + [c + V(.30, 0, 0), c + V(-.30, 0, 0)]
    finish('star', kit._bm([tuple(p) for p in v], [(i, (i + 1) % 10, 10) for i in range(10)] + [((i + 1) % 10, i, 11) for i in range(10)]), gold_, bevel=.03, angle=20, node='s_podium')


def racearch():
    """Inflated checkered arch, the way through is along x. 4.6 wide."""
    o = spot('s_arch')
    look = surface('s_archcheck', '#f6f2ee', rough=.4, edge=.5, wear=0, tone=.1, scratch=.1, dirt=.1, wheel=True, custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.add(g.math('FLOOR', g.mul(g.add(g.split(g.pos)[1], .1), 1.9)), g.math('FLOOR', g.mul(g.split(g.pos)[2], 1.9))), .5)), .25), b, '#e02a20'))
    dark_, grey = dark('drift_dark', '#35333f', edge=.8, edge_color='#a0a0b8'), steel('own_steel2', '#c8ccd8', rust=.05, wear=.1)
    path = [o + V(0, -2.0, .4), o + V(0, -2.0, 1.6)] + [o + V(0, -math.cos(t) * 2.0, 1.6 + math.sin(t) * 1.25) for t in (math.pi * i / 16 for i in range(1, 16))] + [o + V(0, 2.0, 1.6), o + V(0, 2.0, .4)]
    tube('arch', path, .40, look, corner=0, sides=14, node='s_arch')
    for s in (-1, 1):
        box('foot', (1.2, 1.15, .5), o + V(0, s * 2.0, .25), dark_, bevel=.08, node='s_arch')
        cyl('pole', o + V(0, s * 1.5, 2.9), o + V(0, s * 1.5, 4.0), .05, grey, seg=8, node='s_arch')
        cloth = checked('s_flag', 3.4)
        loft('flag', [[o + V(.08 * math.sin(u * 5) + d, s * 1.5 + s * u * .85, z - .12 * u) for d, z in ((.02, 3.95), (.02, 3.38), (-.02, 3.38), (-.02, 3.95))] for u in (i / 6 for i in range(7))], cloth, sharp=70, node='s_arch')


def turbo_():
    """A giant turbocharger on a stand."""
    o = spot('s_turbo')
    silver, grey, dark_ = steel('turbo_silver', '#b8bccb', rust=.02, wear=.15, edge=.9, tone=.16), steel('own_steel', '#6f6c7a', rust=.25, wear=.4), dark('drift_dark', '#35333f', edge=.8, edge_color='#a0a0b8')
    k = dict(node='s_turbo')
    box('stand', (2.0, 2.2, .3), o + V(0, 0, .15), grey, bevel=.05, **k)
    for x in (-.8, .8):
        for y in (-.9, .9):
            cyl('bolt', o + V(x, y, .28), o + V(x, y, .42), .13, silver, seg=6, bevel=.02, **k)
    box('neck', (.7, .9, .6), o + V(0, 0, .55), grey, bevel=.06, taper=(.8, .8), **k)
    c = o + V(0, 0, 1.75)
    # The snail: a tube that grows on its way round.
    pts, radii = [], []
    for i in range(26):
        t = i / 25
        a = math.radians(-60 + 330 * t)
        q = .62 + .24 * t
        pts.append(c + V(.05, math.cos(a) * q, math.sin(a) * q))
        radii.append(.24 + .24 * t)
    end = pts[-1]
    pts += [end + V(0, .55, .35), end + V(0, 1.05, .72)]
    radii += [.49, .49]
    tube('snail', pts, .4, silver, corner=0, sides=16, radii=radii, **k)
    cyl('flange', end + V(0, .98, .66), end + V(0, 1.15, .79), .62, surface('lift_blue', '#2a66c8', rough=.4, metal=.2, edge=.8, edge_color='#b8d8ff', wear=.25, tone=.14, scratch=.4, dirt=.2), seg=22, bevel=.03, **k)
    lathe('mouth', [(-.35, .0001), (-.35, .62), (.35, .66), (.52, .72), (.56, .66), (.45, .55), (.0, .52), (.0, .0001)], silver, origin=c, axis=(1, 0, 0), seg=30, sharp=35, **k)
    for i in range(9):
        a = math.tau * i / 9
        d, s = V(0, math.cos(a), math.sin(a)), V(0, -math.sin(a), math.cos(a))
        hull('blade', [c + V(.08, 0, 0) + d * .12, c + V(.36, 0, 0) + d * .14 + s * .06, c + V(.10, 0, 0) + d * .50 + s * .05, c + V(.32, 0, 0) + d * .50 + s * .22], dark_, bevel=.015, **k)
    cyl('hub', c, c + V(.44, 0, 0), .16, silver, r2=.07, seg=14, **k)


def build():
    for make in (driftpad, tyretower, rack, carlift, trafficlight, vending, rocket, pump, drums, starpodium, racearch, turbo_):
        make()
