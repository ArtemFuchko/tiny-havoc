"""The winter world: ice road, ice cliffs, snow, striped bumpers, wrapping paper."""
from tile import *
from frost import snow
from asphalt import near, scatter

ROAD = (28, 28)
WIDE = (40.8, 28)


def cracks(g, base, scale, seed, much=.9, wide=.011):
    """Ice breaks into large plates: white lines with a pale rim on one side."""
    edge = g.voronoi(scale, vec=(1, .62), feature='DISTANCE_TO_EDGE')
    some = g.smooth(.46, .54, g.noise(.10, 1, offset=seed))
    base = g.mix(g.mul(g.mul(g.inv(g.smooth(.0, wide * 7, edge)), some), .30 * much), base, '#d6efff')
    return g.mix(g.mul(g.mul(g.inv(g.smooth(wide * .35, wide, edge)), some), much), base, '#f6fcff')


def ice_look(bright='#a9dcff', deep='#2f62c8', forward=True):
    """Clouds in the ice, white scratches along the way and a few long cracks."""
    def look(g, base):
        clouds = g.noise(.16, 4, .55, vec=(1, .5) if forward else (1.6, .35), offset=3)
        base = g.mix(g.smooth(.50, .74, clouds), base, bright)
        base = g.mix(g.mul(g.inv(g.smooth(.28, .46, clouds)), .62), base, deep)
        streak = g.noise(1.9, 5, .62, vec=(2.4, .10), offset=8)
        base = g.mix(g.mul(g.smooth(.60, .74, streak), .60), base, '#e4f5ff')
        thin = g.inv(g.smooth(.004, .016, g.abs(g.sub(g.noise(1.1, 2, .5, vec=(2.0, .09), offset=15), .5))))
        base = g.mix(g.mul(thin, .75), base, '#ffffff')
        base = cracks(g, base, .115, 27)
        return cracks(g, base, .30, 33, .45, .016)
    return look


def ice(size=ROAD):
    """The road: snow blown in from both sides."""
    edge = size[0] / 2
    def look(g, base):
        base = ice_look()(g, base)
        x, y, z = g.split(g.pos)
        blown = g.add(g.smooth(edge - 5.4, edge, g.abs(x)), g.mul(g.sub(g.noise(.55, 5, .62, vec=(1, .4), offset=33), .5), 1.5))
        dust = g.mul(g.smooth(.58, .72, g.noise(.35, 5, .6, vec=(1.4, .4), offset=40)), .35)
        return g.mix(g.max(g.smooth(.55, .80, blown), dust), base, '#f3f8ff')
    mat = surface('ice', '#5fa3ee', rough=.3, edge=0, wear=0, scratch=0, dirt=0, tone=.12, shade=.35, custom=look, wheel=True)
    hills = on_grid(waves(256, *size, 3, 1.5), *size)
    sheet('ice', size, lambda x, y: hills(x, y) * .10, mat)


def lake():
    """Ice of a lake, seen from any side: darker, large plates, no snow."""
    mat = surface('lake', '#4c93e2', rough=.2, edge=0, wear=0, scratch=0, dirt=0, tone=.14, shade=.35, custom=ice_look('#86c6fa', '#1f4db0', forward=False), wheel=True)
    sheet('lake', ROAD, lambda x, y: x * 0, mat, cells=8)


def cliff():
    """Frozen waterfall to drive on: ribs run up the wall. x goes along the road here, y up; 14 by 14."""
    def look(g, base):
        ribs = g.noise(1.0, 4, .55, vec=(1.5, .13), offset=4)
        base = g.mix(g.smooth(.52, .70, ribs), base, '#b5e4ff')
        base = g.mix(g.mul(g.inv(g.smooth(.30, .46, ribs)), .75), base, '#1d55c4')
        fine = g.noise(4.2, 3, .6, vec=(1.6, .10), offset=9)
        base = g.mix(g.mul(g.smooth(.60, .72, fine), .55), base, '#ffffff')
        return cracks(g, base, .22, 21, .8)
    mat = surface('cliff', '#4a9cf0', rough=.25, edge=.5, edge_color='#ffffff', wear=0, scratch=0, dirt=0, tone=.14, shade=.7, shadow='#1c46a8', custom=look, wheel=True)
    rng = np.random.default_rng(4)
    at, high = np.sort(rng.uniform(0, 14, 17)), rng.uniform(.25, .75, 17)
    wide = rng.uniform(.5, 1.0, 17)
    small = on_grid(waves(256, 14, 14, 8, 1.6), 14, 14)
    def heights(x, y):
        bend = .35 * np.sin(y / 14 * math.tau) + .15 * np.sin(y / 14 * math.tau * 2 + 1)
        out = np.zeros_like(x)
        for a, h, w in zip(at, high, wide):
            d = np.abs((x + 7 + bend - a + 7) % 14 - 7) / w
            out = np.maximum(out, h * np.sqrt(np.clip(1 - d ** 2, 0, 1)))
        return out + small(x, y) * .10
    sheet('cliff', (14, 14), heights, mat, cells=420)


