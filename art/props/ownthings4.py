"""Things that only the garages of the Rebel and the Military can have. +x is the front."""
from garagekit import *
from garagesb import camo, lamp_
from ownthings1 import dockwood, fire

PICTURE = 1536


def rock():
    return surface('rock', '#8f8a94', rough=.9, edge=.8, edge_color='#e8e4ee', wear=0, tone=.26, scratch=.2, dirt=.25)


def campfire():
    o = spot('r_fire')
    wood, cut = surface('camp_log', '#7c4a24', rough=.85, edge=.6, edge_color='#d8a068', wear=0, tone=.3, scratch=.3, dirt=.3), surface('camp_cut', '#e0b070', rough=.8, edge=.4, wear=0, tone=.16)
    for i in range(10):
        a = math.tau * i / 10
        box('stone', (.55, .62, .48), o + V(math.cos(a) * 1.25, math.sin(a) * 1.25, .20), rock(), rot=(6 * math.sin(i * 2), 6 * math.cos(i * 3), math.degrees(a) + 8 * math.sin(i)), bevel=.13, seg=3, node='r_fire')
    deck('ash', [(o.x + math.cos(t) * 1.1, o.y + math.sin(t) * 1.1) for t in (math.tau * i / 24 for i in range(24))], 0, .05, surface('ash', '#4a4048', rough=1, wear=0, scratch=0, tone=.3), bevel=.01, node='r_fire')
    for i in range(6):
        a = math.tau * i / 6 + .3
        d = V(math.cos(a), math.sin(a), 0)
        p, q = o + d * .98 + V(0, 0, .16), o + d * .10 + V(0, 0, .50)
        cyl('log', p, q, .15, wood, seg=9, bevel=.02, node='r_fire')
        cyl('end', p + (p - q).normalized() * .001, p + (p - q).normalized() * .02, .12, cut, seg=9, bevel=0, node='r_fire')
    fire(o + V(0, 0, .22), 'r_fire', 1.25)


def tent():
    """Green tent, its way in looks along +x."""
    o = spot('r_tent')
    cloth, inner, wood = surface('r_canvas', '#5f8f2c', rough=.9, edge=.5, edge_color='#c8e88a', wear=0, scratch=.15, dirt=.2, tone=.18), surface('r_inner', '#26361a', rough=1, wear=0, scratch=0, tone=.2), dockwood()
    k = dict(node='r_tent')
    ridge = lambda x: 2.15 - .10 * math.cos(x / 1.7 * math.pi / 2)
    for s in (-1, 1):
        rows = []
        for i in range(9):
            x = -1.7 + 3.4 * i / 8
            rows.append([o + V(x, s * (.03 + 1.45 * v + .06 * math.sin(v * 5)), ridge(x) * (1 - v) ** 1.05 + .03) for v in (j / 8 for j in range(9))] + [o + V(x, s * (1.45 * v - .04), ridge(x) * (1 - v) ** 1.05 - .03) for v in (j / 8 for j in range(8, -1, -1))])
        loft('side', rows, cloth, sharp=75, **k)
        hull('flap', [o + V(x, s * y, z) for x, y, z in ((1.66, .05, 2.0), (1.76, .05, 2.0), (1.66, 1.4, .05), (1.76, 1.4, .05), (1.66, .62, .05), (1.95, .66, .05), (1.80, .40, 1.0))], cloth, bevel=.02, **k)
        for x in (-1.75, 1.75):
            tube('rope', [o + V(x, s * .75, 1.05), o + V(x * 1.25, s * 1.9, .05)], .025, surface('rope', '#d8b478', rough=.95, edge=.5, wear=0, tone=.3, scratch=0), sides=5, **k)
            cyl('peg', o + V(x * 1.25, s * 1.9, -.05), o + V(x * 1.30, s * 1.98, .28), .05, wood, seg=6, **k)
    hull('back', [o + V(x, y, z) for x in (-1.7, -1.64) for y, z in ((-1.42, .03), (1.42, .03), (0, 2.1))], cloth, bevel=.01, **k)
    hull('dark', [o + V(x, y, z) for x in (.6, .66) for y, z in ((-1.15, .03), (1.15, .03), (0, 1.7))], inner, bevel=0, **k)
    for x in (-1.72, 1.72):
        cyl('pole', o + V(x, 0, 0), o + V(x, 0, 2.35), .06, wood, seg=8, **k)
    box('chest', (.8, .9, .62), o + V(2.1, 1.35, .32), wood, bevel=.04, **k)
    lamp_(o + V(2.05, -1.45, .42), 'r_tent')


