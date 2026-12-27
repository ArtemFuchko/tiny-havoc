"""Out of doors in summer: grass, trodden earth, a wall of corrugated iron, paving stones, a road of asphalt, boards and plates."""
from tile import *
from asphalt import ROAD, asphalt, chipped, cracks, near, scatter, timbers, tracks


def grass():
    """Meadow with darker tufts, lighter blades and a few small flowers, 20 by 20."""
    def look(g, base):
        broad = g.noise(.24, 4, .55, offset=5)
        base = g.mix(g.mul(g.inv(g.smooth(.36, .52, broad)), .60), base, '#4f9a1e')
        base = g.mix(g.mul(g.smooth(.52, .70, broad), .60), base, '#a5d83a')
        tufts = g.voronoi(1.5, vec=(1, .8))
        base = g.scale(base, g.add(.80, g.mul(g.smooth(.05, .45, tufts), .26)))
        blades = g.noise(9, 3, .7, vec=(1.6, .32), offset=12)
        base = g.mix(g.mul(g.smooth(.60, .68, blades), .55), base, '#c8ec5a')
        base = g.mix(g.mul(g.inv(g.smooth(.32, .40, blades)), .45), base, '#3c7f1a')
        cell = g.voronoi(.42)
        rare = g.math('GREATER_THAN', g.split(g.voronoi(.42, out='Color'))[0], .72)
        base = g.mix(g.mul(g.inv(g.smooth(.045, .055, cell)), rare), base, '#fff8e8')
        return g.mix(g.mul(g.inv(g.smooth(.016, .024, cell)), rare), base, '#ffc21c')
    mat = surface('grass', '#77bd2b', rough=.95, edge=0, wear=0, scratch=0, dirt=0, tone=.10, shade=.8, shadow='#2f5a14', custom=look, wheel=True)
    hills = on_grid(waves(256, 20, 20, 21, 1.5), 20, 20)
    sheet('grass', (20, 20), lambda x, y: hills(x, y) * .5, mat)


def earth():
    """Sandy yard with tyre marks and pebbles, 20 by 20."""
    def look(g, base):
        broad = g.noise(.3, 4, .55, offset=3)
        base = g.mix(g.mul(g.inv(g.smooth(.36, .55, broad)), .55), base, '#b98548')
        base = g.mix(g.mul(g.smooth(.55, .72, broad), .5), base, '#ecc78a')
        base = g.scale(base, g.add(.90, g.mul(g.noise(7, 3, .7, offset=9), .22)))
        stone = g.voronoi(1.3)
        rare = g.math('GREATER_THAN', g.split(g.voronoi(1.3, out='Color'))[1], .62)
        base = g.mix(g.mul(g.inv(g.smooth(.13, .15, stone)), rare), base, '#8d7a68')
        base = g.mix(g.mul(g.inv(g.smooth(.08, .11, stone)), rare), base, '#cdbba4')
        return base
    mat = surface('earth', '#d6a562', rough=.95, edge=0, wear=0, scratch=0, dirt=0, tone=.10, shade=.8, shadow='#6a4020', custom=look, wheel=True)
    hills = on_grid(waves(256, 20, 20, 33, 1.6), 20, 20)
    sheet('earth', (20, 20), lambda x, y: hills(x, y) * .35, mat)


def tin():
    """Sheets of corrugated iron, some blue, some rusty; x goes along the wall, y up, 14 by 14."""
    def look(g, base):
        streak = g.noise(1.0, 5, .62, vec=(2.2, .16), offset=7)
        base = g.mix(g.mul(g.smooth(.54, .66, streak), .85), base, '#a8481c')
        base = g.mix(g.mul(g.smooth(.64, .74, streak), .7), base, '#6a2c14')
        return g.scale(base, g.add(.86, g.mul(g.noise(2.4, 4, .6, offset=3), .28)))
    tones = ('#8ea3c4', '#7f93b6', '#a7b2c8', '#b0602c')
    mats = [steel(f'tin{i}', c, rust=.4, wear=.35, wear_color='#d8dcea', scratch=.6, tone=.2, dirt=.3, custom=look, wheel=True) for i, c in enumerate(tones)]
    bolt = steel('bolt', '#c3c8d6', rust=.2, wear=.3, wheel=True)
    box('under', (14, 14, .2), (0, 0, -.9), black('gap', '#1a1620'), bevel=0)
    wide = 14 / 4
    for i in range(4):
        cut = (0.0, 2.6, -1.4, 1.2)[i]
        for k, (y0, y1) in enumerate(((-7, cut), (cut, 7))):
            mat = mats[(i * 2 + k * 3) % 4]
            n = 44
            z = lambda t: .13 * math.sin(t * math.tau * 6) + (.05 if k else 0) + .03 * ((i + k) % 2)
            x = lambda t: -7 + (i + t) * wide
            loft('sheet', [[V(x(j / n), y, z(j / n)) for j in range(n + 1)] for y in (y0 + .02, y1 - .02)], mat, caps=False, closed=False, sharp=80)
            for y in (y0 + .35, y1 - .35):
                for j in range(6):
                    t = (j + .25) / 6
                    ball('bolt', (x(t), y, z(t) + .02), .085, bolt, scale=(1, 1, .6), seg=(10, 6))


