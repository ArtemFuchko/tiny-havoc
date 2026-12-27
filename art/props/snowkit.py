"""Words for everything that stands in deep snow: drifts at its foot, pillows on its edges, warm bulbs, blocks of ice."""
import random

from garagekit import *
from ironkit import hazard, timber
from thingkit import boulder, bright, dockwood, enamel, grey_, pastel, rock


def drifts(o, spots, node, seed=0):
    """Low heaps of snow around the foot of a thing: [(x, y, radius)...]."""
    for i, (x, y, r) in enumerate(spots):
        cap('drift', o + V(x, y, -.05), r, r * .38, node, stretch=(1, 1), seg=14, seed=seed + i * 1.7)


def ringed(o, rx, ry, node, count=11, r=.42, seed=1, gap=None):
    """Drifts all around; `gap` leaves out a part of the circle, in degrees."""
    r_ = random.Random(seed)
    spots = []
    for i in range(count):
        a = math.tau * i / count + r_.uniform(-.12, .12)
        if gap and gap[0] < math.degrees(a) % 360 < gap[1]:
            continue
        spots.append((math.cos(a) * rx, math.sin(a) * ry, r * r_.uniform(1.0, 1.55)))
    drifts(o, spots, node, seed)


def pillow(o, a, b, w, node, h=.16, seed=0):
    """Snow along an edge from `a` to `b`, thick and thin in turns."""
    r_ = random.Random(seed * 31 + 5)
    a, b = V(a), V(b)
    long, d = (b - a).length, (b - a).normalized()
    n = max(2, round(long / (w * .8)))
    side, up = V(-d.y, d.x, 0).normalized(), V(0, 0, 1)
    rings = []
    for i in range(n + 1):
        q = .62 if i in (0, n) else r_.uniform(.86, 1.14)
        at = o + a + d * (long * i / n)
        rings.append([at + side * (math.cos(t) * w / 2 * q) + up * (math.sin(t) * (h if math.sin(t) > 0 else h * .35) * q) for t in (math.tau * k / 11 for k in range(11))])
    loft('pillow', rings, snow(), closed=True, sharp=80, node=node)


def clear(name='clear_ice', color='#7fcdf8', deep='#2f86e0'):
    """Ice of statues and blocks: light edges, clouds and cracks inside."""
    def look(g, base):
        base = g.mix(g.smooth(.45, .75, g.noise(1.1, 4, .55, offset=3)), base, '#c4ecff')
        base = g.mix(g.mul(g.inv(g.smooth(.25, .45, g.noise(1.1, 4, .55, offset=3))), .55), base, deep)
        edge = g.voronoi(1.6, feature='DISTANCE_TO_EDGE')
        return g.mix(g.mul(g.inv(g.smooth(.010, .03, edge)), .7), base, '#f4fcff')
    return surface(name, color, rough=.12, edge=1.0, edge_color='#ffffff', wear=0, scratch=.1, dirt=0, tone=.14, shade=.35, shadow='#2f62c8', custom=look, wheel=True)


def crystal(o, at, h, r, node, lean=(0, 0), mat=None):
    """A six-sided spike of ice."""
    p, top = o + V(at), o + V(at) + V(lean[0], lean[1], h)
    axis = (top - p).normalized()
    lathe('crystal', [(0, .0001), (0, r), (h * .68, r * .82), (h, .0001)], mat or clear(), origin=p, axis=axis, seg=6, sharp=20, node=node)


def fire_logs(o, node, size=1.0):
    """A fire on crossed logs inside a ring of stones."""
    wood = surface('fire_log', '#7a4526', rough=.9, edge=.6, edge_color='#e0a468', wear=0, tone=.3, scratch=.3, dirt=.2)
    for i in range(5):
        a = math.tau * i / 5
        cyl('log', o + V(math.cos(a) * .46, math.sin(a) * .46, .10) * size, o + V(-math.cos(a) * .10, -math.sin(a) * .10, .42) * size, .11 * size, wood, seg=9, node=node)
    grey = rock()
    for i in range(11):
        a = math.tau * i / 11
        boulder(o + V(math.cos(a) * .74, math.sin(a) * .74, .10) * size, .19 * size, node, i, grey)
    fire(o + V(0, 0, .16) * size, node, .86 * size)


def snowpost(o, at, h, node, w=.22, wood=None):
    """A wooden post in the snow with a cap of snow."""
    p = o + V(at)
    box('post', (w, w, h), p + V(0, 0, h / 2), wood or dockwood(), bevel=.03, node=node)
    cap('capsnow', p + V(0, 0, h - .02), w * .78, w * .75, node, seg=12, seed=h)


def spruce(o, at, h, node, seed=1):
    """A small fir with snow on its branches."""
    p = o + V(at)
    cyl('stem', p, p + V(0, 0, h * .3), h * .05, surface('stem', '#6a4026', rough=.9, tone=.3, wear=0), seg=8, bevel=0, node=node)
    green = surface('fir_green', '#2f7f4a', rough=.9, edge=.7, edge_color='#a4e0a0', wear=0, scratch=0, dirt=0, tone=.3, wheel=True, custom=frosted(.55))
    for i, (z, r) in enumerate(((.18, .36), (.40, .28), (.62, .20))):
        lathe('branches', [(0, .0001), (0, r * h * .86), (h * .04, r * h), (h * .34, r * h * .22), (h * .40, .0001)], green, origin=p + V(0, 0, z * h), axis=(0, 0, 1), seg=11, sharp=40, squash=lambda t, s=seed + i: 1 + .10 * math.sin(5 * t + s), node=node)
    cap('tip', p + V(0, 0, h * .96), h * .06, h * .08, node, seg=8)
