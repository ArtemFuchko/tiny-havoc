"""What makes a yard of the winter town beautiful: lights, a fire, a bridge, a slide, an arch, figures and blocks of ice."""
from snowkit import *

PICTURE, SHARP = 2048, True
WARM = ('#ffd24a', '#ff6a4a', '#5ad0ff', '#7ae06a')


def lights():
    """Coloured bulbs between two snowy posts, 4 m along y."""
    n = 'w_lights'
    o, k = spot(n), dict(node=n)
    for s in (-1, 1):
        snowpost(o, (0, s * 2.0, 0), 2.75, n, .24)
        drifts(o, ((.05, s * 2.0, .44), (.26, s * 1.72, .22)), n, s + 2)
    way = [o + V(0, -1.92 + 3.84 * i / 16, 2.56 - .62 * math.sin(math.pi * i / 16)) for i in range(17)]
    tube('wire', way, .028, dark('dark_wire', '#3a3744', edge=.9, edge_color='#aeabc4', wheel=True), corner=0, sides=6, **k)
    for i in range(7):
        d = (i + .5) / 7 * 16
        p = way[int(d)].lerp(way[int(d) + 1], d - int(d))
        cyl('socket', p + V(0, 0, .02), p - V(0, 0, .12), .06, dark('dark_wire', '#3a3744', edge=.9, edge_color='#aeabc4', wheel=True), seg=10, bevel=.01, **k)
        glow_ball(p - V(0, 0, .25), .155, WARM[i % 4], n, n=12, rows=7)


def candle():
    n = 'w_candle'
    o, k = spot(n), dict(node=n)
    ice = clear()
    hull('block', [o + V(sx * w, sy * w, z) for sx in (-1, 1) for sy in (-1, 1) for z, w in ((.04, .42), (.86, .38))], ice, bevel=.09, seg=3, **k)
    cap('hat', o + V(0, 0, .84), .34, .10, n, seg=14)
    lathe('wax', [(0, .0001), (0, .17), (.26, .16), (.28, .10), (.25, .0001)], surface('wax', '#ffeac0', rough=.5, edge=.6, wear=0, scratch=0, dirt=0, tone=.1), origin=o + V(0, 0, .90), axis=(0, 0, 1), seg=14, **k)
    fire(o + V(0, 0, 1.15), n, .24)
    ringed(o, .46, .46, n, 7, .24)
    crystal(o, (.42, -.40, 0), .52, .10, n, (.10, -.06))
    crystal(o, (-.44, .38, 0), .44, .09, n, (-.08, .08))


def bonfire():
    n = 'w_fire'
    o, k = spot(n), dict(node=n)
    fire_logs(o, n, 1.05)
    wood = dockwood()
    for a in (20, 110, 200, 290):
        m = place(o, (0, 0, a))
        cyl('bench', m @ V(1.38, -.62, .30), m @ V(1.38, .62, .30), .23, wood, seg=14, bevel=.04, **k)
        tube('pillow', [m @ V(1.38, y, .50) for y in (-.42, -.1, .22)], .15, snow(), corner=0, sides=8, radii=[.10, .17, .09], **k)
        for y in (-.36, .36):
            box('foot', (.40, .16, .16), m @ V(1.38, y, .06), wood, rot=(0, 0, a), bevel=.03, **k)
    ringed(o, 1.62, 1.62, n, 13, .30, 3)


def bridge():
    n = 'w_bridge'
    o, k = spot(n), dict(node=n)
    wood = dockwood()
    rise = lambda x: .22 + .62 * math.cos(math.pi * x / 5.6)
    for i in range(13):
        x = (i - 6) * .39
        box('board', (.355, 1.86, .10), o + V(x, 0, rise(x)), wood, rot=(0, math.degrees(math.atan(.62 * math.pi / 5.6 * math.sin(math.pi * x / 5.6))), .8 * math.sin(i * 2.1)), bevel=.025, **k)
    for s in (-1, 1):
        y = s * .92
        tube('girder', [o + V(x * .625, y, rise(x * .625) - .13) for x in range(-4, 5)], .11, wood, corner=0, sides=8, **k)
        tube('rail', [o + V(x * .6, y, rise(x * .6) + .92) for x in range(-4, 5)], .085, wood, corner=0, sides=8, **k)
        tube('rail', [o + V(x * .6, y, rise(x * .6) + .50) for x in range(-4, 5)], .06, wood, corner=0, sides=8, **k)
        tube('pillow', [o + V(x * .6, y, rise(x * .6) + 1.00) for x in range(-4, 5)], .10, snow(), corner=0, sides=8, radii=[.07, .11, .09, .12, .10, .08, .12, .10, .07], **k)
        for i in range(4):
            x = (i / 3 - .5) * 4.6
            snowpost(o, (x, y, rise(x) - .15), 1.24, n, .21, wood)
        for e in (-1, 1):
            boulder(o + V(e * 2.45, s * 1.02, .10), .34, n, int(4 + e * 2 + s))
            cap('hat', o + V(e * 2.45, s * 1.02, .30), .28, .16, n, seg=11, seed=e + s)
    drifts(o, ((-1.0, .62, .01), (2.55, 0, .30), (-2.6, .2, .28)), n)


