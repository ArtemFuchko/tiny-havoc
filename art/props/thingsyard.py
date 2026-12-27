"""What makes a yard of the summer town beautiful: a bridge, hills, an arch of roses, lights, flowers, a fountain of old parts, a table in the shade."""
from garagekit import *
from ironkit import hazard, tread_tyre
from leafkit import petals
from thingkit import boulder, bright, dockwood, enamel, grey_, rock
from yardrows import pale

PICTURE, SHARP = 2048, True


def bridge():
    """Goes along x over a brook, 5 m."""
    n = 'y_bridge'
    o, k = spot(n), dict(node=n)
    wood, iron = dockwood(), dark('yard_iron', '#4a4858', edge=.95, edge_color='#b9b6ce', wheel=True)
    rise = lambda x: .22 + .62 * math.cos(math.pi * x / 5.6)
    for i in range(13):
        x = (i - 6) * .39
        box('board', (.355, 1.86, .10), o + V(x, 0, rise(x)), wood, rot=(0, math.degrees(math.atan(.62 * math.pi / 5.6 * math.sin(math.pi * x / 5.6))), .8 * math.sin(i * 2.1)), bevel=.025, **k)
    for s in (-1, 1):
        y = s * .92
        tube('girder', [o + V(x * .625, y, rise(x * .625) - .13) for x in range(-4, 5)], .10, iron, corner=0, sides=8, **k)
        tube('rail', [o + V(x * .6, y, rise(x * .6) + .92) for x in range(-4, 5)], .065, iron, corner=0, sides=8, **k)
        tube('rail', [o + V(x * .6, y, rise(x * .6) + .50) for x in range(-4, 5)], .045, iron, corner=0, sides=8, **k)
        for i in range(4):
            x = (i / 3 - .5) * 4.6
            box('post', (.20, .20, 1.22), o + V(x, y, rise(x) + .44), wood, bevel=.03, **k)
            ball('knob', o + V(x, y, rise(x) + 1.10), .15, enamel('yard_red', '#e0342a', '#ffc4b4'), seg=(12, 8), **k)
        for e in (-1, 1):
            boulder(o + V(e * 2.45, s * 1.02, .10), .36, n, int(4 + e * 2 + s))


def turf():
    return surface('turf', '#5fae1e', rough=.95, edge=0, wear=0, scratch=0, dirt=0, tone=.26, shade=.7, shadow='#2f5a14', wheel=True, custom=lambda g, b: g.mix(g.mul(g.smooth(.58, .66, g.noise(7, 3, .7, vec=(1.2, 1.2, .5), offset=12)), .35), g.scale(b, g.add(.82, g.mul(g.noise(1.3, 3, .6, offset=4), .34))), '#a8dc3c'))


def heap(o, n, rx, ry, high, seed):
    """A round hill of grass, uneven at its foot."""
    rings = []
    for i in range(9):
        t = i / 8
        r = math.cos(t * math.pi / 2) ** .72 if i < 8 else .02
        rings.append([o + V(math.cos(a) * rx * r * (1 + .05 * math.sin(3 * a + seed) * (1 - t)), math.sin(a) * ry * r * (1 + .05 * math.cos(4 * a + seed) * (1 - t)), high * math.sin(t * math.pi / 2) ** 1.25 - .04) for a in [math.tau * j / 32 for j in range(32)]])
    loft('turf', rings, turf(), closed=True, sharp=180, node=n)


def mound():
    n = 'y_mound'
    o = spot(n)
    heap(o, n, 2.7, 2.3, 1.25, 1)
    for i, (x, y, z, r) in enumerate(((2.35, .9, .20, .50), (2.45, .15, .10, .30), (1.4, -1.75, .20, .42), (-1.2, 1.8, .30, .44), (.2, 2.15, .10, .30), (1.1, .5, 1.0, .26))):
        boulder(o + V(x, y, z), r, n, i + 2)
    for i, (x, y, z) in enumerate(((1.8, -.5, .62), (-1.6, -.9, .70), (.3, 1.4, .80), (.2, -.8, 1.15), (2.5, -.4, .1))):
        tuft(o + V(x, y, z - .06), n, .56, i)
    for i, (x, y, z) in enumerate(((1.3, 1.1, .80), (1.5, .1, .93), (.6, -1.5, .74), (.9, -.5, 1.13))):
        petals(frame(o + V(x, y, z + .04), V(x * .3, y * .3, 1).normalized()), n, ('#fff8f0', '#ffd23a', '#ff8fb4')[i % 3], .26)


