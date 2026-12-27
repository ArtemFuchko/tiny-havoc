"""Asphalt and kerbs of the town, and the words for lines, cracks, tracks and boards that the other grounds share."""
from tile import *

ROAD = (26, 26)  # as wide as the road


def grid(x, y, dx, dy=0, dz=0):
    return Matrix.Translation((x + dx, y + dy, dz))


def near(g, v, at, half, soft=.02):
    """1 in a band around `at`."""
    return g.inv(g.smooth(half - soft, half + soft, g.abs(g.sub(v, at))))


def cracks(g, scale=.35, wide=.012, seed=3.0, often=.52):
    """Thin branching lines, only here and there."""
    line = g.inv(g.smooth(wide * .4, wide, g.abs(g.sub(g.noise(scale, 6, .55, offset=seed), .5))))
    return g.mul(line, g.smooth(often, often + .06, g.noise(.13, 1, offset=seed + 9)))


def chipped(g, seed=0.0, keep=.42):
    """Old road paint: whole in the middle of a stroke, eaten away in spots."""
    return g.smooth(keep - .03, keep + .03, g.add(g.mul(g.noise(2.2, 6, .7, offset=20 + seed), .75), g.mul(g.noise(.4, 2, offset=22 + seed), .25)))


def lines(g, base, paint_='#f3ede0', edge=True, dashes=True, keep=.42, half=12.35, lane=4.33):
    """Edge lines and two dashed lanes, painted long ago."""
    x, y, z = g.split(g.pos)
    mark = 0.0
    if edge:
        mark = g.max(near(g, x, -half, .15), near(g, x, half, .15))
    if dashes:
        long = g.max(near(g, y, -8.8, 2.9), near(g, y, 4.2, 2.9))
        mark = g.max(mark, g.mul(g.max(near(g, x, -lane, .14), near(g, x, lane, .14)), long))
    return g.mix(g.mul(mark, chipped(g, keep=keep)), base, paint_)


def tracks(g, base, color='#1d1a24', much=.34, wheels=(-9.6, -6.6, -1.5, 1.5, 6.6, 9.6)):
    """Darker where the wheels go, with the pattern of tyres."""
    x, y, z = g.split(g.pos)
    out = 0.0
    for at in wheels:
        out = g.max(out, near(g, g.add(x, g.mul(g.sub(g.noise(.12, 1, offset=at), .5), 1.6)), at, .45, .28))
    return g.mix(g.mul(g.mul(out, much), g.add(.45, g.mul(g.noise(.9, 4, .6, vec=(1, .22), offset=4), .9))), base, color)


def asphalt(size=ROAD, wide={}, wheels={}, patches=((-7.6, 8.4, 4.6, 2.6, 5), (8.4, -4.5, 2.6, 3.8, -4))):
    """`wide` goes to `lines`, `wheels` to `tracks`, for a road of another width."""
    def look(g, base):
        stones = g.voronoi(4.6)
        tint = g.split(g.voronoi(4.6, out='Color'))[0]
        base = g.scale(base, g.add(.80, g.mul(tint, .42)))
        base = g.scale(base, g.add(.62, g.mul(g.inv(g.smooth(.10, .34, stones)), .46)))
        base = g.scale(base, g.add(.84, g.mul(g.noise(.22, 3, offset=2), .34)))
        base = tracks(g, base, **wheels)
        return lines(g, g.mix(g.mul(cracks(g), .85), base, '#16131b'), keep=.38, **wide)
    ground = surface('asphalt', '#7d7886', rough=.9, edge=0, wear=0, scratch=0, dirt=.16, dirt_color='#8a6a48', tone=.10, shade=.9, custom=look, wheel=True)
    hills = on_grid(waves(256, *size, 3, 1.4), *size)
    sheet('asphalt', size, lambda x, y: hills(x, y) * .05, ground)
    tar = surface('tar', '#55505e', rough=.95, edge=.35, edge_color='#8d8796', wear=0, scratch=.2, dirt=.1, tone=.2, wheel=True,
                  custom=lambda g, b: tracks(g, g.scale(b, g.add(.78, g.mul(g.inv(g.smooth(.08, .3, g.voronoi(6))), .3))), much=.2))
    for x, y, w, h, turn in patches:
        edge = [(math.cos(t) * w / 2 * (1 + .10 * math.sin(5 * t + x)), math.sin(t) * h / 2 * (1 + .12 * math.sin(4 * t + y))) for t in (math.tau * i / 40 for i in range(40))]
        edge = [(max(-w * .46, min(w * .46, a * 1.25)), max(-h * .46, min(h * .46, b * 1.25))) for a, b in edge]
        deck('patch', [(x + a * math.cos(math.radians(turn)) - b * math.sin(math.radians(turn)), y + a * math.sin(math.radians(turn)) + b * math.cos(math.radians(turn))) for a, b in edge], -.1, .07, tar, bevel=.05)
    iron = steel('lid', '#6c6874', rust=.35, wear=.4)
    lathe('lid', [(0, .0001), (0, 1.0), (.09, 1.0), (.11, .94), (.08, .9), (.08, .0001)], iron, origin=(-2.6, 1.6, .02), axis=(0, 0, 1), seg=40, sharp=30)
    ring('frame', (-2.6, 1.6, .05), (0, 0, 1), 1.1, .09, iron, seg=40, sides=8)
    for i in range(-3, 4):
        for j in range(-3, 4):
            if math.hypot(i, j) < 3.3:
                box('stud', (.15, .15, .06), (-2.6 + i * .25, 1.6 + j * .25, .12), iron, bevel=.02)


