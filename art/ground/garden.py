"""What a player draws on the ground of a plot in the summer town: slabs, gravel, a striped lawn, steel plates, water, and the stones along their edges."""
from tile import *
from asphalt import cracks, scatter
from yard import grass  # noqa: F401  the lawn itself


def slabs():
    """Concrete slabs with worn corners, 6 by 6."""
    look = lambda g, b: g.mix(g.mul(cracks(g, .8, .010, 4.0, .5), .6), g.scale(b, g.add(.90, g.mul(g.noise(3.2, 4, .65, offset=6), .20))), '#6f665c')
    mats = [surface(f'slab{i}', c, rough=.9, edge=.8, edge_color='#fffaf0', wear=.15, wear_color='#9a8f84', wear_metal=0, scratch=.2, dirt=.25, tone=.12, wheel=True, custom=look) for i, c in enumerate(('#c9c0b2', '#beb5a8', '#d4cbbc'))]
    box('under', (6, 6, .2), (0, 0, -.5), surface('moss', '#6d8a3c', rough=.95, edge=0, wear=0, scratch=0, dirt=0, tone=.4, wheel=True), bevel=0)
    for i in range(4):
        for k in range(4):
            box('slab', (1.40, 1.40, .4), (-2.25 + i * 1.5, -2.25 + k * 1.5, -.2 + RND.uniform(-.02, .02)), mats[(i * 2 + k + i * k) % 3], rot=(RND.uniform(-.6, .6), RND.uniform(-.6, .6), RND.uniform(-1, 1)), bevel=.07, seg=3)


def gravel():
    """Trodden sand full of round pebbles, 6 by 6."""
    def look(g, base):
        base = g.scale(base, g.add(.88, g.mul(g.noise(1.4, 4, .6, offset=9), .24)))
        for size, seed, share, dark_, light in ((3.6, 0, .30, '#8a6f56', '#d8c6ac'), (1.9, 3, .55, '#7f7468', '#c9c1b6')):
            cell = g.voronoi(size, vec=(1, 1 + seed * .01))
            rare = g.math('GREATER_THAN', g.split(g.voronoi(size, vec=(1, 1 + seed * .01), out='Color'))[seed % 3], share)
            base = g.mix(g.mul(g.inv(g.smooth(.30 / size * 1.0, .36 / size * 1.0, cell)), rare), base, dark_)
            base = g.mix(g.mul(g.inv(g.smooth(.20 / size, .28 / size, cell)), rare), base, light)
        return base
    mat = surface('gravel', '#d9ab6c', rough=.95, edge=0, wear=0, scratch=0, dirt=0, tone=.12, shade=.8, shadow='#6a4524', custom=look, wheel=True)
    hills = on_grid(waves(128, 6, 6, 11, 1.4), 6, 6)
    sheet('gravel', (6, 6), lambda x, y: hills(x, y) * .10, mat)
    round_ = [surface(f'pebble{i}', c, rough=.8, edge=.6, edge_color='#fff6e4', wear=0, scratch=0, dirt=.1, tone=.2, wheel=True) for i, c in enumerate(('#c8b8a4', '#a89c90', '#e0cfb4'))]
    for i, mat in enumerate(round_):
        ball('pebble', (0, 0, .05), .13 + i * .03, mat, scale=(1.2, .9, .6), seg=(12, 8))
        scatter([(RND.uniform(-3, 3), RND.uniform(-3, 3)) for _ in range(16)])


def mown():
    """A lawn with stripes of a mower, 8 by 8, two metres a pair."""
    def look(g, base):
        x, y, z = g.split(g.pos)
        wave = g.math('SINE', g.mul(x, math.tau / 2))
        base = g.mix(g.smooth(-.12, .12, wave), base, '#9ad93a')
        blades = g.noise(11, 3, .7, vec=(1.6, .3), offset=12)
        base = g.mix(g.mul(g.smooth(.58, .66, blades), .4), base, '#d2f268')
        return g.mix(g.mul(g.inv(g.smooth(.34, .42, blades)), .35), base, '#3f8a1c')
    mat = surface('mown', '#63b524', rough=.95, edge=0, wear=0, scratch=0, dirt=0, tone=.06, shade=.8, shadow='#2f5a14', custom=look, wheel=True)
    sheet('mown', (8, 8), lambda x, y: np.sin(x * np.pi) * .06, mat)


