"""The fences of the eight garages. Every car has its own: `f_` is a piece two metres long along y with a post at its right end, `h_` what stands on that post when the fence is finished, `g_` the gate, four metres long. +x looks at the street."""
from festive import glow_ball
from garagekit import fire
from ironkit import *

PICTURE, SHARP = 2048, True


def paint_(name, color, **kw):
    return surface(name, color, **{**dict(rough=.45, edge=.9, edge_color='#ffffff', wear=.12, wear_color='#b9b2ba', tone=.16, scratch=.3, dirt=.14, wheel=True, ink=.055), **kw})


def start(name):
    return spot(name), dict(node=name)


def spikes_(o, k, spots, long=.42, r=.10):
    tip = surface('spike', '#c6c3cf', rough=.4, metal=.6, edge=1, wear=.3, tone=.16, scratch=.4, dirt=.15, wheel=True, ink=.05)
    first, *rest = spots
    lathe('spike', [(0, r), (long * .12, r * .92), (long, .0001)], tip, origin=o + V(*first), axis=(0, 0, 1), seg=8, sharp=30, copies=[Matrix.Translation(V(*p) - V(*first)) for p in rest], detail=1.4, **k)


def posts(o, k, y, size, mat, cap=None, foot=None):
    """Two posts of a gate, `y` metres from its middle."""
    w, h = size
    for s in (-1, 1):
        p = o + V(0, s * y, 0)
        box('post', (w, w, h), p + V(0, 0, h / 2), mat, bevel=w * .12, **k)
        if foot:
            box('foot', (w * 1.45, w * 1.35, h * .24), p + V(0, 0, h * .12), foot, bevel=.05, taper=(.86, .86), detail=1.2, **k)
        if cap:
            box('cap', (w * 1.4, w * 1.35, .16), p + V(0, 0, h + .05), cap, bevel=.04, taper=(.86, .86), detail=1.2, **k)


def tank():
    wood, grey, rust_ = timber('fence_wood', '#9a5a2c'), iron('strong', '#5b5766', .30, 53, wear=.36), iron('sheet_d', '#a04c26', .30, 41, edge_color='#ffc890')
    sheets = [iron('blue', '#4f7fb0', .4, 29, edge_color='#d8ecff'), rust_, iron('sheet_a', '#85808f', .50, 7), iron('yellow', '#efa818', .25, 37, edge_color='#fff0b0', metal=.08)]
    o, k = start('f_tank')
    for i in range(4):
        y, h, lean = -.66 + i * .47, (1.42, 1.66, 1.34, 1.58)[i], (2, -2.5, 1.5, 3)[i]
        m, c = place(o + V(.05 + .05 * (i % 2), y, 0), (lean, 0, 0)), .255
        flat_shape('sheet', [(-c, .06), (c, .06), (c, h - .14 * (i % 2)), (c - .13, h), (-c + .10, h - .06), (-c, h - .18)], m, sheets[i], -.035, .035, bevel=.02, seg=1, **k)
        box('rib', (.05, .10, h - .34), m @ V(.05, 0, h / 2 - .02), sheets[i], rot=(lean, 0, 0), bevel=.02, seg=1, **k)
        bolts('bolt', [(m @ V(.036, d, z), (1, 0, 0)) for z, d in ((1.10, .16), (.40, -.16))], .055, bolt_mat(), detail=1.4, **k)
    for z in (.42, 1.10):
        box('rail', (.12, 1.98, .17), o + V(-.08, 0, z), wood, bevel=.03, **k)
    box('post', (.30, .28, 1.72), o + V(-.02, -1, .86), grey, bevel=.05, **k)
    o, k = start('h_tank')
    box('cap', (.42, .40, .12), o + V(-.02, -1, 1.76), grey, bevel=.03, **k)
    spikes_(o, k, [(-.02, -1, 1.82)], .58, .15)
    spikes_(o, k, [(.08, -.42 + i * .47, 1.50) for i in range(3)], .36, .08)
    o, k = start('g_tank')
    posts(o, k, 1.70, (.48, 2.2), grey, sheets[2], hazard())
    for i in range(3):
        y = -.94 + i * .94
        box('leaf', (.13, .98, 1.26 + .10 * (i % 2)), o + V(.03 * (i % 2), y, 1.02), (rust_, sheets[2], grey)[i], bevel=.03, **k)
        bolts('bolt', [(o + V(.065 + .03 * (i % 2), y + dy, z), (1, 0, 0)) for z in (1.48, .55) for dy in (-.36, .36)], .055, bolt_mat(), detail=1.4, **k)
    for z in (.42, 1.62):
        box('bar', (.24, 2.96, .17), o + V(-.02, 0, z), grey, bevel=.03, **k)
    spikes_(o, k, [(-.02, -1.20 + i * .48, 1.69) for i in range(6)], .54, .12)
    spikes_(o, k, [(0, s * 1.70, 2.32) for s in (1, -1)], .70, .25)