def hill():
    """A high one with stairs of tyres in front and a flag on top."""
    n = 'y_hill'
    o, k = spot(n), dict(node=n)
    heap(o, n, 2.9, 2.9, 2.35, 4)
    for i in range(6):
        t = (i + .4) / 6
        x, z = 2.75 * math.cos(t * math.pi / 2) ** .72 + .05, 2.35 * math.sin(t * math.pi / 2) ** 1.25
        tread_tyre(o + V(x - .15, 0, z - .16), n, .52, .32, turn=i * .4, plain=True)
        lathe('sand', [(0, .0001), (0, .33), (.04, .31), (.05, .0001)], surface('stair_sand', '#dcb274', rough=.95, edge=0, wear=0, tone=.2, scratch=0, dirt=.1), origin=o + V(x - .15, 0, z + .04), axis=(0, 0, 1), seg=14, **k)
    for i, (x, y, z, r) in enumerate(((2.0, 1.7, .25, .46), (1.2, -2.2, .30, .42), (-1.0, 2.4, .25, .36), (.9, 1.3, 1.62, .24))):
        boulder(o + V(x, y, z), r, n, i + 4)
    for i, (x, y, z) in enumerate(((1.9, -1.1, .95), (-2.0, -.9, 1.0), (.2, 1.9, 1.25), (2.6, 1.0, .1), (-.4, -.9, 2.05))):
        tuft(o + V(x, y, z - .08), n, .58, i)
    p = o + V(-.35, 0, 2.2)
    cyl('pole', p, p + V(0, 0, 2.0), .05, bright(), seg=10, **k)
    flat_shape('flag', [(0, 0), (.95, -.30), (0, -.62)], Matrix.Translation(p + V(0, 0, 1.94)) @ Matrix.Rotation(math.radians(90), 4, 'X') @ Matrix.Rotation(math.radians(0), 4, 'Z') @ Matrix(((0, 1, 0, 0), (0, 0, 1, 0), (1, 0, 0, 0), (0, 0, 0, 1))), enamel('yard_red', '#e0342a', '#ffc4b4'), -.03, .03, bevel=.01, **k)


def rosearch():
    """Bent pipes with roses, 3.6 m along y; the car fits under it."""
    n = 'y_rosearch'
    o, k = spot(n), dict(node=n)
    pipe, red = bright(), enamel('yard_red', '#e0342a', '#ffc4b4')
    way = [V(0, math.cos(a) * 2.2, 1.75 + math.sin(a) * 1.75) for a in [math.pi * i / 14 for i in range(15)]]
    for x in (-.28, .28):
        tube('pipe', [o + V(x, 2.2, .1)] + [o + p + V(x, 0, 0) for p in way] + [o + V(x, -2.2, .1)], .13, pipe, corner=0, sides=10, **k)
    for i in range(1, 14, 2):
        tube('rung', [o + way[i] + V(-.28, 0, 0), o + way[i] + V(.28, 0, 0)], .06, pipe, corner=0, sides=7, **k)
    for s in (-1, 1):
        box('foot', (1.0, .62, .30), o + V(0, s * 2.2, .13), pale(), bevel=.05, **k)
        for x in (-.28, .28):
            cyl('sleeve', o + V(x, s * 2.2, .26), o + V(x, s * 2.2, .52), .18, red, seg=14, bevel=.03, **k)
    from leafkit import foliage
    lumps = []
    for i, p in enumerate([V(0, 2.2, .9)] + way[1:-1:2] + [V(0, -2.2, 1.0)]):
        lumps.append((p.x + (.16 if i % 2 else -.14), p.y, p.z, .34 + .05 * math.sin(i * 1.9)))
    foliage(o, lumps, n, 'bush', .26, ground=.3, painted=3)
    for i, (x, y, z, r) in enumerate(lumps):
        for s in ((1, .2), (.75, -.65)):
            d = V(s[0], s[1], .55).normalized()
            rose(o + V(x, y, z) + d * r * .98, d, n, .13)


