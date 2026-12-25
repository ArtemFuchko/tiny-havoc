"""Hand tools and boxes of the repair shop. Every prop stands at its own place, `spot` tells where."""
from props import *

RED = '#b3201c'


def chest():
    """Portable tool box: three drawers under a lid with a handle. The drawers look along +x."""
    o = spot('chest')
    red = surface('chest_red', RED, rough=.4, edge=.8, edge_color='#ff8f70', wear=.42, wear_color='#8d8288', rust=.14, tone=.2, scratch=.6, dirt=.4)
    st, bk = steel(rust=.12), black()
    box('body', (1.7, 3.0, 1.55), o + V(0, 0, .85), red, bevel=.05, seg=3, node='chest')
    for y in (-1.42, 1.42):
        for x in (-.78, .78):
            box('corner', (.26, .28, 1.72), o + V(x, y, .86), red, bevel=.05, node='chest')
    for k in range(3):
        z = .34 + k * .46
        box('gap', (.06, 2.44, .43), o + V(.85, 0, z), bk, bevel=0, node='chest')
        box('drawer', (.10, 2.38, .37), o + V(.88, 0, z), red, bevel=.025, node='chest')
        box('grip', (.12, 2.38, .09), o + V(.95, 0, z + .15), st, bevel=.03, node='chest')
    hull('lid', [o + V(x, y, z) for x in (-.92, .92) for y in (-1.6, 1.6) for z in (1.66, 1.92)] + [o + V(x, y, 2.12) for x in (-.8, .8) for y in (-1.48, 1.48)], red, bevel=.05, seg=3, node='chest')
    box('latch', (.12, .3, .3), o + V(.94, 0, 1.72), st, bevel=.04, node='chest')
    cyl('lock', o + V(.98, 0, 1.68), o + V(1.05, 0, 1.68), .07, bk, seg=10, bevel=.01, node='chest')
    tube('handle', [o + V(0, -.62, 2.08), o + V(0, -.62, 2.5), o + V(0, .62, 2.5), o + V(0, .62, 2.08)], .09, red, corner=.14, sides=10, node='chest')
    for y in (-.62, .62):
        box('foot', (.3, .26, .1), o + V(0, y, 2.14), st, bevel=.03, node='chest')


def can():
    o = spot('can')
    blue = surface('can_blue', '#1f49b8', rough=.28, edge=.8, edge_color='#9fc0ff', wear=.22, tone=.16, scratch=.35, dirt=.2)
    yellow = surface('can_yellow', '#f2b416', rough=.3, edge=.7, edge_color='#fff0a0', wear=.24, wear_color='#8a5a30', tone=.16, scratch=.35, dirt=.2)
    red = surface('can_red', '#d31d18', rough=.35, edge=.85, edge_color='#ff9a80', wear=.1, tone=.15, scratch=.15, dirt=0)
    st = steel(rust=.05, chrome=.5)
    k = dict(node='can', seg=30)
    lathe('rim_low', [(0, .0001), (0, .56), (.05, .61), (.10, .61), (.12, .58)], st, origin=o, axis=(0, 0, 1), sharp=40, **k)
    lathe('low', [(.12, .58), (.85, .58)], blue, origin=o, axis=(0, 0, 1), **k)
    lathe('mid', [(.85, .585), (1.75, .585)], yellow, origin=o, axis=(0, 0, 1), **k)
    lathe('high', [(1.75, .58), (2.45, .58)], blue, origin=o, axis=(0, 0, 1), **k)
    lathe('shoulder', [(2.45, .58), (2.48, .62), (2.55, .62), (2.60, .57), (2.78, .40), (2.84, .30), (2.88, .30), (2.92, .24), (2.92, .0001)], st, origin=o, axis=(0, 0, 1), sharp=40, **k)
    lathe('cap', [(2.86, .27), (3.12, .26), (3.18, .22), (3.34, .20), (3.38, .15), (3.38, .0001)], red, origin=o, axis=(0, 0, 1), sharp=35, node='can', seg=22)
    hull('nozzle', [o + V(x, y, z) for x, y, z in ((-.18, -.12, 3.2), (-.18, .12, 3.2), (.36, -.09, 3.22), (.36, .09, 3.22), (-.2, -.1, 3.46), (-.2, .1, 3.46), (.3, -.08, 3.42), (.3, .08, 3.42))], red, bevel=.03, node='can')
    tube('straw', [o + V(.3, 0, 3.32), o + V(1.5, .05, 3.62)], .05, red, corner=0, sides=8, node='can')


