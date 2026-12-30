"""Ground of the jungle: warm slabs with moss between them, a wall of bark, leaves on dark earth, green water, the skin of the giant snake, bamboo for the edges."""
from tile import *
from asphalt import ROAD, cracks, scatter

WIDE = (40.8, 28)
TONES = ('#e0b98a', '#d3a878', '#ebc89c', '#c99c70', '#dcb494')


def slab_stone(i, color):
    def look(g, b):
        b = g.mix(g.mul(g.smooth(.50, .66, g.noise(.34, 4, .6, offset=5 + i)), .45), b, '#f6dcb4')
        b = g.mix(g.mul(g.inv(g.smooth(.34, .48, g.noise(.42, 4, .6, offset=15 + i))), .45), b, '#a87a5a')
        b = g.mix(g.mul(cracks(g, .22, .006, 6.0, .4), .55), b, '#8a5f48')
        return g.scale(b, g.add(.90, g.mul(g.noise(5, 3, .7, offset=9), .20)))
    return surface(f'slab{i}', color, rough=.62, edge=1.0, edge_color='#fff0d2', wear=0, scratch=.25, dirt=.12, tone=.22, shadow='#6a4636', wheel=True, custom=look)


def moss_bed(size):
    def look(g, b):
        blades = g.noise(3.4, 4, .7, offset=3)
        b = g.mix(g.mul(g.smooth(.52, .66, blades), .8), b, '#86ba38')
        return g.mix(g.mul(g.inv(g.smooth(.32, .44, blades)), .7), b, '#336a1c')
    mat = surface('moss_bed', '#578f28', rough=.95, edge=0, wear=0, scratch=0, dirt=0, tone=.2, shade=.8, shadow='#28520f', custom=look, wheel=True)
    hills = on_grid(waves(256, *size, 9, 1.5), *size)
    sheet('moss', size, lambda x, y: hills(x, y) * .10 - .20, mat)


def slabs(size, rows, long, seed):
    """Rows of slabs, each cut in other places; here and there one has sunk or is missing a corner, moss grows into the gaps."""
    rnd = random.Random(seed)
    w, h = size
    moss_bed(size)
    mats = [slab_stone(i, c) for i, c in enumerate(TONES)]
    deep = h / rows
    for r in range(rows):
        n = round(w / long)
        cuts = [(-w / 2) + w * (k + rnd.uniform(-.22, .22) * (0 < k < n)) / n for k in range(n + 1)]
        for a, b in zip(cuts, cuts[1:]):
            x, y, l, d = (a + b) / 2, -h / 2 + (r + .5) * deep, b - a - rnd.uniform(.16, .34), deep - rnd.uniform(.16, .34)
            box('slab', (l, d, .5), (x, y, -.16 + rnd.uniform(-.05, .05)), mats[rnd.randrange(5)], rot=(rnd.uniform(-.5, .5), rnd.uniform(-.5, .5), rnd.uniform(-.9, .9)), bevel=.17, seg=3)
    green = surface('blade', '#66a82e', rough=.9, edge=.6, edge_color='#d8f47a', wear=0, scratch=0, dirt=0, tone=.3, shadow='#2f6a14', wheel=True)
    for r in range(rows):  # tufts in the joints
        for _ in range(round(w / 3.4)):
            x, y = rnd.uniform(-w / 2, w / 2), -h / 2 + r * deep + rnd.uniform(-.1, .1)
            ball('tuft', (x, y, .10), rnd.uniform(.14, .34), green, scale=(rnd.uniform(1.2, 2.6), .8, .5), seg=(10, 6))
    for i in range(round(w * h / 90)):  # fallen leaves
        a = rnd.uniform(0, 360)
        color = ('#5cb82e', '#8ad03a', '#ff5a8a', '#3f9a3a')[i % 4]
        leaf = surface(f'fallen{i % 4}', color, rough=.6, edge=.5, edge_color='#f0ffb0', wear=0, scratch=0, dirt=0, tone=.2, shadow='#1c4a1a', wheel=True)
        m = place((rnd.uniform(-w / 2, w / 2), rnd.uniform(-h / 2, h / 2), .16), (0, 0, a))
        s = rnd.uniform(.32, .62)
        hull('leaf', [m @ V(x * s, y * s, z) for x, y, z in ((-1, 0, 0), (-.4, .42, .03), (.4, .36, .03), (1, 0, 0), (.4, -.36, .03), (-.4, -.42, .03), (0, 0, .07))], leaf, bevel=0)