TONES = ('#c98540', '#bd7633', '#d6954e', '#b26c2c', '#cf8d49')


def timbers(tones=TONES, name='wood', **kw):
    """Boards of several tones with grain, knots and nail holes."""
    def look(g, base):
        fibre = g.noise(1.5, 5, .62, vec=(2.6, .16), offset=2)
        rings_ = g.math('FRACT', g.add(g.mul(g.noise(.36, 2, .4, vec=(1.6, .20), offset=6), 11), g.mul(fibre, .8)))
        base = g.scale(base, g.add(.70, g.mul(fibre, .56)))
        base = g.mix(g.mul(g.smooth(.55, .95, rings_), .34), base, '#5e2f12')
        knot = g.voronoi(.42, vec=(1.0, .55))
        base = g.mix(g.mul(g.inv(g.smooth(.05, .13, knot)), .75), base, '#4a2410')
        return kw['then'](g, base) if 'then' in kw else base
    return [surface(f'{name}{i}', c, rough=.62, edge=.8, edge_color='#ffd9a0', wear=.12, wear_color='#8a5a30', wear_metal=0, scratch=.35, dirt=.22, dirt_color='#3a2012', tone=.2, custom=look, wheel=True) for i, c in enumerate(tones)]


def scatter(places):
    """More copies of the last part; it stands at the first place itself."""
    part = kit.PARTS[-1]
    x, y = places[0]
    part.mesh.transform(Matrix.Translation((x, y, 0)))
    part.copies.extend(Matrix.Translation((a - x, b - y, 0)) for a, b in places[1:])


def kerb():
    """Red and white stones, 1.6 m by 7 m; the road is on the left."""
    box('under', (1.6, 7, .2), (0, 0, -.4), black('gap', '#1a151c'), bevel=0)
    look = lambda g, b: g.scale(b, g.add(.86, g.mul(g.noise(2.4, 5, .65, offset=3), .26)))
    for y, color in ((-1.75, '#df2f24'), (1.75, '#f6efe2')):
        mat = surface('stone' + color, color, rough=.6, edge=.7, edge_color='#ffffff', wear=.5, wear_color='#8d8791', wear_metal=0, scratch=.5, dirt=.3, tone=.16, custom=look, wheel=True)
        for k in (-1, 1):
            box('stone', (1.52, 1.70, .5), (0, y + k * .87, -.25 + RND.uniform(-.02, .02)), mat, rot=(0, 3.5, RND.uniform(-.8, .8)), bevel=.09, seg=3)


PICTURES = {'g_asphalt': (asphalt, ROAD, (2048, 2048)), 'g_kerb': (kerb, (1.6, 7), (256, 1024))}
