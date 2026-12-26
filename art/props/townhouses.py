"""Houses of the town in summer: +x is the front. A cottage with a red roof, a villa with a blue one, a bakery, a shop, a water tower, a fountain."""
from garagekit import *

PICTURE = 1536


def tiles(name, color, ridge='x'):
    """Roof tiles in rows; `ridge` is the direction of the ridge."""
    def look(g, base):
        x, y, z = g.split(g.pos)
        row = g.mul(z, 3.4)
        u = g.add(g.mul(x if ridge == 'x' else y, 2.6), g.mul(g.math('FLOOR', row), .5))
        v = g.math('FRACT', row)
        round_ = g.abs(g.sub(g.math('FRACT', u), .5))
        tint = g.noise(1.0, 0, vec=g.vec(g.mul(g.math('FLOOR', u), 3.7), g.mul(g.math('FLOOR', row), 5.3), 0.0), offset=3)
        base = g.mix(g.smooth(.35, .65, tint), g.scale(base, .82), g.scale(base, 1.16))
        gap = g.max(g.smooth(.40, .48, round_), g.inv(g.smooth(.04, .16, g.sub(v, g.mul(round_, .35)))))
        return g.mix(g.mul(gap, .55), base, '#3a1a24')
    return surface(name, color, rough=.6, edge=.6, edge_color='#ffe0c8', wear=0, tone=.14, scratch=.15, dirt=.12, custom=look, wheel=True)


def plaster(name, color):
    return surface(name, color, rough=.85, edge=.5, edge_color='#fffaf0', wear=.08, wear_color='#b89a7a', wear_metal=0, tone=.16, scratch=.15, dirt=.2)


TRIM = ('#a86a36', '#f6efe2')


def trims():
    return surface('house_trim', TRIM[0], rough=.65, edge=.8, edge_color='#ffdca8', wear=0, tone=.2, scratch=.2, dirt=.15), surface('house_white', TRIM[1], rough=.6, edge=.6, wear=0, tone=.1, scratch=.1, dirt=.1)


def pane(o, at, w, h, node, turn=0, shutters=None, box_=False):
    m = place(o + V(at), (0, 0, turn))
    brown, white = trims()
    k = dict(node=node, rot=(0, 0, turn))
    glass_ = surface('house_glass', '#3f8fd8', rough=.15, edge=.3, edge_color='#d8f4ff', wear=0, scratch=0, dirt=0, tone=.3, wheel=True, custom=lambda g, b: g.mix(g.smooth(.5, .9, g.math('FRACT', g.mul(g.add(g.add(g.split(g.pos)[0], g.split(g.pos)[1]), g.split(g.pos)[2]), .8))), b, '#9fdcff'))
    box('glass', (.06, w, h), m @ V(.02, 0, h / 2), glass_, bevel=0, **k)
    for s in (-1, 1):
        box('jamb', (.16, .12, h + .24), m @ V(.06, s * (w / 2 + .05), h / 2), white, bevel=.025, **k)
        box('jamb', (.16, w + .24, .12), m @ V(.06, 0, h / 2 + s * (h / 2 + .05)), white, bevel=.025, **k)
        if shutters:
            box('shutter', (.10, w * .42, h + .1), m @ V(.06, s * (w * .76 + .10), h / 2), shutters, bevel=.03, **k)
    box('bar', (.09, .06, h), m @ V(.06, 0, h / 2), white, bevel=.01, **k)
    box('bar', (.09, w, .06), m @ V(.06, 0, h * .55), white, bevel=.01, **k)
    if box_:
        box('sill', (.34, w + .3, .24), m @ V(.22, 0, -.12), brown, bevel=.04, **k)
        for i in range(5):
            blossom(m @ V(.24, (i - 2) * w / 4.6, .10 + .05 * (i % 2)), node, i)


def blossom(p, node, i=0, r=.11):
    c = ('#ff5a7a', '#ffd23a', '#fff4f8', '#ff8a3a', '#c06aff')[i % 5]
    leaf = surface('leaf', '#4fa02a', rough=.8, edge=.8, edge_color='#c8f07a', wear=0, scratch=0, dirt=0, tone=.3)
    ball('leaf', V(p) - V(0, 0, r * .8), r * 1.15, leaf, (1, 1, .7), seg=(8, 6), node=node)
    ball('flower', V(p) + V(0, 0, r * .2), r, surface('petal' + c, c, rough=.6, wear=0, scratch=0, dirt=0, tone=.1), (1, 1, .7), seg=(8, 6), node=node)


