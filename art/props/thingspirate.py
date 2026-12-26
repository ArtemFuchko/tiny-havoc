"""Things that only the garage of the Pirate can have. +x is the front."""
import paint
from thingkit import *
from garagepirate import shoe, wheel_

PICTURE, SHARP = 2048, True
paint.LINES = .05


def water_(name='pool_water'):
    return surface(name, '#3fa4ea', rough=.08, edge=.2, edge_color='#ffffff', wear=0, scratch=0, dirt=0, tone=.2, wheel=True, custom=lambda g, b: g.mix(g.mul(g.inv(g.smooth(.03, .10, g.voronoi(1.3, feature='DISTANCE_TO_EDGE'))), .55), b, '#c8f0ff'))


def pool():
    """Port in a bowl: a tub of water, a small pier, a fishing net."""
    o = spot('p_pool')
    blue = surface('tub', '#2f7fd0', rough=.35, edge=.8, edge_color='#c0e8ff', wear=.15, tone=.14, scratch=.35, dirt=.15)
    k = dict(node='p_pool')
    lathe('tub', [(0, .0001), (0, 2.1), (.1, 2.2), (1.1, 2.35), (1.22, 2.5), (1.32, 2.45), (1.32, 2.2), (.95, 2.12), (.9, .0001)], blue, origin=o, axis=(0, 0, 1), seg=36, sharp=35, **k)
    lathe('water', [(.95, .0001), (.95, 2.19), (1.05, 2.18), (1.05, .0001)], water_(), origin=o, axis=(0, 0, 1), seg=36, **k)
    wood = dockwood()
    for i in range(6):
        box('board', (.40, 1.6, .12), o + V(2.9 - i * .43, .3, 1.48), wood, bevel=.03, **k)
    for x in (.8, 2.95):
        for y in (-.45, 1.05):
            cyl('pile', o + V(x, y, 0 if x > 2 else .8), o + V(x, y, 1.95), .14, wood, seg=10, **k)
    ladder = bright()
    for y in (-1.5, -1.0):
        tube('rail', [o + V(-1.75, y, 1.2), o + V(-1.95, y, 1.95), o + V(-2.35, y, 1.85), o + V(-2.6, y, 0)], .05, ladder, corner=.2, sides=8, **k)
    for i in range(3):
        cyl('rung', o + V(-2.42 - i * .06, -1.5, 1.2 - i * .4), o + V(-2.42 - i * .06, -1.0, 1.2 - i * .4), .04, ladder, seg=8, **k)
    for i, (x, y, c) in enumerate(((-.6, .6, '#ff8a1c'), (.2, -.9, '#ffd23a'), (-.9, -.6, '#ff5a3a'))):
        m = place(o + V(x, y, 1.12), (0, 0, i * 70))
        mat = surface('fish' + c, c, rough=.3, edge=.6, wear=0, scratch=0, dirt=0, tone=.16)
        ball('fish', m @ V(0, 0, 0), .24, mat, (1.5, .6, .8), rot=(0, 0, i * 70), seg=(14, 10), **k)
        hull('tail', [m @ V(a, b, z) for a, b, z in ((-.3, 0, 0), (-.62, .02, .20), (-.62, -.02, -.12), (-.55, 0, .02))], mat, bevel=.02, **k)