def plate():
    """Steel plates with a pattern against slipping, bolts in the corners, 4 by 4."""
    look = lambda g, b: g.scale(b, g.add(.84, g.mul(g.noise(2.4, 5, .65, offset=3), .30)))
    steel_ = [steel(f'plate{i}', c, rust=.12, wear=.3, wear_color='#dfe4f0', scratch=.6, tone=.12, dirt=.25, custom=look, wheel=True) for i, c in enumerate(('#8d94a8', '#7f869b'))]
    rib = steel('rib', '#b9c0d2', rust=.05, wear=.5, wear_color='#f0f4ff', scratch=.3, wheel=True)
    box('under', (4, 4, .2), (0, 0, -.5), black('gap', '#2a2832'), bevel=0)
    for i in range(2):
        for k in range(2):
            box('plate', (1.94, 1.94, .3), (-1 + i * 2, -1 + k * 2, -.15), steel_[(i + k) % 2], bevel=.05, seg=2)
    spots = [(-1.86 + i * .372, -1.86 + k * .372, (i + k) % 2) for i in range(11) for k in range(11) if abs(-1.86 + i * .372) % 2 > .1 and all(abs(abs(v) - c) > .24 or abs(abs(w) - d) > .24 for v, w in ((-1.86 + i * .372, -1.86 + k * .372),) for c in (.16, 1.84) for d in (.16, 1.84))]
    for turn in (0, 1):
        box('rib', (.25, .075, .07), (0, 0, .015), rib, rot=(0, 0, 45 + 90 * turn), bevel=.02, seg=2)
        scatter([(x, y) for x, y, t in spots if t == turn])
    ball('bolt', (0, 0, .02), .10, steel('bolt', '#d6dae6', rust=.1, wear=.3, wheel=True), scale=(1, 1, .6), seg=(14, 8))
    scatter([(a * c, b * d) for a in (-1, 1) for b in (-1, 1) for c in (.2, 1.8) for d in (.2, 1.8)])


def water():
    """Clear water of a pond with light lines on it, 9 by 9."""
    def look(g, base):
        base = g.mix(g.mul(g.smooth(.42, .66, g.noise(.35, 3, .5, offset=4)), .6), base, '#2a8fe6')
        for scale, wide, color, much in ((.62, .055, '#8fe2ff', .75), (1.25, .035, '#d8f6ff', .45)):
            bend = g.noise(.8, 2, .5, offset=scale)
            edge = g.voronoi(scale, vec=(1, 1.35), feature='DISTANCE_TO_EDGE')
            line = g.inv(g.smooth(wide * .5, wide, edge))
            base = g.mix(g.mul(g.mul(line, g.smooth(.35, .55, bend)), much), base, color)
        return base
    mat = surface('water', '#3aaaf2', rough=.2, edge=0, wear=0, scratch=0, dirt=0, tone=.10, shade=.2, custom=look, wheel=True)
    sheet('water', (9, 9), lambda x, y: x * 0, mat, cells=8)


def _edge(name, color, light, wobble=.03):
    """Stones one behind the other, 1 by 4; what they enclose is on the left."""
    box('under', (1.0, 4, .2), (0, 0, -.5), black('gap', '#3a3128'), bevel=0)
    look = lambda g, b: g.scale(b, g.add(.84, g.mul(g.noise(2.6, 5, .65, offset=3), .30)))
    mats = [surface(f'{name}{i}', c, rough=.85, edge=.9, edge_color=light, wear=.15, wear_color='#8a7e72', wear_metal=0, scratch=.3, dirt=.2, tone=.16, custom=look, wheel=True) for i, c in enumerate(color)]
    y, i = -2.0, 0
    for long in (.86, 1.10, .92, 1.12):
        box(name, (.94, long - .07, .5), (RND.uniform(-wobble, wobble), y + long / 2, -.25 + RND.uniform(-.02, .02)), mats[i % len(mats)], rot=(0, 0, RND.uniform(-2, 2)), bevel=.12, seg=3)
        y, i = y + long, i + 1


def curb():
    _edge('curb', ('#d8ceb8', '#c8bda8', '#e2d8c2'), '#fffaf0', .01)


def bank():
    _edge('bank', ('#8f8a90', '#a39c9e', '#7f7a84'), '#e8e4ea', .03)


def hazard_():
    """A steel strip in yellow and black, 1 by 4."""
    def look(g, base):
        x, y, z = g.split(g.pos)
        wave = g.math('FRACT', g.add(g.mul(g.add(y, g.mul(x, .8)), 1.0), 10))
        base = g.mix(g.smooth(.49, .51, wave), base, '#2a262e')
        return g.scale(base, g.add(.86, g.mul(g.noise(2.4, 5, .65, offset=3), .26)))
    mat = surface('strip', '#f7b51e', rough=.6, edge=.8, edge_color='#fff0b8', wear=.4, wear_color='#9a97a4', scratch=.5, dirt=.25, tone=.10, custom=look, wheel=True)
    box('under', (1.0, 4, .2), (0, 0, -.5), black('gap', '#1a151c'), bevel=0)
    for k in (-1, 1):
        box('strip', (.94, 1.95, .4), (0, k * 1.0, -.2), mat, bevel=.06, seg=2)
    ball('bolt', (0, .16, .02), .10, steel('bolt', '#c3c8d6', rust=.1, wear=.3, wheel=True), scale=(1, 1, .6), seg=(12, 8))
    scatter([(0, .16), (0, 1.84), (0, -.16), (0, -1.84)])


HALF = dict(normal=2)
PICTURES = {
    'y_slabs': (slabs, (6, 6), (768, 768), HALF), 'y_gravel': (gravel, (6, 6), (768, 768), HALF), 'y_mown': (mown, (8, 8), (768, 768), HALF), 'y_plate': (plate, (4, 4), (768, 768), HALF),
    'y_water': (water, (9, 9), (768, 768), HALF), 'y_curb': (curb, (1, 4), (192, 768), HALF), 'y_bank': (bank, (1, 4), (192, 768), HALF), 'y_hazard': (hazard_, (1, 4), (192, 768), HALF),
}
