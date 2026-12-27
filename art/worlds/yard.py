"""python yard.py [--draft] [--piece left right top bottom] -> src/assets/thumbs/world_yard.webp"""
from land import *

import towngreen
import yardbig
import yardjunk
import yardoil
import yardpress
import yardtruck
import yardwash
from ironkit import hazard, iron, tread_tyre
from thingkit import dockwood

DRAFT = '--draft' in sys.argv
bodywork.fresh()
paint.SAMPLES['ao'] = 2 if DRAFT else 4
stock = Stock()
for module in (yardbig, yardjunk, towngreen, yardwash, yardpress, yardoil, yardtruck):
    stock.take(module)


def patches(g, base):
    """Asphalt with boards and plates laid across it."""
    x, y, z = g.split(g.pos)
    base = g.scale(base, g.add(.80, g.mul(g.noise(6, 3, .7), .36)))
    cell = g.split(g.voronoi(.16, out='Color'))
    wood = g.math('GREATER_THAN', cell[0], .66)
    board = g.inv(g.smooth(.04, .08, g.abs(g.sub(g.math('FRACT', g.mul(x, 1.5)), .5))))
    base = g.mix(wood, base, g.scale('#c4843c', g.add(.75, g.mul(g.noise(3, 4, .6, vec=(2.4, .3, 1)), .5))))
    base = g.mix(g.mul(g.mul(wood, board), .7), base, '#4a2812')
    plate = g.mul(g.math('GREATER_THAN', cell[1], .72), g.inv(wood))
    return g.mix(plate, base, '#8a8794')


grass = surface('land_grass', '#6fae34', rough=.95, edge=0, wear=0, scratch=0, dirt=0, tone=.10, shade=.8, shadow='#2f5a14', wheel=True,
                custom=lambda g, b: g.mix(g.mul(g.smooth(.50, .60, g.noise(.10, 4, .5, offset=5)), .85), g.scale(b, g.add(.86, g.mul(g.noise(3, 3, .7), .28))), '#dba862'))
lay_ground(grass)
red, white = surface('kerb_red', '#e02a20', rough=.5, edge=.7, edge_color='#ffb8a8', wear=.2, wear_metal=0, tone=.14, scratch=.3, dirt=.15), surface('kerb_white', '#f8f2ea', rough=.5, edge=.6, wear=.2, wear_metal=0, tone=.10, scratch=.3, dirt=.2)
rim = surface('kerb_stripes', '#e02a20', rough=.5, edge=.6, edge_color='#ffffff', wear=.15, wear_metal=0, tone=.12, scratch=.3, dirt=.15, wheel=True,
              custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.add(g.split(g.pos)[0], g.split(g.pos)[1]), .42)), .5), b, '#f8f2ea'))
lay_road(surface('road_tar', '#6d6876', rough=.8, edge=0, wear=0, scratch=.4, dirt=.2, tone=.14, wheel=True, custom=patches), rim, red)
stone, sand = surface('pad_stone', '#8c8590', rough=.9, edge=.8, edge_color='#e8e4ee', wear=0, tone=.24, scratch=.2, dirt=.3), surface('pad_sand', '#e2b46e', rough=.95, edge=0, wear=0, scratch=0, dirt=0, tone=.08, wheel=True,
                                                                                                                                 custom=lambda g, b: g.mix(g.mul(g.smooth(.5, .62, g.noise(.35, 4)), .6), b, '#c8954e'))
centers = [lay_pad(c, r, stone, sand, red, white) for c, r in zip(PADS, SIZE)]
# Tyre Alley: the car wash.
o = centers[0]
for x in (-3.5, -1.1):
    stock.put('wash_hall', o + V(x, 0, .5), .8)
stock.put('wash_front', o + V(.35, 0, .5), .8)
for s in (-1, 1):
    stock.put('wash_brush', o + V(1.7, s * 1.75, .5), .85, 40 * s)
    stock.put('tyreheap', o + V(-.6, s * 5.0, .5), .6, 10 * s)