def lighthouse():
    o = spot('p_light')
    tower = surface('light_tower', '#e0302a', rough=.6, edge=.7, edge_color='#ffffff', wear=.05, tone=.14, scratch=.15, dirt=.15, custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.split(g.pos)[2], .52)), .5), b, '#f8f2ea'))
    stone, iron = rock(), dark('own_dark', '#3a3742')
    k = dict(node='p_light')
    lathe('tower', [(.3, .0001), (.3, 1.05), (.5, 1.0), (3.9, .66), (3.9, .0001)], tower, origin=o, axis=(0, 0, 1), seg=24, sharp=35, **k)
    lathe('walk', [(3.9, .0001), (3.9, .95), (4.05, 1.0), (4.08, .0001)], iron, origin=o, axis=(0, 0, 1), seg=24, sharp=30, **k)
    for z, a in ((1.75, 0), (2.85, 50), (2.2, -75)):
        r = 1.02 - (z - .5) * .1
        d = V(math.cos(math.radians(a)), math.sin(math.radians(a)), 0)
        m = frame(o + d * (r - .05) + V(0, 0, z), d)
        flat_shape('window_rim', [(-.19, -.26), (.19, -.26), (.19, .14), (0, .32), (-.19, .14)], m, bright(), 0, .12, bevel=.025, detail=1.3, **k)
        flat_shape('window', [(-.11, -.18), (.11, -.18), (.11, .10), (0, .20), (-.11, .10)], m, surface('light_glass', '#3f9fe6', rough=.15, wear=0, scratch=0, dirt=0, tone=.2, wheel=True, ink=.04), .10, .14, bevel=0, detail=1.3, **k)
    ring('rail', o + V(0, 0, 4.42), (0, 0, 1), .92, .035, iron, seg=26, sides=6, **k)
    for i in range(10):
        a = math.tau * i / 10
        cyl('baluster', o + V(math.cos(a) * .92, math.sin(a) * .92, 4.05), o + V(math.cos(a) * .92, math.sin(a) * .92, 4.42), .028, iron, seg=6, bevel=0, **k)
    glow_ball(o + V(0, 0, 4.5), .42, '#fff4b0', 'p_light', rim='#ffc23a', n=14, rows=8)
    for i in range(6):
        a = math.tau * i / 6
        cyl('rib', o + V(math.cos(a) * .58, math.sin(a) * .58, 4.05), o + V(math.cos(a) * .58, math.sin(a) * .58, 5.0), .05, iron, seg=6, bevel=0, **k)
    lathe('roof', [(4.95, .0001), (4.95, .85), (5.05, .88), (5.7, .16), (5.95, .05), (5.96, .0001)], surface('light_roof', '#a83a24', rough=.6, edge=.7, wear=0, tone=.2), origin=o, axis=(0, 0, 1), seg=20, sharp=30, **k)
    hull('door', [o + V(1.03 - z * .1, y, .35 + z) for y, z in ((-.28, 0), (.28, 0), (.28, .75), (0, 1.0), (-.28, .75))] + [o + V(.8, y, .35 + z) for y, z in ((-.28, 0), (.28, 0), (.28, .75), (0, 1.0), (-.28, .75))], dockwood(), bevel=.03, **k)
    for i in range(11):
        a = math.tau * i / 11
        r = 1.25 + .15 * math.sin(i * 2.7)
        boulder(o + V(math.cos(a) * r, math.sin(a) * r, .20), .40 + .11 * math.sin(i * 1.9), 'p_light', i)