def door(o, at, w, h, node, color, turn=0):
    brown, white = trims()
    m = place(o + V(at), (0, 0, turn))
    k = dict(node=node, rot=(0, 0, turn))
    box('frame', (.14, w + .3, h + .18), m @ V(.03, 0, h / 2 + .06), white, bevel=.03, **k)
    box('door', (.16, w, h), m @ V(.08, 0, h / 2), surface('door' + color, color, rough=.5, edge=.8, edge_color='#ffe0c0', wear=0, tone=.16, scratch=.2, dirt=.15), bevel=.03, **k)
    for z in (.30, .70):
        box('panel', (.06, w * .62, h * .26), m @ V(.17, 0, h * z), surface('door' + color, color), bevel=.02, **k)
    ball('knob', m @ V(.22, w * .34, h * .46), .07, gold('brass'), seg=(10, 8), node=node)
    for i in range(2):
        box('step', (.5 + .35 * i, w + .5 + .3 * i, .16), m @ V(.3 + .14 * i, 0, .10 - .12 * i), plaster('stone_step', '#b9b2ac'), bevel=.04, **k)


def gable(o, x0, x1, half, z, rise, node, mat, board, along='x', over=.45):
    """Two slopes of tiles; the ridge lies along x or y."""
    slope = math.atan2(rise, half)
    long = math.hypot(half, rise) + over
    turn = 0 if along == 'x' else 90
    base = place(o, (0, 0, turn))
    for s in (-1, 1):
        mid = lambda d, up: V((x0 + x1) / 2, s * (half - math.cos(slope) * (d - over)) + s * math.sin(slope) * up, z + math.sin(slope) * (d - over) + math.cos(slope) * up)
        r = place((0, 0, 0), (0, 0, turn)) @ place((0, 0, 0), (-s * math.degrees(slope), 0, 0))
        for size, up, m, bevel in (((x1 - x0 + .1, long, .16), .06, board, .03), ((x1 - x0 + .34, long + .10, .18), .20, mat, .06)):
            part = box('roof', size, (0, 0, 0), m, bevel=bevel, node=node)
            part.mesh.transform(place(base @ mid(long / 2, up)) @ r)
    a, b = base @ V(x0 - .2, 0, z + rise + .28), base @ V(x1 + .2, 0, z + rise + .28)
    cyl('ridge', a, b, .17, mat, seg=12, bevel=.03, node=node)


def cottage():
    o = spot('cottage')
    brown, white = trims()
    wall, red = plaster('cream', '#f3e2bf'), tiles('tile_red', '#d43a28')
    k = dict(node='cottage')
    box('base', (5.0, 4.8, .4), o + V(0, 0, .2), plaster('stone_step', '#b9b2ac'), bevel=.05, **k)
    box('wall', (4.6, 4.4, 2.9), o + V(0, 0, 1.6), wall, bevel=.04, **k)
    hull('gable', [o + V(x, y, z) for x in (-2.3, 2.3) for y, z in ((-2.2, 2.95), (2.2, 2.95), (0, 5.2))], wall, bevel=.04, **k)
    gable(o, -2.65, 2.75, 2.2, 3.0, 2.3, 'cottage', red, brown)
    beam('beam', o + V(2.36, -2.2, 3.0), o + V(2.36, 2.2, 3.0), .2, .2, brown, **k)
    door(o, (2.3, -1.05, .32), 1.0, 1.9, 'cottage', '#2f8a5a')
    pane(o, (2.3, 1.0, 1.2), 1.15, 1.1, 'cottage', box_=True)
    pane(o, (2.3, 0, 3.5), .8, .8, 'cottage')
    for s in (-1, 1):
        for x in (-1.1, 1.1):
            pane(o, (x, s * 2.2, 1.3), .95, 1.1, 'cottage', turn=s * 90, shutters=surface('shutter', '#3f8fd0', rough=.5, edge=.8, wear=0, tone=.14, scratch=.2))
    box('chimney', (.7, .7, 1.8), o + V(-1.1, 1.1, 4.7), plaster('brick_red', '#b8583a'), bevel=.04, **k)
    box('rim', (.86, .86, .18), o + V(-1.1, 1.1, 5.6), plaster('stone_step', '#b9b2ac'), bevel=.04, **k)
    for y in (-2.3, 2.3):
        bush(o + V(2.7, y * 1.05, 0), 'cottage', .46, y)


