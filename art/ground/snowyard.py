"""What a player draws on the ground of a plot in the winter town: cobbles, planks, ice, trodden snow, a chequered floor, and snowy edges."""
from tile import *
from frost import snow
from asphalt import scatter
from frozen import ice_look

SNOWY = '#eef4ff'


def dusted(g, base, much=.5, seed=5):
    """Snow left lying in patches."""
    return g.mix(g.smooth(.60 - much * .12, .64 - much * .12, g.noise(.55, 5, .62, offset=seed)), base, SNOWY)


def cells(count, w, h, seed, rounds=6):
    """Random stones that fit together and repeat: corners of every cell around its middle."""
    rng = np.random.default_rng(seed)
    at = rng.uniform(0, 1, (count, 2)) * (w, h)
    for turn in range(rounds):
        near = np.concatenate([at + (i * w, j * h) for i in (0, -1, 1) for j in (0, -1, 1)])
        out = []
        for k, c in enumerate(at):
            poly = [np.array(p) for p in ((-2, -2), (2, -2), (2, 2), (-2, 2))]
            for q in np.delete(near, k, 0):
                d = (q - c) / 2
                if d @ d > 8:
                    continue
                cut = []
                for a, b in zip(poly, poly[1:] + poly[:1]):
                    u, v = d @ d - a @ d, d @ d - b @ d
                    if u >= 0:
                        cut.append(a)
                    if (u > 0) != (v > 0):
                        cut.append(a + (b - a) * u / (u - v))
                poly = cut
            out.append((c, poly))
        at = np.array([(c + np.mean(poly, 0) * (.6 if turn < rounds - 1 else 0)) % (w, h) for c, poly in out])
    return out


def cobble():
    """Flat stones of a cleared path, a little snow left on them, 6 by 6."""
    box('under', (6, 6, .2), (0, 0, -.40), surface('gapsoil', '#6d6470', rough=.95, edge=0, wear=0, scratch=0, dirt=0, tone=.3, wheel=True), bevel=0)
    look = lambda g, b: dusted(g, g.scale(b, g.add(.84, g.mul(g.noise(2.6, 5, .65, offset=3), .30))), .04, 9)
    mats = [surface(f'cobble{i}', c, rough=.85, edge=.8, edge_color='#f6ecdc', wear=0, scratch=.25, dirt=.15, tone=.18, custom=look, wheel=True) for i, c in enumerate(('#b0a094', '#9c9290', '#c0b0a0', '#8f8688'))]
    for k, (c, poly) in enumerate(cells(30, 6, 6, 5)):
        shrink = [p * (1 - .055 / max(.2, float(np.hypot(*p)))) for p in poly]
        z = RND.uniform(-.03, .02)
        hull('cobble', [V(c[0] - 3 + p[0] * q, c[1] - 3 + p[1] * q, h + z) for h, q in ((-.3, 1), (0, .97)) for p in shrink], mats[(k * 7) % 4], bevel=.07, seg=3)


def deck():
    """Planks of a terrace with snow in the corners, 6 by 6; they lie across x."""
    def look(g, base):
        fibre = g.noise(1.5, 5, .62, vec=(.16, 2.6), offset=2)
        base = g.scale(base, g.add(.74, g.mul(fibre, .50)))
        return dusted(g, base, .12, 21)
    mats = [surface(f'plank{i}', c, rough=.8, edge=.8, edge_color='#ffdcaa', wear=0, scratch=.35, dirt=.15, tone=.18, custom=look, wheel=True) for i, c in enumerate(('#b5763c', '#a5682f', '#c48448'))]
    box('under', (6, 6, .2), (0, 0, -.5), black('gap', '#2a1a14'), bevel=0)
    nail = steel('nail', '#8a8794', rust=.3, wear=.2, wheel=True)
    for i in range(10):
        x = -2.7 + i * .6
        cut = (i * 1.7) % 6 - 3
        for y0, y1 in ((cut, cut + 6),):
            box('plank', (.55, y1 - y0 - .05, .3), (x, (y0 + y1) / 2, -.15 + RND.uniform(-.015, .015)), mats[i * 7 % 3], bevel=.05, seg=2)
            ball('nail', (x - .15, y0 + .16, .01), .05, nail, scale=(1, 1, .6), seg=(10, 6))
            scatter([(x + a, y) for a in (-.15, .15) for y in (y0 + .16, y1 - .16)])


