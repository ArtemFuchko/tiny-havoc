"""Winter things that only one car has: a sauna and a forest sleigh for Rebel, a hangar and a radio hut for Military."""
from ironkit import *
from snowkit import *
from festive import logs

PICTURE, SHARP = 2560, True


def warm(o, at, w, h, n, side, frame_):
    """A lit window in a wall that looks along `side`."""
    d = V(side)
    m = frame(o + V(at), d)
    lamp('window', [m @ V(.04, y, z) for y, z in ((-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2))], '#fff2b8', '#ffb83a', out=d, inset=.6, node=n)
    flat_shape('frame', [(-w / 2 - .10, -h / 2 - .10), (w / 2 + .10, -h / 2 - .10), (w / 2 + .10, h / 2 + .10), (-w / 2 - .10, h / 2 + .10)], m, frame_, -.03, .10, bevel=.02, hole=.74, node=n)
    for size, turn in ((h, 0), (w, 90)):
        a, b = (V(.08, 0, -h / 2), V(.08, 0, h / 2)) if not turn else (V(.08, -w / 2, 0), V(.08, w / 2, 0))
        beam('bar', m @ a, m @ b, .06, .05, frame_, up=d, bevel=.01, node=n)


def snowroof(o, pts, n, seed, thick=.26):
    """A pillow of snow over a sloping roof: four corners of it."""
    a, b, c, d = [V(p) for p in pts]
    r_ = random.Random(seed)
    grid = [[a.lerp(b, u).lerp(d.lerp(c, u), v) for u in (-.03, .15, .35, .55, .75, .92, 1.03)] for v in (-.04, .2, .45, .7, 1.0)]
    top = [[o + p + V(0, 0, thick * (.35 if i in (0, 6) or j == 0 else r_.uniform(.8, 1.15))) for i, p in enumerate(row)] for j, row in enumerate(grid)]
    low = [[o + p - V(0, 0, .03) for p in row] for row in grid]
    rings = [t + l[::-1] for t, l in zip(top, low)]
    loft('roofsnow', rings, snow(), closed=True, sharp=80, node=n)


def sauna():
    """A log hut with a lit window, a tub of hot water in front."""
    n = 'i_sauna'
    o, k = spot(n), dict(node=n)
    wood, beam_, grey = logs('sauna_logs', '#a86a34', 3.6), dockwood(), rock()
    c = o + V(-.55, -.45, 0)
    for i in range(6):  # logs, one on the other
        z = .20 + i * .335
        for s in (-1, 1):
            cyl('log', c + V(-1.55, s * 1.25, z), c + V(1.55, s * 1.25, z), .18, beam_, seg=11, bevel=.03, **k)
            if s < 0 or i > 5:
                cyl('log', c + V(s * 1.30, -1.5, z + .10), c + V(s * 1.30, 1.5, z + .10), .18, beam_, seg=11, bevel=.03, **k)
            else:
                for y0, y1 in ((-1.5, -.42), (.52, 1.5)):
                    cyl('log', c + V(1.30, y0, z + .10), c + V(1.30, y1, z + .10), .18, beam_, seg=11, bevel=.03, **k)
    box('inside', (2.45, 2.35, 2.0), c + V(0, 0, 1.05), dark('sauna_dark', '#4a2c1a'), bevel=0, **k)
    for s in (-1, 1):
        hull('gable', [c + V(s * 1.30 + e, y, z) for e in (-.14, .14) for y, z in ((-1.35, 2.10), (1.35, 2.10), (0, 2.95))], wood, bevel=.03, **k)
    for s in (-1, 1):
        hull('roof', [c + V(x, s * y, z + e) for x in (-1.80, 1.80) for y, z in ((0, 3.02), (1.80, 1.92)) for e in (0, .12)], beam_, bevel=.03, **k)
        snowroof(c, ((-1.86, s * 1.86, 2.02), (1.86, s * 1.86, 2.02), (1.86, 0, 3.16), (-1.86, 0, 3.16)), n, 3 + s)
        icicles('icicle', [(c + V(-1.5 + i * .42, s * 1.86, 1.98), .16 + .14 * (i * 7 % 3)) for i in range(8)], n, r=.04)
    door = surface('sauna_door', '#6a6472', rough=.6, edge=.9, edge_color='#c8c4d4', wear=.15, tone=.2, scratch=.4, dirt=.2, wheel=True)
    box('door', (.10, .84, 1.72), c + V(1.36, .05, .92), door, bevel=.03, **k)
    ball('knob', c + V(1.44, -.24, .92), .06, gold('knob', '#d8a032'), seg=(9, 6), **k)
    box('lintel', (.22, 1.15, .18), c + V(1.42, .05, 1.88), beam_, bevel=.03, **k)
    warm(c, (.35, 1.45, 1.20), .72, .56, n, (0, 1, 0), beam_)
    from housekit import chimney
    chimney(c, (-.75, -.62, 2.25), n, 1.15, .52)
    cap('hat', c + V(-.75, -.62, 3.40), .30, .16, n, seg=11)
    t = o + V(1.45, 1.55, 0)
    count = 13
    for i in range(count):
        a, w = math.tau * i / count, math.tau / count * .49
        hull('stave', [t + V(math.cos(a + s * w) * r, math.sin(a + s * w) * r, z) for s in (-1, 1) for r, z in ((.86, 0), (.74, 0), (.92, .82), (.80, .82))], beam_, bevel=.025, seg=1, **k)
    for z, r in ((.18, .89), (.62, .925)):
        ring('hoop', t + V(0, 0, z), (0, 0, 1), r, .04, grey_(), seg=26, sides=6, **k)
    lathe('water', [(.5, .0001), (.5, .82), (.68, .81), (.68, .0001)], surface('tub_water', '#6fcdf4', rough=.1, edge=0, wear=0, scratch=0, dirt=0, tone=.2, wheel=True), origin=t, axis=(0, 0, 1), seg=26, **k)
    for x, y, r in ((.25, .1, .20), (-.2, -.25, .17), (-.15, .3, .15), (.3, -.35, .13)):
        ball('foam', t + V(x, y, .70), r, surface('foam', '#f4fbff', rough=.5, edge=0, wear=0, scratch=0, dirt=0, tone=.05), (1, 1, .55), seg=(10, 6), **k)
    lampion_ = o + V(.98, .52, 2.05)
    glow_ball(lampion_, .12, '#ffe27a', n, rim='#ff9a1c', n=10, rows=6)
    spruce(o, (-1.75, 1.85, 0), 2.7, n, 2)
    ringed(o, 2.15, 2.35, n, 17, .42, 5, gap=(-22, 12))