def mound():
    n = 'w_mound'
    o = spot(n)
    for i, (x, y, z, r, h) in enumerate(((0, 0, 0, 1.55, 1.45), (1.05, .75, 0, .95, .80), (-1.0, .85, 0, 1.0, .90), (1.15, -.85, 0, .85, .62), (-.85, -1.0, 0, .95, .72), (1.75, .05, 0, .55, .38), (-1.85, -.05, 0, .55, .42), (.15, 1.6, 0, .55, .36), (.3, -1.6, 0, .50, .34))):
        cap('heap', o + V(x, y, z - .05), r, h, n, seg=22, seed=i * 1.3)
    for i, (x, y) in enumerate(((2.05, .75), (-1.9, .95), (-1.4, -1.7), (1.6, -1.55))):
        ball('lump', o + V(x, y, .10), .20, snow(), (1, 1, .8), seg=(12, 8), node=n)


def slide():
    """Goes down along +x: a chute of ice between wooden rails, stairs behind."""
    n = 'w_slide'
    o, k = spot(n), dict(node=n)
    wood, ice = dockwood(), clear('slide_ice', '#8ad6ff')
    top = lambda x: 2.1 * (.5 - .5 * math.sin(math.pi * max(-1, min(1, (x - .55) / 3.4)))) + .06
    xs = [-1.3 + i * .36 for i in range(13)]
    loft('chute', [[o + V(x, y, top(x) + z) for y, z in ((-.62, .26), (-.50, .05), (0, 0), (.50, .05), (.62, .26), (.78, .26), (.78, -.30), (-.78, -.30), (-.78, .26))] for x in xs], ice, closed=True, sharp=50, **k)
    hull('hill', [o + V(x, s * w, z) for s in (-1, 1) for x, w, z in ((-2.2, 1.05, 0), (-1.5, .85, 1.75), (-.6, .85, 1.55), (.9, .9, .55), (1.9, 1.0, 0))], snow(), bevel=.28, seg=4, **k)
    for s in (-1, 1):
        y = s * .92
        for x in (-1.45, -.15, 1.1, 2.3):
            snowpost(o, (x, y, 0), top(x) + .92, n, .19, wood)
        tube('rail', [o + V(x, y, top(x) + .66) for x in xs], .075, wood, corner=0, sides=8, **k)
        tube('pillow', [o + V(x, y, top(x) + .73) for x in xs[1:9]], .08, snow(), corner=0, sides=7, radii=[.05, .09, .07, .10, .08, .10, .07, .05], **k)
    for i in range(6):
        box('step', (.40, 1.25, .14), o + V(-2.75 + i * .27, 0, .20 + i * .34), wood, bevel=.03, **k)
        for s in (-1, 1):
            box('string', (.30, .12, .30), o + V(-2.78 + i * .27, s * .60, .08 + i * .34), wood, bevel=.02, **k)
    ringed(o, 2.7, 1.25, n, 12, .42, 5, gap=(-20, 20))
    drifts(o, ((3.0, .55, .30), (3.05, -.5, .32), (3.25, 0, .24)), n, 2)