def ground():
    """Snow with soft drifts, 24 by 24."""
    def look(g, base):
        hollow = g.noise(.22, 4, .5, offset=5)
        base = g.mix(g.mul(g.inv(g.smooth(.34, .56, hollow)), .55), base, '#a9c2f4')
        base = g.mix(g.mul(g.smooth(.58, .74, hollow), .6), base, '#ffffff')
        return g.mix(g.mul(g.smooth(.70, .74, g.noise(9, 2, .7, offset=12)), .5), base, '#ffffff')
    mat = surface('drift', '#e3ecff', rough=.9, edge=0, wear=0, scratch=0, dirt=0, tone=.06, shade=.8, shadow='#7c98e0', custom=look, wheel=True)
    hills = on_grid(waves(256, 24, 24, 11, 1.9), 24, 24)
    sheet('drift', (24, 24), lambda x, y: hills(x, y) * .9, mat)


def glossy(name, color, **kw):
    return surface(name, color, **{**dict(rough=.3, edge=.7, edge_color='#ffffff', wear=.10, wear_color='#b8aab8', wear_metal=0, scratch=.35, dirt=.08, tone=.14, wheel=True), **kw})


def striped(g, base, long=2.0, lean=.42, other='#fbf4f2'):
    x, y, z = g.split(g.pos)
    v = g.math('FRACT', g.math('DIVIDE', g.sub(y, g.mul(x, lean)), long))
    base = g.mix(g.mul(g.smooth(.485, .50, v), g.inv(g.smooth(.985, 1.0, v))), base, other)
    seam = g.min(g.abs(g.sub(v, .49)), g.min(v, g.inv(v)))
    base = g.mix(g.mul(g.inv(g.smooth(.006, .022, seam)), .55), base, '#8a1420')
    return g.scale(base, g.add(.88, g.mul(g.noise(1.6, 4, .6, offset=5), .24)))


def candy():
    """Bumper beside the road, 2.4 by 8 rolled flat: slanted stripes, a little snow in the corners."""
    sheet('candy', (2.4, 8), lambda x, y: x * 0, glossy('red', '#e0202a', edge=0, wear=0, custom=striped), cells=8)


def wrap():
    """Wrapping paper with a golden ribbon in the middle, 28 by 28: ramps and big presents."""
    def look(g, base):
        x, y, z = g.split(g.pos)
        base = g.scale(base, g.add(.86, g.mul(g.noise(.35, 4, .55, offset=3), .30)))
        u, v = g.math('FRACT', g.mul(g.add(x, y), 1 / 7)), g.math('FRACT', g.mul(g.sub(x, y), 1 / 7))
        d = g.math('SQRT', g.add(g.pow(g.sub(u, .5), 2), g.pow(g.sub(v, .5), 2)))
        base = g.mix(g.mul(g.inv(g.smooth(.085, .10, d)), .85), base, '#ff8f7a')
        gold = g.mix(g.mul(g.noise(2.0, 3, .6, vec=(2.2, .12), offset=6), .6), '#ffd23e', '#f09a10')
        gold = g.mix(near(g, g.abs(x), 2.25, .17), gold, '#fff3b0')
        base = g.mix(near(g, x, 0, 2.95, .2), base, '#8e1420')
        return g.mix(near(g, x, 0, 2.6), base, gold)
    fold = lambda x: np.clip((2.7 - np.abs(x)) / .2, 0, 1) * .16
    sheet('paper', (28, 28), lambda x, y: fold(x), glossy('paper', '#d81f2c', edge=0, wear=0, scratch=.15, custom=look), cells=280)


def planks():
    """Snowy boards of a bridge, across the road, 28 by 14."""
    from asphalt import timbers
    mats = timbers(('#a5632f', '#94552a', '#b4703a'), 'plank', then=lambda g, b: g.mix(g.smooth(.60, .70, g.noise(.5, 5, .6, offset=30)), b, '#eef4ff'))
    box('under', (28, 14, .2), (0, 0, -.7), black('gap', '#2a1a1c'), bevel=0)
    for i in range(7):
        box('board', (27.96, 1.92, .5), (0, -7 + (i + .5) * 2, -.25 + RND.uniform(-.05, .05)), mats[i % 3], rot=(RND.uniform(-.8, .8), 0, 0), bevel=.07, seg=2)


PICTURES = {
    'w_ice': (ice, ROAD, (2048, 2048), dict(relief=.03)), 'w_wide': (lambda: ice(WIDE), WIDE, (2984, 2048), dict(relief=.03)), 'w_lake': (lake, ROAD, (1024, 1024), dict(relief=.03)), 'w_cliff': (cliff, (14, 14), (1024, 1024)), 'w_snow': (ground, (24, 24), (1024, 1024)),
    'w_candy': (candy, (2.4, 8), (192, 640), dict(normal=0)), 'w_wrap': (wrap, (28, 28), (1024, 1024), dict(relief=.02)), 'w_planks': (planks, (28, 14), (1024, 512)),
}
