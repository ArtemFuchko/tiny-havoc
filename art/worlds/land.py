"""What every world from above is built of: bumpy land, a road past five round places, small loops."""
from scene import *
from festive import *
from forms import candy

SIZE = (6.6, 6.6, 6.6, 6.6, 8.6)  # of the round places
ROAD = 3.1
line = path([at(-6, 44), at(5, 39), at(11, 27), at(20, 22), at(33, 19), at(46, 22), at(59, 23), at(64, 32), at(55, 39), at(40, 38.5), at(26, 39), at(14, 44), at(14, 55), at(25, 58.5), at(37, 51), at(49.5, 53), at(62, 56.5), at(71, 49), at(79, 40)])


def hill(x, y):
    return .9 * math.sin(x * .13 + 1) * math.cos(y * .11) + .5 * math.sin(x * .31 + y * .23)


def far_from_roads(p, room):
    return all(Vector((p.x - q.x, p.y - q.y)).length > room for q in line) and all((Vector((p.x, p.y, 0)) - at(*c)).length > r + room - 1.5 for c, r in zip(PADS, SIZE))


def lay_ground(look):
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
    me.materials.append(look)
    me.shade_smooth()
    studio._link(me)


def lay_road(surface_, rim_, knob):
    side = [V(-(b - a).y, (b - a).x, 0).normalized() for a, b in zip(line, line[1:])]
    side.append(side[-1])
    rows = []
    for i, (p, s) in enumerate(zip(line, side)):
        a, b = max(0, i - 1), min(len(line) - 1, i + 1)
        bend = (side[b] - side[a]).dot(V(s.y, -s.x, 0)) / max(.01, (line[b] - line[a]).length)  # 1 / radius, the inner edge must not go past the middle of the bend
        l, r = (ROAD if k * (ROAD + .4) < 1 else .3 / k for k in (max(0, -bend), max(0, bend)))
        rows.append([p + s * l + V(0, 0, .22), p - s * r + V(0, 0, .22), p - s * r - V(0, 0, .5), p + s * l - V(0, 0, .5)])
    loft('road', rows, surface_, sharp=30)
    for k in (-1, 1):
        rims = [[]]
        for p, s in zip(line, side):
            q, ahead, rim = p + s * k * (ROAD + .15) + V(0, 0, .30), V(s.y, -s.x, 0), rims[-1]
            if rim and (q - rim[-1]).dot(ahead) <= .12:
                continue  # in a tight bend the inner edge would run backwards
            if len(rim) > 1 and (q - rim[-1]).normalized().dot((rim[-1] - rim[-2]).normalized()) < .6:
                ball('knob', rim[-1], .5, knob, seg=(18, 12))  # its two ends meet at an angle
                rims.append([rim[-1].copy()])
            rims[-1].append(q)
        for rim in rims:
            if len(rim) > 1:
                tube('rim', rim, .36, rim_, corner=0, sides=10)


def lay_pad(c, r, stone, top, one, two):
    """A round place with a rim of two colours; returns its middle."""
    o = at(*c) + V(0, 0, .75)
    lathe('pad', [(-1.9, .0001), (-1.9, r + 1.0), (.25, r + .55), (.45, r + .2), (.45, .0001)], stone, origin=o, axis=(0, 0, 1), seg=72, sharp=35)
    lathe('top', [(.46, .0001), (.52, r - .3), (.40, r + .1)], top, origin=o, axis=(0, 0, 1), seg=60, sharp=60)
    n = max(18, round(r * 3.4))
    for k in range(n * 2):
        ring('rim', o + V(0, 0, .72), (0, 0, 1), r + .15, .42, one if k % 2 else two, seg=4, sides=10, arc=(180 * k / n, 180 * (k + 1) / n))
    return o


def small_loop(o, R, wide, turn, shift, way, rim_, deco):
    """A dead loop; `deco(place, i)` puts something on its rims."""
    m = place(o, (0, 0, turn))
    n = 40
    point = lambda t, y, r: m @ V(-math.sin(t) * r, y + shift * t / math.tau, R + .55 - math.cos(t) * r)
    loft('loop', [[point(t, -wide, R), point(t, wide, R), point(t, wide, R + .22), point(t, -wide, R + .22)] for t in (math.tau * i / n for i in range(n + 1))], way, sharp=30)
    for s in (-1, 1):
        tube('rim', [point(math.tau * i / n, s * wide, R + .05) for i in range(n + 1)], .26, rim_, corner=0, sides=10)
        for i in range(1, 16):
            deco(point(math.tau * i / 16, s * (wide + .30), R + .1), i)


def scatter_trees(stock, houses, names, many=120, room=2.7, tries=4000):
    """Trees wherever there is no road, no round place and no house. `names`: thing, share, size."""
    spots = []
    for _ in range(tries):
        if len(spots) >= many:
            break
        p = at(RND.uniform(-3, 103), RND.uniform(-6, 108))
        if not far_from_roads(p, 5.0) or any((p - q).length < 5.6 for q in houses) or any((p - q).length < room for q in spots):
            continue
        spots.append(p.copy())
        p.z = hill(p.x, p.y) - .15
        dice = RND.random()
        for name, share, size in names:
            dice -= share
            if dice < 0:
                break
        stock.put(name, p, size * RND.uniform(.75, 1.25), RND.uniform(0, 360))
