"""python winter.py [--draft] [--piece left right top bottom] -> src/assets/thumbs/world_winter.webp

`--piece` photographs only a part (shares of the picture) and puts it into the picture that is already there."""
from scene import *

import cabins
import xmas
from festive import *
from forms import candy, cutout, star as star_shape

import importlib.util
spec = importlib.util.spec_from_file_location('winter_things', os.path.join(HERE, '..', 'props', 'winter.py'))
winter_things = importlib.util.module_from_spec(spec)

DRAFT = '--draft' in sys.argv
bodywork.fresh()
paint.SAMPLES['ao'] = 2 if DRAFT else 4
spec.loader.exec_module(winter_things)
stock = Stock()
for module in (winter_things, xmas, cabins):
    stock.take(module)

SIZE = (6.6, 6.6, 6.6, 6.6, 8.6)
ROAD = 3.1


def hill(x, y):
    return .9 * math.sin(x * .13 + 1) * math.cos(y * .11) + .5 * math.sin(x * .31 + y * .23)


def far_from_roads(p, room):
    return all(Vector((p.x - q.x, p.y - q.y)).length > room for q in line) and all((Vector((p.x, p.y, 0)) - at(*c)).length > r + room - 1.5 for c, r in zip(PADS, SIZE))


def lay_ground():
    n, span = 150, 110
    v, f = [], []
    for i in range(n + 1):
        for j in range(n + 1):
            x, y = (i / n - .5) * span, (j / n - .5) * span
            near = min((Vector((x - q.x, y - q.y)).length for q in line[::3]), default=9)
            v.append((x, y, hill(x, y) * min(1, max(0, (near - 3.5) / 6)) - .25))
    for i in range(n):
        for j in range(n):
            a = i * (n + 1) + j
            f.append((a, a + n + 1, a + n + 2, a + 1))
    me = bpy.data.meshes.new('land')
    me.from_pydata(v, [], f)
    look = surface('land_snow', '#dfe9ff', rough=.9, edge=0, wear=0, scratch=0, dirt=0, tone=.06, shade=.8, shadow='#7c98e0', wheel=True,
                   custom=lambda g, b: g.mix(g.mul(g.inv(g.smooth(.34, .56, g.noise(.16, 4, .5, offset=5))), .5), b, '#a9c2f4'))
    me.materials.append(look)
    me.shade_smooth()
    studio._link(me)


def lay_road():
    ice = surface('road_ice', '#6fb0f2', rough=.2, edge=0, wear=0, scratch=.6, dirt=0, tone=.16, wheel=True,
                  custom=lambda g, b: g.mix(g.mul(g.inv(g.smooth(.006, .03, g.voronoi(.35, feature='DISTANCE_TO_EDGE'))), .8), g.mix(g.mul(g.smooth(.5, .7, g.noise(.5, 4)), .6), b, '#b5e0ff'), '#f6fcff'))
    side = [V(-(b - a).y, (b - a).x, 0).normalized() for a, b in zip(line, line[1:])]
    side.append(side[-1])
    rows = []
    for i, (p, s) in enumerate(zip(line, side)):
        a, b = max(0, i - 1), min(len(line) - 1, i + 1)
        bend = (side[b] - side[a]).dot(V(s.y, -s.x, 0)) / max(.01, (line[b] - line[a]).length)  # 1 / radius, the inner edge must not go past the middle of the bend
        l, r = min(ROAD, .3 / max(.01, -bend)), min(ROAD, .3 / max(.01, bend))
        rows.append([p + s * l + V(0, 0, .22), p - s * r + V(0, 0, .22), p - s * r - V(0, 0, .5), p + s * l - V(0, 0, .5)])
    loft('road', rows, ice, sharp=30)
    candy_ = stripes('road_candy', along='y', long=1.7, lean=1.0)
    for k in (-1, 1):
        rims = [[]]
        for p, s in zip(line, side):
            q, ahead, rim = p + s * k * (ROAD + .15) + V(0, 0, .30), V(s.y, -s.x, 0), rims[-1]
            if rim and (q - rim[-1]).dot(ahead) <= .12:
                continue  # in a tight bend the inner edge would run backwards
            if len(rim) > 1 and (q - rim[-1]).normalized().dot((rim[-1] - rim[-2]).normalized()) < .6:
                ball('knob', rim[-1], .5, candy('knob', '#e0202a'), seg=(18, 12))  # its two ends meet at an angle
                rims.append([rim[-1].copy()])
            rims[-1].append(q)
        for rim in rims:
            if len(rim) > 1:
                tube('rim', rim, .36, candy_, corner=0, sides=10)


