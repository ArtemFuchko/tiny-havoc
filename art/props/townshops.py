"""What the town has for everybody, +x is the front: a bakery, a fruit shop, the water tower, the fountain."""
from housekit import *

PICTURE, SHARP = 2560, True


def cornice(o, lx, ly, z, node, mat, teeth=True):
    """Fat ledge around a flat roof with teeth under it."""
    box('ledge', (lx + .56, ly + .56, .26), o + V(0, 0, z), mat, bevel=.07, detail=.8, node=node)
    if not teeth:
        return
    for turn, long, out in ((0, ly, lx / 2), (90, lx, ly / 2), (-90, lx, ly / 2)):
        n = round(long / .62)
        m = place(o, (0, 0, turn))
        for i in range(n):
            box('tooth', (.20, .24, .24), m @ V(out + .10, (i - (n - 1) / 2) * long / n, z - .24), mat, rot=(0, 0, turn), bevel=.03, seg=1, node=node)


def loaf(p, node, turn):
    """The sign of the bakery, 3.6 m of bread on two blocks."""
    m = place(p, (0, 0, turn))
    crust = surface('crust', '#e8952c', rough=.45, edge=0, wear=0, tone=.30, scratch=.2, dirt=0, shadow='#7a3a0c', wheel=True, ink=.09,
                    custom=lambda g, b: g.mix(g.mul(g.smooth(.1, .9, g.split(g.normal)[2]), .45), g.scale(b, .86), '#ffc45c'))
    crumb = surface('crumb', '#fde6ac', rough=.85, edge=.6, edge_color='#fffbe0', wear=0, scratch=0, dirt=0, tone=.16, wheel=True, ink=.08)
    r = lambda t: .88 * (1 - abs(t) ** 2.6) ** .5
    n, sides = 16, 18
    ts = [-.985 + 1.97 * i / n for i in range(n + 1)]
    loft('loaf', [[m @ V(math.cos(a) * r(t) * (1 + .03 * math.sin(t * 9)), t * 2.05, .62 + math.sin(a) * r(t) * (.86 if math.sin(a) > 0 else .62)) for a in (math.tau * j / sides for j in range(sides))] for t in ts], crust, bevel=0, sharp=70, detail=1.1, node=node)
    for i in range(4):
        t = -.60 + i * .40
        q = r(t)
        pts = [m @ V(math.cos(a) * q, t * 2.05 + math.cos(a) * -.42, .60 + math.sin(a) * q * .86) for a in (math.radians(d) for d in (28, 60, 92, 124, 152))]
        tube('cut', pts, .12, crumb, corner=.2, sides=8, detail=1.2, node=node)
    for y in (-1.05, 1.05):
        box('block', (1.2, .34, .30), m @ V(0, y, .02), wood(), rot=(0, 0, turn), bevel=.05, node=node)


def table(o, at, node, turn=0):
    """Round table with two stools in front of the bakery."""
    p, brown, iron_ = o + V(at), wood(), dark('house_iron', '#3b3947')
    k = dict(node=node)
    lathe('top', [(.76, .0001), (.76, .56), (.88, .58), (.90, .54), (.90, .0001)], brown, origin=p, axis=(0, 0, 1), seg=18, sharp=35, detail=1.2, **k)
    lathe('leg', [(0, .32), (.06, .30), (.10, .09), (.76, .08)], iron_, origin=p, axis=(0, 0, 1), seg=10, sharp=35, **k)
    lathe('plate', [(.90, .0001), (.90, .20), (.95, .26), (.93, .0001)], white(), origin=p + V(-.08, .12, 0), axis=(0, 0, 1), seg=14, sharp=35, detail=1.4, **k)
    ball('bun', p + V(-.08, .12, 1.0), .14, surface('bun', '#e09a3c', rough=.5, edge=0, wear=0, tone=.3, scratch=0, dirt=0, wheel=True, ink=.04), (1, 1, .8), seg=(10, 7), detail=1.4, **k)
    for i, a in enumerate((turn + 60, turn + 240)):
        q = p + V(math.cos(math.radians(a)) * .98, math.sin(math.radians(a)) * .98, 0)
        lathe('stool', [(.44, .0001), (.44, .27), (.56, .28), (.58, .0001)], brown, origin=q, axis=(0, 0, 1), seg=14, sharp=35, **k)
        for j in range(3):
            b = math.tau * j / 3 + i
            cyl('foot', q + V(math.cos(b) * .27, math.sin(b) * .27, 0), q + V(math.cos(b) * .13, math.sin(b) * .13, .46), .045, brown, seg=7, bevel=0, **k)


