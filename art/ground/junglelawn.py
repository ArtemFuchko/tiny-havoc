"""What a player draws on the ground of a plot in the jungle town: stepping stones in moss, chips of bark, a floor of bamboo, a mosaic, a pond, and the edges around them."""
from tile import *
from jungle import moss_bed, slab_stone
from snowyard import cells


def steps():
    """Round flat stones with moss between them, 6 by 6."""
    moss_bed((6, 6))
    mats = [slab_stone(20 + i, c) for i, c in enumerate(('#dcb68a', '#cfa67a', '#e6c79e', '#c49a72'))]
    for k, (c, poly) in enumerate(cells(17, 6, 6, 9)):
        far = [p * (1 - .16 / max(.25, float(np.hypot(*p)))) for p in poly]
        soft = []  # corners cut twice make a round stone
        for a, b in zip(far, far[1:] + far[:1]):
            soft += [a * .72 + b * .28, a * .28 + b * .72]
        z = RND.uniform(-.05, .04)
        hull('step', [V(c[0] - 3 + p[0] * q, c[1] - 3 + p[1] * q, h + z) for h, q in ((-.35, 1), (-.02, .97)) for p in soft], mats[(k * 3) % 4], bevel=.09, seg=3)


def chips():
    """Bark in small pieces, thrown over each other, 6 by 6."""
    box('under', (6, 6, .2), (0, 0, -.40), surface('chipsoil', '#5a3018', rough=.95, edge=0, wear=0, scratch=0, dirt=0, tone=.3, wheel=True), bevel=0)
    fibre = lambda g, b: g.scale(b, g.add(.72, g.mul(g.noise(4.0, 4, .62, vec=(.6, 3.2), offset=2), .52)))
    mats = [surface(f'chip{i}', c, rough=.9, edge=.8, edge_color=e, wear=0, scratch=.2, dirt=.1, tone=.22, shadow='#3a1a0c', custom=fibre, wheel=True) for i, (c, e) in enumerate((('#a8642e', '#ecb47a'), ('#8a4c22', '#d8985c'), ('#c07c40', '#ffd09a'), ('#744020', '#c4875a')))]
    rnd = random.Random(12)
    for i in range(430):
        x, y, a = rnd.uniform(-3, 3), rnd.uniform(-3, 3), rnd.uniform(0, 360)
        long, wide = rnd.uniform(.26, .56), rnd.uniform(.11, .20)
        for dx in (0, 6 if x < 0 else -6):
            for dy in (0, 6 if y < 0 else -6):
                if abs(x + dx) > 3.4 or abs(y + dy) > 3.4:
                    continue
                m = place((x + dx, y + dy, -.28 + .26 * i / 430), (rnd.uniform(-14, 14) if not (dx or dy) else 0, 0, a))
                hull('chip', [m @ V(u * long / 2, v * wide / 2, z) for u, v in ((-1, -.5), (-.8, .9), (.7, 1), (1, .3), (.85, -.9), (-.6, -1)) for z in (0, .06)], mats[i * 7 % 4], bevel=.012, seg=1)


def canes():
    """A floor of bamboo, the poles lie across x, 6 by 6; ropes hold them."""
    box('under', (6, 6, .2), (0, 0, -.5), black('gap', '#3a200e'), bevel=0)
    look = lambda g, b: g.mix(g.mul(g.smooth(.52, .72, g.noise(1.0, 3, .6, vec=(2.2, .5))), .5), b, '#b8742a')
    mats = [surface(f'pole{i}', c, rough=.5, edge=.7, edge_color='#fff0ba', wear=0, scratch=.25, dirt=.08, tone=.2, shadow='#7a3f12', custom=look, wheel=True) for i, c in enumerate(('#e2aa42', '#d59a34', '#ecbc5c'))]
    joint = surface('joint', '#a8662a', rough=.6, edge=.6, edge_color='#ffe0a0', wear=0, tone=.2, wheel=True)
    n = 15
    for i in range(n):
        x = -3 + (i + .5) * 6 / n
        cyl('pole', (x, -3, -.17), (x, 3, -.17), 6 / n * .495, mats[i * 7 % 3], seg=18, bevel=0)
        for k in range(3):
            y = -3 + (i * .77 + k * 2) % 6
            ring('joint', (x, y, -.17), (0, 1, 0), 6 / n * .485, .028, joint, seg=18, sides=6)
    rope = surface('floor_rope', '#e2c084', rough=.95, edge=.5, wear=0, tone=.2, scratch=0, dirt=.08, wheel=True)
    for y in (-1.5, 1.5):
        for i in range(n):
            x = -3 + (i + .5) * 6 / n
            tube('rope', [(x - 3 / n, y, -.03), (x - 1.4 / n, y + .03, .03), (x + 1.4 / n, y - .03, .03), (x + 3 / n, y, -.03)], .045, rope, corner=.05, sides=7)