def villa():
    o = spot('villa')
    brown, white = trims()
    wall, blue, blue_ = plaster('sand', '#eccb92'), tiles('tile_blue_y', '#2f66c8', 'y'), tiles('tile_blue', '#2f66c8')
    k = dict(node='villa')
    box('base', (4.6, 6.0, .4), o + V(0, 0, .2), plaster('stone_step', '#b9b2ac'), bevel=.05, **k)
    box('wall', (4.2, 5.6, 2.9), o + V(0, 0, 1.6), wall, bevel=.04, **k)
    hull('gable', [o + V(x, y, z) for y in (-2.8, 2.8) for x, z in ((-2.1, 2.95), (2.1, 2.95), (0, 4.9))], wall, bevel=.04, **k)
    gable(o, -3.15, 3.15, 2.1, 3.0, 2.0, 'villa', blue, brown, along='y')
    # Porch
    hull('dormer', [o + V(x, y, z) for x in (.6, 2.5) for y, z in ((-1.0, 3.0), (1.0, 3.0), (1.0, 3.7), (-1.0, 3.7), (0, 4.6))], wall, bevel=.04, **k)
    gable(o + V(1.7, 0, 0), -1.2, 1.1, 1.0, 3.72, .95, 'villa', blue_, brown, over=.3)
    pane(o, (2.5, 0, 3.3), .85, .8, 'villa')
    door(o, (2.1, 0, .32), 1.05, 1.95, 'villa', '#c8482a')
    for s in (-1, 1):
        cyl('column', o + V(3.0, s * 1.0, .2), o + V(3.0, s * 1.0, 2.8), .12, white, seg=12, **k)
        pane(o, (2.1, s * 1.85, 1.2), 1.05, 1.1, 'villa', box_=True)
        pane(o, (0, s * 2.8, 1.3), 1.0, 1.1, 'villa', turn=s * 90)
    box('porch', (1.3, 2.5, .2), o + V(2.7, 0, 2.85), brown, bevel=.04, **k)
    bush(o + V(2.7, -2.7, 0), 'villa', .5, 1)
    bush(o + V(2.7, 2.7, 0), 'villa', .42, 4)


def awning(o, x, y0, y1, z, color, node, out=1.2):
    striped = surface('awning' + color, color, rough=.7, edge=.5, edge_color='#ffffff', wear=0, tone=.1, scratch=0, dirt=.1, custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.split(g.pos)[1], 1.6)), .5), b, '#fff8f0'))
    hull('awning', [o + V(x + a, y, z + b) for y in (y0, y1) for a, b in ((0, .75), (0, .62), (out, .05), (out, -.06))], striped, bevel=.03, node=node)
    n = round((y1 - y0) * 1.6)
    for i in range(n * 2):
        y = y0 + (i + .5) * (y1 - y0) / (n * 2)
        cyl('scallop', o + V(x + out - .03, y, z - .05), o + V(x + out + .04, y, z - .05), (y1 - y0) / (n * 4), striped, seg=12, bevel=0, node=node)