def pirate():
    wood, dark_ = timber('ship', '#8f5428', '#f0b884'), timber('ship_dark', '#5f3a22', '#c88a58')
    rope, gild = surface('rope', '#dcb878', rough=.95, edge=.6, edge_color='#fff0c8', wear=0, tone=.3, scratch=0, dirt=.15, wheel=True, ink=.05), paint_('gild', '#e8a838', edge_color='#fff0b0', metal=.4)
    o, k = start('f_pirate')
    for i, z in enumerate((.24, .58, .92)):
        box('plank', (.12, 1.98, .29), o + V(.02 * (i % 2), 0, z), wood, rot=((1.2, -1, .8)[i], 0, 0), bevel=.03, **k)
    cyl('post', o + V(0, -1, 0), o + V(0, -1, 1.42), .17, dark_, seg=12, bevel=.03, **k)
    tube('rope', [o + V(0, -1, 1.24), o + V(.03, -.5, 1.10), o + V(.03, .5, 1.10), o + V(0, 1, 1.24)], .055, rope, corner=.3, sides=7, **k)
    for z in (1.18, 1.27):
        ring('knot', o + V(0, -1, z), (0, 0, 1), .18, .05, rope, seg=14, sides=6, **k)
    o, k = start('h_pirate')
    lathe('lantern', [(1.42, .17), (1.48, .17), (1.50, .10)], gild, origin=o + V(0, -1, 0), axis=(0, 0, 1), seg=10, sharp=30, **k)
    glow_ball(o + V(0, -1, 1.64), .14, '#fff0a8', 'h_pirate', rim='#ffae2e')
    lathe('hood', [(1.76, .18), (1.82, .17), (1.94, .05), (2.0, .0001)], gild, origin=o + V(0, -1, 0), axis=(0, 0, 1), seg=10, sharp=30, **k)
    o, k = start('g_pirate')
    for s in (-1, 1):
        cyl('mast', o + V(0, s * 1.75, 0), o + V(0, s * 1.75, 3.0), .20, dark_, r2=.16, seg=14, bevel=.03, **k)
        ball('knob', o + V(0, s * 1.75, 3.08), .20, gild, seg=(12, 8), **k)
        for z in (.5, 2.55):
            ring('band', o + V(0, s * 1.75, z), (0, 0, 1), .20, .055, rope, seg=14, sides=6, **k)
    cyl('yard', o + V(0, -2.0, 2.62), o + V(0, 2.0, 2.62), .12, wood, seg=12, bevel=.03, **k)
    c = o + V(.10, 0, 2.52)
    ring('wheel', c, (1, 0, 0), .52, .075, wood, seg=26, sides=8, **k)
    for i in range(8):
        a = math.tau * i / 8
        d = V(0, math.cos(a), math.sin(a))
        cyl('spoke', c + d * .10, c + d * .76, .045, wood, seg=8, bevel=.01, **k)
    lathe('hub', [(-.09, .16), (.08, .15), (.13, .08), (.14, .0001)], gild, origin=c, axis=(1, 0, 0), seg=14, sharp=30, **k)
    for s in (-1, 1):
        for i, z in enumerate((.34, .70)):
            box('plank', (.12, .50, .28), o + V(0, s * 1.36, z), wood, bevel=.03, **k)