def arch():
    """Bent branches with lights and snow, 4.4 m along y; the car fits under it."""
    n = 'w_arch'
    o, k = spot(n), dict(node=n)
    bark = surface('arch_bark', '#7a4a2a', rough=.9, edge=.7, edge_color='#ecba88', wear=0, tone=.32, scratch=.3, dirt=.2, wheel=True)
    way = [V(0, math.cos(a) * 2.2, 1.75 + math.sin(a) * 1.75) for a in [math.pi * i / 14 for i in range(15)]]
    for q in range(3):
        tube('branch', [o + V(.16 * math.cos(q * 2.1), 2.2, .1)] + [o + p + V(.20 * math.cos(i * .9 + q * 2.1), 0, .14 * math.sin(i * .9 + q * 2.1)) for i, p in enumerate(way)] + [o + V(.16 * math.cos(q * 2.1), -2.2, .1)], .10, bark, corner=0, sides=8, **k)
    for s in (-1, 1):
        for i, (x, dy) in enumerate(((.24, .1), (-.24, .05), (.05, .34))):
            boulder(o + V(x, s * (2.2 + dy), .16), .32, n, i + 3 + s)
        drifts(o, ((0, s * 2.35, .52), (.34, s * 2.05, .26)), n, s + 3)
    lumps = [(p.x + (.12 if i % 2 else -.12), p.y, p.z, .28) for i, p in enumerate([V(0, 2.2, 1.0)] + way[1:-1:2] + [V(0, -2.2, 1.1)])]
    foliage(o, lumps, n, 'spruce', .26, ground=.3, painted=3)
    tube('pillow', [o + p + V(0, 0, .26) for p in way[3:12]], .16, snow(), corner=0, sides=8, radii=[.08, .15, .19, .16, .20, .17, .19, .15, .08], **k)
    for i in range(12):
        t = (i + .5) / 12 * 14
        p = way[int(t)].lerp(way[int(t) + 1], t - int(t))
        glow_ball(o + p + V(.36, 0, -.10 + .10 * (i % 2)), .10, WARM[i % 2], n, n=10, rows=6)


def fountain():
    n = 'w_fountain'
    o, k = spot(n), dict(node=n)
    grey, ice = rock(), clear()
    count = 16
    for i in range(count):
        a, w = math.tau * i / count, math.tau / count * .48
        q = lambda t, r, z: o + V(math.cos(t) * r, math.sin(t) * r, z)
        for z0, z1, shift in ((0, .34, 0), (.36, .70, .5)):
            b = a + shift * math.tau / count
            hull('stone', [q(b + s * w, r, z) for s in (-1, 1) for r, z in ((1.82, z0), (2.20, z0), (2.20, z1), (1.82, z1))], grey, bevel=.05, seg=1, detail=.9, **k)
    ring('rim', o + V(0, 0, .78), (0, 0, 1), 2.02, .20, snow(), seg=30, sides=8, flat=.7, **k)
    k2 = dict(origin=o, axis=(0, 0, 1), node=n, sharp=35)
    lathe('ice', [(.40, .0001), (.40, 1.86), (.56, 1.85), (.56, .0001)], ice, seg=30, **k2)
    lathe('stem', [(.5, .0001), (.5, .52), (.9, .36), (1.5, .28), (1.70, .42), (1.84, 1.10), (2.02, 1.16), (2.04, .98), (1.94, .0001)], grey, seg=22, **k2)
    lathe('top', [(1.95, .0001), (1.95, .24), (2.45, .14), (2.62, .20), (2.70, .46), (2.82, .46), (2.84, .0001)], grey, seg=18, **k2)
    ring('rim', o + V(0, 0, 2.06), (0, 0, 1), 1.08, .10, snow(), seg=24, sides=7, flat=.8, **k)
    cap('hat', o + V(0, 0, 2.80), .44, .30, n, seg=14)
    r_ = random.Random(4)
    for i in range(18):  # water that froze while it fell
        a = math.tau * i / 18
        p, long = o + V(math.cos(a) * 1.10, math.sin(a) * 1.10, 1.96), r_.uniform(.45, 1.25)
        cyl('frozen', p, p + V(math.cos(a) * .06, math.sin(a) * .06, -long), r_.uniform(.07, .12), ice, r2=.012, seg=7, bevel=0, **k)
    for i in range(9):
        a = math.tau * i / 9 + .2
        p = o + V(math.cos(a) * .44, math.sin(a) * .44, 2.68)
        cyl('frozen', p, p - V(0, 0, r_.uniform(.25, .55)), .06, ice, r2=.01, seg=6, bevel=0, **k)
    for i in range(20):
        a = math.tau * i / 20 + .1
        p = o + V(math.cos(a) * 2.18, math.sin(a) * 2.18, .74)
        cyl('frozen', p, p - V(0, 0, r_.uniform(.12, .42)), .05, ice, r2=.008, seg=6, bevel=0, **k)
    ringed(o, 2.25, 2.25, n, 14, .34, 6)