def rose(p, d, node, r):
    """Petals wound around a heart."""
    m = frame(p, d)
    red, deep = surface('rose', '#e8203a', rough=.55, edge=.8, edge_color='#ff9aa8', wear=0, scratch=0, dirt=0, tone=.2, wheel=True), surface('rose_deep', '#a80f28', rough=.6, edge=.6, edge_color='#ff6a80', wear=0, scratch=0, dirt=0, tone=.2, wheel=True)
    ball('rose', m @ V(0, 0, 0), r, red, (1, 1, .85), seg=(9, 6), node=node)
    ball('rose', m @ V(r * .55, 0, 0), r * .55, deep, seg=(7, 5), node=node)


def lampion(o, at, n, r=.17):
    glow_ball(o + at, r, '#ffe27a', n, rim='#ff9a1c', n=12, rows=7)


def gearlamp():
    n = 'y_gearlamp'
    o, k = spot(n), dict(node=n)
    iron, brass = dark('yard_iron', '#4a4858', edge=.95, edge_color='#b9b6ce', wheel=True), surface('yard_brass', '#d98a2c', rough=.45, metal=.4, edge=.9, edge_color='#ffe0a0', wear=.2, tone=.2, rust=.1, wheel=True)
    lathe('foot', [(0, .0001), (0, .46), (.16, .46), (.30, .30), (.62, .24), (.70, .16), (2.7, .11), (2.76, .20), (2.9, .20), (2.94, .0001)], iron, origin=o, axis=(0, 0, 1), seg=16, sharp=30, **k)
    m = frame(o + V(.10, 0, 1.75), (1, 0, 0))
    teeth = [(math.cos(math.tau * (i + j) / 10) * r, math.sin(math.tau * (i + j) / 10) * r) for i in range(10) for j, r in ((.08, .44), (.16, .56), (.38, .56), (.46, .44))]
    flat_shape('gear', teeth, m, brass, 0, .12, bevel=.02, **k)
    lathe('eye', [(.10, .24), (.18, .22), (.18, .12), (.10, .10)], brass, origin=o + V(.10, 0, 1.75), axis=(1, 0, 0), seg=16, sharp=35, **k)
    for i in range(4):
        a, b = math.pi / 4 + i * math.pi / 2, math.pi / 4 + (i + 1) * math.pi / 2
        p = lambda t, r, z: o + V(math.cos(t) * r, math.sin(t) * r, z)
        beam('rib', p(a, .27, 2.92), p(a, .46, 3.62), .07, .07, iron, bevel=.015, **k)
        lamp('pane', [p(a, .25, 2.96), p(b, .25, 2.96), p(b, .44, 3.60), p(a, .44, 3.60)], '#fff8d0', '#ffc850', out=p((a + b) / 2, 1, 0) - o, inset=.55, **k)
    lathe('roof', [(3.60, .0001), (3.60, .60), (3.70, .58), (3.95, .22), (4.06, .16), (4.16, .20), (4.26, .0001)], iron, origin=o, axis=(0, 0, 1), seg=16, sharp=30, **k)