def paving():
    """Large light stones of the pavement, 8 by 8."""
    mats = [surface(f'stone{i}', c, rough=.85, edge=.7, edge_color='#fff4e0', wear=.2, wear_color='#8a7a6a', wear_metal=0, scratch=.25, dirt=.2, tone=.16, wheel=True,
                    custom=lambda g, b: g.mix(g.mul(cracks(g, .7, .010, 8.0, .5), .6), b, '#6a5648')) for i, c in enumerate(('#d9c4a2', '#cfb894', '#e2d0b0', '#c9b08a'))]
    box('under', (8, 8, .2), (0, 0, -.5), black('gap', '#6a5a48'), bevel=0)
    rows = 4
    for r in range(rows):
        cuts = sorted((r * .37 + k / 3 + RND.uniform(-.05, .05)) % 1 for k in range(3))
        for k, a in enumerate(cuts):
            b = cuts[(k + 1) % 3] + (1 if k == 2 else 0)
            box('stone', ((b - a) * 8 - .08, 2 - .08, .4), (-4 + (a + b) / 2 * 8, -4 + (r + .5) * 2, -.2 + RND.uniform(-.02, .02)), mats[RND.randrange(4)], bevel=.07, seg=3)


def patched():
    """The road of the yard, 26 by 26: asphalt with a strip of boards and riveted plates laid across it."""
    asphalt()
    boards = timbers()
    under = black('gap', '#1c0f0a')
    box('under', (15.6, 6.2, .1), (-5.2, 6.4, .05), under, bevel=0)
    for i in range(4):
        for x0, x1 in ((-13, -13 + 5.2 + i % 2 * 2.4), (-13 + 5.2 + i % 2 * 2.4, 2.6)):
            box('board', (x1 - x0 - .07, 1.46, .16), ((x0 + x1) / 2, 4.15 + i * 1.5, .16 + RND.uniform(-.02, .02)), boards[RND.randrange(5)], bevel=.05, seg=2)
    plate = steel('plate', '#8f8c9a', rust=.52, wear=.42, wear_color='#c3c0cc', scratch=.9, tone=.26, dirt=.4, wheel=True, custom=lambda g, b: tracks(g, g.scale(b, g.add(.78, g.mul(g.noise(3.2, 4, .6, vec=(.12, 2.4), offset=3), .40))), '#16131c', .3))
    bolt = steel('rivet', '#b2afbc', rust=.2, wear=.3, wheel=True)
    for x, y, w, h in ((8.0, -6.0, 9.6, 6.0), (-7.4, -8.6, 8.4, 5.2)):
        box('plate', (w, h, .18), (x, y, .14), plate, rot=(0, 0, RND.uniform(-2, 2)), bevel=.06, seg=2)
        spots = [(s * (w / 2 - .5), (i / 4 - .5) * (h - 1)) for s in (-1, 1) for i in range(5)] + [((i / 6 - .5) * (w - 1), s * (h / 2 - .5)) for s in (-1, 1) for i in range(1, 6)]
        ball('rivet', (x, y, .23), .20, bolt, scale=(1, 1, .6), seg=(16, 8))
        scatter(spots)


WIDE = (40.8, 28)


def patched_wide():
    """The wide road of the fast tracks: three lanes, boards on the left, plates on the right, an old line of tyres in the middle."""
    asphalt(WIDE, dict(half=19.4, lane=6.6), dict(wheels=(-16.2, -11.4, -9.2, -2.6, 2.6, 9.2, 11.4, 16.2)), ((-3.6, 9.4, 5.2, 2.8, 4), (12.6, -11.0, 3.4, 2.6, -6), (-14.5, -9.6, 4.2, 3.0, 3)))
    boards = timbers()
    box('under', (12.4, 6.2, .1), (-14.0, 3.4, .05), black('gap', '#1c0f0a'), bevel=0)
    for i in range(4):
        cut = -20.4 + 4.6 + i % 2 * 2.6
        for x0, x1 in ((-20.4, cut), (cut, -7.9)):
            box('board', (x1 - x0 - .07, 1.46, .16), ((x0 + x1) / 2, 1.15 + i * 1.5, .16 + RND.uniform(-.02, .02)), boards[RND.randrange(5)], bevel=.05, seg=2)
    plate = steel('plate', '#8f8c9a', rust=.52, wear=.42, wear_color='#c3c0cc', scratch=.9, tone=.26, dirt=.4, wheel=True, custom=lambda g, b: g.scale(b, g.add(.78, g.mul(g.noise(3.2, 4, .6, vec=(.12, 2.4), offset=3), .40))))
    bolt = steel('rivet', '#b2afbc', rust=.2, wear=.3, wheel=True)
    for x, y, w, h in ((14.6, 4.6, 9.4, 6.2), (3.4, -7.6, 8.6, 5.4)):
        box('plate', (w, h, .18), (x, y, .14), plate, rot=(0, 0, RND.uniform(-2, 2)), bevel=.06, seg=2)
        spots = [(s * (w / 2 - .5), (i / 4 - .5) * (h - 1)) for s in (-1, 1) for i in range(5)] + [((i / 6 - .5) * (w - 1), s * (h / 2 - .5)) for s in (-1, 1) for i in range(1, 6)]
        ball('rivet', (x, y, .23), .20, bolt, scale=(1, 1, .6), seg=(16, 8))
        scatter(spots)