def tower():
    """Watch tower with a red roof, 6 m high."""
    o = spot('r_tower')
    wood, red = dockwood(), surface('r_roof', '#d0302a', rough=.6, edge=.7, edge_color='#ffb8a8', wear=0, tone=.18, scratch=.15, dirt=.15, custom=lambda g, b: g.scale(b, g.sub(1, g.mul(g.smooth(.88, .95, g.math('FRACT', g.mul(g.split(g.pos)[2], 4))), .4))))
    k = dict(node='r_tower')
    for x in (-1, 1):
        for y in (-1, 1):
            beam('leg', o + V(x * 1.15, y * 1.15, 0), o + V(x * .85, y * .85, 3.0), .24, .24, wood, bevel=.03, **k)
            box('foot', (.5, .5, .24), o + V(x * 1.15, y * 1.15, .10), wood, bevel=.04, **k)
            cyl('post', o + V(x * .9, y * .9, 3.0), o + V(x * .9, y * .9, 4.75), .10, wood, seg=9, **k)
    for s in (-1, 1):
        beam('cross', o + V(-1.1, s * 1.1, .4), o + V(.9, s * .9, 2.6), .12, .12, wood, up=(0, 1, 0), bevel=.02, **k)
        beam('cross', o + V(1.1, s * 1.1, .4), o + V(-.9, s * .9, 2.6), .12, .12, wood, up=(0, 1, 0), bevel=.02, **k)
        beam('cross', o + V(-1.1 if s < 0 else -1.1, -1.1, .4), o + V(-.9, .9, 2.6), .12, .12, wood, up=(1, 0, 0), bevel=.02, **k)
        for z in (3.35, 3.75):
            box('rail', (2.3, .12, .26), o + V(0, s * 1.08, z), wood, bevel=.03, **k)
            box('rail', (.12, 2.3, .26), o + V(s * 1.08 if s < 0 or z > 0 else 0, 0, z), wood, bevel=.03, **k)
    for i in range(5):
        box('floor', (.46, 2.4, .14), o + V(-.96 + i * .48, 0, 3.05), wood, bevel=.03, **k)
    lathe('roof', [(4.65, .0001), (4.65, 1.85), (4.80, 1.80), (5.75, .16), (5.85, .0001)], red, origin=o, axis=(0, 0, 1), seg=4, sharp=25, xform=None, **k)
    cyl('pole', o + V(0, 0, 5.7), o + V(0, 0, 6.6), .05, wood, seg=8, **k)
    hull('flag', [o + V(x, y, z) for x in (-.02, .02) for y, z in ((0, 6.55), (0, 6.1), (.75, 6.32))], red, bevel=.01, **k)
    for y in (-.32, .32):
        beam('ladder', o + V(1.75, y, 0), o + V(1.05, y, 3.2), .10, .10, wood, bevel=.02, **k)
    for i in range(7):
        t = (i + .6) / 7.2
        cyl('rung', o + V(1.75 - .7 * t, -.32, 3.2 * t), o + V(1.75 - .7 * t, .32, 3.2 * t), .05, wood, seg=7, **k)


