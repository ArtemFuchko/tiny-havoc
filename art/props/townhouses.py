"""Houses that people live in, +x is the front: a cottage with a red roof, a villa with a blue one."""
from housekit import *

PICTURE, SHARP = 2560, True


def roses(o, spots, node, seed, r=.36):
    """A bush with flowers at a wall."""
    foliage(o, [(x, y, r * .8, r * (1 + .15 * math.sin(i * 2.3 + seed))) for i, (x, y) in enumerate(spots)], node, 'bush', .22, seed=seed, painted=2)
    for i, (x, y) in enumerate(spots):
        for j, (dx, dy, dz) in enumerate(((.8, -.3, .5), (.25, .35, 1))):
            d = V(dx, dy, dz).normalized()
            petals(frame(o + V(x, y, r * .8) + d * r * 1.08, d), node, FLOWERS[(i + j + seed) % 5], .11)


def cottage():
    node = 'cottage'
    o, k = spot(node), dict(node=node)
    wall, brown = plaster('cream', '#f7e4ba', .6), wood()
    footing(o, 5.0, 4.8, node)
    box('wall', (4.6, 4.4, 2.75), o + V(0, 0, 1.7), wall, bevel=.04, **k)
    hull('gable', [o + V(x, y, z) for x in (-2.3, 2.3) for y, z in ((-2.2, 3.0), (2.2, 3.0), (0, 5.2))], wall, bevel=.02, **k)
    quoins(o, 2.3, 2.2, .42, 3.0, node)
    gable(o, -2.75, 2.85, 2.2, 3.05, 2.2, node, '#dc3a28')
    # Timber in the gable
    beam('beam', o + V(2.36, -2.30, 3.06), o + V(2.36, 2.30, 3.06), .22, .24, brown, bevel=.04, **k)
    for s in (-1, 1):
        beam('brace', o + V(2.34, s * 1.55, 3.12), o + V(2.34, s * .72, 4.30), .16, .16, brown, bevel=.03, **k)
    door(o, (2.3, -1.05, .42), 1.0, 1.9, node, '#2f9060')
    pane(o, (2.3, .98, 1.25), 1.1, 1.1, node, flowers=True)
    pane(o, (2.3, 0, 3.45), .72, .74, node)
    for s in (-1, 1):
        for x in (-1.08, 1.02):
            pane(o, (x, s * 2.2, 1.3), .72, 1.05, node, turn=s * 90, shutters='#3f8fd8')
    pane(o, (-2.3, 0, 1.3), 1.0, 1.05, node, turn=180)
    chimney(o, (-1.1, 1.1, 3.9), node)
    roses(o, ((2.85, 1.75), (2.95, 2.35), (2.45, 2.75)), node, 1)
    roses(o, ((2.80, -2.30), (2.40, -2.75)), node, 3)


def villa():
    node = 'villa'
    o, k = spot(node), dict(node=node)
    wall, brown, light = plaster('sand', '#f2c983', .55, offset=11), wood(), white()
    footing(o, 4.6, 6.0, node, seed=4)
    box('wall', (4.2, 5.6, 2.75), o + V(0, 0, 1.7), wall, bevel=.04, **k)
    hull('gable', [o + V(x, y, z) for y in (-2.8, 2.8) for x, z in ((-2.1, 3.0), (2.1, 3.0), (0, 4.95))], wall, bevel=.02, **k)
    quoins(o, 2.1, 2.8, .42, 3.0, node, mat=stone('villa_stone', '#d8cbb4'))
    gable(o, -3.25, 3.25, 2.1, 3.05, 1.95, node, '#2f6cd4', turn=90, seed=5)
    for s in (-1, 1):
        beam('beam', o + V(-2.2, s * 2.86, 3.06), o + V(2.2, s * 2.86, 3.06), .22, .24, brown, bevel=.04, **k)
        pane(o, (0, s * 2.8, 3.42), .70, .70, node, turn=s * 90)
        pane(o, (0, s * 2.8, 1.25), 1.15, 1.15, node, turn=s * 90, shutters='#c8472c')
        pane(o, (2.1, s * 1.92, 1.25), 1.0, 1.15, node, flowers=True, seed=3 + s)
    # A window in the roof
    hull('dormer', [o + V(x, y, z) for x in (.5, 2.36) for y, z in ((-.95, 3.1), (.95, 3.1), (.95, 3.85), (-.95, 3.85), (0, 4.72))], wall, bevel=.03, **k)
    gable(o + V(1.55, 0, 0), -1.0, 1.08, .95, 3.86, .88, node, '#2f6cd4', over=.28, seed=8)
    pane(o, (2.36, 0, 3.32), .80, .78, node)
    # The porch: two columns, a rail, a small roof of boards
    door(o, (2.1, 0, .42), 1.05, 1.95, node, '#d04a2c', lamp_=False)
    box('landing', (1.5, 2.7, .34), o + V(2.85, 0, .16), stone(), bevel=.05, detail=.8, **k)
    for s in (-1, 1):
        lathe('column', [(0, .0001), (0, .22), (.14, .22), (.18, .14), (2.12, .115), (2.18, .20), (2.32, .20), (2.32, .0001)], light, origin=o + V(3.32, s * 1.12, .32), axis=(0, 0, 1), seg=12, sharp=35, **k)
        beam('rail', o + V(2.15, s * 1.14, 1.12), o + V(3.32, s * 1.14, 1.12), .12, .14, light, bevel=.03, **k)
        for i in range(3):
            box('picket', (.10, .08, .74), o + V(2.40 + i * .30, s * 1.14, .70), light, bevel=.02, seg=1, **k)
    beam('header', o + V(3.32, -1.42, 2.72), o + V(3.32, 1.42, 2.72), .20, .24, brown, bevel=.04, **k)
    for i in range(7):
        y = -1.32 + i * .44
        beam('board', o + V(2.08, y, 3.08), o + V(3.66, y, 2.84 + .02 * (i % 2)), .42, .11, brown, bevel=.03, detail=.9, **k)
    lantern(o, (3.52, 0, 2.18), node, .9)
    roses(o, ((2.65, -2.35), (2.75, -2.95), (2.25, -3.2)), node, 2)
    roses(o, ((2.65, 2.35), (2.60, 2.95)), node, 6)


def build():
    cottage()
    villa()