def blocks(o, n, r, mat, rows=6, high=None, bevel=.05, seed=2, door=26):
    """A dome of blocks; the door looks along +x."""
    r_ = random.Random(seed)
    high = high or r
    for row in range(rows):
        t0, t1 = row / rows * 84, (row + 1) / rows * 84
        count = max(4, round(13 * math.cos(math.radians((t0 + t1) / 2))))
        for i in range(count):
            a0 = 360 * (i + .5 * (row % 2)) / count
            a1 = a0 + 360 / count
            mid = (a0 + a1) / 2 % 360
            if row < 2 and min(mid, 360 - mid) < door:
                continue
            pts = [o + V(math.cos(math.radians(a)) * math.cos(math.radians(t)) * q, math.sin(math.radians(a)) * math.cos(math.radians(t)) * q, math.sin(math.radians(t)) * high * q / r) for q in (r, r - .26) for a in (a0 + .9, a1 - .9) for t in (t0 + .5, t1 - .5)]
            hull('block', pts, mat, bevel=bevel, seg=2, node=n, detail=r_.uniform(.95, 1.0))
    ball('core', o, r - .16, mat, (1, 1, high / r), seg=(24, 12), node=n)
    ball('lid', o + V(0, 0, high * .93), r * .26, mat, (1, 1, .45), seg=(14, 8), node=n)


def igloo():
    n = 'w_igloo'
    o, k = spot(n), dict(node=n)
    white = surface('igloo_snow', '#e4eeff', rough=.85, edge=.8, edge_color='#ffffff', wear=0, scratch=0, dirt=0, tone=.14, shade=.8, shadow='#6a8ce0', wheel=True)
    blocks(o, n, 2.0, white)
    entrance(o, n, white, 1.55, 2.45)
    ringed(o, 2.05, 2.05, n, 13, .42, 7, gap=(330, 390))
    drifts(o, ((2.2, 1.0, .34), (2.2, -1.0, .36)), n, 3)


def entrance(o, n, mat, x0, x1, r=.86, hole='#2f3f8a'):
    """A short tunnel in front of a dome."""
    count = 7
    for i in range(count):
        a0, a1 = 180 * i / count, 180 * (i + 1) / count
        pts = [o + V(x, math.cos(math.radians(a)) * q, math.sin(math.radians(a)) * q * 1.12) for x in (x0, x1) for a in (a0 + 1.5, a1 - 1.5) for q in (r, r - .24)]
        hull('gate', pts, mat, bevel=.05, seg=2, node=n)
    flat_shape('hole', [(-.62, 0)] + [(math.cos(math.radians(180 - i * 15)) * .62, math.sin(math.radians(180 - i * 15)) * .70) for i in range(13)] + [(.62, 0)], frame(o + V(x0 + .30, 0, 0), (1, 0, 0)), surface('dark_hole', hole, rough=.9, edge=0, wear=0, scratch=0, dirt=0, tone=.1), 0, .03, bevel=0, node=n)


def bear():
    """A sitting bear cub, carved out of ice."""
    n = 'w_bear'
    o, k = spot(n), dict(node=n)
    ice, black_ = clear('bear_ice', '#86d0f8'), surface('bear_eye', '#1f3f7a', rough=.3, edge=.4, wear=0, scratch=0, dirt=0)
    hull('base', [o + V(sx * w, sy * w, z) for sx in (-1, 1) for sy in (-1, 1) for z, w in ((0, 1.08), (.42, 1.0))], ice, bevel=.10, seg=2, **k)
    b = o + V(-.08, 0, .42)
    ball('body', b + V(0, 0, .72), .72, ice, (.92, 1, 1.02), seg=(18, 12), **k)
    ball('head', b + V(.10, 0, 1.72), .56, ice, (.95, 1.08, .95), seg=(18, 12), **k)
    ball('nose', b + V(.60, 0, 1.60), .25, ice, (1, 1.1, .85), seg=(12, 9), **k)
    ball('tip', b + V(.82, 0, 1.68), .09, black_, seg=(10, 7), **k)
    for s in (-1, 1):
        ball('ear', b + V(.0, s * .42, 2.20), .20, ice, (.7, 1, 1), seg=(12, 8), **k)
        ball('eye', b + V(.58, s * .22, 1.84), .065, black_, seg=(9, 7), **k)
        ball('arm', b + V(.42, s * .58, .92), .25, ice, (1.3, .85, 1.1), rot=(0, 28, 0), seg=(14, 9), **k)
        ball('leg', b + V(.62, s * .46, .22), .31, ice, (1.15, .95, .9), seg=(14, 9), **k)
        ball('sole', b + V(.92, s * .47, .26), .16, snow(), (.35, 1, 1), seg=(12, 8), **k)
    cap('hat', b + V(.02, 0, 2.18), .30, .16, n, seg=12)
    for x, y, h, r, lean in ((-.95, .95, 1.5, .20, (-.12, .10)), (-1.02, .55, .9, .15, (-.16, 0)), (-.92, -1.0, 1.1, .17, (-.10, -.12))):
        crystal(o, (x, y, 0), h, r, n, lean)
    ringed(o, 1.10, 1.10, n, 11, .26, 8)


def build():
    for make in (lights, candle, bonfire, bridge, mound, slide, arch, fountain, igloo, bear):
        make()