def bakery():
    o = spot('bakery')
    brown, white = trims()
    wall = plaster('bread_wall', '#d99a56')
    k = dict(node='bakery')
    box('base', (5.0, 5.8, .4), o + V(0, 0, .2), plaster('stone_step', '#b9b2ac'), bevel=.05, **k)
    box('wall', (4.6, 5.4, 3.5), o + V(0, 0, 1.9), wall, bevel=.05, **k)
    box('cornice', (5.0, 5.8, .34), o + V(0, 0, 3.75), brown, bevel=.07, **k)
    box('attic', (4.2, 5.0, .7), o + V(0, 0, 4.2), wall, bevel=.06, **k)
    box('top', (4.5, 5.3, .22), o + V(0, 0, 4.6), brown, bevel=.05, **k)
    awning(o, 2.3, -2.5, 2.5, 2.55, '#e03226', 'bakery')
    door(o, (2.3, -1.6, .32), 1.05, 1.95, 'bakery', '#8a4a22')
    pane(o, (2.3, .75, .95), 2.4, 1.35, 'bakery')
    for i in range(5):
        ball('bun', o + V(2.55, -.15 + i * .45, 1.12), .17, surface('bun', '#d98a34', rough=.5, edge=.5, edge_color='#ffe0a0', wear=0, tone=.24, scratch=0, dirt=0), (1, 1, .8), seg=(12, 8), **k)
    for s in (-1, 1):
        pane(o, (.0, s * 2.7, 1.3), 1.2, 1.2, 'bakery', turn=s * 90, box_=True)
    # The loaf on the roof
    crust = surface('crust', '#e0902c', rough=.45, edge=.5, edge_color='#ffe8a8', wear=0, tone=.26, scratch=0, dirt=0, shadow='#7a3a0c')
    ball('loaf', o + V(0, 0, 5.45), 1.0, crust, (.92, 2.5, .82), rot=(0, 0, 14), seg=(30, 18), **k)
    m = place(o + V(0, 0, 5.45), (0, 0, 14))
    for i in range(4):
        y = -1.5 + i * 1.0
        tube('cut', [m @ V(-.45, y - .28, .60 - .07 * y * y * .3), m @ V(0, y, .84 - .08 * y * y * .4), m @ V(.45, y + .28, .60 - .07 * y * y * .3)], .10, surface('crumb', '#fbe2a4', rough=.8, wear=0, scratch=0, dirt=0), corner=.2, sides=8, **k)


