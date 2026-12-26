"""Things that only the garage of the Military can have. +x is the front."""
import paint
from thingkit import *
from garagemilitary import camo, sack

PICTURE, SHARP = 2048, True
paint.LINES = .05


def army(name='army_grey', color='#565a5c'):
    return steel(name, color, rust=.12, wear=.35, edge=.85)


def sacks(o, rows, node):
    for i, (x, y, z, t) in enumerate(rows):
        sack(o + V(x, y, z + .01), t + 90 + 6 * math.sin(i * 2.1), node, i, (.98, .60, .40))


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
        box('mark', (1.3, .22, .03), o + V(0, y, .27), surface('pad_yellow', '#f2b81c', rough=.7, wear=.1, wear_metal=0), bevel=0, **k)
    box('mark', (.22, .61, .03), o + V(0, 0, .27), surface('pad_yellow', '#f2b81c'), bevel=0, **k)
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
    woodcrate(o + V(2.32, 1.22, 0), .80, 'm_tent', 6, high=.8)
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
    for s in (-1, 1):
        heads(frame(o + V(s * .76, 0, 0), (s, 0, 0)), [(0, y, z) for y in (-.62, .62) for z in (.18, .86)], 'm_drop', .055)
        tube('grip', [o + V(-.28, s * .86, .62), o + V(-.24, s * 1.0, .56), o + V(.24, s * 1.0, .56), o + V(.28, s * .86, .62)], .04, metal_, corner=.05, sides=7, **k)
    flat_shape('badge', [(math.cos(math.pi / 2 + math.tau * i / 3) * .28, math.sin(math.pi / 2 + math.tau * i / 3) * .28) for i in range(3)], place(o + V(.70, 0, .5)), surface('pad_yellow', '#f2b81c', rough=.7, wear=.1, wear_metal=0), 0, .06, bevel=.02, **k)
    top = 2.65
    gores = 14
    red = surface('chute', '#e8302a', rough=.8, edge=.4, wear=0, scratch=0, dirt=.05, tone=.1, custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.math('ARCTAN2', g.sub(g.split(g.pos)[1], o.y), g.sub(g.split(g.pos)[0], o.x)), gores / 2 / math.tau)), .5), b, '#fbf6f2'))
    lathe('chute', [(top - .12, 1.55), (top, 1.62), (top + .55, 1.42), (top + 1.0, .92), (top + 1.22, .35), (top + 1.25, .0001), (top + 1.17, .0001), (top + .93, .86), (top + .50, 1.34), (top - .04, 1.53)], red, origin=o, axis=(0, 0, 1), seg=gores * 3, squash=lambda t: 1 - .05 * abs(math.sin(gores / 2 * t)), sharp=70, **k)
    for i in range(8):
        a = math.tau * i / 8
        cyl('cord', o + V(math.cos(a) * .45, math.sin(a) * .55, 1.12), o + V(math.cos(a) * 1.5, math.sin(a) * 1.5, top - .05), .018, surface('cord', '#4a4650', rough=.8, wear=0, scratch=0), seg=5, bevel=0, **k)


def build():
    for make in (radar, drone, sandbags, armytent, searchlight, airdrop):
        make()