def wide():
    slabs(WIDE, 9, 5.8, 4)


def road():
    slabs(ROAD, 9, 4.4, 11)


def bark():
    """A wall of split trunks side by side; x goes along the wall, y up, 14 by 14."""
    rnd = random.Random(3)
    def look(g, b):
        ridges = g.noise(1.5, 5, .65, vec=(1.6, .16), offset=7)
        b = g.scale(b, g.add(.55, g.mul(ridges, .92)))
        b = g.mix(g.mul(g.smooth(.60, .72, g.noise(.5, 4, .6, offset=21)), .75), b, '#6fae2c')
        return g.mix(g.mul(g.smooth(.64, .72, ridges), .35), b, '#e8b078')
    mats = [surface(f'bark{i}', c, rough=.88, edge=.8, edge_color='#f0b880', wear=0, scratch=.4, dirt=.2, tone=.26, shadow='#3a1c10', wheel=True, custom=look) for i, c in enumerate(('#a5663a', '#94552e', '#b67444', '#8a4c2c'))]
    box('under', (14, 14, .2), (0, 0, -1.1), black('gap', '#24100a'), bevel=0)
    cuts = [-7 + 14 * (k + rnd.uniform(-.2, .2) * (0 < k < 8)) / 8 for k in range(9)]
    for i, (a, b) in enumerate(zip(cuts, cuts[1:])):
        wide_, n = b - a - .06, 18
        wave = [rnd.uniform(-.05, .05) for _ in range(n)]
        rows = []
        for j in range(n + 1):
            y = -7 + 14 * j / n
            lift = wave[j % n]
            rows.append([V((a + b) / 2 + wide_ / 2 * t + lift * .8, y, -.75 + (1 - abs(t) ** 2.6) * .85 + lift + .05 * math.sin(t * 9 + i)) for t in (q / 8 for q in range(-8, 9))])
        loft('trunk', rows, mats[(i * 3) % 4], caps=False, closed=False, sharp=80)


def leafy():
    """What lies under the trees: dark green with leaves of three greens drawn on each other and small flowers, 20 by 20."""
    def look(g, b):
        broad = g.noise(.24, 4, .55, offset=5)
        b = g.mix(g.mul(g.inv(g.smooth(.36, .54, broad)), .65), b, '#1f6a2a')
        for i, (scale, color, dark_) in enumerate(((.9, '#4fa834', '#2a7a2a'), (1.25, '#74c438', '#3a8f2e'))):
            cell = g.voronoi(scale, vec=(1, .62))
            rim = g.voronoi(scale, vec=(1, .62), out='Color')
            some = g.math('GREATER_THAN', g.split(rim)[0], .42 + .16 * i)
            b = g.mix(g.mul(g.inv(g.smooth(.56, .60, cell)), some), b, dark_)
            b = g.mix(g.mul(g.inv(g.smooth(.47, .50, cell)), some), b, color)
            b = g.mix(g.mul(g.mul(g.inv(g.smooth(.06, .09, cell)), some), .7), b, '#c8ee6a')
        cell = g.voronoi(.34)
        rare = g.math('GREATER_THAN', g.split(g.voronoi(.34, out='Color'))[1], .80)
        b = g.mix(g.mul(g.inv(g.smooth(.075, .09, cell)), rare), b, '#ff5a92')
        return g.mix(g.mul(g.inv(g.smooth(.020, .03, cell)), rare), b, '#ffe04a')
    mat = surface('leafy', '#358f2c', rough=.9, edge=0, wear=0, scratch=0, dirt=0, tone=.12, shade=.8, shadow='#12401a', custom=look, wheel=True)
    hills = on_grid(waves(256, 20, 20, 21, 1.5), 20, 20)
    sheet('leafy', (20, 20), lambda x, y: hills(x, y) * .5, mat)