def lay_pad(i, c, r):
    o = at(*c) + V(0, 0, .75)
    stone = surface('pad_stone', '#7f84ad', rough=.85, edge=.8, edge_color='#dfe4ff', wear=0, tone=.22, scratch=.2, dirt=.15)
    lathe('pad', [(-1.9, .0001), (-1.9, r + 1.0), (.25, r + .55), (.45, r + .2), (.45, .0001)], stone, origin=o, axis=(0, 0, 1), seg=72, sharp=35)
    top = surface('pad_snow', '#eef4ff', rough=.8, edge=0, wear=0, scratch=0, dirt=0, tone=.06, wheel=True)
    lathe('top', [(.46, .0001), (.52, r - .3), (.40, r + .1)], top, origin=o, axis=(0, 0, 1), seg=60, sharp=60)
    n = max(18, round(r * 3.4))
    red, white = candy('pad_red', '#e0202a'), candy('pad_white', '#fff6f2')
    for k in range(n * 2):
        ring('rim', o + V(0, 0, .72), (0, 0, 1), r + .15, .42, red if k % 2 else white, seg=4, sides=10, arc=(180 * k / n, 180 * (k + 1) / n))
    return o


def small_loop(o, R, wide, turn=0, shift=0.0):
    ice, candy_ = candy('loop_ice', '#7cc0ff', tone=.2), stripes('loop_candy', along='z', long=1.1, lean=.8)
    m = place(o, (0, 0, turn))
    n = 40
    point = lambda t, y, r: m @ V(-math.sin(t) * r, y + shift * t / math.tau, R + .55 - math.cos(t) * r)
    loft('loop', [[point(t, -wide, R), point(t, wide, R), point(t, wide, R + .22), point(t, -wide, R + .22)] for t in (math.tau * i / n for i in range(n + 1))], ice, sharp=30)
    for s in (-1, 1):
        tube('rim', [point(math.tau * i / n, s * wide, R + .05) for i in range(n + 1)], .26, candy_, corner=0, sides=10)
        for i in range(1, 16):
            glow_ball(point(math.tau * i / 16, s * (wide + .30), R + .1), .20, BULBS[i % 5], 'body')


line = path([at(-6, 44), at(5, 39), at(11, 27), at(20, 22), at(33, 19), at(46, 22), at(59, 23), at(64, 32), at(55, 39), at(40, 38.5), at(26, 39), at(14, 44), at(14, 55), at(25, 58.5), at(37, 51), at(49.5, 53), at(62, 56.5), at(71, 49), at(79, 40)])
lay_ground()
lay_road()
centers = [lay_pad(i, c, r) for i, (c, r) in enumerate(zip(PADS, SIZE))]

# First Snow: a snowman between small trees.
o = centers[0]
small_loop(o + V(-2.2, 1.6, 0), 2.4, 1.0, 78, 1.0)
stock.put('snowman', o + V(-.6, -3.2, .5), .95, 14)
stock.put('fir', o + V(-3.6, -3.6, .5), .62, 0)
stock.put('fir', o + V(-3.0, 4.4, .5), .7, 40)
# Frozen River: a wall of ice around the bend.
o = centers[1]
blue = candy('wall_ice', '#5aa8f6', tone=.3)
for r0, r1, z in ((4.4, 5.2, 3.4),):
    ring_ = lambda t: [o + V(-math.cos(t) * r, math.sin(t) * r, h) for r, h in ((r0 - 1.8, .5), (r0 - .5, .9), (r0 + .1, 2.0), (r0 + .3, z), (r1, z), (r1 + .2, .5))]
    loft('wall', [ring_(math.radians(-72 + i * 6)) for i in range(25)], blue, sharp=60)
    tube('top', [o + V(-math.cos(t) * (r0 + .6), math.sin(t) * (r0 + .6), z + .1) for t in (math.radians(-72 + i * 6) for i in range(25))], .34, stripes('wall_candy', along='y', long=1.2), corner=0, sides=10)
stock.put('xtree', o + V(.6, -3.6, .5), .52, 0)
stock.put('gift_red', o + V(.2, 2.6, .5), .8, 20)
# Gift Run: a heap of presents.
o = centers[2]
for name, x, y, z, s, t in (('gift_red', -1.6, 0, .5, 1.6, 20), ('gift_blue', -.6, -3.0, .5, 1.2, -14), ('gift_green', -.8, 3.1, .5, 1.25, 30), ('gift_violet', -3.4, -2.4, .5, 1.25, 10), ('gift_blue', -3.3, 2.7, .5, 1.1, 50), ('gift_green', -1.6, .2, 3.1, .85, -20)):
    stock.put(name, o + V(x, y, z), s, t)
