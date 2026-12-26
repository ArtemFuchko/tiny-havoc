"""The repair shop: asphalt, boards, sheet metal, kerbs, floor and wall."""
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


def lines(g, base, paint_='#f3ede0', edge=True, dashes=True, keep=.42):
    """Edge lines and two dashed lanes, painted long ago."""
    x, y, z = g.split(g.pos)
    mark = 0.0
    if edge:
        mark = g.max(near(g, x, -12.35, .15), near(g, x, 12.35, .15))
    if dashes:
        long = g.max(near(g, y, -8.8, 2.9), near(g, y, 4.2, 2.9))
        mark = g.max(mark, g.mul(g.max(near(g, x, -4.33, .14), near(g, x, 4.33, .14)), long))
    return g.mix(g.mul(mark, chipped(g, keep=keep)), base, paint_)


def tracks(g, base, color='#1d1a24', much=.34):
    """Darker where the wheels go, with the pattern of tyres."""
    x, y, z = g.split(g.pos)
    out = 0.0
    for at in (-9.6, -6.6, -1.5, 1.5, 6.6, 9.6):
        out = g.max(out, near(g, g.add(x, g.mul(g.sub(g.noise(.12, 1, offset=at), .5), 1.6)), at, .45, .28))
    return g.mix(g.mul(g.mul(out, much), g.add(.45, g.mul(g.noise(.9, 4, .6, vec=(1, .22), offset=4), .9))), base, color)


def asphalt():
    def look(g, base):
        stones = g.voronoi(4.6)
        tint = g.split(g.voronoi(4.6, out='Color'))[0]
        base = g.scale(base, g.add(.80, g.mul(tint, .42)))
        base = g.scale(base, g.add(.62, g.mul(g.inv(g.smooth(.10, .34, stones)), .46)))
        base = g.scale(base, g.add(.84, g.mul(g.noise(.22, 3, offset=2), .34)))
        base = tracks(g, base)
        return lines(g, g.mix(g.mul(cracks(g), .85), base, '#16131b'), keep=.38)
    ground = surface('asphalt', '#7d7886', rough=.9, edge=0, wear=0, scratch=0, dirt=.16, dirt_color='#8a6a48', tone=.10, shade=.9, custom=look, wheel=True)
    hills = on_grid(waves(256, *ROAD, 3, 1.4), *ROAD)
    sheet('asphalt', ROAD, lambda x, y: hills(x, y) * .05, ground)
    tar = surface('tar', '#55505e', rough=.95, edge=.35, edge_color='#8d8796', wear=0, scratch=.2, dirt=.1, tone=.2, wheel=True,
                  custom=lambda g, b: tracks(g, g.scale(b, g.add(.78, g.mul(g.inv(g.smooth(.08, .3, g.voronoi(6))), .3))), much=.2))
    for x, y, w, h, turn in ((-7.6, 8.4, 4.6, 2.6, 5), (8.4, -4.5, 2.6, 3.8, -4)):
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


def floorboards(size, rows, mats, thick=.5, gap=.07, uneven=.05, cuts=2, nails=True):
    """Boards along y, staggered."""
    w, h = size
    wide = w / rows
    nail = steel('nail', '#5a5560', rust=.4, wear=.2)
    for i in range(rows):
        shift = RND.random() * h
        ends = sorted((shift + h * k / cuts + RND.uniform(-.1, .1) * h) % h for k in range(cuts))
        for k, start in enumerate(ends):
            long = (ends[(k + 1) % cuts] - start) % h or h
            y = start + long / 2 - h / 2
            x = -w / 2 + (i + .5) * wide
            top = RND.uniform(-uneven, uneven)
            box('board', (wide - gap, long - gap, thick), (x, y, top - thick / 2), mats[RND.randrange(len(mats))], rot=(0, RND.uniform(-.6, .6), 0), bevel=.055, seg=2)
            for e in (-1, 1) if nails else ():
                for s in (-.32, .32):
                    cyl('nail', (x + s * wide, y + e * (long / 2 - .38), top - .02), (x + s * wide, y + e * (long / 2 - .38), top + .025), .085, nail, seg=12, bevel=.012)


def wood():
    mats = timbers(then=lambda g, b: lines(g, tracks(g, b, '#2a140a', .26), dashes=False, keep=.45))
    box('under', (*ROAD, .2), (0, 0, -.7), black('gap', '#1c0f0a'), bevel=0)
    floorboards(ROAD, 9, mats)