# Scrap Loop: the press, one plate up, one down.
o = centers[1]
stock.put('press_frame', o + V(-1.6, 0, .5), .92)
stock.put('press_plate', o + V(-1.6, -2.19, 2.7), .92)
stock.put('press_plate', o + V(-1.6, 2.19, .75), .92)
stock.put('scrapcubes', o + V(2.6, -2.9, .5), 1.0, 20)
stock.put('scrapcube', o + V(3.3, 2.4, .5), 1.1, -24)
# Rusty Wall: a pipe around the bend, open at the top.
o = centers[2]
R, r = 4.2, 1.9
mid = lambda t: o + V(2.6 - math.cos(t) * R, math.sin(t) * R, .5 + r)
rolled = lambda t, q: [mid(t) + V(-math.cos(t) * math.sin(a) * q, math.sin(t) * math.sin(a) * q, -math.cos(a) * q) for a in (math.radians(-142 + 284 * i / 22) for i in range(23))]
rust = iron('world_rust', '#c4622a', .62, 3, edge_color='#ffc890')
turns = [math.radians(-66 + i * 6) for i in range(23)]
loft('pipe', [rolled(t, r) + rolled(t, r + .2)[::-1] for t in turns], rust, sharp=60)
for i in range(0, 23, 4):
    tube('collar', rolled(turns[max(0, min(22, i + (1 if i == 0 else -1 if i > 20 else 0)))], r + .26), .17, hazard('world_hazard', wide=.5) if i in (0, 20) else iron('world_collar', '#6f6c7a', .3, 5), corner=0, sides=9)
stock.put('toolboxes', o + V(3.2, -1.3, .5), .75, 10)
stock.put('yardblock', o + V(3.4, 1.6, .5), .8, -14)
# Oil Pit: a black pool, over it a bridge without its middle, a pump that drinks.
o = centers[3]
deck('oil', [(o.x + .4 + math.cos(t) * (2.7 + .3 * math.sin(3 * t + 1)), o.y + math.sin(t) * (3.6 + .25 * math.sin(5 * t))) for t in (math.tau * i / 40 for i in range(40))], o.z + .5, .08, surface('oil', '#17141f', rough=.04, edge=.3, edge_color='#8a86d0', wear=0, scratch=0, dirt=0, tone=.1), bevel=.03)
wood = dockwood()
for s in (-1, 1):
    top = lambda t: .55 + 2.0 * math.sin(t * math.pi / 2)
    rows = [[o + V(x, s * (5.9 - 4.2 * t), top(t) + h) for x, h in ((-1.55, 0), (1.55, 0), (1.55, -.24), (-1.55, -.24))] for t in (k / 8 for k in range(9))]
    loft('bridge', rows, wood, sharp=40)
    for x in (-1.6, 1.6):
        tube('rim', [o + V(x, s * (5.9 - 4.2 * k / 8), top(k / 8) + .10) for k in range(9)], .16, rim, corner=0, sides=9)
        cyl('post', o + V(x * .9, s * 2.0, .5), o + V(x * .9, s * 2.0, 2.2), .16, hazard('world_hazard', wide=.5), seg=12)
    stock.put('leap_end', o + V(0, s * 1.75, 2.62), .42, -90 * s)
stock.put('pump_base', o + V(-4.1, -.4, .5), .62, 90)
stock.put('pump_beam', o + V(-4.1, -.4, .5 + 3.05 * .62), .62, 90, 14)
# The final: the giant truck tips its load behind two wrenches.
o = centers[4]
truck, size = o + V(-3.4, 2.6, .5), 1.08
stock.put('dump_truck', truck, size, 90)
stock.put('dump_bed', truck + V(0, -1.75 * size, 1.42 * size), size, 90, 42)
heap_ = surface('world_heap', '#cf9550', rough=.95, edge=.6, edge_color='#f0cf98', wear=0, tone=.26, scratch=0, dirt=.1, wheel=True)
loft('heap', [[o + V(-3.4 + math.cos(a) * 2.6 * q, -2.6 + math.sin(a) * 2.5 * q, .45 + h) for a in (math.tau * i / 22 for i in range(22))] for q, h in ((1, 0), (.82, .5), (.55, 1.2), (.2, 1.62))], heap_, sharp=60)
for x, y, z, a in ((-2.0, -3.3, 1.3, (.7, -.4, 1)), (-4.6, -3.6, 1.1, (-.6, -.5, 1)), (-1.2, -1.6, .75, (.4, .1, 1)), (-5.9, -2.0, .6, (0, .1, 1)), (-3.2, -5.2, .6, (0, 0, 1))):
    tread_tyre(o + V(x, y, z), 'body', r=.62, h=.38, axis=a, plain=True)
