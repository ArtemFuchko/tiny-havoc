"""Smaller things of the car repair shop out of doors: an old truck with a ramp, heaps of tyres, tool boxes, fences. +x is the front."""
from garagekit import *
from ownthings1 import dockwood
from towngreen import cup
from yardbig import warnblock

PICTURE = 1536


def oldtruck():
    """The front of an old truck, boards lie on it. 6 along x."""
    o = spot('oldtruck')
    red = surface('truck_red', '#c8332a', rough=.4, metal=.15, edge=.9, edge_color='#ffb8a0', wear=.5, tone=.2, scratch=.5, dirt=.35, custom=lambda g, b: g.mix(g.mul(g.smooth(.58, .68, g.noise(1.6, 5, .62, offset=6)), .8), b, '#8a4a26'))
    silver, glass_, wood = steel('truck_silver', '#b8b4ac', rust=.3, wear=.3), surface('truck_glass', '#4a5a70', rough=.15, edge=.4, wear=0, scratch=.1, dirt=.1, tone=.3), dockwood()
    k = dict(node='oldtruck')
    box('hood', (2.0, 2.3, 1.1), o + V(2.0, 0, 1.45), red, bevel=.28, seg=4, taper=(.94, .90), **k)
    for s in (-1, 1):
        box('fender', (2.1, .75, 1.0), o + V(1.9, s * 1.35, 1.0), red, bevel=.30, seg=4, **k)
        cyl('eye', o + V(2.85, s * 1.30, 1.25), o + V(3.05, s * 1.30, 1.25), .30, silver, seg=18, bevel=.03, **k)
        lamp('light', [o + V(3.06, s * 1.30 + math.cos(math.tau * i / 14) * .22, 1.25 + math.sin(math.tau * i / 14) * .22) for i in range(14)], '#fff8d8', '#ffd890', out=(1, 0, 0), inset=.6, node='oldtruck')
        ring('wheel', o + V(1.9, s * 1.42, .60), (0, 1, 0), .44, .22, rubber('tyre', '#2e2c36'), seg=20, sides=10, **k)
        box('mirror', (.12, .26, .36), o + V(.95, s * 1.62, 2.5), red, bevel=.05, **k)
        beam('arm', o + V(.8, s * 1.15, 2.4), o + V(.95, s * 1.55, 2.45), .05, .05, silver, bevel=.01, **k)
    for i in range(6):
        box('grille', (.10, 1.5, .10), o + V(3.02, 0, .95 + i * .17), silver, bevel=.03, **k)
    box('mouth', (.06, 1.6, 1.1), o + V(2.97, 0, 1.38), dark('truck_dark', '#2a2630'), bevel=.02, **k)
    box('bumper', (.34, 3.4, .42), o + V(3.05, 0, .52), silver, bevel=.10, seg=3, **k)
    box('cab', (1.7, 2.5, 1.5), o + V(.3, 0, 2.2), red, bevel=.24, seg=4, taper=(.80, .88), **k)
    hull('pane', [o + V(x, y, z) for x, z, w in ((1.10, 2.10, 1.0), (.92, 2.72, .88), (1.14, 2.10, 1.0), (.96, 2.72, .88)) for y in (-w, w)], glass_, bevel=.01, **k)
    for s in (-1, 1):
        box('side', (.9, .06, .60), o + V(.25, s * 1.17, 2.45), glass_, rot=(s * -5, 0, 0), bevel=.02, **k)
    # The ramp of boards rises from the back over the cab.
    a, b = o + V(-4.3, 0, .35), o + V(1.0, 0, 3.15)
    d = (b - a).normalized()
    up = V(-d.z, 0, d.x)
    n = 11
    for i in range(n):
        p = a + (b - a) * ((i + .5) / n)
        box('board', ((b - a).length / n - .05, 3.3, .18), p + up * .02, wood, rot=(0, -math.degrees(math.atan2(d.z, d.x)), .8 * math.sin(i * 2.3)), bevel=.04, **k)
    for s in (-1, 1):
        beam('rail', a + V(0, s * 1.35, 0) - up * .20, b + V(0, s * 1.35, 0) - up * .20, .24, .26, wood, bevel=.03, **k)
        for x, x2 in ((-1.0, -1.0), (-2.4, -2.4), (-.7, -2.1)):
            z = .35 + (x2 + 4.3) / 5.3 * 2.8 - .25
            beam('leg', o + V(x, s * 1.40, 0), o + V(x2, s * 1.35, z), .22, .22, wood, bevel=.03, **k)
        box('stone', (.7, .8, .5), o + V(-1.0, s * 1.5, .24), surface('stone', '#8f8a94'), bevel=.12, seg=3, **k)
        tuft(o + V(-1.9, s * 1.8, 0), 'oldtruck', .5, s)