def bakery():
    node = 'bakery'
    o, k = spot(node), dict(node=node)
    wall, brown = plaster('bread_wall', '#e2a45a', .8, offset=27, brick='#b4543a'), wood()
    footing(o, 5.0, 5.8, node, seed=7)
    box('wall', (4.6, 5.4, 3.3), o + V(0, 0, 2.0), wall, bevel=.05, **k)
    quoins(o, 2.3, 2.7, .42, 3.5, node, mat=stone('bread_stone', '#ecd6ae'))
    cornice(o, 4.6, 5.4, 3.75, node, brown)
    box('attic', (4.3, 5.1, .62), o + V(0, 0, 4.16), wall, bevel=.05, **k)
    box('rim', (4.7, 5.5, .24), o + V(0, 0, 4.58), brown, bevel=.06, detail=.9, **k)
    for i in range(9):  # boards of the roof
        box('board', (4.2, .52, .10), o + V(0, -2.24 + i * .56, 4.70 + .015 * (i % 2)), wood('roof_board', '#b87a44', '#ffd09a'), bevel=.025, seg=1, detail=.9, **k)
    loaf(o + V(-.1, 0, 4.86), node, 16)
    # Chimney of the oven
    lathe('flue', [(0, .30), (.10, .30), (.12, .20), (1.0, .20), (1.02, .29), (1.12, .29), (1.12, .16), (.9, .0001)], steel('flue', '#9c98a8', rust=.2, wear=.2, ink=.06), origin=o + V(-1.65, 2.0, 4.72), axis=(0, 0, 1), seg=14, sharp=35, **k)
    awning(o, 2.32, -2.52, 2.52, 2.62, ('#e2301f', '#fff6ea'), node)
    door(o, (2.3, -1.62, .42), 1.05, 1.9, node, '#8f4a22', lamp_=False)
    # The shop window with rolls on two shelves
    pane(o, (2.3, .82, 1.0), 2.3, 1.35, node)
    roll = surface('bun', '#e09a3c', rough=.5, edge=0, wear=0, tone=.3, scratch=0, dirt=0, wheel=True, ink=.04)
    for z, n in ((1.02, 5), (1.74, 4)):
        box('shelf', (.26, 2.3, .06), o + V(2.45, .82, z), brown, bevel=.015, seg=1, **k)
        first = o + V(2.50, .82 - (n - 1) * .23, z + .15)
        ball('bun', first, .17, roll, (.9, 1.1, .8), seg=(10, 7), copies=[Matrix.Translation(V(0, i * .46, 0)) for i in range(1, n)], detail=1.4, **k)
    for s in (-1, 1):
        for x in (-1.05, 1.05):
            pane(o, (x, s * 2.7, 1.35), .95, 1.2, node, turn=s * 90, flowers=x > 0, seed=5 + s)
    pane(o, (-2.3, 0, 1.35), 1.0, 1.1, node, turn=180)
    # A board with a golden pretzel over the awning
    flat_shape('sign', [(-1.0, -.24), (1.0, -.24), (1.0, .12), (.62, .32), (-.62, .32), (-1.0, .12)], frame(o + V(2.62, 0, 3.80), (1, 0, 0)), wood('sign_board', '#7a3f1e', '#f0b070'), 0, .12, bevel=.03, detail=1.3, **k)
    gold_ = surface('pretzel', '#ffb52e', rough=.4, edge=.5, edge_color='#fff0a8', wear=0, tone=.2, scratch=0, dirt=0, wheel=True, ink=.04)
    c = o + V(2.78, 0, 3.84)
    tube('pretzel', [c + V(0, y, z) for y, z in ((-.10, -.18), (.12, .02), (.30, .12), (.34, -.04), (.14, -.17), (-.14, -.17), (-.34, -.04), (-.30, .12), (-.12, .02), (.10, -.18))], .055, gold_, corner=.10, sides=7, detail=1.5, **k)
    table(o, (3.55, 1.55, 0), node)
    crate(o + V(2.95, -2.65, 0), node, (.62, .86, .5), '#e8a040', seed=3, r=.17, n=(3, 2))