def nightrider():
    dark_, violet = paint_('night', '#2f2b3e', edge_color='#a48cff'), paint_('coil', '#8a3df0', edge_color='#e4c8ff')
    o, k = start('f_nightrider')
    box('panel', (.12, 1.84, .92), o + V(0, .05, .60), dark_, bevel=.03, **k)
    for y in (-.42, .52):
        hull('cut', [o + V(x, y + a, z) for x in (.05, .10) for a, z in ((-.34, .24), (.18, .24), (.34, .96), (-.18, .96))], paint_('night2', '#453d63', edge_color='#c0b0ff'), bevel=.02, **k)
    box('post', (.26, .24, 1.40), o + V(0, -1, .70), dark_, bevel=.05, **k)
    glow_rod('neon', o + V(.05, -.86, 1.12), o + V(.05, .98, 1.12), .045, ['#ffd8ff', '#e07aff', '#ffd8ff'], node='f_nightrider')
    o, k = start('h_nightrider')
    box('cap', (.32, .30, .10), o + V(0, -1, 1.44), violet, bevel=.03, **k)
    glow_ball(o + V(0, -1, 1.66), .16, '#c8fbff', 'h_nightrider', rim='#2fc4ff')
    glow_rod('neon', o + V(.10, -1, .14), o + V(.10, -1, 1.30), .04, ['#c8fbff', '#4adcff', '#c8fbff'], node='h_nightrider')
    o, k = start('g_nightrider')
    posts(o, k, 1.72, (.44, 2.9), dark_, violet)
    box('beam', (.40, 3.9, .42), o + V(0, 0, 3.02), dark_, bevel=.06, **k)
    path = [(-1.44, .1), (-1.44, 2.70), (1.44, 2.70), (1.44, .1)]
    for (y0, z0), (y1, z1) in zip(path, path[1:]):
        glow_rod('neon', o + V(.20, y0, z0), o + V(.20, y1, z1), .055, ['#ffd8ff', '#e07aff', '#ffd8ff'], node='g_nightrider')
    zap = [(-.10, .62), (.26, .62), (.07, .12), (.32, .12), (-.20, -.72), (-.04, -.08), (-.30, -.08)]
    n = len(zap)
    kit._glow('zap', [o + V(q, y * .62, 3.06 + z * .62) for q in (.18, .26) for y, z in zap], [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))] + [(j, (j + 1) % n, (j + 1) % n + n, j + n) for j in range(n)], ['#7af0ff'] * (2 * n), **k)


def heart_(s, n=18):
    return [(s * .0625 * 16 * math.sin(t) ** 3, s * .0625 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))) for t in (math.tau * i / n for i in range(n))]