def metal():
    def look(g, base):
        x, y, z = g.split(g.pos)
        brushed = g.noise(3.2, 4, .6, vec=(.12, 2.4), offset=3)
        base = g.scale(base, g.add(.78, g.mul(brushed, .40)))
        return lines(g, tracks(g, base, '#16131c', .3), dashes=False, keep=.46)
    plate = steel('plate', '#8f8c9a', rust=.52, wear=.42, wear_color='#c3c0cc', scratch=.9, tone=.26, dirt=.4, custom=look, wheel=True)
    bolt = steel('rivet', '#b2afbc', rust=.2, wear=.3, wheel=True)
    box('under', (*ROAD, .2), (0, 0, -.6), black('gap', '#15121a'), bevel=0)
    for x, y, w, h in ((-6.5, 6.5, 13, 13), (6.5, 6.5, 13, 13), (-9.75, -6.5, 6.5, 13), (0, -6.5, 13, 13), (9.75, -6.5, 6.5, 13)):
        top = RND.uniform(-.03, .03)
        box('plate', (w - .10, h - .10, .4), (x, y, top - .2), plate, rot=(RND.uniform(-.12, .12), RND.uniform(-.15, .15), 0), bevel=.05, seg=2)
        spots = [(s * (w / 2 - .5), -h / 2 + .5 + (h - 1) * i / 7) for s in (-1, 1) for i in range(8)] + [(-w / 2 + .5 + (w - 1) * i / 7, s * (h / 2 - .5)) for s in (-1, 1) for i in range(1, 7)]
        ball('rivet', (x, y, top + .02), .19, bolt, scale=(1, 1, .6), seg=(16, 8))
        scatter(spots)
        # Raised pattern, so that shoes and tyres do not slip.
        n, m = int(w / .95), int(h / .95)
        places = [(((i + .5) / n - .5) * (w - 1.7), ((j + .5) / m - .5) * (h - 1.7), (i + j) % 2) for i in range(n) for j in range(m)]
        for turn in (0, 1):
            ball('grip', (x, y, top), .29, plate, scale=(1, .36, .2), rot=(0, 0, 45 - 90 * turn), seg=(12, 6))
            scatter([(a, b) for a, b, k in places if k == turn])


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


def concrete():
    """Four slabs, cracked and stained. Here a metre of the model is six in the game."""
    def look(g, base):
        base = g.scale(base, g.add(.80, g.mul(g.noise(.5, 5, .6, offset=2), .40)))
        base = g.mix(g.mul(g.smooth(.60, .74, g.noise(.30, 3, .55, offset=11)), .55), base, '#4a3d3a')
        base = g.mix(g.mul(g.smooth(.64, .78, g.noise(.36, 3, .5, offset=17)), .42), base, '#c49a6a')
        return g.mix(g.mul(cracks(g, .5, .010, 5.0, .47), .8), base, '#2a2024')
    mats = [surface(f'slab{i}', c, rough=.9, edge=.6, edge_color='#d8cabb', wear=.3, wear_color='#6f655f', wear_metal=0, scratch=.3, dirt=.2, tone=.18, custom=look, wheel=True) for i, c in enumerate(('#9b918a', '#92887f'))]
    box('under', (16, 16, .2), (0, 0, -.7), black('gap', '#241c1c'), bevel=0)
    for i, (x, y) in enumerate(((-4, -4), (4, -4), (4, 4), (-4, 4))):
        box('slab', (7.93, 7.93, .5), (x, y, -.25 + RND.uniform(-.02, .02)), mats[i % 2], bevel=.07, seg=2)
    iron = steel('grate', '#5d5863', rust=.4, wear=.3, wheel=True)
    box('drain', (1.7, .62, .1), (-1.6, 3.1, .0), black('hole', '#120e12'), bevel=.02)
    for i in range(9):
        box('bar', (.09, .56, .1), (-2.32 + i * .18, 3.1, .05), iron, bevel=.02)
    for dy in (-.33, .33):
        box('rim', (1.8, .09, .12), (-1.6, 3.1 + dy, .05), iron, bevel=.02)


def wall():
    """Boards from the ceiling to the floor, 14 by 14: plaster colour above, blue below a yellow rail."""
    above, below = timbers(('#d6b483', '#cda876', '#dfc092'), 'above'), timbers(('#5878a8', '#4f6d9c', '#6384b4'), 'below')
    box('under', (14, 14, .2), (0, 0, -.6), black('gap', '#2a1c14'), bevel=0)
    for i in range(9):
        x, w = -7 + (i + .5) * 14 / 9, 14 / 9
        box('board', (w - .05, 9.2, .4), (x, 2.4, -.2 + RND.uniform(-.03, .03)), above[RND.randrange(3)], bevel=.05)
        box('board', (w - .05, 4.75, .4), (x, -4.6, -.16 + RND.uniform(-.03, .03)), below[RND.randrange(3)], bevel=.05)
    rail = surface('rail', '#e8a51c', rough=.4, edge=.8, edge_color='#fff0b0', wear=.35, wear_color='#7a5a30', wear_metal=0, dirt=.25, wheel=True)
    box('rail', (18, .34, .3), (0, -2.05, .12), rail, bevel=.07, seg=3)
    box('skirting', (18, .55, .35), (0, -6.72, .15), timbers(('#6b4326',), 'dark')[0], bevel=.08, seg=3)


def beam():
    """Rough timber for legs, tables and beams, 6 by 6."""
    box('under', (6, 6, .2), (0, 0, -.6), black('gap', '#1c0f0a'), bevel=0)
    floorboards((6, 6), 3, timbers(('#c67f38', '#b8702d', '#d08c45')), cuts=1, uneven=.03)


PICTURES = {
    'g_asphalt': (asphalt, ROAD, (2048, 2048)), 'g_wood': (wood, ROAD, (2048, 2048)), 'g_metal': (metal, ROAD, (2048, 2048)), 'g_kerb': (kerb, (1.6, 7), (256, 1024)),
    'g_floor': (concrete, (16, 16), (1536, 1536)), 'g_wall': (wall, (14, 14), (1536, 1536)), 'g_beam': (beam, (6, 6), (512, 512)),
}