def kiosk():
    node = 'kiosk'
    o, k = spot(node), dict(node=node)
    wall, brown = plaster('shop_wall', '#f4e4c8', .6, offset=41), wood()
    footing(o, 4.8, 5.2, node, seed=9)
    box('wall', (4.4, 4.8, 2.85), o + V(0, 0, 1.75), wall, bevel=.04, **k)
    hull('gable', [o + V(x, y, z) for x in (-2.2, 2.2) for y, z in ((-2.4, 3.1), (2.4, 3.1), (0, 5.1))], wall, bevel=.02, **k)
    quoins(o, 2.2, 2.4, .42, 3.1, node)
    gable(o, -2.65, 2.75, 2.4, 3.15, 2.0, node, '#2f6cd4', seed=12)
    awning(o, 2.22, -2.3, 2.3, 2.42, ('#f58020', '#fff6ea'), node, out=1.15, rise=.66)
    flat_shape('sign', [(-1.35, -.30), (1.35, -.30), (1.35, .18), (1.05, .36), (-1.05, .36), (-1.35, .18)], frame(o + V(2.26, 0, 3.48), (1, 0, 0)), white(), 0, .16, bevel=.04, detail=1.2, **k)
    for i, c in enumerate(('#e2301f', '#ffc21c', '#45b03a', '#f58020')):
        p = o + V(2.50, -.90 + i * .60, 3.46)
        ball('fruit', p, .20, surface('fruit' + c, c, rough=.35, edge=0, wear=0, scratch=.1, dirt=0, tone=.3, wheel=True, ink=.04), (.6, 1, 1), seg=(12, 9), detail=1.4, **k)
        petals(frame(p + V(.02, .02, .20), V(.6, .3, 1)), node, '#3f9a34', .10)
    door(o, (2.2, 0, .42), 1.0, 1.85, node, '#2a78b8', lamp_=False)
    for s in (-1, 1):
        pane(o, (2.2, s * 1.48, 1.05), .90, 1.1, node)
        for x in (-1.0, 1.05):
            pane(o, (x, s * 2.4, 1.3), .95, 1.1, node, turn=s * 90, flowers=x > 0, seed=2 + s)
        crate(o + V(3.05, s * 1.62, 0), node, (.80, 1.15, .62), '#e2301f' if s > 0 else '#f5a01c', seed=4 + s)
    crate(o + V(3.75, 1.75, 0), node, (.70, 1.0, .42), '#6cbc34', seed=8)
    box('hatch', (.95, .75, .12), o + V(.2, -1.55, 4.02), brown, rot=(39.8, 0, 0), bevel=.03, **k)
    lantern(o, (2.52, 0, 2.95), node, .8)