def chest_():
    o = spot('p_chest')
    wood, iron, coin = surface('chest_wood', '#8a4a20', rough=.75, edge=.9, edge_color='#ffd8a0', wear=.05, tone=.3, scratch=.4, dirt=.2, wheel=True), gold('chest_gold', '#d8a032'), surface('coin_gold', '#ffd030', rough=.25, metal=.1, ink=.03, wheel=True, edge=.8, edge_color='#fff8c8', wear=0, tone=.16, scratch=.1, dirt=0)
    k = dict(node='p_chest')
    for i in range(3):
        box('body', (1.1 + .02 * (i % 2), 1.8, .28), o + V(0, 0, .17 + i * .29), wood, bevel=.03, **k)
    for x in (-.55, .55):
        for y in (-.90, .90):
            box('corner', (.17, .17, .94), o + V(x, y, .48), iron, bevel=.035, detail=1.2, **k)
            heads(place(o + V(x, y, 0), (0, 0, 0 if x > 0 else 180)), [(.09, 0, z) for z in (.16, .82)], 'p_chest', .04)
    m = place(o + V(-.52, 0, .92), (0, -62, 0))
    prof = [(math.cos(t) * .55 + .55, math.sin(t) * .5) for t in (math.pi * i / 12 for i in range(13))]
    loft('lid', [[m @ V(x, y, z) for x, z in prof] for y in (-.9, .9)], wood, bevel=.03, sharp=40, **k)
    for y in (-.72, 0, .72):
        box('band', (1.18, .16, .96), o + V(0, y, .47), iron, bevel=.03, **k)
        loft('band', [[m @ V(.55 + (x - .55) * 1.05, y + d, z * 1.05) for x, z in prof] for d in (-.08, .08)], iron, bevel=.02, sharp=40, **k)
    box('lock', (.12, .34, .36), o + V(.60, 0, .72), iron, bevel=.05, **k)
    for i in range(46):
        a, r = i * 2.4, .72 * math.sqrt(i / 46)
        cyl('coin', o + V(math.cos(a) * r * .60, math.sin(a) * r * 1.05, 1.22 - r * r * .55), o + V(math.cos(a) * r * .60 + .02 * math.sin(i), math.sin(a) * r * 1.05 + .02, 1.27 - r * r * .55), .14, coin, seg=12, bevel=.012, **k)
    for i in range(9):
        cyl('coin', o + V(.85 + .18 * (i % 3), -.9 + i * .22, .0), o + V(.85 + .18 * (i % 3), -.9 + i * .22, .05), .14, coin, seg=12, bevel=.012, **k)


def pier():
    """Landing stage over a puddle, 3.6 long."""
    o = spot('p_pier')
    wood, rope = dockwood(), twine()
    k = dict(node='p_pier')
    deck('water', [(o.x + math.cos(t) * (1.5 + .14 * math.sin(3 * t)), o.y + math.sin(t) * (2.1 + .16 * math.sin(4 * t + 1))) for t in (math.tau * i / 32 for i in range(32))], 0, .05, water_(), bevel=.01, **k)
    for i in range(9):
        box('board', (1.5, .37, .12), o + V(.0, -1.6 + i * .4, .85), wood, rot=(0, 0, 2 * math.sin(i * 2.1)), bevel=.03, **k)
    for x in (-.7, .7):
        for y in (-1.7, 0, 1.7):
            cyl('pile', o + V(x, y, 0), o + V(x, y, 1.6), .13, wood, seg=10, **k)
        for a, b in ((-1.7, 0), (0, 1.7)):
            tube('rope', [o + V(x, a, 1.45), o + V(x, a + .55, 1.22), o + V(x, b - .55, 1.22), o + V(x, b, 1.45)], .045, rope, corner=.3, sides=6, **k)
    ringred = surface('lifebuoy', '#e8302a', rough=.4, edge=.6, wear=0, tone=.12, scratch=.1, dirt=.08, custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.math('ARCTAN2', g.sub(g.split(g.pos)[2], .55), g.sub(g.split(g.pos)[1], o.y)), 4 / math.tau)), .5), b, '#fbf6ee'))
    ring('buoy', o + V(.90, 0, .55), (1, 0, 0), .34, .12, ringred, seg=26, sides=10, **k)