def kayak():
    """Red kayak on the grass with a paddle, 4 along y."""
    o = spot('r_kayak')
    red, dark_, yellow = surface('kayak', '#e0261e', rough=.25, edge=.6, edge_color='#ffb0a0', wear=.08, tone=.12, scratch=.25, dirt=.12), surface('kayak_dark', '#33303a', rough=.6, edge=.7, edge_color='#a0a0b0', wear=.05, tone=.15), surface('paddle', '#ffb81c', rough=.35, edge=.7, wear=.1, tone=.12, scratch=.2)
    rows = []
    for i in range(17):
        t = -1 + 2 * i / 16
        w, h = .62 * (1 - abs(t) ** 2.4) + .02, .50 * (1 - abs(t) ** 3.2) + .04
        lift_ = .30 + .42 * abs(t) ** 3
        rows.append([o + V(math.cos(a) * w, t * 2.05, lift_ + (math.sin(a) * h * (.48 if math.sin(a) > 0 else .62))) for a in (math.tau * j / 14 for j in range(14))])
    loft('hull', rows, red, sharp=70, node='r_kayak')
    lathe('seat', [(0, .0001), (.0, .30), (.06, .36), (.12, .34), (.02, .26), (-.02, .0001)], dark_, origin=o + V(0, 0, .52), axis=(0, 0, 1), seg=24, squash=lambda t: 1 + .5 * abs(math.sin(t)), sharp=50, node='r_kayak')
    for y in (-1.25, 1.25):
        cyl('hatch', o + V(0, y, .50), o + V(0, y, .57), .20, dark_, seg=18, bevel=.02, node='r_kayak')
    a, b = o + V(.55, -1.0, .75), o + V(-.15, 1.15, .95)
    cyl('shaft', a, b, .045, dark_, seg=9, node='r_kayak')
    for p, d in ((a, (a - b).normalized()), (b, (b - a).normalized())):
        ball('blade', p + d * .30, .34, yellow, (1.0, .48, .14), rot=(0, 0, math.degrees(math.atan2(d.y, d.x))), seg=(14, 8), node='r_kayak')


def hammock():
    """Between two posts, 4 along y."""
    o = spot('r_hammock')
    wood, rope_ = dockwood(), surface('rope', '#d8b478', rough=.95, edge=.5, wear=0, tone=.3, scratch=0)
    cloth = surface('hammock', '#3a8fe0', rough=.9, edge=.4, wear=0, scratch=0, dirt=.08, tone=.12, custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.split(g.pos)[0], 2.6)), .5), b, '#f6f8ff'))
    k = dict(node='r_hammock')
    for s in (-1, 1):
        cyl('post', o + V(0, s * 2.0, -.05), o + V(0, s * 2.05, 2.4), .17, wood, seg=12, bevel=.03, **k)
        ring('knot', o + V(0, s * 2.02, 1.95), (0, 0, 1), .20, .05, rope_, seg=14, sides=6, **k)
        for x in (-.55, -.2, .2, .55):
            tube('rope', [o + V(0, s * 1.88, 1.92), o + V(x, s * 1.25, 1.40)], .022, rope_, sides=5, **k)
        cyl('bar', o + V(-.62, s * 1.25, 1.40), o + V(.62, s * 1.25, 1.40), .05, wood, seg=8, **k)
        tuft(o + V(.25, s * 2.0, 0), 'r_hammock', .34, s)
        tuft(o + V(-.2, s * 2.1, 0), 'r_hammock', .28, s + 2)
    sag = lambda x, y: 1.38 - .72 * (1 - (y / 1.25) ** 2) + .22 * (x / .6) ** 2 * (1 - (y / 1.25) ** 2)
    xs = [-.6 + 1.2 * i / 8 for i in range(9)]
    loft('cloth', [[o + V(x, y, sag(x, y)) for x in xs] + [o + V(x, y, sag(x, y) - .05) for x in reversed(xs)] for y in (-1.25 + 2.5 * i / 12 for i in range(13))], cloth, sharp=75, **k)


