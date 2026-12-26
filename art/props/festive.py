"""Christmas words for the props: glowing bulbs, stripes, ribbons, bows, logs."""
from frost import *

BULBS = ('#ff4a3a', '#ffd23a', '#4ae06a', '#4aa8ff', '#ff7ad0')


def glow_ball(center, r, color, node, rim=None, n=9, rows=5):
    """A bulb that shines by itself."""
    v = [V(center) + V(math.sin(b) * math.cos(a) * r, math.sin(b) * math.sin(a) * r, math.cos(b) * r) for b in (math.pi * (i + .5) / rows for i in range(rows)) for a in (math.tau * j / n for j in range(n))]
    f = [((i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n, i * n + j) for i in range(rows - 1) for j in range(n)] + [tuple(range(n)), tuple((rows - 1) * n + j for j in reversed(range(n)))]
    colors = [color if i < rows - 1 else rim or color for i in range(rows) for _ in range(n)]
    return kit._glow('bulb', v, f, colors, node=node)


def string(points, node, count, r=.075, sag=0.0, colors=BULBS):
    """Bulbs on a wire along a path of points."""
    path = [V(p) for p in points]
    tube('wire', path, .022, black('wire', '#26402f'), corner=0, sides=5, node=node)
    total = [0.0]
    for a, b in zip(path, path[1:]):
        total.append(total[-1] + (b - a).length)
    for i in range(count):
        d = total[-1] * (i + .5) / count
        k = max(j for j in range(len(path) - 1) if total[j] <= d)
        glow_ball(path[k].lerp(path[k + 1], (d - total[k]) / (total[k + 1] - total[k])) - V(0, 0, r * .9), r, colors[i % len(colors)], node)


def stripes(name, color='#df1f28', other='#fbf4f0', along='z', long=.9, lean=.5):
    """Candy stripes that wind around something standing (`along` z) or lying."""
    def look(g, base):
        x, y, z = g.split(g.pos)
        v = {'z': z, 'x': x, 'y': y}[along]
        side = {'z': y, 'x': z, 'y': z}[along]
        k = g.math('FRACT', g.math('DIVIDE', g.add(v, g.mul(side, lean)), long))
        return g.mix(g.mul(g.smooth(.46, .50, k), g.inv(g.smooth(.96, 1.0, k))), base, other)
    return surface(name, color, rough=.25, edge=.6, edge_color='#ffffff', wear=0, scratch=.15, dirt=.06, tone=.12, custom=look, wheel=True)


def logs(name, color='#8a4f2c', rows=3.4):
    """Walls of round logs."""
    def look(g, base):
        x, y, z = g.split(g.pos)
        v = g.math('FRACT', g.mul(z, rows))
        base = g.scale(base, g.add(.74, g.mul(g.noise(1.6, 5, .6, vec=g.stretched(.5, .5, 5), offset=4), .55)))
        base = g.mix(g.mul(g.smooth(.45, .75, v), .35), base, '#e8a86a')
        gap = g.max(g.inv(g.smooth(.03, .12, v)), g.smooth(.95, 1.0, v))
        return g.mix(g.mul(gap, .8), base, '#2e1620')
    return surface(name, color, rough=.8, edge=.6, edge_color='#ffd0a0', wear=0, tone=.16, scratch=.2, dirt=.15, custom=look, wheel=True)


def bow(at, size, mat, node, turn=0.0):
    """Two loops, two tails and a knot; stands on `at`, seen from +x."""
    m = place(at, (0, 0, turn), (size,) * 3)
    for s in (-1, 1):
        loop = [m @ V(0, s * y, z) for y, z in ((.05, .12), (.35, .55), (.85, .72), (1.0, .42), (.62, .12), (.05, .1))]
        for i, w in enumerate((0,)):
            sweep('loop', round_path(loop, .2 * size), [(-.22 * size, -.035 * size), (.22 * size, -.035 * size), (.22 * size, .035 * size), (-.22 * size, .035 * size)], mat, up=(1, 0, 0), node=node)
        hull('tail', [m @ V(x, s * y, z) for x in (-.18, .18) for y, z in ((.05, .06), (.18, .14), (.7, -.02), (.85, -.02))], mat, bevel=.02 * size, node=node)
    ball('knot', m @ V(0, 0, .14), .2 * size, mat, (1.1, .9, .8), seg=(14, 10), node=node)