def watertower():
    node = 'watertower'
    o, k = spot(node), dict(node=node)
    grey, foot = steel('tower_steel', '#8f9bb4', rust=.35, wear=.3, edge=.9, ink=.07), stone()
    for i in range(4):
        a = math.pi / 4 + i * math.pi / 2
        p = lambda r, z, t=a: o + V(math.cos(t) * r, math.sin(t) * r, z)
        beam('leg', p(2.3, 0), p(1.6, 6.0), .36, .36, grey, bevel=.05, detail=.8, **k)
        box('foot', (.90, .90, .5), p(2.3, .2), foot, bevel=.08, **k)
        b = a + math.pi / 2
        for z0, z1 in ((.6, 3.0), (3.1, 5.6)):
            r0, r1 = 2.3 - .7 * z0 / 6, 2.3 - .7 * z1 / 6
            cyl('brace', p(r0, z0), p(r1, z1, b), .08, grey, seg=8, detail=.8, **k)
            cyl('brace', p(r0, z0, b), p(r1, z1), .08, grey, seg=8, detail=.8, **k)
        cyl('ring', p(1.95, 3.05), p(1.95, 3.05, b), .12, grey, seg=8, detail=.8, **k)
    for i in range(20):  # the walk around the tank
        a = math.tau * (i + .5) / 20
        box('plank', (1.0, .74, .16), o + V(math.cos(a) * 2.15, math.sin(a) * 2.15, 6.02 + .015 * (i % 2)), wood(), rot=(0, 0, math.degrees(a)), bevel=.025, seg=1, detail=.8, taper=(1, 1), **k)
    red = surface('rail_red', '#d8372a', rough=.45, edge=.8, edge_color='#ffc0a8', wear=.15, tone=.14, scratch=.3, wheel=True, ink=.05)
    ring('rail', o + V(0, 0, 6.95), (0, 0, 1), 2.55, .075, red, seg=28, sides=7, **k)
    for i in range(12):
        a = math.tau * i / 12
        cyl('post', o + V(math.cos(a) * 2.55, math.sin(a) * 2.55, 6.08), o + V(math.cos(a) * 2.55, math.sin(a) * 2.55, 6.95), .065, red, seg=7, bevel=0, **k)
    staves = 22  # the tank is a barrel of boards
    for i in range(staves):
        a, w = math.tau * i / staves, math.tau / staves * .485
        q = lambda t, r, z: o + V(math.cos(t) * r, math.sin(t) * r, z)
        mat = wood(('stave_a', 'stave_b', 'stave_c')[i % 3], ('#7f93b8', '#6d82aa', '#93a6c6')[i % 3], '#e4eeff', wear=.14, wear_color='#b07a50', wear_metal=0)
        hull('stave', [q(a + s * w, r, z) for s in (-1, 1) for z, r0 in ((6.12, 2.0), (7.4, 2.08), (8.72, 2.0)) for r in (r0, r0 - .14)], mat, bevel=.02, seg=1, detail=.9, **k)
    lathe('inside', [(6.14, 1.9), (8.7, 1.9)], dark('tank_dark', '#2c2a38'), origin=o, axis=(0, 0, 1), seg=16, detail=.2, **k)
    for z, r in ((6.55, 2.05), (7.42, 2.10), (8.30, 2.05)):
        ring('hoop', o + V(0, 0, z), (0, 0, 1), r, .085, grey, seg=32, sides=7, flat=1.0, **k)
    # A pointed roof of tiles, eight sides
    n, r, z0, z1 = 8, 2.55, 8.62, 10.35
    for i in range(n):
        a, b = math.tau * i / n, math.tau * (i + 1) / n
        c = (a + b) / 2
        A, B_, T_ = V(math.cos(a) * r, math.sin(a) * r, z0), V(math.cos(b) * r, math.sin(b) * r, z0), V(0, 0, z1)
        out = (B_ - A).cross(T_ - A).normalized()
        roof_side(o, A, B_, T_, out, node, i)
        beam('hip', o + A * 1.02 + V(0, 0, -.12), o + T_ + V(0, 0, .02), .16, .16, red, up=(0, 0, 1), bevel=.04, **k)
    lathe('tip', [(0, .30), (.12, .30), (.22, .12), (.42, .10), (.50, .20), (.64, .20), (.78, .0001)], red, origin=o + V(0, 0, z1 - .04), axis=(0, 0, 1), seg=14, sharp=35, **k)