def crates_():
    """Boxes, a lantern and a canister."""
    o = spot('r_crates')
    wood, green = dockwood(), surface('canister', '#5a6a2c', rough=.5, metal=.2, edge=.8, edge_color='#d0d890', wear=.25, tone=.16, scratch=.4, dirt=.25)
    k = dict(node='r_crates')
    for x, y, z, s, t in ((-.4, .55, 0, 1.2, 4), (-.3, -.75, 0, 1.05, -8), (.75, .95, 0, .8, 12)):
        m = place(o + V(x, y, z + s / 2), (0, 0, t))
        box('crate', (s, s, s), m @ V(0, 0, 0), wood, rot=(0, 0, t), bevel=.03, **k)
        for u in (-1, 1):
            for v in (-1, 1):
                box('edge', (s * .13, s * .13, s * 1.05), m @ V(u * s * .46, v * s * .46, 0), wood, rot=(0, 0, t), bevel=.02, **k)
                box('edge', (s * 1.05, s * .13, s * .13), m @ V(0, u * s * .46, v * s * .46), wood, rot=(0, 0, t), bevel=.02, **k)
                box('edge', (s * .13, s * 1.05, s * .13), m @ V(u * s * .46, 0, v * s * .46), wood, rot=(0, 0, t), bevel=.02, **k)
        beam('slat', m @ V(s * .50, -s * .4, -s * .4), m @ V(s * .50, s * .4, s * .4), s * .12, s * .06, wood, up=(1, 0, 0), bevel=.015, **k)
    lamp_(o + V(-.3, -.75, 1.42), 'r_crates')
    m = place(o + V(.85, -.35, .55), (0, 0, 24))
    box('can', (.42, .85, 1.0), m @ V(0, 0, 0), green, rot=(0, 0, 24), bevel=.09, seg=3, **k)
    beam('mark', m @ V(.22, -.3, -.35), m @ V(.22, .3, .35), .08, .04, green, up=(1, 0, 0), bevel=.01, **k)
    beam('mark', m @ V(.22, .3, -.35), m @ V(.22, -.3, .35), .08, .04, green, up=(1, 0, 0), bevel=.01, **k)
    tube('grip', [m @ V(0, -.22, .5), m @ V(0, -.20, .68), m @ V(0, .20, .68), m @ V(0, .22, .5)], .05, green, corner=.06, sides=7, **k)
    cyl('cap', m @ V(0, -.34, .48), m @ V(0, -.40, .66), .09, green, seg=10, **k)


def army(name='army_grey', color='#565a5c'):
    return steel(name, color, rust=.12, wear=.35, edge=.85)


def sacks(o, rows, node):
    sack = surface('sack', '#cbb48a', rough=.95, edge=.6, edge_color='#fff0d0', wear=0, tone=.2, scratch=.1, dirt=.25)
    for i, (x, y, z, t) in enumerate(rows):
        box('sack', (.56, .92, .38), o + V(x, y, z + .20), sack, rot=(0, 0, t + 6 * math.sin(i * 2.1)), bevel=.16, seg=3, node=node)


def radar():
    """Green screen that looks at the sky, 3.4 high."""
    o = spot('m_radar')
    grey = army()
    k = dict(node='m_radar')
    box('box', (1.5, 1.6, 1.0), o + V(0, 0, .5), grey, bevel=.08, taper=(.86, .86), **k)
    box('panel', (.08, .5, .4), o + V(.72, .3, .5), dark('army_dark', '#33343a'), bevel=.03, **k)
    cyl('neck', o + V(0, 0, 1.0), o + V(0, 0, 1.5), .28, grey, seg=16, bevel=.04, **k)
    m = place(o + V(.15, 0, 2.3), (0, -24, 0))
    n = 36
    lathe('dish', [(-.35, .0001), (-.32, .5), (-.05, 1.15), (.05, 1.22), (.12, 1.18), (.10, 1.08), (.0, .0001)], grey, origin=m @ V(0, 0, 0), axis=m.to_3x3() @ V(1, 0, 0), seg=n, sharp=35, **k)
    pt = lambda t, r, x=.115: m @ V(x, math.cos(t) * r, math.sin(t) * r)
    v, f, c = [m @ V(.115, 0, 0)], [], ['#3ae04a']
    rings = (.33, .36, .68, .71, 1.04)
    tone = ('#1f9a34', '#a8ffb0', '#1a8a2e', '#a8ffb0', '#157a28')
    for r, col in zip(rings, tone):
        for i in range(n):
            v.append(pt(math.tau * i / n, r))
            sweep_ = i / n
            c.append(col if sweep_ > .16 or col == '#a8ffb0' else '#6aff7a')
    f += [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]
    for q in range(4):
        f += [(1 + q * n + i, 1 + (q + 1) * n + i, 1 + (q + 1) * n + (i + 1) % n, 1 + q * n + (i + 1) % n) for i in range(n)]
    kit._glow('screen', v, f, c, node='m_radar')
    for a in (0, math.pi / 2):
        beam('line', pt(a, 1.04, .13), pt(a + math.pi, 1.04, .13), .03, .015, surface('radar_line', '#c8ffd0', rough=.5, wear=0, scratch=0), up=m.to_3x3() @ V(1, 0, 0), bevel=0, **k)
    cyl('post', o + V(-.5, -.75, 1.0), o + V(-.5, -.75, 2.9), .05, grey, seg=8, **k)
    glow_ball(o + V(-.5, -.75, 3.0), .13, '#ff5a4a', 'm_radar', rim='#c01810')
    sacks(o, ((.95, -1.0, 0, 20), (1.05, .9, 0, -20), (.3, 1.35, 0, -80), (-.1, -1.4, 0, 84), (1.0, -.1, 0, 4), (.7, 1.15, .36, -50), (.75, -.75, .34, 30)), 'm_radar')


