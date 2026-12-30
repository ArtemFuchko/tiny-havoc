"""Houses of the jungle town: a round hut under a cone of straw, a house on stilts over the grass. +x is the front, light in their windows."""
from housekit import lantern
from junglebig import planks, skirt, thatch
from junglegarden import ORANGE, PINK
from junglekit import *

PICTURE, SHARP = 2560, True


def opening(m, w, h, node, turn, glow=True, round_=.0):
    """A window or a door in a frame of bamboo; light comes out of it. `m` looks along +x."""
    corners = [(-w / 2, 0), (w / 2, 0), (w / 2, h * .8), (w / 4, h), (-w / 4, h), (-w / 2, h * .8)]
    if glow:
        lamp('light', [m @ V(.02, y, z) for y, z in corners], '#fff2b8', '#ffb84a', out=m.to_3x3() @ V(1, 0, 0), inset=.5, node=node)
    else:
        hull('dark', [m @ V(x, y, z) for x in (-.05, .03) for y, z in corners], black('hut_inside', '#2a180e'), bevel=.01, node=node)
    ring_ = [m @ V(.05, y, z) for y, z in corners]
    for a, b in zip(ring_, ring_[1:] + ring_[:1]):
        cyl('frame', a, b, .075, bamboo_mat(), seg=8, bevel=.01, node=node)


def round_hut():
    """4.6 across, 5.4 high."""
    n = 'hut'
    o, k = spot(n), dict(node='hut')
    lathe('floor', [(0, .0001), (0, 2.5), (.22, 2.55), (.30, 2.42), (.30, .0001)], planks(), origin=o, axis=(0, 0, 1), seg=22, sharp=35, **k)
    clay = surface('hut_clay', '#f0c88a', rough=.95, edge=.5, edge_color='#fff0cc', wear=0, scratch=.2, dirt=.2, tone=.26, shadow='#9a5a2a', wheel=True, ink=.04,
                   custom=lambda g, b: g.mix(g.mul(g.smooth(.52, .60, g.noise(.9, 5, .62, offset=3)), .5), b, '#e0a85e'))
    lathe('wall', [(.25, 2.12), (2.75, 1.98), (2.76, .0001)], clay, origin=o, axis=(0, 0, 1), seg=26, sharp=60, **k)
    for i in range(9):
        a = math.tau * (i + .5) / 9
        d = V(math.cos(a), math.sin(a), 0)
        cane(o + d * 2.14 + V(0, 0, .2), o + d * 2.02 + V(0, 0, 2.8), .13, n, step=.9, cap=False)
    for z, r in ((1.0, 2.12), (2.55, 2.06)):
        ring('band', o + V(0, 0, z), (0, 0, 1), r, .07, twine(), seg=30, sides=7, arc=(20, 340) if z < 2 else (0, 360), **k)
    opening(place(o + V(2.08, 0, .30)), 1.15, 1.95, n, 0, glow=False)
    for a in (62, -62, 150, -150):
        opening(place(o + V(math.cos(math.radians(a)) * 2.06, math.sin(math.radians(a)) * 2.06, 1.15), (0, 0, a)), .85, .95, n, a)
    skirt(o, 3.75, 1.15, 3.05, 1.45, n, 24, 3)
    skirt(o, 4.70, .45, 2.05, 1.40, n, 18, 4)
    skirt(o, 5.35, .08, 1.05, 1.05, n, 12, 5)
    lathe('knot', [(-.05, .18), (.16, .20), (.34, .10), (.62, .0001)], thatch(), origin=o + V(0, 0, 5.28), axis=(0, 0, 1), seg=10, sharp=40, **k)
    lashing(o + V(0, 0, 5.36), (0, 0, 1), .18, n, 2, .045)
    for i, a in enumerate((28, -30, 100, -110, 180)):
        d = V(math.cos(math.radians(a)), math.sin(math.radians(a)), 0)
        rosette(o + d * 2.65, .85, n, 7, seed=i, turn=i)
        if i < 2:
            hibiscus(frame(o + d * 2.75 + V(0, 0, .75), d + V(0, 0, .5)), .42, n, *(PINK, ORANGE)[i])
    box('step', (.55, 1.4, .16), o + V(2.65, 0, .08), planks(), bevel=.04, **k)