def bulbs():
    """Warm bulbs between two iron posts, 4 m along y."""
    n = 'y_bulbs'
    o, k = spot(n), dict(node=n)
    iron = dark('yard_iron', '#4a4858', edge=.95, edge_color='#b9b6ce', wheel=True)
    for s in (-1, 1):
        p = o + V(0, s * 2.0, 0)
        box('foot', (.66, .66, .34), p + V(0, 0, .13), pale(), bevel=.06, **k)
        lathe('post', [(.28, .24), (.40, .22), (.55, .12), (2.75, .10), (2.80, .18), (2.95, .18), (3.08, .0001)], iron, origin=p, axis=(0, 0, 1), seg=14, sharp=30, **k)
        tuft(p + V(.38, -s * .2, 0), n, .30, s + 2)
    way = [o + V(0, -2 + 4 * i / 16, 2.72 - .62 * math.sin(math.pi * i / 16)) for i in range(17)]
    tube('wire', way, .028, iron, corner=0, sides=6, **k)
    for i in range(6):
        d = (i + .5) / 6 * 16
        p = way[int(d)].lerp(way[int(d) + 1], d - int(d))
        cyl('socket', p + V(0, 0, .02), p - V(0, 0, .13), .065, iron, seg=10, bevel=.01, **k)
        lampion(p, V(0, 0, -.26), n)


def bed():
    """Flowers in the tyre of a lorry."""
    n = 'y_bed'
    o, k = spot(n), dict(node=n)
    tread_tyre(o, n, 1.22, .72, turn=.2, n=15)
    lathe('earth', [(.44, .0001), (.44, .80), (.50, .74), (.62, .0001)], surface('bed_earth', '#6a4526', rough=.95, edge=0, wear=0, tone=.3, scratch=0, dirt=0), origin=o, axis=(0, 0, 1), seg=20, **k)
    from leafkit import foliage
    foliage(o, ((-.30, .30, .82, .38), (.34, .22, .80, .38), (.02, -.36, .84, .40), (0, .05, 1.02, .34)), n, 'bush', .26, ground=.55, painted=3)
    spots = [(math.cos(i * 2.4) * r, math.sin(i * 2.4) * r, 1.42 - r * .55) for i, r in enumerate((.05, .30, .36, .42, .52, .56, .60, .64, .66, .70, .72))]
    for i, (x, y, z) in enumerate(spots):
        petals(frame(o + V(x, y, z), V(x * .9, y * .9, .7).normalized()), n, ('#ff4a3a', '#fffaf2', '#ff9a2a', '#ff8fb4')[i % 4], .20)
    for i in range(3):
        a = i * 2.2 + .5
        tuft(o + V(math.cos(a) * 1.25, math.sin(a) * 1.25, 0), n, .34, i)