def drone():
    """Drone above its landing place, 4.4 across."""
    o = spot('m_drone')
    grey, white, dark_ = army(), surface('drone_white', '#dfe2e6', rough=.35, edge=.7, wear=.15, tone=.1, scratch=.25, dirt=.1), dark('army_dark', '#33343a', edge=.8, edge_color='#a8aab4')
    yellow = lambda g, b: g.mix(g.inv(g.smooth(.07, .08, g.abs(g.sub(g.math('SQRT', g.add(g.pow(g.sub(g.split(g.pos)[0], o.x), 2), g.pow(g.sub(g.split(g.pos)[1], o.y), 2))), 1.45)))), b, '#f2b81c')
    k = dict(node='m_drone')
    lathe('pad', [(0, .0001), (0, 2.2), (.22, 2.15), (.26, 2.0), (.26, .0001)], surface('drone_pad', '#4c5058', rough=.8, edge=.6, edge_color='#b8bcc8', wear=.2, tone=.2, scratch=.35, dirt=.3, custom=yellow, wheel=True), origin=o, axis=(0, 0, 1), seg=30, sharp=30, **k)
    for y in (-.42, .42):
        box('mark', (1.3, .22, .02), o + V(0, y, .27), surface('pad_yellow', '#f2b81c', rough=.7, wear=.1, wear_metal=0), bevel=0, **k)
    box('mark', (.22, .8, .02), o + V(0, 0, .27), surface('pad_yellow', '#f2b81c'), bevel=0, **k)
    for i in range(4):
        a = math.tau * i / 4 + math.pi / 4
        p = o + V(math.cos(a) * 1.95, math.sin(a) * 1.95, .30)
        cyl('base', p, p + V(0, 0, .10), .18, grey, seg=12, **k)
        glow_ball(p + V(0, 0, .16), .13, '#ffd45a', 'm_drone', rim='#ff8a1c')
    c = o + V(0, 0, 1.35)
    ball('body', c, .52, white, (1.35, .85, .55), seg=(20, 12), **k)
    ball('nose', c + V(.45, 0, -.04), .28, dark_, (1, 1, .8), seg=(14, 10), **k)
    ball('camera', c + V(.25, 0, -.40), .20, dark_, seg=(14, 10), **k)
    cyl('lens', c + V(.38, 0, -.44), c + V(.50, 0, -.48), .10, surface('lens', '#3a9ae0', rough=.1, wear=0, scratch=0), seg=14, **k)
    for x in (-1, 1):
        for y in (-1, 1):
            q = c + V(x * 1.0, y * 1.0, .18)
            tube('arm', [c + V(x * .3, y * .25, 0), q], .08, grey, sides=9, **k)
            cyl('motor', q - V(0, 0, .12), q + V(0, 0, .16), .14, dark_, seg=14, **k)
            box('rotor', (1.25, .13, .035), q + V(0, 0, .20), white, rot=(0, 0, 30 + 40 * x * y + 20 * x), bevel=.015, **k)
    for y in (-.45, .45):
        tube('skid', [c + V(.35, y * .8, -.15), c + V(.5, y * 1.2, -1.02), c + V(-.5, y * 1.2, -1.02), c + V(-.35, y * .8, -.15)], .045, dark_, corner=.12, sides=7, **k)