def cannon():
    o = spot('p_cannon')
    iron, wood = dark('cannon_iron', '#3f3d4a', edge=.8, edge_color='#b4b2c8'), surface('chest_wood', '#8a4a20', rough=.75, edge=.9, edge_color='#ffd8a0', wear=.05, tone=.3, scratch=.4, dirt=.2, wheel=True)
    k = dict(node='p_cannon')
    d = V(1, 0, .28).normalized()
    p = o + V(-.75, 0, 1.0)
    lathe('barrel', [(-.25, .0001), (-.22, .14), (-.05, .18), (0, .36), (.18, .38), (.3, .34), (.9, .32), (.95, .37), (1.05, .37), (1.1, .30), (1.85, .27), (1.92, .36), (2.1, .38), (2.15, .33), (2.15, .22), (1.2, .20), (1.2, .0001)], iron, origin=p, axis=d, seg=24, sharp=35, **k)
    for s in (-1, 1):
        hull('cheek', [o + V(x, s * y, z) for y in (.42, .56) for x, z in ((-1.05, .25), (.75, .25), (.75, .62), (.35, 1.12), (-.35, .95), (-1.05, .55))], wood, bevel=.04, **k)
        for x in (-.75, .5):
            cyl('wheel', o + V(x, s * .60, .30), o + V(x, s * .78, .30), .32, wood, seg=20, bevel=.03, **k)
            cyl('hub', o + V(x, s * .76, .30), o + V(x, s * .86, .30), .10, iron, seg=12, **k)
            ring('rim', o + V(x, s * .69, .30), (0, 1, 0), .315, .05, iron, seg=22, sides=6, **k)
            bolts('bolt', [(o + V(x + math.cos(t) * .21, s * .785, .30 + math.sin(t) * .21), (0, s, 0)) for t in (math.tau * i / 5 for i in range(5))], .035, bolt_mat(), detail=1.4, **k)
    cyl('axle', o + V(.2, -.5, .95), o + V(.2, .5, .95), .12, iron, seg=12, **k)
    for x, y, z in ((1.0, .95, .22), (1.42, 1.05, .22), (1.2, 1.32, .22), (1.2, 1.1, .56)):
        ball('shot', o + V(x, y, z), .23, iron, seg=(14, 10), **k)


def anchorsail():
    o = spot('p_sail')
    wood = dockwood()
    def look(g, base):
        y, z = g.sub(g.split(g.pos)[1], o.y), g.sub(g.split(g.pos)[2], 2.35)
        r = g.math('SQRT', g.add(g.pow(y, 2), g.pow(z, 2)))
        ink_ = g.mul(g.inv(g.smooth(.055, .065, g.abs(y))), g.mul(g.smooth(-.62, -.61, z), g.inv(g.smooth(.42, .43, z))))
        top = g.sub(z, .54)
        ring_ = g.abs(g.sub(g.math('SQRT', g.add(g.pow(y, 2), g.pow(top, 2))), .13))
        ink_ = g.max(ink_, g.inv(g.smooth(.045, .055, ring_)))
        ink_ = g.max(ink_, g.mul(g.inv(g.smooth(.045, .055, g.abs(g.sub(z, .26)))), g.inv(g.smooth(.27, .28, g.abs(y)))))
        bow_ = g.abs(g.sub(r, .60))
        ink_ = g.max(ink_, g.mul(g.inv(g.smooth(.06, .07, bow_)), g.inv(g.smooth(-.20, -.19, z))))
        return g.mix(ink_, base, '#3a4258')
    cloth = surface('anchor_cloth', '#f2e6ce', rough=.9, edge=.4, wear=0, scratch=.1, dirt=.12, tone=.12, custom=look, wheel=True)
    k = dict(node='p_sail')
    cyl('mast', o, o + V(0, 0, 4.6), .16, wood, seg=12, **k)
    for z, w in ((3.7, 1.7), (1.15, 1.6)):
        cyl('yard', o + V(.08, -w, z), o + V(.08, w, z), .10, wood, seg=10, **k)
    loft('sail', [[o + V(.18 + .42 * math.sin(math.pi * v) * math.cos(y / 1.5 * math.pi / 2.2) + d, y, 3.62 - 2.4 * v) for d, ys in ((.03, [-1.45 + 2.9 * j / 10 for j in range(11)]), (-.03, [1.45 - 2.9 * j / 10 for j in range(11)])) for y in ys] for v in (i / 10 for i in range(11))], cloth, sharp=75, **k)
    for s in (-1, 1):
        cyl('stay', o + V(0, 0, 4.4), o + V(-.2, s * 1.65, 3.7), .025, twine(), seg=5, bevel=0, **k)
        boulder(o + V(.25, s * .3, .12), .32, 'p_sail', s + 2)


def build():
    for make in (pool, lighthouse, chest_, pier, cannon, anchorsail):
        make()