def soil():
    """Dark earth with moss, roots and pebbles beside the road, 20 by 20."""
    def look(g, b):
        b = g.mix(g.mul(g.smooth(.50, .62, g.noise(.30, 4, .6, offset=3)), .92), b, '#5fa52a')
        b = g.mix(g.mul(g.smooth(.62, .74, g.noise(.34, 4, .6, offset=8)), .8), b, '#9ad03c')
        roots = g.math('ABSOLUTE', g.sub(g.noise(.42, 3, .5, offset=17), .5))
        b = g.mix(g.mul(g.inv(g.smooth(.008, .016, roots)), .7), b, '#c08a58')
        stone = g.voronoi(1.1)
        rare = g.math('GREATER_THAN', g.split(g.voronoi(1.1, out='Color'))[1], .74)
        b = g.mix(g.mul(g.inv(g.smooth(.14, .16, stone)), rare), b, '#7a6a72')
        b = g.mix(g.mul(g.inv(g.smooth(.08, .11, stone)), rare), b, '#bdb0b4')
        return g.scale(b, g.add(.86, g.mul(g.noise(6, 3, .7, offset=9), .28)))
    mat = surface('soil', '#8a5a34', rough=.95, edge=0, wear=0, scratch=0, dirt=0, tone=.12, shade=.8, shadow='#3a2010', custom=look, wheel=True)
    hills = on_grid(waves(256, 20, 20, 33, 1.6), 20, 20)
    sheet('soil', (20, 20), lambda x, y: hills(x, y) * .4, mat)


def swamp():
    """Green water with light lines and round leaves on it, 28 by 28."""
    def look(g, b):
        b = g.mix(g.mul(g.smooth(.45, .70, g.noise(.10, 3, .5, offset=4)), .6), b, '#1f8a78')
        line = g.math('ABSOLUTE', g.sub(g.noise(.30, 2, .5, offset=12), .5))
        b = g.mix(g.mul(g.inv(g.smooth(.008, .020, line)), .38), b, '#8fe8c0')
        cell = g.voronoi(.42)
        there = g.mul(g.math('GREATER_THAN', g.split(g.voronoi(.42, out='Color'))[0], .45), g.smooth(.42, .48, g.noise(.11, 3, .5, offset=30)))
        b = g.mix(g.mul(g.inv(g.smooth(.56, .58, cell)), there), b, '#1c6a28')
        b = g.mix(g.mul(g.inv(g.smooth(.50, .52, cell)), there), b, '#62bc34')
        return g.mix(g.mul(g.inv(g.smooth(.09, .12, cell)), there), b, '#ff8ab8')
    mat = surface('swamp', '#166a5a', rough=.1, edge=0, wear=0, scratch=0, dirt=0, tone=.06, shade=.2, custom=look, wheel=True)
    sheet('swamp', (28, 28), lambda x, y: x * 0, mat, cells=8)


def scales():
    """The back of the giant snake, y goes along it, its spine is x = 0: scales like roof tiles, pink diamonds with a pale line, 16 by 16."""
    def look(g, b):
        x, y, _ = g.split(g.pos)
        row = g.mul(y, 1 / .8)
        def diamond(cx, cy, long, wide_):
            return g.add(g.mul(g.abs(g.add(x, -cx)), 1 / wide_), g.mul(g.abs(g.add(y, -cy)), 1 / long))
        d = diamond(0, 0, 5.0, 3.4)
        for cx, cy in ((8, 8), (-8, 8), (8, -8), (-8, -8)):
            d = g.min(d, diamond(cx, cy, 5.0, 3.4))
        inner = g.min(diamond(0, 0, 2.3, 1.5), g.min(g.min(diamond(8, 8, 2.3, 1.5), diamond(-8, 8, 2.3, 1.5)), g.min(diamond(8, -8, 2.3, 1.5), diamond(-8, -8, 2.3, 1.5))))
        b = g.mix(g.mul(g.smooth(.45, .60, g.noise(.4, 3, .5, offset=5)), .4), b, '#9ade3e')
        b = g.mix(g.inv(g.smooth(1.10, 1.12, d)), b, '#eaffa4')
        b = g.mix(g.inv(g.smooth(.96, .98, d)), b, '#ff4f86')
        b = g.mix(g.inv(g.smooth(.98, 1.0, inner)), b, '#ffa0bc')
        del row
        return b
    mat = surface('scales', '#56b82a', rough=.5, edge=0, wear=0, scratch=0, dirt=0, tone=.10, shade=.9, shadow='#174a1a', custom=look, wheel=True)

    def heights(x, y):
        s = 1.0
        r = np.floor(y / s)
        u, v = (x / s + .5 * (r % 2)) % 1 - .5, y / s - r
        round_ = np.clip(1 - (2 * np.abs(u)) ** 2.4, 0, 1)
        return .30 * round_ * (1 - v) ** .8 + .06 * v
    sheet('scales', (16, 16), heights, mat, cells=512)


