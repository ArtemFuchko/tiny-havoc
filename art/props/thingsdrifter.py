"""Things that only the garage of the Drifter can have. +x is the front."""
import paint
from thingkit import *

PICTURE, SHARP = 2048, True
paint.LINES = .05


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
        box('post', (.14, .14, 1.1), o + V(-2.36, y, .55), bright(), bevel=.03, node='d_pad')


def tyretower():
    """Lights on a tower of tyres."""
    o = spot('d_tower')
    grey, dark_ = grey_(), dark('drift_dark', '#3a3744', edge=.95, edge_color='#aeabc4', wheel=True)
    k = dict(node='d_tower')
    for x in (-1, 1):
        for y in (-1, 1):
            beam('leg', o + V(x * .85, y * .85, 0), o + V(x * .62, y * .62, 1.8), .16, .16, grey, bevel=.03, **k)
        beam('cross', o + V(x * .80, -.80, .15), o + V(x * .64, .64, 1.65), .08, .08, grey, up=(1, 0, 0), bevel=.02, **k)
        beam('cross', o + V(-.80, x * .80, .15), o + V(.64, x * .64, 1.65), .08, .08, grey, up=(0, 1, 0), bevel=.02, **k)
    box('floor', (1.7, 1.7, .16), o + V(0, 0, 1.85), grey, bevel=.04, **k)
    tyre(o + V(0, 0, 1.93), 'd_tower', r=.70, stack=4)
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
    grey, warn = grey_(), hazard()
    k = dict(node='d_rack')
    for x in (-.45, .45):
        for y in (-1.35, 1.35):
            box('post', (.13, .13, 2.9), o + V(x, y, 1.45), grey, bevel=.02, **k)
            box('foot', (.24, .24, .08), o + V(x, y, .04), grey, bevel=.02, **k)
    for y in (-1.35, 1.35):
        heads(frame(o + V(.515, y, 0), (1, 0, 0)), [(0, 0, z) for z in (.42, .95, 1.62, 2.72)], 'd_rack', .045)
    for y in (-1.35, 1.35):
        beam('cross', o + V(-.45, y, .3), o + V(.45, y, 1.5), .06, .06, grey, up=(0, 1, 0), bevel=.01, **k)
        beam('cross', o + V(.45, y, 1.5), o + V(-.45, y, 2.7), .06, .06, grey, up=(0, 1, 0), bevel=.01, **k)
    for z in (.42, 1.62):
        box('shelf', (1.0, 2.8, .20), o + V(0, 0, z), warn if z < 1 else grey, bevel=.03, **k)
    rims = (bright(), gold('rim_gold', '#e8a42a'))
    for j, z in enumerate((1.02, 2.22)):
        for i in range(3):
            alloy(o + V(.05, -.86 + i * .86, z), (1, 0, 0), .50, rims[(i + j) % 2 if i == 1 or j else 0], 'd_rack')


def carlift():
    """Two blue columns with arms that lift a car. 3.6 along y."""
    o = spot('d_lift')
    blue, warn, yellow = enamel('lift_blue', '#2f72dc', '#c4e0ff'), hazard(), enamel('lift_yellow', '#f8b820', '#fff4b0')
    k = dict(node='d_lift')
    box('plate', (1.4, 4.2, .08), o + V(0, 0, .04), grey_(), bevel=.02, **k)
    for s in (-1, 1):
        y = s * 1.75
        box('foot', (1.0, .8, .3), o + V(0, y, .2), blue, bevel=.05, **k)
        box('column', (.55, .5, 3.6), o + V(0, y, 1.95), blue, bevel=.06, **k)
        box('rail', (.30, .12, 3.3), o + V(0, y - s * .27, 1.9), bright(), bevel=.02, **k)
        box('cap', (.7, .65, .2), o + V(0, y, 3.8), blue, bevel=.05, **k)
        for z in (.75, 1.9, 3.05):
            box('ring', (.62, .57, .10), o + V(0, y, z), enamel('lift_blue2', '#2459b4', '#a8ccff'), bevel=.025, **k)
        heads(frame(o + V(.285, y, 0), (1, 0, 0)), [(0, 0, z) for z in (.55, 1.32, 2.45, 3.45)], 'd_lift', .05)
        heads(frame(o + V(0, y, .35), (0, 0, 1), (0, 1, 0)), [(0, a, b) for a in (-.30, .30) for b in (-.40, .40)], 'd_lift', .055)
        box('sign', (.05, .34, .46), o + V(.29, y, 2.75), hazard(), bevel=.015, detail=1.3, **k)
        tube('cable', [o + V(0, y + s * .36, 2.75), o + V(-.2, y + s * .42, 1.8), o + V(-.1, y + s * .36, .6), o + V(0, y + s * .28, .3)], .04, rubber('tyre', '#322e36'), corner=.2, sides=7, **k)
        box('carriage', (.62, .36, .7), o + V(0, y - s * .34, 1.35), warn, bevel=.04, **k)
        box('motor', (.4, .3, .55), o + V(0, y + s * .36, 3.0), dark('drift_dark', '#3a3744', edge=.95, edge_color='#aeabc4', wheel=True), bevel=.04, **k)
        for x in (-1, 1):
            a, b = o + V(x * .15, y - s * .45, 1.15), o + V(x * 1.0, y - s * 1.15, 1.15)
            beam('arm', a, b, .22, .16, yellow, bevel=.03, **k)
            cyl('pad', b, b + V(0, 0, .18), .18, rubber('tyre', '#2e2c36'), seg=14, **k)