def sleigh():
    """A long sleigh with a red cloth, bags and a lantern; it looks along +y."""
    n = 'i_sleigh'
    o, k = spot(n), dict(node=n)
    wood, cloth = dockwood(), surface('sleigh_cloth', '#d8261f', rough=.85, edge=.7, edge_color='#ffb4a0', wear=0, scratch=.1, dirt=.1, tone=.24, wheel=True)
    for s in (-1, 1):
        tube('runner', [o + V(s * .52, y, z) for y, z in ((-2.05, .10), (1.35, .10), (1.85, .16), (2.18, .42), (2.20, .74), (1.98, .86))], .075, wood, corner=.25, sides=9, **k)
        for y in (-1.7, -.7, .3, 1.2):
            beam('leg', o + V(s * .52, y, .14), o + V(s * .44, y, .58), .10, .10, wood, bevel=.015, **k)
        tube('rail', [o + V(s * .46, y, z) for y, z in ((-2.0, .60), (1.45, .60), (2.02, .80))], .065, wood, corner=.2, sides=8, **k)
    for i in range(9):
        box('slat', (.98, .26, .07), o + V(0, -1.75 + i * .38, .66), wood, bevel=.02, **k)
    loft('cloth', [[o + V(x, y, z + .03 * math.cos(x * 6)) for x in (-.44, -.15, .15, .44)] for y, z in ((1.40, .74), (.75, .72), (.15, .74), (-.12, .95), (-.42, 1.55), (-.62, 2.05))], cloth, caps=False, closed=False, sharp=80, **k)
    for s in (-1, 1):
        beam('back', o + V(s * .44, -.08, .66), o + V(s * .44, -.68, 2.12), .09, .09, wood, bevel=.015, **k)
    cyl('bar', o + V(-.52, -.66, 2.10), o + V(.52, -.66, 2.10), .06, wood, seg=9, **k)
    for x, y, z, r, c in ((-.02, -1.15, .92, .24, '#5a6a34'), (0, -1.62, .90, .22, '#4a4656'), (0, -1.38, 1.24, .20, '#6c7c3c')):
        lathe('roll', [(-.46, .0001), (-.46, r * .8), (-.42, r), (.42, r), (.46, r * .8), (.46, .0001)], surface('bag' + c, c, rough=.9, edge=.7, edge_color='#d4dca0', wear=0, tone=.22, scratch=.1, dirt=.15, wheel=True), origin=o + V(x, y, z), axis=(1, 0, 0), seg=16, sharp=35, **k)
        for e in (-.22, .22):
            ring('strap', o + V(x + e, y, z), (1, 0, 0), r + .01, .03, dark('strap', '#3a2a20'), seg=16, sides=5, **k)
    p = o + V(1.05, .85, 0)  # a lantern on a post beside it
    snowpost(o, (1.05, .85, 0), 2.35, n, .17, wood)
    beam('arm', p + V(0, 0, 2.05), p + V(-.62, 0, 2.20), .11, .10, wood, bevel=.02, **k)
    beam('brace', p + V(0, 0, 1.70), p + V(-.36, 0, 2.10), .08, .08, wood, bevel=.015, **k)
    from housekit import lantern
    lantern(Matrix.Translation(p + V(-.55, 0, 1.80)), V(0, 0, 0), n, 1.15)
    pillow(o, (-.46, -2.0, .70), (-.46, -.9, .70), .16, n, seed=2)
    drifts(o, ((-.72, -1.6, .34), (-.74, .2, .30), (.74, -1.2, .32), (.70, 1.75, .30), (-.66, 1.65, .30), (0, -2.25, .40), (1.05, .85, .34), (0, 2.28, .28)), n, 4)