def wrench():
    """Flat on the ground, along x; its flat top is a road."""
    o = spot('wrench')
    st = steel('wrench', '#83818c', rust=.22, wear=.34, scratch=1.0, edge=1.0)
    t = .24
    jaw = lambda s: [(s * x, y) for x, y in ((3.3, .34), (3.75, .48), (4.05, .92), (4.55, 1.12), (5.2, 1.0), (5.55, .72), (5.30, .50), (4.72, .52), (4.50, .30), (4.44, 0), (4.50, -.30), (4.72, -.52), (5.30, -.50), (5.55, -.72), (5.2, -1.0), (4.55, -1.12), (4.05, -.92), (3.75, -.48), (3.3, -.34))]
    for s in (1, -1):
        pts = jaw(s)
        deck('jaw', [(o.x + x, o.y + y) for x, y in (pts if s > 0 else pts[::-1])], .02, t + .006, st, bevel=.06, seg=3, node='wrench')
    hull('handle', [o + V(x, y, z) for x in (-3.7, 3.7) for y, z in ((-.48, .02), (.48, .02), (-.48, t), (.48, t))], st, bevel=.05, seg=2, node='wrench')  # flush with the jaws: cars drive over it
    rim = surface('wrench_rim', '#6a6872', rough=.5, metal=.7, edge=1.0, edge_color='#ffffff', wear=.3, rust=.3, tone=.2)
    ring_ = [(-3.1, -.36), (3.1, -.36), (3.25, 0), (3.1, .36), (-3.1, .36), (-3.25, 0)]
    tube('groove', [o + V(x, y, t + .01) for x, y in ring_], .035, rim, corner=.1, sides=6, closed=True, node='wrench')


def screwdriver():
    """Lies on its side, the blade looks along +x."""
    o = spot('screwdriver') + V(0, 0, .46)
    red = surface('grip_red', '#c4231c', rough=.35, edge=.8, edge_color='#ff8f70', wear=.2, tone=.18, scratch=.3, dirt=.2)
    bk = dark('grip_black', '#2a2830', edge=.7, edge_color='#8f8a98', wear=.12)
    st = steel(rust=.16, chrome=.3)
    k = dict(origin=o, axis=(1, 0, 0), node='screwdriver')
    lathe('grip', [(-2.35, .0001), (-2.35, .28), (-2.24, .40), (-1.9, .46), (-1.3, .45), (-.75, .34), (-.42, .27), (-.25, .29), (-.15, .38), (0, .40), (.08, .36), (.08, .0001)], red, seg=24, sharp=45, **k)
    for i in range(6):
        a = math.pi / 3 * i
        up = V(0, math.cos(a), math.sin(a))
        tube('pad', [o + V(-2.1, 0, 0) + up * .40, o + V(-1.6, 0, 0) + up * .43, o + V(-1.2, 0, 0) + up * .40, o + V(-.8, 0, 0) + up * .32], .085, bk, corner=.2, sides=8, node='screwdriver')
    lathe('collar', [(.06, .30), (.16, .30), (.22, .22), (.34, .18), (.34, .12)], bk, seg=18, sharp=35, **k)
    lathe('shaft', [(.3, .13), (2.2, .13), (2.4, .15)], st, seg=14, **k)
    hull('blade', [o + V(x, y, z) for x, y, z in ((2.3, -.13, -.1), (2.3, .13, -.1), (2.3, -.13, .1), (2.3, .13, .1), (2.7, -.25, -.05), (2.7, .25, -.05), (2.7, -.25, .05), (2.7, .25, .05), (3.05, -.12, -.02), (3.05, .12, -.02), (3.05, -.12, .02), (3.05, .12, .02))], st, bevel=.015, node='screwdriver')


def hammer():
    """Lies on its side, the head at +x."""
    o = spot('hammer') + V(0, 0, .38)
    wood = surface('handle_wood', '#b5742f', rough=.6, edge=.8, edge_color='#ffd090', wear=.14, tone=.28, scratch=.35, dirt=.25, custom=lambda g, b: g.mix(g.mul(g.smooth(.5, .7, g.noise(3, 5, .65, vec=g.stretched(.5, 8, 8), offset=61)), .5), b, '#5a3015'))
    st = steel('hammer_head', '#5d5b66', rust=.2, wear=.34)
    bright = steel('bright', '#b4b2bc', rust=.05, wear=.1)
    tube('handle', [o + V(-2.4, 0, 0), o + V(-1.6, 0, 0), o + V(-.4, 0, 0), o + V(1.9, 0, 0)], .2, wood, corner=.3, sides=12, radii=None, node='hammer')
    lathe('butt', [(-2.5, .0001), (-2.5, .2), (-2.3, .27), (-1.7, .25), (-1.2, .19)], wood, origin=o, axis=(1, 0, 0), seg=14, node='hammer')
    m = o + V(1.75, 0, 0)
    hull('neck', [m + V(x, y, z) for x in (-.36, .36) for y in (-.45, .45) for z in (-.32, .32)], st, bevel=.07, seg=3, node='hammer')
    lathe('face', [(.38, .24), (.62, .24), (.70, .34), (1.05, .36), (1.12, .32), (1.12, .0001)], bright, origin=m, axis=(0, 1, 0), seg=20, sharp=35, node='hammer')
    hull('claw', [m + V(x, y, z) for x, y, z in ((-.3, -.4, -.28), (.3, -.4, -.28), (-.3, -.4, .28), (.3, -.4, .28), (-.2, -1.0, -.26), (.1, -1.0, -.26), (-.2, -1.0, .26), (.1, -1.0, .26), (-.5, -1.45, -.2), (-.42, -1.5, .2), (-.42, -1.5, -.2), (-.5, -1.45, .2))], st, bevel=.04, node='hammer')


def build():
    for make in (chest, can, wrench, screwdriver, hammer):
        make()