def cute():
    white, pink = paint_('white', '#fff6fa'), paint_('pink', '#ff6fb0', edge_color='#ffe0ee', rough=.25)
    cane = surface('cane', '#ff5aa4', rough=.25, edge=.6, edge_color='#ffffff', wear=0, scratch=.1, dirt=.05, tone=.1, wheel=True, ink=.05, custom=stripes_(.30, '#fff8fb'))
    o, k = start('f_cute')
    for i in range(4):
        y, h = -.62 + i * .46, 1.02 + .08 * (i % 2)
        hull('pale', [o + V(x, y + a, z) for x in (0, .12) for a, z in ((-.16, .06), (.16, .06), (.16, h - .10), (-.16, h - .10), (.09, h + .06), (-.09, h + .06))], white if i % 2 else pink, bevel=.035, seg=1, **k)
        flat_shape('heart', heart_(.095, 12), frame(o + V(.12, y, h - .24), (1, 0, 0)), pink if i % 2 else white, 0, .035, bevel=0, detail=1.4, **k)
    for z in (.34, .74):
        box('rail', (.10, 1.98, .15), o + V(-.07, 0, z), white, bevel=.03, **k)
    cyl('post', o + V(-.02, -1, 0), o + V(-.02, -1, 1.36), .13, cane, seg=14, bevel=.03, **k)
    ball('knob', o + V(-.02, -1, 1.44), .19, pink, seg=(10, 7), **k)
    o, k = start('h_cute')
    flat_shape('heart', heart_(.34, 24), frame(o + V(-.10, -1, 1.92), (1, 0, 0)), pink, -.09, .09, bevel=.045, detail=1.2, **k)
    o, k = start('g_cute')
    path = [V(0, -1.72, 0), V(0, -1.72, 1.9), V(0, -1.1, 2.95), V(0, 0, 2.62), V(0, 1.1, 2.95), V(0, 1.72, 1.9), V(0, 1.72, 0)]
    tube('arch', [o + p for p in path], .19, cane, corner=.7, steps=7, sides=12, **k)
    flat_shape('heart', heart_(.62, 26), frame(o + V(.12, 0, 2.72), (1, 0, 0)), pink, -.10, .12, bevel=.06, detail=1.2, **k)
    for s in (-1, 1):
        lathe('foot', [(0, .0001), (0, .36), (.16, .36), (.24, .24)], white, origin=o + V(0, s * 1.72, 0), axis=(0, 0, 1), seg=16, sharp=30, **k)


def drifter():
    teal, white, metal = paint_('teal', '#1fb8b0', edge_color='#d0fffa'), paint_('white', '#f4f2f8'), paint_('rail', '#b9bcc9', metal=.5)
    o, k = start('f_drifter')
    for z, m in ((.40, white), (.86, teal)):
        sweep('rail', [o + V(.05, -1, z), o + V(.05, 1, z)], [(-.02, -.19), (.06, -.13), (-.01, -.05), (-.01, .05), (.06, .13), (-.02, .19), (-.06, .19), (-.06, -.19)], m, bevel=.012, **k)
        bolts('bolt', [(o + V(.045, y, z), (1, 0, 0)) for y in (.0, -.86)], .05, bolt_mat(), detail=1.4, **k)
    box('post', (.22, .26, 1.24), o + V(-.08, -1, .62), metal, bevel=.03, **k)
    o, k = start('h_drifter')
    tread_tyre(o + V(-.08, -1, 1.24), 'h_drifter', r=.34, h=.26, n=8, detail=.8)
    o, k = start('g_drifter')
    posts(o, k, 1.72, (.42, 2.7), teal, white, hazard())
    check = surface('check', '#f6f4fa', rough=.5, edge=.6, wear=.1, tone=.1, scratch=.2, dirt=.1, wheel=True, ink=.05,
                    custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.add(g.math('FLOOR', g.mul(g.split(g.pos)[1], 3.6)), g.math('FLOOR', g.mul(g.split(g.pos)[2], 3.6))), .5)), .25), b, '#26232e'))
    box('band', (.22, 3.1, .56), o + V(0, 0, 2.46), check, bevel=.03, **k)
    for z in (2.14, 2.78):
        box('edge', (.30, 3.2, .10), o + V(0, 0, z), teal, bevel=.03, **k)
    for s in (-1, 1):
        tread_tyre(o + V(-.02, s * 1.72, 2.84), 'g_drifter', r=.44, h=.32, n=11, rim='#e9e7ef', detail=.8)