def camo(name='army_camo'):
    """Green, brown and dark spots."""
    def look(g, base):
        for seed, color, low in ((4, '#46542a', .54), (19, '#8a6a3a', .60), (33, '#2f3a20', .64)):
            base = g.mix(g.smooth(low, low + .02, g.noise(.9, 3, .5, offset=seed)), base, color)
        return base
    return surface(name, '#76893c', rough=.75, edge=.8, edge_color='#d8e4a0', wear=.1, wear_color='#a8a69a', tone=.16, scratch=.3, dirt=.2, custom=look, wheel=True)


def hangar():
    """A round tent of steel for one small plane or a lot of boxes; its gate looks along +x."""
    n = 'i_hangar'
    o, k = spot(n), dict(node=n)
    skin, iron_, dark_ = camo(), grey_(), iron('army_dark', '#5a5f58', .15, 53)
    arc = lambda r, x, count=16: [o + V(x, math.cos(math.pi * i / count) * r, math.sin(math.pi * i / count) * r * 1.12 + .10) for i in range(count + 1)]
    rings = [[*arc(2.12, x), *reversed(arc(1.96, x))] for x in (-2.1, 1.95)]
    loft('skin', rings, skin, closed=True, sharp=50, **k)
    for x in (-2.12, -.75, .62, 1.98):
        tube('rib', arc(2.16, x), .09, dark_, corner=0, sides=7, **k)
    for x in (-2.0, 1.72):
        flat_shape('wall', [(math.cos(math.pi * i / 16) * 1.95, math.sin(math.pi * i / 16) * 1.95 * 1.12 + .10) for i in range(17)], frame(o + V(x, 0, 0), (1, 0, 0)), dark_, 0, .10, bevel=0, **k)
    for i in range(7):
        box('slat', (.09, 2.35, .235), o + V(1.88, 0, .22 + i * .25), iron_, bevel=.02, **k)
    for s in (-1, 1):
        box('jamb', (.22, .20, 2.0), o + V(1.92, s * 1.26, 1.0), dark_, bevel=.03, **k)
    box('header', (.24, 2.80, .26), o + V(1.94, 0, 2.02), hazard('army_hazard', '#e8a024', wide=.42), bevel=.03, **k)
    for i, (x, y) in enumerate(((2.35, 1.55), (2.35, -1.55))):  # sacks beside the gate
        for j in range(5):
            row, at = j // 2, j % 2
            ball('sack', o + V(x + .02 * j, y + (at - .5) * .50 + .12 * (row % 2), .15 + row * .24), .26, surface('sack', '#c8a878', rough=.95, edge=.5, edge_color='#fff0d0', wear=0, scratch=.1, dirt=.2, tone=.22, wheel=True), (.8, 1.15, .62), seg=(12, 8), **k)
    warm(o, (-.05, 2.0, 1.05), .7, .42, n, V(0, 1, .22).normalized(), dark_)
    c = o + V(-.55, 0, 2.42)
    lathe('mount', [(0, .30), (.14, .28), (.18, .14), (.62, .12), (.64, .0001)], dark_, origin=c, axis=(0, 0, 1), seg=14, sharp=35, **k)
    lathe('eye', [(-.36, .0001), (-.36, .24), (.28, .26), (.30, .32), (.46, .32), (.46, .22), (.38, .0001)], iron_, origin=c + V(0, 0, .82), axis=V(1, .0, -.08).normalized(), seg=18, sharp=35, **k)
    ball('lens', c + V(.40, 0, .79), .20, surface('lens', '#3f8fd8', rough=.1, edge=.4, wear=0, scratch=0, dirt=0, tone=.3), (.5, 1, 1), seg=(12, 8), **k)
    r_ = random.Random(3)
    for i, (x, a) in enumerate(((-1.6, 78), (-1.45, 110), (-.2, 62), (.1, 118), (.35, 88), (1.3, 74), (1.35, 108), (-.9, 128), (-1.0, 50), (1.0, 48), (.8, 134))):
        a = math.radians(a)
        cap('hat', o + V(x, math.cos(a) * 2.02, math.sin(a) * 2.30 + .02), r_.uniform(.46, .68), .22, n, seg=16, seed=i * 1.1, stretch=(1, 1))
    icicles('icicle', [(o + V(2.02, y, 2.32 - abs(y) * .30), .14 + .16 * (i * 5 % 3)) for i, y in enumerate((-1.0, -.7, -.35, 0, .3, .7, 1.05))], n, r=.04)
    ringed(o, 2.35, 2.35, n, 16, .40, 6, gap=(-30, 30))


