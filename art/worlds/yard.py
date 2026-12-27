"""python yard.py [--draft] [--piece left right top bottom] -> src/assets/thumbs/world_yard.webp"""
from land import *

import towngreen
import yardbig
import yardjunk
from garagekit import haze_warning
from ironkit import tread_tyre
from thingkit import dockwood
from yardbig import tinroof

DRAFT = '--draft' in sys.argv
bodywork.fresh()
paint.SAMPLES['ao'] = 2 if DRAFT else 4
stock = Stock()
for module in (yardbig, yardjunk, towngreen):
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
tin = tinroof('world_tin')


def loop(o, R, wide, turn=0, shift=0.0):
    def tyre_at(p, i):
        out = (p - (o + V(0, 0, R + .5))).normalized()
        color, light_ = {2: ('#d5332a', '#ffb4a4'), 5: ('#efe9de', '#ffffff')}.get(i % 6, ('#322e36', '#8f8894'))
        tread_tyre(p - out * .14, 'body', r=.45, h=.28, axis=out, plain=True, color=color, light=light_)
    small_loop(o, R, wide, turn, shift, tin, rim, tyre_at)


# Tyre Alley: an old truck to jump from between heaps of tyres.
o = centers[0]
stock.put('oldtruck', o + V(-1.6, -.6, .5), .74, -78)
stock.put('tyreheap', o + V(-.4, 3.8, .5), .7, 10)
stock.put('tyreheap', o + V(-.2, -4.2, .5), .6, 170)
# Scrap Loop: two rings of tyres.
o = centers[1]
loop(o + V(-1.4, -2.4, 0), 2.3, .95, 82, .9)
loop(o + V(-1.4, 2.6, 0), 2.3, .95, 98, .9)
# Rusty Wall: tin around the bend.
o = centers[2]
r0, r1, z = 4.6, 4.95, 4.0
ring_ = lambda t: [o + V(-math.cos(t) * r, math.sin(t) * r, h) for r, h in ((r0 - 1.7, .5), (r0 - .4, .9), (r0 + .1, 2.0), (r0 + .25, z), (r1, z), (r1 + .1, .5))]
loft('wall', [ring_(math.radians(-72 + i * 6)) for i in range(25)], tin, sharp=60)
tube('top', [o + V(-math.cos(t) * (r0 + .3), math.sin(t) * (r0 + .3), z + .1) for t in (math.radians(-72 + i * 6) for i in range(25))], .26, rim, corner=0, sides=10)
stock.put('toolboxes', o + V(-.2, -1.6, .5), .7, 10)
stock.put('yardblock', o + V(.4, 2.4, .5), .75, -14)
# Oil Pit: a black pool between two ramps.
o = centers[3]
deck('oil', [(o.x - 1.2 + math.cos(t) * (2.5 + .3 * math.sin(3 * t + 1)), o.y + math.sin(t) * (3.2 + .25 * math.sin(5 * t))) for t in (math.tau * i / 40 for i in range(40))], o.z + .5, .08, surface('oil', '#17141f', rough=.04, edge=.3, edge_color='#8a86d0', wear=0, scratch=0, dirt=0, tone=.1), bevel=.03)
wood = dockwood()
for s in (-1, 1):
    hull('ramp', [o + V(x, y, h) for x in (-2.8, .4) for y, h in ((s * 5.6, .5), (s * 3.0, .5), (s * 3.0, 1.9))], wood, bevel=.04)
    box('edge', (3.4, .3, .5), o + V(-1.2, s * 3.0, 1.75), haze_warning(), bevel=.06)
stock.put('bigpipe', o + V(-4.0, 0, .5), .55, 0)
# The final: a big ring behind two wrenches.
o = centers[4]
loop(o + V(-2.6, 0, 0), 3.5, 1.6, 86, 1.4)
stock.put('yarch', o + V(2.6, 0, .5), .82, 0)
for s in (-1, 1):
    stock.put('lookout', o + V(-3.4, s * 6.2, .5), .55, 0)
    stock.put('woodcrates', o + V(.6, s * 6.0, .5), .8, 10 * s)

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