stock.put('yarch', o + V(2.9, 0, .5), .86, 0)
stock.put('lookout', o + V(1.0, -6.7, .5), .5, 0)
stock.put('woodcrates', o + V(.8, 6.3, .5), .8, 10)

HOUSES = (('workshop', 33, 9, 1.0, 14), ('oldtruck', 60, 9, 1.05, -30), ('lookout', 68.5, 14, .95, 0), ('workshop', 7.5, 17, 1.0, 20), ('workshop', 90, 13, 1.05, -16), ('workshop', 33.5, 30.5, .7, 8), ('workshop', 6.5, 68, 1.05, 24), ('bigpipe', 37, 77, 1.05, 74),
          ('workshop', 63, 78, 1.05, -14), ('workshop', 94, 71, 1.05, -20), ('oldtruck', 13, 88, 1.05, 30), ('lookout', 80, 80, .95, 0), ('workshop', 50, 91, 1.0, 4), ('bigpipe', 78, 7, .9, 90), ('workshop', 47, 5, .9, 4), ('oldtruck', 20, 5, .95, 10))
SMALL = (('tyreheap', 58, 31, .8, 180), ('toolboxes', 69, 28, .9, 10), ('tyreheap', 6, 50, .9, 180), ('yardblock', 37, 60.5, .9, 0), ('tyreheap', 64, 45, .8, 0), ('woodcrates', 64, 67, 1, 10), ('toolboxes', 71, 20, 1, 10), ('woodcrates', 90, 58, 1.1, -16), ('yardblock', 38, 44.5, 1.0, 40), ('plankfence', 31, 81, 1.2, 80),
         ('plankfence', 57, 84, 1.2, 100), ('plankfence', 10.5, 76, 1.2, 88), ('tyreheap', 30, 45, .7, 0), ('plankfence', 57, 17, 1.1, 90), ('plankfence', 84, 24, 1.2, 80), ('tyreheap', 74, 70, 1, 20), ('plankfence', 26, 15, 1.2, 96), ('plankfence', 88, 86, 1.2, 84))
for name, px, py, s, t in HOUSES + SMALL:
    p = at(px, py)
    p.z = hill(p.x, p.y) - .1
    stock.put(name, p, s, t)
scatter_trees(stock, [at(px, py) for _, px, py, _, _ in HOUSES] + [at(px, py) for _, px, py, _, _ in SMALL], (('tree', .62, .95), ('sapling', .2, 1.1), ('hedge', .18, 1.0)), many=95, room=3.2)

p = at(61.5, 31.6)  # where the road turns sharply its inner side has a fold
stock.put('yardblock', V(p.x, p.y, hill(p.x, p.y) + .1), .95, 4)

link_all()
light('sun', 3.2, (38, 26, 24), (1.0, .93, .80), .06)
light('fill', .5, (55, -30, -110), (.65, .78, 1.0), .5)
shoot(os.path.join('/tmp' if DRAFT else os.path.join(HERE, '..', '..', 'src', 'assets', 'thumbs'), 'world_yard.webp'), (.62, .80, 1.0), .75, (960, 540) if DRAFT else (1920, 1080), 12 if DRAFT else 40,
      piece=[float(k) for k in sys.argv[sys.argv.index('--piece') + 1:][:4]] if '--piece' in sys.argv else None)