def speedster():
    red, white, dark_ = paint_('red', '#e0261e', edge_color='#ffc4b8'), paint_('white', '#f8f4f0'), paint_('dark', '#3a3744', edge_color='#b0acc0')
    o, k = start('f_speedster')
    for i in range(4):
        block = red if i % 2 else white
        hull('block', [o + V(x, -.75 + i * .5 + s * .245, z) for s in (-1, 1) for x, z in ((-.26, .02), (.26, .02), (-.15, .62), (.15, .62))], block, bevel=.04, **k)
    for y in (-1, 0):
        cyl('stake', o + V(0, y, .5), o + V(0, y, 1.28), .06, dark_, seg=10, bevel=.01, **k)
    for z in (.92, 1.20):
        cyl('pipe', o + V(0, -1, z), o + V(0, 1, z), .05, white, seg=10, bevel=0, **k)
    o, k = start('h_speedster')
    cyl('stick', o + V(0, -1, 1.2), o + V(0, -1, 2.35), .045, dark_, seg=8, bevel=.01, **k)
    rows = []
    for i in range(7):
        u = i / 6
        p = o + V(.08 * math.sin(u * 5), -1 + .04 + u * .74, 0)
        rows.append([p + V(d, 0, z) for d, z in ((.015, 2.30 - .03 * u), (.015, 1.80 + .03 * u), (-.015, 1.80 + .03 * u), (-.015, 2.30 - .03 * u))])
    loft('flag', rows, surface('pennant', '#e0261e', rough=.7, edge=.12, wear=0, scratch=.1, dirt=.1, tone=.2, ink=.04), sharp=70, **k)
    o, k = start('g_speedster')
    for s in (-1, 1):
        cyl('leg', o + V(0, s * 1.75, 0), o + V(0, s * 1.75, 2.75), .13, white, seg=12, bevel=.02, **k)
        lathe('foot', [(0, .0001), (0, .38), (.14, .36), (.34, .18)], dark_, origin=o + V(0, s * 1.75, 0), axis=(0, 0, 1), seg=14, sharp=30, **k)
    box('board', (.26, 3.9, .66), o + V(0, 0, 2.70), red, bevel=.05, **k)
    for i in range(5):
        lathe('lamp_ring', [(0, .23), (.08, .22), (.10, .17)], dark_, origin=o + V(.13, -1.3 + i * .65, 2.70), axis=(1, 0, 0), seg=14, sharp=30, detail=1.2, **k)
        bulb('light', o + V(.19, -1.3 + i * .65, 2.70), (1, 0, 0), .17, '#eaffd0', '#46e03a', node='g_speedster')


def rebel():
    log, light_ = timber('log', '#8a5a30', '#e8bc84'), surface('log_end', '#e0b67c', rough=.8, edge=.6, wear=0, tone=.3, scratch=.2, ink=.05)
    yellow = paint_('mustard', '#e8a81c', edge_color='#fff0a8')
    o, k = start('f_rebel')
    for i in range(5):
        y, h = -.60 + i * .37, (1.12, 1.26, 1.06, 1.22, 1.14)[i]
        lathe('log', [(0, .0001), (0, .15), (h - .18, .15), (h, .02), (h, .0001)], log, origin=o + V(.02, y, 0), axis=(0, 0, 1), seg=9, sharp=40, **k)
    for z in (.36, .82):
        cyl('rail', o + V(-.14, -1, z), o + V(-.14, 1, z), .08, log, seg=9, bevel=.01, **k)
    lathe('post', [(0, .0001), (0, .19), (1.34, .18), (1.36, .0001)], log, origin=o + V(-.04, -1, 0), axis=(0, 0, 1), seg=11, sharp=40, **k)
    lathe('cut', [(0, .165), (.012, .0001)], light_, origin=o + V(-.04, -1, 1.355), axis=(0, 0, 1), seg=11, **k)
    o, k = start('h_rebel')
    lathe('bowl', [(1.36, .10), (1.44, .22), (1.56, .24), (1.54, .18), (1.48, .0001)], iron('bowl', '#4c4856', .2, 5), origin=o + V(-.04, -1, 0), axis=(0, 0, 1), seg=12, sharp=30, **k)
    fire(o + V(-.04, -1, 1.42), 'h_rebel', .40)
    o, k = start('g_rebel')
    for s in (-1, 1):
        for dx, dy in ((-.14, 0), (.16, .04)):
            lathe('post', [(0, .0001), (0, .20), (2.85 + dx, .18), (2.86 + dx, .0001)], log, origin=o + V(dx, s * (1.74 + dy), 0), axis=(0, 0, 1), seg=11, sharp=40, **k)
        beam('brace', o + V(0, s * 1.64, 1.9), o + V(0, s * 1.02, 2.55), .16, .16, log, bevel=.03, **k)
    for x, z in ((-.05, 2.62), (.03, 2.95)):
        cyl('beam', o + V(x, -2.1, z), o + V(x, 2.1, z), .17, log, seg=11, bevel=.02, **k)
    box('sign', (.14, 1.7, .56), o + V(.20, 0, 2.28), yellow, bevel=.04, detail=1.2, **k)
    hull('mark', [o + V(x, y, z) for x in (.27, .31) for y, z in ((-.50, 2.14), (-.26, 2.44), (-.02, 2.14))], iron('strong2', '#4c4856', .1, 5), bevel=.01, detail=1.3, **k)
    hull('mark', [o + V(x, y, z) for x in (.27, .31) for y, z in ((-.10, 2.14), (.20, 2.48), (.50, 2.14))], iron('strong2', '#4c4856', .1, 5), bevel=.01, detail=1.3, **k)