def bamboo():
    """The edge of every road: a fat cane that lies along y, tied with rope twice, 2.6 by 14."""
    cane_ = surface('bamboo', '#e0a63c', rough=.45, edge=.9, edge_color='#fff0b8', wear=0, scratch=.3, dirt=.1, tone=.2, shadow='#7a3f12', wheel=True,
                    custom=lambda g, b: g.mix(g.mul(g.smooth(.52, .70, g.noise(1.2, 3, .6, vec=(2.2, .2))), .45), b, '#b8742a'))
    twine_ = surface('rope', '#d8c49a', rough=.95, edge=.8, edge_color='#fff4d8', wear=0, scratch=0, dirt=.1, tone=.2, shadow='#5a4428', wheel=True,
                     custom=lambda g, b: g.mix(g.mul(g.smooth(.2, .5, g.math('SINE', g.mul(g.add(g.split(g.pos)[0], g.mul(g.split(g.pos)[1], 1.2)), 22))), .5), b, '#94744a'))
    box('under', (2.6, 14, .1), (0, 0, -.5), black('gap', '#3a1f0c'), bevel=0)
    r, line = 1.22, []
    for k in range(6):
        s, e = -7 + 14 * k / 6, -7 + 14 * (k + 1) / 6
        line += [(s, r * 1.05), (s + .16, r * 1.05), (s + .24, r * .97), ((s + e) / 2, r * .94), (e - .24, r * .97), (e - .10, r * 1.05)]
    line.append((7, r * 1.05))
    lathe('cane', line, cane_, origin=(0, 0, -.9), axis=(0, 1, 0), seg=40, sharp=40)
    for y in (-3.5, 3.5):
        for i in range(5):
            ring('rope', (0, y + (i - 2) * .30, -.9), (0, 1, 0), r * 1.03, .17, twine_, seg=36, sides=8)
        tube('knot', [(-1.0, y - .7, .1), (-.2, y, .42), (.9, y + .75, .12)], .17, twine_, corner=.2, sides=8)


def cliff():
    """Layers of brown rock with moss on every step, x goes along it, y up, 14 by 14."""
    rnd = random.Random(12)
    look = lambda g, b: g.mix(g.mul(g.smooth(.54, .64, g.noise(.45, 4, .6, offset=8)), .5), g.scale(b, g.add(.74, g.mul(g.noise(1.4, 5, .65, vec=(.5, 1.6)), .56))), '#d8a878')
    mats = [surface(f'rock{i}', c, rough=.9, edge=1.0, edge_color='#ffdcae', wear=0, scratch=.4, dirt=.2, tone=.26, shadow='#3a2018', wheel=True, custom=look) for i, c in enumerate(('#a5704a', '#94603e', '#b88258'))]
    moss = surface('ledge', '#6fb82e', rough=.95, edge=.5, edge_color='#d0f06a', wear=0, scratch=0, dirt=0, tone=.34, shadow='#2a5a18', wheel=True)
    box('under', (14, 14, .2), (0, 0, -1.4), black('gap', '#2a140c'), bevel=0)
    for r in range(6):
        n = 4 + r % 2
        cuts = [-7 + 14 * ((k + rnd.uniform(-.2, .2) * (0 < k < n)) / n) for k in range(n + 1)]
        for a, b in zip(cuts, cuts[1:]):
            y = -7 + (r + .5) * 14 / 6
            out = rnd.uniform(-.25, .25)
            box('stone', (b - a - .12, 14 / 6 - .12, 1.3), ((a + b) / 2, y, -.75 + out), mats[rnd.randrange(3)], rot=(rnd.uniform(-5, 1), rnd.uniform(-3, 3), rnd.uniform(-2, 2)), bevel=.24, seg=2)
            if rnd.random() < .6:
                ball('moss', ((a + b) / 2 + rnd.uniform(-.5, .5), y + .9, .02 + out), rnd.uniform(.6, 1.0), moss, scale=(1.5, .42, .3), seg=(14, 8))


PICTURES = {
    'j_wide': (wide, WIDE, (2608, 1792), dict(normal=2)), 'j_road': (road, ROAD, (1792, 1792), dict(normal=2)), 'j_bark': (bark, (14, 14), (1024, 1024), dict(normal=2)),
    'j_leafy': (leafy, (20, 20), (1024, 1024), dict(normal=2)), 'j_soil': (soil, (20, 20), (1024, 1024), dict(normal=2)), 'j_swamp': (swamp, (28, 28), (1024, 1024), dict(relief=0)),
    'j_scales': (scales, (16, 16), (1024, 1024), dict(normal=2)), 'j_bamboo': (bamboo, (2.6, 14), (256, 1024), dict(normal=2)), 'j_cliff': (cliff, (14, 14), (1024, 1024), dict(normal=2)),
}
