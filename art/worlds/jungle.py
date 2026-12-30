"""python jungle.py [--draft] [--piece left right top bottom] -> src/assets/thumbs/world_jungle.webp"""
from land import *

import junglebeasts
import junglebig
import junglegreen
import junglemonkey
import junglestunts
from junglebeasts import skin
from junglekit import arm

DRAFT = '--draft' in sys.argv
bodywork.fresh()
paint.SAMPLES['ao'] = 2 if DRAFT else 4
stock = Stock()
for module in (junglebeasts, junglebig, junglegreen, junglemonkey, junglestunts):
    stock.take(module)


def paved(g, base):
    """Warm slabs with moss in the joints."""
    base = g.scale(base, g.add(.84, g.mul(g.noise(2.2, 4, .65), .32)))
    cell = g.split(g.voronoi(.62, out='Color'))
    base = g.mix(g.mul(g.math('GREATER_THAN', cell[0], .55), .55), base, '#f2d2a0')
    base = g.mix(g.mul(g.math('GREATER_THAN', cell[1], .66), .5), base, '#b98a62')
    return g.mix(g.mul(g.smooth(.62, .74, g.voronoi(.62)), .8), base, '#6fa83a')


green = surface('land_leaves', '#3c9430', rough=.95, edge=0, wear=0, scratch=0, dirt=0, tone=.10, shade=.8, shadow='#164a1a', wheel=True,
                custom=lambda g, b: g.mix(g.mul(g.smooth(.50, .62, g.noise(.12, 4, .5, offset=5)), .8), g.scale(b, g.add(.80, g.mul(g.noise(2.4, 4, .7), .42))), '#6cb834'))
lay_ground(green)
gold, tie = surface('cane_gold', '#e0a63c', rough=.45, edge=.8, edge_color='#fff0b8', wear=0, tone=.18, scratch=.2, dirt=.1, shadow='#7a3f12'), surface('cane_rope', '#e8d8b0', rough=.9, edge=.6, wear=0, tone=.16, scratch=0, dirt=.1)
rim = surface('cane_rim', '#e0a63c', rough=.45, edge=.8, edge_color='#fff0b8', wear=0, tone=.18, scratch=.2, dirt=.1, shadow='#7a3f12', wheel=True,
              custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.add(g.split(g.pos)[0], g.split(g.pos)[1]), .30)), .84), b, '#8a5420'))
lay_road(surface('road_slabs', '#e0b98a', rough=.7, edge=0, wear=0, scratch=.2, dirt=.1, tone=.14, wheel=True, custom=paved), rim, gold)
stone, moss = surface('pad_stone', '#a8886a', rough=.9, edge=.8, edge_color='#ffe8c8', wear=0, tone=.24, scratch=.2, dirt=.3), surface('pad_moss', '#7cb83a', rough=.95, edge=0, wear=0, scratch=0, dirt=0, tone=.16, shadow='#2f6a1c', wheel=True,
                                                                                                                                custom=lambda g, b: g.mix(g.mul(g.smooth(.48, .60, g.noise(.4, 4, .6, offset=8)), .9), b, '#e2c08e'))
centers = [lay_pad(c, r, stone, moss, gold, tie) for c, r in zip(PADS, SIZE)]
# Mushroom Hop: three mushrooms, every one taller.
o = centers[0]
for x, y, high, wide in ((2.7, -3.9, 1.1, 1.35), (-.2, -.4, 2.5, 1.6), (-2.8, 3.4, 4.1, 1.85)):
    stock.put('shroom_stem', o + V(x, y, .45), high / 1.6 * .98)
    stock.put('shroom_cap', o + V(x, y, .45 + high - .16), wide, 40 * x)
# Monkey Toll: the monkey under its branch.
o = centers[1]
stock.put('toll_tree', o + V(-2.6, .8, .4), 1.0, 0)
stock.put('monkey', o + V(-1.8, -1.7, 5.4), 1.8)
stock.put('monkey_arm', o + V(-1.8, -1.7, 5.4) + V(.02, -.36, -1.33) * 1.8, 1.8)
stock.put('idol', o + V(2.8, 3.4, .45), .85, -20)
# Coconut Rush: the gate and three that roll out of it.
o = centers[2]
stock.put('nutgate', o + V(-1.9, 0, .4), .72, 0)
for x, y, s, a in ((2.0, .2, 1.05, -12), (3.9, -2.4, .8, 18), (3.4, 2.7, .75, -34)):
    stock.put('nut', o + V(x, y, .45 + s), s, a)