def stilts():
    """4.4 by 4.6, its floor 1.3 m over the grass, a ladder in front."""
    n = 'stilthouse'
    o, k, wood = spot(n), dict(node='stilthouse'), planks()
    for x in (-1.9, 1.9):
        for y in (-1.9, 0, 1.9):
            cane(o + V(x, y, -.1), o + V(x, y, 1.35), .17, n, step=.6, cap=False)
    for i in range(9):
        box('board', (4.5, .50, .15), o + V(0, -2.12 + i * .53, 1.38 + .012 * (i % 2)), wood, bevel=.035, **k)
    box('inside', (2.7, 3.3, 2.1), o + V(-.55, 0, 2.45), surface('hut_inside2', '#8a5a24', rough=.9, tone=.2, wear=0), bevel=.02, **k)
    for side in range(4):
        m = place(o + V(-.55, 0, 0), (0, 0, side * 90))
        deep, wide = (1.35, 1.65) if side % 2 == 0 else (1.65, 1.35)
        count = round(wide * 2 / .44)
        for i in range(count):
            y = (i + .5) / count * 2 * wide - wide
            if side == 0 and -1.05 < y < .05:
                continue  # the door
            p = m @ V(deep + .02, y, 1.45)
            cane(p, p + V(0, 0, 2.1), .22, n, step=.85 + .2 * (i % 2), cap=False)
    opening(place(o + V(.90, -.5, 1.48)), 1.0, 1.7, n, 0, glow=False)
    opening(place(o + V(1.06, .85, 2.05)), .75, .85, n, 0)
    for s in (-1, 1):
        opening(place(o + V(-.55, s * 1.90, 2.0), (0, 0, s * 90)), 1.0, .95, n, 0)
    # A roof of two slopes: rows of straw
    rnd = random.Random(6)
    for s in (-1, 1):
        for row in range(3):
            for i in range(9):
                x = -2.85 + 5.4 * (i + .5) / 9
                y0, z0 = 1.95 - row * .85, 3.55 + row * .74
                lift = .05 * (i % 2) + .06 * row
                w, long = .36, 1.25 * rnd.uniform(.94, 1.08)
                a, b = o + V(x, s * (y0 + .05), z0 + .35 + lift), o + V(x + rnd.uniform(-.05, .05), s * (y0 + long * .72), z0 + .35 - long * .62 + lift)
                plate('straw', [a - V(w, 0, 0), a + V(w, 0, 0), b + V(w, 0, 0), b - V(0, 0, .07), b - V(w, 0, 0)], thatch(), thick=.10, bevel=.02, direction=(0, s * .65, .8), node=n)
    cane(o + V(-2.95, 0, 5.62), o + V(2.65, 0, 5.62), .17, n)
    for x in (-2.6, 2.3):
        for s in (-1, 1):
            cane(o + V(x, s * .25, 5.95), o + V(x, s * 2.2, 3.72), .09, n)
        lashing(o + V(x, 0, 5.62), (1, 0, 0), .20, n, 3, .045)
    hull('gable', [o + V(x, y, z) for x in (.88, .98) for y, z in ((-1.65, 3.55), (1.65, 3.55), (0, 5.25))], wood, bevel=.04, **k)
    hull('gable', [o + V(x, y, z) for x in (-1.98, -1.88) for y, z in ((-1.65, 3.55), (1.65, 3.55), (0, 5.25))], wood, bevel=.04, **k)
    for y in (-2.05, 2.05):  # a rail around the porch
        cane(o + V(2.05, y, 1.4), o + V(2.05, y, 2.25), .10, n)
        cane(o + V(1.0, y, 2.10), o + V(2.15, y, 2.10), .07, n)
    cane(o + V(2.05, .25, 2.10), o + V(2.05, 2.1, 2.10), .07, n)
    cane(o + V(2.05, .25, 1.4), o + V(2.05, .25, 2.25), .10, n)
    for s in (-1, 1):  # the ladder
        cane(o + V(3.0, -.5 + s * .42, 0), o + V(2.2, -.5 + s * .42, 1.75), .08, n)
    for i in range(4):
        t = (i + .8) / 5
        cane(o + V(3.0 - .8 * t, -1.02, 1.75 * t), o + V(3.0 - .8 * t, .02, 1.75 * t), .055, n)
    lantern(frame(o + V(1.05, .22, 3.3), (1, 0, 0)), (0, 0, 0), n, 1.1)
    for i, (x, y) in enumerate(((2.5, 1.3), (-2.4, 1.7), (-2.3, -1.8), (.6, 2.5), (.4, -2.6))):
        rosette(o + V(x, y, 0), .9, n, 7, seed=i + 9, turn=i)
    hibiscus(frame(o + V(2.62, 1.35, .85), (1, .2, .5)), .44, n, *PINK)


def build():
    round_hut()
    stilts()