def rust():
    """Inside and outside of the giant pipe: bent plates in brown and orange, rows of rivets, streaks where the water ran. x goes along the pipe, y around it, 14 by 14."""
    def look(g, base):
        streak = g.noise(.9, 5, .62, vec=(2.0, .14), offset=7)
        base = g.mix(g.mul(g.smooth(.54, .66, streak), .7), base, '#7a3417')
        base = g.mix(g.mul(g.smooth(.62, .74, g.noise(.55, 5, .65, offset=12)), .85), base, '#f0943e')
        base = g.mix(g.mul(g.smooth(.66, .72, g.noise(1.4, 5, .7, offset=31)), .6), base, '#8fa0b8')
        return g.scale(base, g.add(.82, g.mul(g.noise(2.6, 4, .6, offset=3), .34)))
    mats = [steel(f'rust{i}', c, rust=.35, wear=.4, wear_color='#f0c8a0', scratch=.6, tone=.24, dirt=.35, custom=look, wheel=True) for i, c in enumerate(('#c4622a', '#a6502a', '#8c8698'))]
    bolt = steel('bolt', '#d8a070', rust=.35, wear=.3, wheel=True)
    box('under', (14, 14, .2), (0, 0, -.6), black('gap', '#1a0f0c'), bevel=0)
    for i in range(2):
        for k in range(2):
            shift = 3.5 * (i % 2)
            for dy in (0, 14):
                y = -7 + 3.5 + k * 7 + shift - dy * (1 if k * 7 + shift > 3.6 else 0)
                box('plate', (6.94, 6.94, .3), (-3.5 + i * 7, y, -.12), mats[(i + k * 2) % 3], bevel=.07, seg=2)
    for x in (-6.6, -.4, .4, 6.6):
        ball('bolt', (x, -6.5, .06), .17, bolt, scale=(1, 1, .7), seg=(12, 8))
        scatter([(x, -6.5 + j) for j in range(14)])


def pool():
    """The floor of the car wash: glazed tiles in blues and white, wet, 8 by 8."""
    look = lambda g, b: g.mix(g.mul(g.smooth(.52, .60, g.noise(.45, 3, .5, offset=6)), .30), b, '#dff8ff')
    mats = [surface(f'tile{i}', c, rough=.1, edge=.7, edge_color='#ffffff', wear=0, tone=.14, scratch=.1, dirt=.05, custom=look, wheel=True) for i, c in enumerate(('#4fb4e4', '#6cc6ee', '#3f9fd6', '#e6f6fc'))]
    box('under', (8, 8, .2), (0, 0, -.4), black('gap', '#1f5f8c'), bevel=0)
    for i in range(8):
        for j in range(8):
            mat = mats[3] if (i + j) % 4 == 0 else mats[RND.randrange(3)]
            box('tile', (.93, .93, .3), (-3.5 + i, -3.5 + j, -.15 + RND.uniform(-.015, .015)), mat, bevel=.06, seg=2)


def slick():
    """An oil lake: black, with thin bands in all colours."""
    def look(g, base):
        film = g.math('FRACT', g.add(g.mul(g.noise(.09, 2, .45, offset=4), 4.2), g.mul(g.noise(.4, 2, .5, offset=9), .3)))
        where = g.smooth(.50, .72, g.noise(.12, 3, .5, offset=18))
        for at, color in ((.12, '#c23a8c'), (.30, '#5a48d8'), (.48, '#1f9ad0'), (.66, '#2fb878'), (.84, '#d8a02a')):
            base = g.mix(g.mul(g.mul(near(g, film, at, .06, .08), where), .34), base, color)
        return base
    mat = surface('oil', '#120f18', rough=.1, edge=0, wear=0, scratch=0, dirt=0, tone=.05, shade=.2, custom=look, wheel=True)
    sheet('oil', (28, 28), lambda x, y: x * 0, mat, cells=8)


PICTURES = {
    'y_grass': (grass, (20, 20), (1024, 1024), dict(normal=2)), 'y_earth': (earth, (20, 20), (1024, 1024), dict(normal=2)), 'y_tin': (tin, (14, 14), (1024, 1024), dict(normal=2)),
    'y_paving': (paving, (8, 8), (768, 768), dict(normal=2)), 'y_road': (patched, ROAD, (1792, 1792), dict(normal=2)),
    'y_tiles': (pool, (8, 8), (768, 768), dict(normal=2)),
    'y_wide': (patched_wide, WIDE, (2608, 1792), dict(normal=2)), 'y_rust': (rust, (14, 14), (1024, 1024), dict(normal=2)), 'y_oil': (slick, (28, 28), (1024, 1024), dict(relief=0)),
}