stock.put('palm', o + V(-4.4, 4.4, .4), .72, 30)
# Elephant Sneeze: it lies there and dreams.
o = centers[3]
b = o + V(-1.2, 1.9, .42)
stock.put('elephant_body', b, 1.5, -38)
c = b + V(math.cos(math.radians(-38)), math.sin(math.radians(-38)), 0) * 1.85 + V(0, 0, 1.65)
stock.put('elephant_head', c, 1.6, -30)
stock.put('giantfern', o + V(3.6, 3.2, .45), .7)
f = lambda d, s, z: c + V(math.cos(math.radians(-30)) * d - math.sin(math.radians(-30)) * s, math.sin(math.radians(-30)) * d + math.cos(math.radians(-30)) * s, z)
arm('trunk', [f(1.15, 0, -.15), f(1.75, 0, -.55), f(2.3, -.1, -1.15), f(3.0, -.3, -1.2), f(3.6, -.5, -.75)], [.42, .38, .34, .31, .33], skin('world_trunk', '#857da4', rings=.30), 'body', steps=6, sides=18)
# The final: the snake has wound itself around the flower arch.
o = centers[4]
turns = [(math.radians(200 - i * 13), 5.3 - i * .085, 1.0 + .012 * i) for i in range(39)]
arm('coil', [o + V(math.cos(a) * r, math.sin(a) * r, z) for a, r, z in turns], [.30 + .75 * min(1, i / 14) for i in range(39)], surface('world_snake', '#5cb82a', rough=.45, edge=.5, edge_color='#d4ff8a', wear=0, scratch=0, dirt=0, tone=.16, shadow='#1c5a20', wheel=True,
    custom=lambda g, b: g.mix(g.inv(g.smooth(.30, .33, g.voronoi(.42))), g.mix(g.inv(g.smooth(.37, .40, g.voronoi(.42))), b, '#eaffa4'), '#ff4f86')), 'body', steps=4, sides=20)
a, r, _ = turns[-1]
h = o + V(math.cos(a) * r + .4, math.sin(a) * r - 1.2, .55)
stock.put('snake_head', h, 1.12, -14)
stock.put('snake_eyes', h, 1.12, -14)
stock.put('flower_arch', o + V(-3.0, 0, .45), .70, 0)
stock.put('cup_jungle', o + V(-.6, .2, .45), 1.25, 0)

HOUSES = (('treehouse', 33, 9, 1.0, 14), ('idol', 60, 10, 1.5, -10), ('treehouse', 68.5, 16, .95, -10), ('treehouse', 7.5, 17, 1.0, 20), ('treehouse', 90, 13, 1.05, -16), ('idol', 34, 31, 1.2, 10), ('treehouse', 6.5, 78, 1.1, 24),
          ('idol', 63, 78, 1.5, -14), ('treehouse', 94, 71, 1.05, -20), ('treehouse', 80, 82, 1.0, 0), ('idol', 50, 91, 1.5, 4), ('treehouse', 24, 90, 1.0, 10))
SMALL = (('hibiscusbush', 58, 31, 1.0, 20), ('bananas', 69, 28, .9, 10), ('hibiscusbush', 6, 50, 1.1, 0), ('bamboos', 37, 61, .8, 0), ('giantfern', 64, 45, 1.0, 0), ('hibiscusbush', 64, 66, 1.1, -10), ('bananas', 34, 78, 1.0, 40), ('hibiscusbush', 88, 63, 1.1, -30),
         ('canelamp', 36, 45, 1.0, 0), ('canelamp', 63, 57, 1.0, 0), ('canelamp', 12, 38, 1.0, 0), ('hibiscusbush', 44, 80, 1.1, 10), ('palm', 57, 17, .9, 60), ('palm', 84, 25, .9, -40), ('bamboos', 74, 70, .9, 0), ('hibiscusbush', 28, 13, 1.0, 0), ('palm', 14, 62, .9, 20))
for name, px, py, s, t in HOUSES + SMALL:
    p = at(px, py)
    p.z = hill(p.x, p.y) - .1
    stock.put(name, p, s, t)
scatter_trees(stock, [at(px, py) for _, px, py, _, _ in HOUSES] + [at(px, py) for _, px, py, _, _ in SMALL], (('jungletree', .40, .80), ('palm', .26, .85), ('bananas', .16, 1.0), ('giantfern', .18, 1.1)), many=130, room=2.6)

p = at(61.5, 31.0)  # where the road turns sharply its inner side has a fold
stock.put('hibiscusbush', V(p.x, p.y, hill(p.x, p.y) + .1), 1.1, 20)

link_all()
light('sun', 3.3, (38, 26, 24), (1.0, .95, .80), .06)
light('fill', .5, (55, -30, -110), (.70, .95, .85), .5)
shoot(os.path.join('/tmp' if DRAFT else os.path.join(HERE, '..', '..', 'src', 'assets', 'thumbs'), 'world_jungle.webp'), (.66, .92, .84), .75, (960, 540) if DRAFT else (1920, 1080), 12 if DRAFT else 40,
      piece=[float(k) for k in sys.argv[sys.argv.index('--piece') + 1:][:4]] if '--piece' in sys.argv else None)