def sandbags():
    """A wall of sacks, 3 along y."""
    o = spot('m_sacks')
    rows = []
    for lvl, n in ((0, 3), (1, 3), (2, 2)):
        for i in range(n):
            rows.append((.0 + .05 * math.sin(i + lvl), (i - (n - 1) / 2) * .95 + (.0 if lvl != 1 else .22), lvl * .36, 0))
        if lvl < 2:
            for i in range(n):
                rows.append((-.55, (i - (n - 1) / 2) * .95 - .2 * (lvl == 1), lvl * .36, 0))
    sacks(o, rows, 'm_sacks')
    grey = army()
    for y in (-.25, 1.45):
        cyl('post', o + V(.42, y, 0), o + V(.42, y, 1.5 if y < 0 else 1.9), .07, grey, seg=9, node='m_sacks')
        box('head', (.24, .28, .34), o + V(.42, y, 1.55 if y < 0 else 1.95), grey, bevel=.05, node='m_sacks')


def armytent():
    """Camouflaged tent with an antenna, its way in looks along +x."""
    o = spot('m_tent')
    cloth, inner, grey, wood = surface('m_canvas', '#66803a', rough=.9, edge=.5, edge_color='#d8dc90', wear=0, tone=.12, scratch=.15, dirt=.25, custom=camo), surface('r_inner', '#26361a', rough=1, wear=0, scratch=0, tone=.2), army(), dockwood()
    k = dict(node='m_tent')
    prof = [(-1.75, 0), (-1.62, 1.35), (0, 2.45), (1.62, 1.35), (1.75, 0)]
    xs = [-1.9 + 3.8 * i / 6 for i in range(7)]
    dip = lambda x, j: -.06 * math.sin((x + 1.9) / 3.8 * math.pi * 3) ** 2 if j in (1, 2, 3) else 0
    loft('cloth', [[o + V(x, y, z + dip(x, j)) for j, (y, z) in enumerate(prof)] for x in xs], cloth, bevel=.05, sharp=35, **k)
    hull('way', [o + V(x, y, z) for x in (1.88, 1.94) for y, z in ((-.55, .02), (.55, .02), (.42, 1.5), (-.42, 1.5))], inner, bevel=0, **k)
    for s in (-1, 1):
        hull('flap', [o + V(x, s * y, z) for x, y, z in ((1.92, .42, 1.55), (1.98, .42, 1.55), (1.92, .56, .02), (2.02, .56, .02), (1.96, 1.0, .02), (2.2, .95, .05), (1.96, .80, 1.3))], cloth, bevel=.03, **k)
        box('pane', (.9, .04, .5), o + V(0, s * 1.68, .95), inner, rot=(s * 5.5, 0, 0), bevel=.01, **k)
        for j in range(3):
            box('bar', (.05, .07, .56), o + V(-.3 + j * .3, s * 1.70, .95), cloth, rot=(s * 5.5, 0, 0), bevel=.01, **k)
        for x in (-1.9, 1.9):
            cyl('pole', o + V(x, s * 1.66, 0), o + V(x, s * 1.60, 1.45), .08, wood, seg=9, **k)
    cyl('beam', o + V(-2.1, 0, 2.46), o + V(2.1, 0, 2.46), .09, wood, seg=9, **k)
    cyl('antenna', o + V(-.9, -1.9, 0), o + V(-.9, -1.9, 3.7), .055, grey, seg=8, **k)
    box('tip', (.2, .2, .4), o + V(-.9, -1.9, 3.75), dark('army_dark', '#33343a'), bevel=.05, **k)
    box('crate', (.75, .8, .6), o + V(2.35, 1.2, .32), wood, bevel=.04, **k)
    box('case', (.7, .9, .55), o + V(2.4, -1.35, .30), surface('canister', '#5a6a2c', rough=.5, metal=.2, edge=.8, edge_color='#d0d890', wear=.25, tone=.16, scratch=.4, dirt=.25), bevel=.06, **k)