def shop():
    o = spot('kiosk')
    brown, white = trims()
    wall, blue = plaster('shop_wall', '#f2e6d2'), tiles('tile_blue', '#2f66c8')
    k = dict(node='kiosk')
    box('base', (4.8, 5.2, .4), o + V(0, 0, .2), plaster('stone_step', '#b9b2ac'), bevel=.05, **k)
    box('wall', (4.4, 4.8, 3.0), o + V(0, 0, 1.65), wall, bevel=.05, **k)
    hull('gable', [o + V(x, y, z) for x in (-2.2, 2.2) for y, z in ((-2.4, 3.1), (2.4, 3.1), (0, 5.1))], wall, bevel=.04, **k)
    gable(o, -2.55, 2.65, 2.4, 3.15, 2.05, 'kiosk', blue, brown)
    awning(o, 2.2, -2.2, 2.2, 2.35, '#f07a1c', 'kiosk')
    box('sign', (.2, 2.6, .62), o + V(2.36, 0, 3.35), white, bevel=.06, **k)
    for i, c in enumerate(('#e03226', '#ffc21c', '#3fae3a', '#2f7fe8')):
        ball('fruit', o + V(2.50, -.78 + i * .52, 3.35), .17, surface('fruit' + c, c, rough=.3, wear=0, scratch=0, dirt=0), (.6, 1, 1), seg=(12, 8), **k)
    door(o, (2.2, 0, .32), 1.0, 1.9, 'kiosk', '#2a6a9a')
    for s in (-1, 1):
        pane(o, (2.2, s * 1.45, 1.0), .95, 1.15, 'kiosk')
        pane(o, (0, s * 2.4, 1.3), 1.1, 1.1, 'kiosk', turn=s * 90)
        box('box', (.8, 1.1, .5), o + V(3.0, s * 1.55, .30), brown, bevel=.04, **k)
        for i in range(8):
            ball('fruit', o + V(2.78 + .22 * (i // 4) * 1.6, s * 1.55 - .36 + (i % 4) * .24, .62), .15, surface('fruit' + ('#e03226' if s > 0 else '#f0a01c'), '#e03226' if s > 0 else '#f0a01c', rough=.3, wear=0, scratch=0, dirt=0), seg=(9, 7), **k)


def watertower():
    o = spot('watertower')
    grey, red = steel('tower_steel', '#a9b4c4', rust=.25, wear=.3, edge=.8), tiles('tile_red', '#d43a28')
    k = dict(node='watertower')
    for i in range(4):
        a = math.pi / 4 + i * math.pi / 2
        p = lambda r, z, t=a: o + V(math.cos(t) * r, math.sin(t) * r, z)
        beam('leg', p(2.3, 0), p(1.6, 6.0), .34, .34, grey, bevel=.05, **k)
        box('foot', (.8, .8, .4), p(2.3, .15), plaster('stone_step', '#b9b2ac'), bevel=.06, **k)
        b = a + math.pi / 2
        for z0, z1 in ((.6, 3.0), (3.1, 5.6)):
            r0, r1 = 2.3 - .7 * z0 / 6, 2.3 - .7 * z1 / 6
            cyl('brace', p(r0, z0), p(r1, z1, b), .07, grey, seg=8, **k)
            cyl('brace', p(r0, z0, b), p(r1, z1), .07, grey, seg=8, **k)
        cyl('ring', p(1.95, 3.05), p(1.95, 3.05, b), .10, grey, seg=8, **k)
    lathe('walk', [(5.9, .0001), (5.9, 2.5), (6.1, 2.55), (6.15, .0001)], grey, origin=o, axis=(0, 0, 1), seg=28, sharp=30, **k)
    ring('rail', o + V(0, 0, 6.8), (0, 0, 1), 2.45, .06, red, seg=28, sides=6, **k)
    for i in range(12):
        a = math.tau * i / 12
        cyl('post', o + V(math.cos(a) * 2.45, math.sin(a) * 2.45, 6.1), o + V(math.cos(a) * 2.45, math.sin(a) * 2.45, 6.8), .05, red, seg=6, bevel=0, **k)
    staves = steel('tank', '#93a3ba', rust=.3, wear=.3, custom=lambda g, b: g.scale(b, g.sub(1, g.mul(g.smooth(.90, .97, g.math('FRACT', g.mul(g.math('ARCTAN2', g.sub(g.split(g.pos)[1], o.y), g.sub(g.split(g.pos)[0], o.x)), 3.2))), .45))))
    lathe('tank', [(6.12, .0001), (6.12, 2.0), (8.7, 2.0), (8.7, .0001)], staves, origin=o, axis=(0, 0, 1), seg=32, sharp=30, **k)
    for z in (6.5, 7.4, 8.3):
        ring('hoop', o + V(0, 0, z), (0, 0, 1), 2.02, .07, grey, seg=32, sides=6, **k)
    lathe('roof', [(8.6, 2.0), (8.62, 2.45), (8.8, 2.45), (10.3, .25), (10.6, .16), (10.8, .0001)], red, origin=o, axis=(0, 0, 1), seg=28, sharp=30, **k)


def fountain():
    o = spot('fountain')
    stone = plaster('fountain_stone', '#d8cfc0')
    water = surface('water', '#58b8f0', rough=.1, edge=.3, edge_color='#ffffff', wear=0, scratch=0, dirt=0, tone=.2, custom=lambda g, b: g.mix(g.mul(g.inv(g.smooth(.02, .08, g.voronoi(1.8, feature='DISTANCE_TO_EDGE'))), .5), b, '#e8faff'))
    k = dict(origin=o, axis=(0, 0, 1), node='fountain', sharp=35)
    lathe('pool', [(0, .0001), (0, 2.5), (.22, 2.5), (.3, 2.3), (.75, 2.3), (.92, 2.42), (.95, 2.1), (.85, 2.0), (.55, 1.98)], stone, seg=36, **k)
    lathe('water', [(.70, .0001), (.70, 2.05)], water, seg=36, **k)
    lathe('stem', [(.5, .0001), (.5, .6), (.9, .42), (1.5, .30), (1.75, .42), (1.9, 1.15), (2.05, 1.22), (2.05, 1.05), (1.95, .0001)], stone, seg=28, **k)
    lathe('water2', [(2.0, .0001), (2.0, 1.08)], water, seg=28, **k)
    lathe('top', [(1.95, .0001), (1.95, .25), (2.5, .16), (2.7, .3), (2.85, .28), (3.0, .0001)], stone, seg=20, **k)
    for i in range(8):
        a = math.tau * i / 8
        d = V(math.cos(a), math.sin(a), 0)
        tube('jet', [o + V(0, 0, 2.95) + d * .1, o + V(0, 0, 3.35) + d * .5, o + V(0, 0, 3.0) + d * .95, o + V(0, 0, 2.05) + d * 1.05], .055, water, corner=.3, sides=6, node='fountain')


def build():
    for make in (cottage, villa, bakery, shop, watertower, fountain):
        make()