# Double Loop.
o = centers[3]
small_loop(o + V(-1.4, -2.4, 0), 2.3, .95, 82, .9)
small_loop(o + V(-1.4, 2.6, 0), 2.3, .95, 98, .9)
# The final: a big loop with a crown between flags.
o = centers[4]
small_loop(o + V(-2.0, 0, 0), 3.5, 1.6, 86, 1.4)
gold_ = candy('crown', '#ffc21c', rough=.2)
crown = o + V(-2.0, 0, 8.6)
lathe('band', [(0, 1.5), (.0, 1.7), (.55, 1.8), (.55, 1.6)], gold_, origin=crown, axis=(0, 0, 1), seg=40, sharp=40)
for i in range(7):
    t = math.tau * i / 7
    p = lambda a, r, z: crown + V(math.cos(a) * r, math.sin(a) * r, z)
    hull('spike', [p(t - .42, 1.72, .5), p(t + .42, 1.72, .5), p(t - .42, 1.55, .5), p(t + .42, 1.55, .5), p(t, 2.05, 1.9), p(t, 1.95, 1.9)], gold_, bevel=.05)
    ball('gem', p(t, 2.02, 2.05), .24, candy('gem' + str(i % 3), ('#ff4a3a', '#ffe04a', '#3f9dff')[i % 3]), seg=(12, 8))
for s in (-1, 1):
    stock.put('gift_red', o + V(1.6, s * 5.2, .5), 1.0, 20 * s)
    stock.put('xtree', o + V(-3.6, s * 6.2, .5), .66, 0)
    stock.put('cane', o + V(3.0, s * 3.6, .5), .7, 90)

# The town around them.
for name, px, py, s, t in (('chalet', 33, 9, 1.0, 14), ('cabin', 60, 9, 1.05, -12), ('beacon', 68.5, 14, .95, 0), ('cabin', 7.5, 17, 1.0, 20), ('chalet', 90, 14, 1.05, -16), ('cabin', 33.5, 30.5, .8, 8), ('chalet', 6.5, 66, 1.05, 24), ('cabin', 37, 76, 1.05, 10),
                           ('cabin', 63, 77, 1.05, -14), ('chalet', 94, 70, 1.05, -20), ('cabin', 13, 84, 1.05, 16), ('cabin', 80, 80, .95, 0), ('chalet', 50, 88, 1.0, 4), ('cabin', 78, 8, .95, -8), ('cabin', 47, 6, .9, 4), ('chalet', 20, 6, .95, 18)):
    p = at(px, py)
    p.z = hill(p.x, p.y) - .1
    stock.put(name, p, s, t)
    glow_at(p + V(3.6, 0, 2.2), (1, .58, .18), 420)
for name, px, py, s, t in (('xlamp', 58, 31, 1, 0), ('xlamp', 69, 27, 1, 0), ('xlamp', 7, 48, 1, 0), ('xlamp', 37, 60, 1, 0), ('xlamp', 64, 46, 1, 0), ('xlamp', 64, 66, 1, 0), ('snowman', 71, 20, 1.2, 10), ('snowman', 90, 58, 1.2, -16), ('sled', 38, 44.5, 1.0, 40), ('xfence', 31, 80, 1, 80), ('xfence', 57, 82, 1, 100), ('xfence', 10.5, 73, 1, 88), ('snowballs', 30, 45, .9, 0), ('cane', 57, 17, 1.0, 90)):
    p = at(px, py)
    p.z = hill(p.x, p.y) - .1
    stock.put(name, p, s, t)
    if name == 'xlamp':
        glow_at(p + V(1.0, 0, 4.0), (1, .62, .22), 300)
placed = 0
houses = [at(px, py) for px, py in ((33, 9), (60, 9), (68.5, 14), (7.5, 17), (90, 14), (33.5, 30.5), (6.5, 66), (37, 76), (63, 77), (94, 70), (13, 84), (80, 80), (50, 88), (78, 8), (47, 6), (20, 6))]
spots = []
for _ in range(4000):
    if placed >= 120:
        break
    p = at(RND.uniform(-3, 103), RND.uniform(-6, 108))
    if not far_from_roads(p, 5.0) or any((p - q).length < 5.6 for q in houses) or any((p - q).length < 2.7 for q in spots):
        continue
    spots.append(p.copy())
    p.z = hill(p.x, p.y) - .15
    stock.put('fir' if RND.random() < .86 else 'xtree', p, RND.uniform(.75, 1.25), RND.uniform(0, 360))
    placed += 1

link_all()
light('moon', 1.55, (38, 26, 24), (.78, .86, 1.0), .12)
light('fill', .5, (55, -30, -110), (.55, .65, 1.0), .5)
shoot(os.path.join('/tmp' if DRAFT else os.path.join(HERE, '..', '..', 'src', 'assets', 'thumbs'), 'world_winter.webp'), (.26, .38, .95), .62, (960, 540) if DRAFT else (1920, 1080), 12 if DRAFT else 40,
      piece=[float(k) for k in sys.argv[sys.argv.index('--piece') + 1:][:4]] if '--piece' in sys.argv else None)