def trafficlight():
    o = spot('d_traffic')
    dark_ = dark('drift_dark', '#3a3744', edge=.95, edge_color='#aeabc4', wheel=True)
    k = dict(node='d_traffic')
    box('foot', (1.0, 1.0, .42), o + V(0, 0, .21), hazard(), bevel=.07, taper=(.86, .86), **k)
    cyl('pole', o + V(0, 0, .4), o + V(0, 0, 1.5), .13, dark_, seg=14, **k)
    box('case', (.62, .92, 2.4), o + V(0, 0, 2.6), dark_, bevel=.12, seg=3, **k)
    box('back', (.12, 1.16, 2.62), o + V(-.12, 0, 2.6), hazard(), bevel=.05, **k)
    heads(frame(o + V(.31, 0, 2.6), (1, 0, 0)), [(0, y, z) for y in (-.36, .36) for z in (-1.08, 1.08)], 'd_traffic', .045)
    for z in (.42, 1.42):
        cyl('collar', o + V(0, 0, z), o + V(0, 0, z + .14), .20, dark_, seg=14, bevel=.025, **k)
    for z, c, rim_ in ((3.36, '#ff5a40', '#c01810'), (2.60, '#ffe060', '#e89a10'), (1.84, '#6aff70', '#18a030')):
        p = o + V(.31, 0, z)
        n = 20
        pts = [p + V(.04, math.cos(math.tau * i / n) * .27, math.sin(math.tau * i / n) * .27) for i in range(n)]
        kit._glow('light', pts + [p + V(.10, math.cos(math.tau * i / n) * .14, math.sin(math.tau * i / n) * .14) for i in range(n)], [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)] + [tuple(range(n, 2 * n))], [rim_] * n + [c] * n, node='d_traffic')
        loft('hood', [[p + V(x, math.cos(t) * r, math.sin(t) * r) for r, ts in ((.31, range(11)), (.35, range(10, -1, -1))) for t in (math.pi * (j / 10) for j in ts)] for x in (0, .32)], dark_, sharp=60, **k)


def vending():
    """Machine with drinks."""
    o = spot('d_drinks')
    blue, red, dark_ = surface('vend_blue', '#2a62c0', rough=.35, edge=.8, edge_color='#b8d8ff', wear=.15, tone=.12, scratch=.3, dirt=.12), surface('vend_red', '#e0302a', rough=.35, edge=.8, edge_color='#ffc0b0', wear=.1, tone=.12, scratch=.25, dirt=.1), dark('drift_dark', '#3a3744', edge=.95, edge_color='#aeabc4', wheel=True)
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
    box('slot_in', (.06, 1.06, .20), o + V(.64, -.2, .55), black('vend_black'), bevel=.015, detail=1.2, **k)
    for x in (-.42, .42):
        for y in (-.75, .75):
            cyl('foot', o + V(x, y, 0), o + V(x, y, .14), .10, dark_, seg=10, **k)
    for s in (-1, 1):
        for i in range(5):
            box('vent', (.62, .05, .07), o + V(-.05, s * .96, .55 + i * .14), dark_, bevel=.015, seg=1, **k)
        flat_shape('bubble', [(math.cos(t) * .34, math.sin(t) * .34) for t in (math.tau * i / 22 for i in range(22))], frame(o + V(0, s * .94, 2.1), (0, s, 0)), surface('vend_white', '#f8f6f4', rough=.4), 0, .05, bevel=.015, detail=1.2, **k)
        flat_shape('drop', [(0, .24), (.14, 0), (.10, -.15), (0, -.20), (-.10, -.15), (-.14, 0)], frame(o + V(0, s * .99, 2.1), (0, s, 0)), red, 0, .05, bevel=.015, detail=1.3, **k)
    for z in (2.6, 2.3):
        box('button', (.10, .26, .16), o + V(.65, .66, z), surface('vend_white', '#f4f2f0', rough=.4), bevel=.02, **k)
    box('coin', (.10, .22, .32), o + V(.65, .66, 1.75), dark_, bevel=.02, **k)


def build():
    for make in (driftpad, tyretower, rack, carlift, trafficlight, vending):
        make()