def searchlight():
    o = spot('m_light')
    grey, dark_ = army(), dark('army_dark', '#33343a', edge=.8, edge_color='#a8aab4')
    k = dict(node='m_light')
    for i in range(3):
        a = math.tau * i / 3 + .5
        d = V(math.cos(a), math.sin(a), 0)
        beam('leg', o + d * .95, o + d * .12 + V(0, 0, 1.4), .13, .13, dark_, bevel=.02, **k)
        cyl('foot', o + d * .95, o + d * .95 + V(0, 0, .08), .16, grey, seg=10, **k)
        cyl('brace', o + d * .6 + V(0, 0, .58), o + V(0, 0, .75), .04, grey, seg=7, **k)
    cyl('neck', o + V(0, 0, .7), o + V(0, 0, 1.75), .12, grey, seg=12, **k)
    c = o + V(0, 0, 2.6)
    axis = V(1, 0, .16).normalized()
    for s in (-1, 1):
        tube('fork', [o + V(0, 0, 1.72), o + V(0, s * .5, 1.72), o + V(0, s * .92, 1.95), c + V(0, s * .92, 0)], .08, grey, corner=.18, sides=8, **k)
        cyl('pin', c + V(0, s * .72, 0), c + V(0, s * 1.05, 0), .16, dark_, seg=14, **k)
    lathe('drum', [(-.75, .0001), (-.75, .35), (-.55, .62), (.45, .74), (.62, .84), (.72, .84), (.72, .72), (.55, .68), (.55, .0001)], dark_, origin=c, axis=axis, seg=28, sharp=30, **k)
    m = frame(c, axis)
    n = 28
    pts = lambda r, x: [m @ V(x, math.cos(math.tau * i / n) * r, math.sin(math.tau * i / n) * r) for i in range(n)]
    kit._glow('light', pts(.71, .60) + pts(.36, .68), [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)] + [tuple(range(n, 2 * n))], ['#ffc04a'] * n + ['#fffbe0'] * n, node='m_light')


def airdrop():
    """A box that has come down on a parachute."""
    o = spot('m_drop')
    green, metal_ = surface('drop_green', '#4f6a2a', rough=.6, edge=.8, edge_color='#c8d888', wear=.2, wear_metal=0, tone=.16, scratch=.35, dirt=.25), army()
    k = dict(node='m_drop')
    box('crate', (1.4, 1.7, 1.0), o + V(0, 0, .52), green, bevel=.06, **k)
    for y in (-.62, .62):
        box('strap', (1.5, .16, 1.1), o + V(0, y, .53), metal_, bevel=.03, **k)
    box('lid', (1.5, 1.8, .16), o + V(0, 0, 1.06), green, bevel=.05, **k)
    flat_shape('badge', [(math.cos(math.pi / 2 + math.tau * i / 3) * .28, math.sin(math.pi / 2 + math.tau * i / 3) * .28) for i in range(3)], place(o + V(.70, 0, .5)), surface('pad_yellow', '#f2b81c', rough=.7, wear=.1, wear_metal=0), 0, .06, bevel=.02, **k)
    top = 2.65
    gores = 14
    red = surface('chute', '#e8302a', rough=.8, edge=.4, wear=0, scratch=0, dirt=.05, tone=.1, custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.math('ARCTAN2', g.sub(g.split(g.pos)[1], o.y), g.sub(g.split(g.pos)[0], o.x)), gores / 2 / math.tau)), .5), b, '#fbf6f2'))
    lathe('chute', [(top - .12, 1.55), (top, 1.62), (top + .55, 1.42), (top + 1.0, .92), (top + 1.22, .35), (top + 1.25, .0001), (top + 1.17, .0001), (top + .93, .86), (top + .50, 1.34), (top - .04, 1.53)], red, origin=o, axis=(0, 0, 1), seg=gores * 3, squash=lambda t: 1 - .05 * abs(math.sin(gores / 2 * t)), sharp=70, **k)
    for i in range(8):
        a = math.tau * i / 8
        cyl('cord', o + V(math.cos(a) * .45, math.sin(a) * .55, 1.12), o + V(math.cos(a) * 1.5, math.sin(a) * 1.5, top - .05), .018, surface('cord', '#4a4650', rough=.8, wear=0, scratch=0), seg=5, bevel=0, **k)


def build():
    for make in (campfire, tent, tower, kayak, hammock, crates_, radar, drone, sandbags, armytent, searchlight, airdrop):
        make()