def tyreheap():
    """Stacks of tyres beside drums."""
    o = spot('tyreheap')
    for x, y, n, r in ((0, -1.0, 5, .82), (.4, .55, 3, .82), (-1.2, .1, 2, .80)):
        for i in range(n):
            ring('tyre', o + V(x + .06 * math.sin(i * 2.4 + x), y + .06 * math.cos(i * 1.7), .28 + i * .52), (0, 0, 1), r * .70, r * .33, rubber('tyre', '#2e2c36'), seg=22, sides=10, node='tyreheap')
    ring('tyre', o + V(1.55, .2, .80), V(.92, .2, .30), .56, .27, rubber('tyre', '#2e2c36'), seg=22, sides=10, node='tyreheap')
    ring('rim', o + V(1.55, .2, .80), V(.92, .2, .30), .34, .05, steel('rim', '#8d8b98', rust=.2), seg=18, sides=6, node='tyreheap')
    for x, y, c, h in ((-.2, 2.1, '#d8271f', 1.9), (.9, 1.9, '#2a62c0', 1.5), (.4, 3.1, '#d8271f', 1.5)):
        barrel(o + V(x, y, 0), 'tyreheap', c, .58, h)
    tuft(o + V(1.4, -1.2, 0), 'tyreheap', .5, 1)
    tuft(o + V(1.3, 2.9, 0), 'tyreheap', .5, 4)


def toolboxes():
    """Two red boxes, one is open and full of wrenches."""
    o = spot('toolboxes')
    red, silver, dark_ = surface('chest_red', '#d8261e', rough=.35, metal=.2, edge=.8, edge_color='#ffb8a8', wear=.25, tone=.14, scratch=.4, dirt=.2), steel('own_steel2', '#c8ccd8', rust=.05, wear=.1), dark('truck_dark', '#2a2630')
    k = dict(node='toolboxes')
    for y, turn in ((-1.0, 8), (1.15, -10)):
        m = place(o + V(0 if y < 0 else -.4, y, 0), (0, 0, turn))
        box('box', (1.5, 1.9, 1.35), m @ V(0, 0, .70), red, rot=(0, 0, turn), bevel=.05, **k)
        for sx in (-1, 1):
            for sy in (-1, 1):
                for z in (.16, 1.24):
                    box('corner', (.34, .34, .34), m @ V(sx * .64, sy * .84, z), silver, rot=(0, 0, turn), bevel=.05, **k)
        tube('grip', [m @ V(.78, -.32, .85), m @ V(.92, -.32, .70), m @ V(.92, .32, .70), m @ V(.78, .32, .85)], .05, silver, corner=.06, sides=7, **k)
        box('lock', (.10, .30, .24), m @ V(.76, 0, 1.12), silver, rot=(0, 0, turn), bevel=.03, **k)
        if y > 0:
            box('lid', (1.55, 1.95, .30), m @ V(0, 0, 1.52), red, rot=(0, 0, turn), bevel=.07, **k)
        else:
            box('inside', (1.3, 1.7, .10), m @ V(0, 0, 1.36), dark_, rot=(0, 0, turn), bevel=0, **k)
            box('lid', (.30, 1.95, 1.4), m @ V(-.90, 0, 2.0), red, rot=(0, -14, turn), bevel=.07, **k)
            for i in range(5):
                t = -.62 + i * .31
                beam('tool', m @ V(-.2 + .2 * math.sin(i * 3), t, 1.40), m @ V(.1, t + .1, 1.95 + .2 * math.sin(i * 2)), .10, .06, silver, bevel=.015, **k)
                ring('eye', m @ V(.1, t + .1, 2.02 + .2 * math.sin(i * 2)), (1, 0, 0), .10, .045, silver, seg=12, sides=6, **k)
    tuft(o + V(1.0, 1.9, 0), 'toolboxes', .4, 2)


