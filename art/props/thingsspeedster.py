"""Things that only the garage of the Speedster can have. +x is the front."""
import paint
from thingkit import *
from ironkit import drum
from thingsdrifter import checked, kerbs

PICTURE, SHARP = 2048, True
paint.LINES = .05


def rocket():
    """A rocket ready to start, 5.4 high."""
    o = spot('s_rocket')
    white, red, grey = enamel('rocket_white', '#f8f4f2'), enamel('rocket_red', '#e8301f', '#ffc8b4'), grey_()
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
    red, white, dark_ = enamel('rocket_red', '#e8301f', '#ffc8b4'), enamel('rocket_white', '#f8f4f2'), dark('drift_dark', '#3a3744', edge=.95, edge_color='#aeabc4', wheel=True)
    k = dict(node='s_pump')
    box('foot', (1.5, 1.7, .4), o + V(0, 0, .2), hazard(), bevel=.06, **k)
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
    cyl('spout', o + V(.5, .74, 1.8), o + V(.78, .74, 1.62), .045, bright(), seg=8, **k)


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
    red = enamel('rocket_red', '#e8301f', '#ffc8b4')
    for s in (-1, 1):
        box('step', (.9, .9, .5), o + V(0, s * 1.0, .6), red, bevel=.05, node='s_podium')
    lathe('drum', [(.3, .0001), (.3, .72), (1.35, .72), (1.35, .0001)], surface('s_checks', '#f6f2ee', rough=.45, edge=.6, wear=.1, wear_metal=0, tone=.1, scratch=.2, dirt=.12, wheel=True, custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.add(g.math('FLOOR', g.mul(g.math('ARCTAN2', g.sub(g.split(g.pos)[1], o.y), g.sub(g.split(g.pos)[0], o.x)), 14 / math.tau)), g.math('FLOOR', g.mul(g.split(g.pos)[2], 3))), .5)), .25), b, '#2c2a34')), seg=30, **k)
    lathe('top', [(1.35, .0001), (1.35, .86), (1.5, .86), (1.54, .78), (1.54, .0001)], enamel('lift_yellow', '#f8b820', '#fff4b0'), seg=30, **k)
    pts = [(math.cos(math.pi / 2 + math.pi * i / 5) * (.80 if i % 2 == 0 else .38), math.sin(math.pi / 2 + math.pi * i / 5) * (.80 if i % 2 == 0 else .38)) for i in range(10)]
    c = o + V(0, 0, 2.2)
    gold_ = surface('star_gold', '#ffc42a', rough=.2, metal=.3, edge=.8, edge_color='#fff8c8', wear=0, tone=.1, scratch=.05, dirt=0)
    v = [c + V(0, a, b) for a, b in pts] + [c + V(.30, 0, 0), c + V(-.30, 0, 0)]
    finish('star', kit._bm([tuple(p) for p in v], [(i, (i + 1) % 10, 10) for i in range(10)] + [((i + 1) % 10, i, 11) for i in range(10)]), gold_, bevel=.03, angle=20, node='s_podium')


def racearch():
    """Inflated checkered arch, the way through is along x. 4.6 wide."""
    o = spot('s_arch')
    look = surface('s_archcheck', '#f6f2ee', rough=.4, edge=.5, wear=0, tone=.1, scratch=.1, dirt=.1, wheel=True, custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.add(g.math('FLOOR', g.mul(g.add(g.split(g.pos)[1], .1), 1.9)), g.math('FLOOR', g.mul(g.split(g.pos)[2], 1.9))), .5)), .25), b, '#e02a20'))
    dark_, grey = dark('drift_dark', '#3a3744', edge=.95, edge_color='#aeabc4', wheel=True), bright()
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
    silver, grey, dark_ = steel('turbo_silver', '#b8bccb', rust=.02, wear=.15, edge=.9, tone=.16), grey_(), dark('drift_dark', '#3a3744', edge=.95, edge_color='#aeabc4', wheel=True)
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
    cyl('flange', end + V(0, .98, .66), end + V(0, 1.15, .79), .62, enamel('lift_blue', '#2f72dc', '#c4e0ff'), seg=22, bevel=.03, **k)
    lathe('mouth', [(-.35, .0001), (-.35, .62), (.35, .66), (.52, .72), (.56, .66), (.45, .55), (.0, .52), (.0, .0001)], silver, origin=c, axis=(1, 0, 0), seg=30, sharp=35, **k)
    for i in range(9):
        a = math.tau * i / 9
        d, s = V(0, math.cos(a), math.sin(a)), V(0, -math.sin(a), math.cos(a))
        hull('blade', [c + V(.08, 0, 0) + d * .12, c + V(.36, 0, 0) + d * .14 + s * .06, c + V(.10, 0, 0) + d * .50 + s * .05, c + V(.32, 0, 0) + d * .50 + s * .22], dark_, bevel=.015, **k)
    cyl('hub', c, c + V(.44, 0, 0), .16, silver, r2=.07, seg=14, **k)


def build():
    for make in (rocket, pump, drums, starpodium, racearch, turbo_):
        make()