def ice():
    """Smooth ice of a rink or a pond, white scratches and cracks, 9 by 9."""
    def look(g, base):
        base = g.mix(g.smooth(.48, .72, g.noise(.35, 4, .55, offset=3)), base, '#9fdcff')
        base = g.mix(g.mul(g.inv(g.smooth(.28, .46, g.noise(.35, 4, .55, offset=3))), .6), base, '#2f7fe0')
        edge = g.voronoi(.42, vec=(1, .8), feature='DISTANCE_TO_EDGE')
        base = g.mix(g.mul(g.inv(g.smooth(0, .10, edge)), .35), base, '#d8f2ff')
        base = g.mix(g.mul(g.inv(g.smooth(.008, .022, edge)), .95), base, '#f8fdff')
        for seed, vec in ((8, (2.2, .12)), (15, (.14, 2.0))):
            thin = g.inv(g.smooth(.004, .014, g.abs(g.sub(g.noise(1.0, 2, .5, vec=vec, offset=seed), .5))))
            base = g.mix(g.mul(thin, .5), base, '#ffffff')
        return base
    mat = surface('rink', '#58b4f6', rough=.2, edge=0, wear=0, scratch=0, dirt=0, tone=.10, shade=.2, custom=look, wheel=True)
    sheet('rink', (9, 9), lambda x, y: x * 0, mat, cells=8)


def packed():
    """Snow trodden by many feet, 6 by 6."""
    def look(g, base):
        base = g.mix(g.mul(g.smooth(.45, .62, g.noise(.7, 4, .6, offset=4)), .6), base, '#c4d6f6')
        return g.scale(base, g.add(.92, g.mul(g.noise(5, 3, .7, offset=9), .14)))
    mat = surface('packed', '#dfe9fc', rough=.95, edge=0, wear=0, scratch=0, dirt=0, tone=.08, shade=.9, shadow='#7c98e0', custom=look, wheel=True)
    lumps, fine_ = on_grid(waves(192, 6, 6, 31, 1.2), 6, 6), on_grid(waves(192, 6, 6, 5, .6), 6, 6)
    steps = [(RND.uniform(-3, 3), RND.uniform(-3, 3), RND.uniform(0, math.pi)) for _ in range(30)]

    def heights(x, y):
        z = lumps(x, y) * .16 + fine_(x, y) * .05
        for sx, sy, a in steps:
            dx, dy = (x - sx + 3) % 6 - 3, (y - sy + 3) % 6 - 3
            u, v = dx * math.cos(a) + dy * math.sin(a), -dx * math.sin(a) + dy * math.cos(a)
            z = z - .11 * np.exp(-((u / .24) ** 4 + (v / .12) ** 4))
        return z
    sheet('packed', (6, 6), heights, mat, cells=320)


def checker():
    """A chequered dance floor with snow blown over it, 4 by 4."""
    box('under', (4, 4, .2), (0, 0, -.5), black('gap', '#1a1820'), bevel=0)
    look = lambda g, b: dusted(g, g.scale(b, g.add(.88, g.mul(g.noise(2.4, 5, .65, offset=3), .24))), .10, 31)
    mats = [surface(f'tile{i}', c, rough=.4, edge=.8, edge_color=e, wear=.1, wear_color='#a8a4b0', wear_metal=0, scratch=.35, dirt=.1, tone=.12, custom=look, wheel=True) for i, (c, e) in enumerate((('#33303c', '#8a88a0'), ('#f2ece2', '#ffffff')))]
    for i in range(4):
        for k in range(4):
            box('tile', (.95, .95, .4), (-1.5 + i, -1.5 + k, -.2 + RND.uniform(-.01, .01)), mats[(i + k) % 2], bevel=.05, seg=3)


def _snowy(name, colors, light, cover):
    """An edge of stones or wood under a pillow of snow, 1 by 4; what it encloses is on the left."""
    box('under', (1.0, 4, .2), (0, 0, -.5), black('gap', '#4a5a86'), bevel=0)
    mats = [surface(f'{name}{i}', c, rough=.85, edge=.9, edge_color=light, wear=0, scratch=.3, dirt=.15, tone=.16, wheel=True) for i, c in enumerate(colors)]
    y, white = -2.0, snow()
    for i, long in enumerate((.92, 1.08, .86, 1.14)):
        box(name, (.94, long - .07, .5), (0, y + long / 2, -.25), mats[i % len(mats)], rot=(0, 0, RND.uniform(-2, 2)), bevel=.12, seg=3)
        w = cover * RND.uniform(.85, 1.1)
        box('pillow', (w, long * .98, .26), (.5 - w / 2 + .02, y + long / 2, .05), white, rot=(0, 0, RND.uniform(-4, 4)), bevel=.12, seg=4)
        y += long


HALF = dict(normal=2)
PICTURES = {
    'n_cobble': (cobble, (6, 6), (768, 768), HALF), 'n_deck': (deck, (6, 6), (768, 768), HALF), 'n_ice': (ice, (9, 9), (768, 768), dict(normal=2, relief=.02)), 'n_packed': (packed, (6, 6), (768, 768), HALF), 'n_checker': (checker, (4, 4), (768, 768), HALF),
    'n_rim': (lambda: _snowy('rim', ('#a39a9c', '#b4aaa4', '#928a92'), '#f0ecf0', .62), (1, 4), (192, 768), HALF), 'n_beam': (lambda: _snowy('beam', ('#a5682f', '#8f5626'), '#ffd8a0', .5), (1, 4), (192, 768), HALF),
    'n_bank': (lambda: _snowy('bank', ('#8f98b4', '#a4acc6'), '#f0f4ff', .74), (1, 4), (192, 768), HALF),
}