def station():
    """A stone hut with a dish on its flat roof, wires with bulbs."""
    n = 'i_station'
    o, k = spot(n), dict(node=n)
    stone_, iron_, dark_, wood = surface('hut_stone', '#8d8492', rough=.9, edge=.8, edge_color='#ece6f2', wear=0, scratch=.2, dirt=.25, tone=.24, wheel=True, custom=bricks(3.2, '#4a4252')), grey_(), iron('army_dark', '#5a5f58', .15, 53), dockwood()
    box('hut', (2.5, 3.0, 1.75), o + V(-.1, 0, .87), stone_, bevel=.06, **k)
    box('roof', (2.85, 3.35, .22), o + V(-.1, 0, 1.84), dark_, bevel=.05, **k)
    snowroof(o, ((-1.52, -1.66, 1.94), (1.32, -1.66, 1.94), (1.32, 1.66, 1.94), (-1.52, 1.66, 1.94)), n, 8, .24)
    icicles('icicle', [(o + V(1.34, -1.5 + i * .30, 1.80), .12 + .14 * (i * 7 % 3)) for i in range(11)] + [(o + V(-1.3 + i * .36, 1.68, 1.80), .12 + .13 * (i * 5 % 3)) for i in range(8)], n, r=.04)
    warm(o, (1.16, .62, 1.0), .80, .62, n, (1, 0, 0), wood)
    box('door', (.10, .78, 1.45), o + V(1.17, -.70, .74), camo(), bevel=.03, **k)
    warm(o, (-.1, 1.51, 1.0), .80, .56, n, (0, 1, 0), wood)
    c = o + V(-.35, -.35, 2.05)
    for i in range(3):
        a = math.tau * i / 3
        beam('foot', c + V(math.cos(a) * .55, math.sin(a) * .55, 0), c + V(0, 0, .95), .10, .10, dark_, bevel=.015, **k)
    d = V(.72, .30, .62).normalized()
    lathe('dish', [(-.05, .0001), (-.02, .35), (.12, .78), (.34, 1.12), (.42, 1.14), (.36, 1.04), (.16, .72), (.04, .33), (.02, .0001)], iron_, origin=c + V(0, 0, 1.05), axis=d, seg=30, sharp=40, **k)
    cyl('needle', c + V(0, 0, 1.05), c + V(0, 0, 1.05) + d * .78, .045, dark_, seg=9, **k)
    ball('tip', c + V(0, 0, 1.05) + d * .80, .10, enamel('army_red', '#dd2c24', '#ffc4b4'), seg=(10, 7), **k)
    m = o + V(-1.0, 1.15, 2.0)  # a mast with a red light
    for i in range(4):
        a = math.tau * i / 4 + .78
        beam('mast', m + V(math.cos(a) * .22, math.sin(a) * .22, 0), m + V(math.cos(a) * .07, math.sin(a) * .07, 2.0), .06, .06, wood, bevel=.01, **k)
    for z in (.45, .95, 1.45):
        ring('hoop', m + V(0, 0, z), (0, 0, 1), .22 - z * .07, .03, dark_, seg=8, sides=5, **k)
    glow_ball(m + V(0, 0, 2.10), .13, '#ff4a3a', n, rim='#ff8a5a', n=11, rows=7)
    string([m + V(.05, 0, 1.9), m + V(.8, -.1, 1.15), m + V(1.6, -.1, .95), o + V(1.25, .9, 2.7)], n, 6, .10, colors=('#ffd23a', '#ff8a2a', '#ffe88a'))
    snowpost(o, (1.25, .95, 1.9), .85, n, .12, wood)
    for x, y, s in ((1.62, -1.45, .55), (1.55, 1.55, .44)):
        box('chest', (s, s, s), o + V(x, y, s / 2), wood, rot=(0, 0, 12), bevel=.04, **k)
        cap('hat', o + V(x, y, s - .02), s * .52, .14, n, seg=11, seed=s)
    spruce(o, (-1.55, -1.95, 0), 2.2, n, 5)
    ringed(o, 1.72, 2.0, n, 15, .38, 9, gap=(-40, -8))


def build():
    for make in (sauna, sleigh, hangar, station):
        make()