def mosaic():
    """Broken tiles in the colours of parrots, a flower in the middle, 5 by 5."""
    box('under', (5, 5, .2), (0, 0, -.34), surface('grout', '#e8dcc6', rough=.95, edge=0, wear=0, scratch=0, dirt=0, tone=.2, wheel=True), bevel=0)
    def paint_(color, light):
        return surface('bit' + color, color, rough=.35, edge=.8, edge_color=light, wear=0, scratch=.2, dirt=.08, tone=.2, wheel=True)
    sea, leafy, sun_, pink, white_ = paint_('#22a8b8', '#a8f4f4'), paint_('#3fae4a', '#c8f8a0'), paint_('#ffc02a', '#fff4b0'), paint_('#ff5a8a', '#ffc8d8'), paint_('#fff2dc', '#ffffff')
    for k, (c, poly) in enumerate(cells(150, 5, 5, 21)):
        x, y = c[0] - 2.5, c[1] - 2.5
        r, a = math.hypot(x, y), math.atan2(y, x)
        petal = 1.62 * (.62 + .38 * abs(math.cos(a * 2.5)) ** .7)
        corner = math.hypot(2.5 - abs(x), 2.5 - abs(y))
        mat = sun_ if r < .46 else pink if r < petal else white_ if r < petal + .32 else leafy if corner < 1.0 else sun_ if corner < 1.26 else sea
        far = [p * (1 - .035 / max(.10, float(np.hypot(*p)))) for p in poly]
        hull('bit', [V(x + p[0] * q, y + p[1] * q, h) for h, q in ((-.3, 1), (.0, .96)) for p in far], mat, bevel=.022, seg=2)


def pond():
    """Clear green water, the light of the sun dances on it, 9 by 9."""
    def look(g, base):
        base = g.mix(g.smooth(.46, .72, g.noise(.30, 4, .55, offset=3)), base, '#5fe0cc')
        base = g.mix(g.mul(g.inv(g.smooth(.28, .46, g.noise(.30, 4, .55, offset=3))), .7), base, '#12848c')
        bent = g.add(g.voronoi(.62, vec=(1, .8), feature='DISTANCE_TO_EDGE'), g.mul(g.sub(g.noise(.9, 3, .6, offset=8), .5), .05))
        base = g.mix(g.mul(g.inv(g.smooth(.0, .10, bent)), .55), base, '#a4f6dc')
        return g.mix(g.mul(g.inv(g.smooth(.010, .030, bent)), .85), base, '#f2fff4')
    mat = surface('pond', '#2cb8b0', rough=.2, edge=0, wear=0, scratch=0, dirt=0, tone=.10, shade=.2, custom=look, wheel=True)
    ripples = on_grid(waves(128, 9, 9, 4, 1.5), 9, 9)
    sheet('pond', (9, 9), lambda x, y: ripples(x, y) * .05, mat, cells=128)


def rim():
    """Round stones in moss along a street or a pond, 1 by 4; what they enclose is on the left."""
    moss_bed((1, 4))
    mats = [slab_stone(30 + i, c) for i, c in enumerate(('#c8b8a4', '#b4a498', '#dccab0'))]
    y = -2.0
    for i, long in enumerate((.72, .92, .66, .88, .82)):
        box('stone', (RND.uniform(.70, .82), long - .10, .55), (-.03, y + long / 2, -.20), mats[i % 3], rot=(0, 0, RND.uniform(-5, 5)), bevel=.20, seg=4)
        y += long
    green = surface('rim_moss', '#6fb82e', rough=.95, edge=.5, edge_color='#d0f06a', wear=0, scratch=0, dirt=0, tone=.32, shadow='#2a5a18', wheel=True)
    for i in range(9):
        ball('moss', (.36 + RND.uniform(-.06, .06), -1.9 + i * .47, .0), RND.uniform(.10, .19), green, scale=(1, 1.5, .5), seg=(12, 7))


def rail():
    """A pole of bamboo tied down with rope, 1 by 4."""
    box('under', (1, 4, .2), (0, 0, -.5), black('gap', '#3a200e'), bevel=0)
    look = lambda g, b: g.mix(g.mul(g.smooth(.52, .72, g.noise(1.0, 3, .6, vec=(2.2, .5))), .5), b, '#b8742a')
    pole = surface('rail', '#dda23a', rough=.5, edge=.7, edge_color='#fff0ba', wear=0, scratch=.25, dirt=.08, tone=.2, shadow='#7a3f12', custom=look, wheel=True)
    for x, r in ((-.22, .27), (.26, .23)):
        cyl('pole', (x, -2, -.18), (x, 2, -.18), r, pole, seg=20, bevel=0)
        for y in (-1.45, .55) if x < 0 else (-.45, 1.5):
            ring('joint', (x, y, -.18), (0, 1, 0), r * .98, .035, pole, seg=20, sides=6)
    rope = surface('floor_rope', '#e2c084', rough=.95, edge=.5, wear=0, tone=.2, scratch=0, dirt=.08, wheel=True)
    for y in (-1.0, 1.0):
        for d in (-.09, 0, .09):
            tube('rope', [(-.52, y + d, -.2), (-.40, y + d, .02), (-.22, y + d, .12), (.02, y + d, .02), (.26, y + d, .08), (.42, y + d, .0), (.52, y + d, -.2)], .05, rope, corner=.04, sides=7)


HALF = dict(normal=2)
PICTURES = {
    'j_steps': (steps, (6, 6), (768, 768), HALF), 'j_chips': (chips, (6, 6), (768, 768), HALF), 'j_canes': (canes, (6, 6), (768, 768), HALF), 'j_mosaic': (mosaic, (5, 5), (768, 768), HALF),
    'j_pond': (pond, (9, 9), (768, 768), dict(normal=2, relief=.02)), 'j_rim': (rim, (1, 4), (192, 768), HALF), 'j_rail': (rail, (1, 4), (192, 768), HALF),
}