def fountain():
    """Rims, tyres and a gear one on the other, water runs over all of them."""
    n = 'y_fountain'
    o, k = spot(n), dict(node=n)
    iron, light = grey_(), bright()
    water = surface('yard_water', '#4fb8f8', rough=.1, edge=0, wear=0, scratch=0, dirt=0, tone=.2, wheel=True, custom=lambda g, b: g.mix(g.mul(g.inv(g.smooth(.03, .06, g.voronoi(1.6, feature='DISTANCE_TO_EDGE'))), .75), b, '#eafaff'))
    k = dict(node=n, origin=o, axis=(0, 0, 1), sharp=35)
    lathe('basin', [(0, .0001), (0, 2.12), (.10, 2.20), (.46, 2.20), (.56, 2.10), (.56, 1.86), (.34, 1.80), (.34, .0001)], iron, seg=36, **k)
    lathe('water', [(.36, .0001), (.36, 1.83), (.46, 1.82), (.46, .0001)], water, seg=36, **k)
    for i in range(7):
        a = math.tau * i / 7
        tread_tyre(o + V(math.cos(a) * 1.98, math.sin(a) * 1.98, .54), n, .36, .24, turn=i, plain=True, rim='#c98f35' if i % 2 else None)
    lathe('drum', [(.36, .0001), (.36, .92), (.95, .86), (.95, 1.12), (1.20, 1.16), (1.26, 1.06), (1.14, 1.0), (1.14, .0001)], iron, seg=28, **k)
    lathe('water', [(1.14, .0001), (1.14, 1.01), (1.22, 1.0), (1.22, .0001)], water, seg=28, **k)
    teeth = [(math.cos(math.tau * (i + j) / 12) * r, math.sin(math.tau * (i + j) / 12) * r) for i in range(12) for j, r in ((.08, .60), (.16, .76), (.38, .76), (.46, .60))]
    flat_shape('gear', teeth, frame(o + V(0, 0, 1.72), (0, 0, 1)), light, 0, .22, bevel=.03, node=n)
    lathe('stem', [(1.2, .0001), (1.2, .30), (1.75, .22), (1.94, .46), (2.08, .48), (2.10, .36), (2.02, .0001)], iron, seg=20, **k)
    jet = surface('jet', '#8fdcff', rough=.1, edge=0, wear=0, scratch=0, dirt=0, tone=.3, wheel=True)
    for i in range(7):
        a = math.tau * i / 7 + .2
        d = V(math.cos(a), math.sin(a), 0)
        tube('jet', [o + V(0, 0, 2.02) + d * .06, o + V(0, 0, 2.95) + d * .34, o + V(0, 0, 2.75) + d * .78, o + V(0, 0, 1.25) + d * 1.02], .075, jet, corner=.3, sides=7, node=n)
        ball('splash', o + V(0, 0, 1.24) + d * .98, .14, surface('foam', '#eefaff', rough=.3, edge=0, wear=0, scratch=0, dirt=0, tone=.1), (1, 1, .5), seg=(8, 5), node=n)
    tube('jet', [o + V(0, 0, 2.0), o + V(0, 0, 3.05)], .11, jet, corner=0, sides=8, node=n)
    ball('splash', o + V(0, 0, 3.08), .17, surface('foam', '#eefaff', rough=.3, edge=0, wear=0, scratch=0, dirt=0, tone=.1), seg=(9, 6), node=n)


def picnic():
    """A table with benches under a striped parasol."""
    n = 'y_picnic'
    o, k = spot(n), dict(node=n)
    wood = dockwood()
    for i in range(4):
        box('board', (.30, 2.5, .10), o + V(-.48 + i * .32, 0, 1.0), wood, bevel=.03, **k)
    for s in (-1, 1):
        box('cross', (1.24, .14, .12), o + V(0, s * .85, .90), wood, bevel=.03, **k)
        box('cross', (2.6, .14, .12), o + V(0, s * .85, .48), wood, bevel=.03, **k)
        for e in (-1, 1):
            beam('leg', o + V(e * .75, s * .85, 0), o + V(e * .30, s * .85, .98), .14, .12, wood, bevel=.025, **k)
    for e in (-1, 1):
        box('seat', (.40, 2.4, .10), o + V(e * 1.20, 0, .60), wood, bevel=.03, **k)
    cyl('pole', o, o + V(0, 0, 3.3), .06, bright(), seg=10, **k)
    ring_ = 12
    for i in range(ring_):
        a, b = math.tau * i / ring_, math.tau * (i + 1) / ring_
        cloth = enamel('yard_red', '#e0342a', '#ffc4b4') if i % 2 else enamel('yard_white', '#f6f0e6')
        p = lambda t, r, z: o + V(math.cos(t) * r, math.sin(t) * r, z)
        for (r0, z0), (r1, z1) in zip(((.05, 3.42), (.75, 3.20), (1.35, 2.86)), ((.75, 3.20), (1.35, 2.86), (1.72, 2.48))):
            hull('cloth', [p(t, r, z - d) for t in (a, b) for r, z in ((r0, z0), (r1, z1)) for d in (0, .06)], cloth, bevel=0, **k)
        hull('hem', [p(a, 1.70, 2.50), p(b, 1.70, 2.50), p(a, 1.74, 2.50), p(b, 1.74, 2.50), p((a + b) / 2, 1.72, 2.22)], cloth, bevel=0, **k)
    ball('knob', o + V(0, 0, 3.48), .12, enamel('yard_red', '#e0342a', '#ffc4b4'), seg=(12, 8), **k)


def build():
    for make in (bridge, mound, hill, rosearch, gearlamp, bulbs, bed, fountain, picnic):
        make()