def military():
    olive, dark_, sand = paint_('olive', '#77893f', edge_color='#d8e89a'), paint_('green', '#4f5a32', edge_color='#b8c488'), surface('sand', '#d2b27a', rough=.95, edge=.7, edge_color='#fff0c8', wear=0, tone=.3, scratch=.05, dirt=.3, wheel=True, ink=.06)
    o, k = start('f_military')
    for z in (.62, .94, 1.26):
        box('bar', (.09, 1.98, .13), o + V(0, 0, z), olive, bevel=.02, **k)
    for i in range(3):
        ball('bag', o + V(.02, -.62 + i * .62, .17), .30, sand, (1.0, 1.12, .60), seg=(10, 6), **k)
    for i in range(2):
        ball('bag', o + V(.0, -.30 + i * .62, .46), .29, sand, (.95, 1.12, .56), seg=(10, 6), **k)
    box('post', (.22, .22, 1.46), o + V(-.06, -1, .73), dark_, bevel=.04, **k)
    o, k = start('h_military')
    wire = surface('wire', '#b9bcc9', rough=.4, metal=.6, edge=.8, wear=.2, tone=.2, scratch=.3, ink=.03)
    coil = [o + V(math.cos(t) * .19, -1 + 2 * t / (math.tau * 5), 1.62 + math.sin(t) * .19) for t in (math.tau * i / 9 for i in range(46))]
    tube('coil', coil, .022, wire, corner=0, sides=5, **k)
    box('cap', (.30, .30, .08), o + V(-.06, -1, 1.48), dark_, bevel=.02, **k)
    o, k = start('g_military')
    posts(o, k, 1.72, (.46, 1.5), olive, dark_, hazard())
    beam('boom', o + V(.05, -2.05, 1.30), o + V(.05, 1.95, 1.30), .17, .20, surface('boom', '#f4f0e8', rough=.4, edge=.8, wear=.1, tone=.12, scratch=.3, dirt=.1, wheel=True, ink=.05, custom=stripes_(.95, '#d8281e')), bevel=.03, **k)
    box('weight', (.42, .36, .46), o + V(.05, -1.86, 1.30), dark_, bevel=.05, **k)
    lathe('pivot', [(.18, .18), (.30, .17), (.33, .08), (.33, .0001)], bolt_mat(), origin=o + V(0, -1.72, 1.30), axis=(1, 0, 0), seg=14, sharp=30, detail=1.3, **k)
    for i, y in enumerate((-.7, .1, .9)):
        box('net', (.03, .05, .78), o + V(.05, y, .86), dark_, bevel=.01, **k)
    glow_ball(o + V(0, 1.72, 1.76), .15, '#ff8a6a', 'g_military', rim='#ff2a1c')


def build():
    for car in (tank, pirate, nightrider, cute, drifter, speedster, rebel, military):
        car()