def roof_side(o, a, b, tip, out, node, seed):
    """One side of the pointed roof: five rows of boards that get shorter."""
    rows = 5
    for j in range(rows):
        t0, t1 = j / rows, min(.97, (j + 1.25) / rows)
        lift0, lift1 = out * .16, out * .05
        p = [a.lerp(tip, t0) + lift0, b.lerp(tip, t0) + lift0, b.lerp(tip, t1) + lift1, a.lerp(tip, t1) + lift1]
        colour = ('#dc3a28', '#c83122', '#e84a34')[(j + seed) % 3]
        mat = surface('tower_tile' + colour, colour, rough=.55, edge=.5, edge_color='#ffd8c0', wear=.1, wear_color='#6e4a44', wear_metal=0, tone=.22, scratch=.3, dirt=.12, wheel=True, ink=.06)
        hull('row', [o + q + out * d for q in p for d in (0, -.10)], mat, bevel=.02, seg=1, detail=.9, node=node)


def fountain():
    node = 'fountain'
    o, k = spot(node), dict(node=node)
    grey = stone('fountain_stone', '#dccfba')
    water = surface('water', '#4fb4f4', rough=.1, edge=0, wear=0, scratch=0, dirt=0, tone=.2, wheel=True, ink=.10, custom=lambda g, b: g.mix(g.mul(g.inv(g.smooth(.03, .06, g.voronoi(1.6, feature='DISTANCE_TO_EDGE'))), .75), b, '#eafaff'))
    n = 18
    for i in range(n):  # the edge of the pool, stone by stone
        a, w = math.tau * i / n, math.tau / n * .485
        q = lambda t, r, z: o + V(math.cos(t) * r, math.sin(t) * r, z)
        hull('stone', [q(a + s * w, r, z) for s in (-1, 1) for r, z in ((2.02, 0), (2.42, 0), (2.42, .62), (2.02, .62))], grey, bevel=.05, seg=1, detail=.9, **k)
        hull('cap', [q(a + math.pi / n + s * w, r, z) for s in (-1, 1) for r, z in ((1.94, .64), (2.54, .64), (2.54, .84), (1.94, .84))], grey, bevel=.05, seg=1, **k)
    lathe('ground', [(0, 2.72), (.12, 2.70), (.12, 2.3)], grey, origin=o, axis=(0, 0, 1), seg=36, sharp=35, **k)
    k = dict(origin=o, axis=(0, 0, 1), node=node, sharp=35)
    lathe('water', [(.40, .0001), (.40, 2.06), (.58, 2.05), (.58, .0001)], water, seg=36, **k)
    lathe('stem', [(.45, .0001), (.45, .66), (.78, .62), (.86, .40), (1.5, .28), (1.70, .42), (1.84, 1.16), (2.06, 1.26), (2.08, 1.06), (1.96, .0001)], grey, seg=26, **k)
    lathe('water', [(1.90, .0001), (1.90, 1.10), (2.0, 1.09), (2.0, .0001)], water, seg=26, **k)
    lathe('top', [(1.95, .0001), (1.95, .26), (2.45, .15), (2.62, .20), (2.70, .52), (2.84, .56), (2.86, .44), (2.78, .0001)], grey, seg=20, **k)
    jet = surface('jet', '#7fd0ff', rough=.1, edge=0, wear=0, scratch=0, dirt=0, tone=.3, wheel=True)
    for i in range(8):
        a = math.tau * i / 8
        d = V(math.cos(a), math.sin(a), 0)
        tube('jet', [o + V(0, 0, 2.80) + d * .08, o + V(0, 0, 3.35) + d * .46, o + V(0, 0, 3.05) + d * .92, o + V(0, 0, 2.05) + d * 1.02], .07, jet, corner=.3, sides=7, node=node)
        ball('splash', o + V(0, 0, 2.04) + d * 1.0, .13, surface('foam', '#eefaff', rough=.3, edge=0, wear=0, scratch=0, dirt=0, tone=.1), (1, 1, .5), seg=(8, 5), node=node)


def build():
    for make in (bakery, kiosk, watertower, fountain):
        make()