def plankfence():
    """Uneven boards, 5 along y."""
    o = spot('plankfence')
    wood = dockwood()
    for i in range(9):
        h = 1.9 + .35 * math.sin(i * 2.7) + .1 * (i % 2)
        y = -2.2 + i * .55
        hull('board', [o + V(x, y + dy, z) for x in (-.07, .07) for dy, z in ((-.23, 0), (.23, 0), (-.23, h - .16), (.23, h - .16), (-.08, h), (.12, h - .02))], wood, bevel=.025, node='plankfence')
    for z in (.6, 1.45):
        box('rail', (.12, 5.0, .22), o + V(-.12, 0, z), wood, rot=(1.2 if z > 1 else -1, 0, 0), bevel=.03, node='plankfence')
    tuft(o + V(.25, -1.4, 0), 'plankfence', .5, 1)
    tuft(o + V(.3, 1.1, 0), 'plankfence', .6, 3)


def yardblock():
    """Concrete with warning stripes and a tyre on it."""
    o = spot('yardblock')
    warnblock(o, (1.5, 2.6, 1.2), 'yardblock')
    for i in range(2):
        ring('tyre', o + V(.05, -.55, 1.42 + i * .46), (0, 0, 1), .52, .25, rubber('tyre', '#2e2c36'), seg=20, sides=10, node='yardblock')
    ring('tyre', o + V(.92, .8, .74), V(.95, .1, .25), .50, .24, rubber('tyre', '#2e2c36'), seg=20, sides=10, node='yardblock')
    tuft(o + V(.95, -.8, 0), 'yardblock', .4, 2)


def woodcrates():
    """Three crates in a heap."""
    o = spot('woodcrates')
    wood = dockwood()
    for x, y, z, s, t in ((0, -.8, 0, 1.5, 4), (-.2, .85, 0, 1.45, -7), (-.1, 0, 1.5, 1.3, 14)):
        m = place(o + V(x, y, z + s / 2), (0, 0, t))
        box('crate', (s * .96,) * 3, m @ V(0, 0, 0), wood, rot=(0, 0, t), bevel=.02, node='woodcrates')
        for u in (-1, 1):
            for v in (-1, 1):
                for size, at in (((s * .13, s * .13, s * 1.04), (u * s * .46, v * s * .46, 0)), ((s * 1.04, s * .13, s * .13), (0, u * s * .46, v * s * .46)), ((s * .13, s * 1.04, s * .13), (u * s * .46, 0, v * s * .46))):
                    box('edge', size, m @ V(*at), wood, rot=(0, 0, t), bevel=.02, node='woodcrates')
        beam('slat', m @ V(s * .49, -s * .4, -s * .4), m @ V(s * .49, s * .4, s * .4), s * .12, s * .06, wood, up=(1, 0, 0), bevel=.015, node='woodcrates')


def yardcup():
    """The cup for every medal of the yard, for the square of the town."""
    o = spot('cup_yard')
    cup(o, (0, 0, 0), 1.15, 'cup_yard', '')
    ring('tyre', o + V(0, 0, 2.5), (0, 0, 1), .70, .22, rubber('tyre', '#2e2c36'), seg=26, sides=10, node='cup_yard')


def build():
    for make in (oldtruck, tyreheap, toolboxes, plankfence, yardblock, woodcrates, yardcup):
        make()
