"""The garage of the Speedster: red ribbed sheets, a roof like the bonnet of a racing car with two white stripes, a wing."""
import paint
from garagekit import *
from garagedrifter import coal, spoiler
from ironkit import hazard, sheet, timber

PICTURE, SHARP = 2560, True
paint.LINES = .06


def red(i=0, **kw):
    return surface('speed_red%d' % (i % 3), ('#e0261c', '#c81e18', '#ee3a2a')[i % 3], **{**dict(rough=.35, edge=.85, edge_color='#ffb8a4', wear=.20, wear_color='#c9bcbc', tone=.16, scratch=.55, dirt=.14, wheel=True), **kw})


def white():
    return surface('speed_white', '#faf5f1', rough=.4, edge=.6, wear=.12, wear_color='#c4b4ae', tone=.09, scratch=.4, dirt=.1, wheel=True)


def steel_():
    return steel('speed_steel', '#8f8c9a', rust=.05, wear=.25, wheel=True)


def walls_():
    node = 'speedster_walls'
    frame_ = timber('speed_frame', '#c98a44', '#ffe2b0', wear=.06)
    o = walls(node, red(1), frame_, post=red(0), post_size=.50, foot=steel_(), skin=False, inner=red(1), floor='#8c8890')
    k = dict(node=node)
    for s in (-1, 1):
        y = B / 2 - .06
        for i, (x0, x1) in enumerate(((-3.0, -2.02), (-1.32, 1.02), (.92, 3.0))):
            a, b = V(x0, s * (y + .05 * (i % 2)), 0), V(x1, s * (y + .05 * (i % 2)), 0)
            sheet(o, *((a, b) if s < 0 else (b, a)), .14, H + .02, red(i), i + s, wave=.30, deep=.05, **k)
        box('stripe', (.80, .12, H - .12), o + V(-1.67, s * (y + .06), H / 2 + .02), white(), bevel=.03, **k)
        bolts('bolt', [(o + V(-1.67 + dx, s * (y + .12), z), (0, s, 0)) for z in (2.75, 1.5, .3) for dx in (-.30, .30)], .045, bolt_mat(), detail=1.4, **k)
        box('belt', (L - .4, .16, .22), o + V(0, s * (y + .09), 2.80), steel_(), bevel=.04, **k)
        window(o, (.85, s * (B / 2 + .06), 1.72), 1.55, .98, steel_(), node, s)
    for i in range(4):
        sheet(o, V(-L / 2 + .04, 2.75 - i * 1.37, 0), V(-L / 2 + .04, 1.38 - i * 1.37, 0), .13, H, red(i), i, detail=.6, **k)
    tyre(o + V(-2.35, -3.48, 0), node, stack=2)
    barrel(o + V(-.98, -3.42, 0), node, '#e0301f')
    barrel(o + V(.05, -3.52, 0), node, '#e0301f', h=.96)
    # A jack and a red can
    q = o + V(1.35, -3.50, 0)
    box('can', (.62, .34, .74), q + V(0, 0, .40), red(2), bevel=.07, detail=1.3, **k)
    for s in (-1, 1):
        beam('cross', q + V(-.20, -.18, .40 - s * .22), q + V(.20, -.18, .40 + s * .22), .05, .05, red(1), bevel=.012, detail=1.3, **k)
    tube('grip', [q + V(-.18, 0, .76), q + V(-.16, 0, .92), q + V(.10, 0, .92), q + V(.12, 0, .76)], .035, coal(), corner=.05, sides=7, detail=1.3, **k)
    cyl('spout', q + V(.24, 0, .74), q + V(.36, 0, .98), .06, coal(), r2=.045, seg=9, detail=1.3, **k)
    tuft(o + V(2.35, -3.35, 0), node, .34, seed=2)
    tuft(o + V(3.45, 3.25, 0), node, .36, seed=5)


def roof_():
    node = 'speedster_roof'
    o = spot(node)
    k = dict(node=node)
    prof = lambda q: [(-3.15, -.30), (-3.22, .02), (-2.62, .42), (-1.78, .52), (-1.55, .52 + .42 * q), (1.55, .52 + .42 * q), (1.78, .52), (2.62, .42), (3.22, .02), (3.15, -.30)]
    rows = ((-3.6, .85, .3), (-3.0, 1.0, .8), (0, 1.15, 1.2), (2.4, 1.05, .9), (3.5, .75, .2), (3.62, .55, 0))
    paint_ = surface('speed_roof', '#e4281d', rough=.22, edge=.7, edge_color='#ffc8b8', wear=.10, wear_color='#c9bcbc', tone=.12, scratch=.45, dirt=.08, wheel=True,
                     custom=lambda g, b: g.mix(g.mul(g.smooth(.52, .53, g.abs(g.split(g.pos)[1])), g.inv(g.smooth(1.34, 1.35, g.abs(g.split(g.pos)[1])))), b, '#fdf8f4'))
    loft('roof', [[o + V(x, y, H + z * h) for y, z in prof(q)] for x, h, q in rows], paint_, bevel=.05, sharp=32, **k)

    def height(x, y):
        for (x0, h0, q0), (x1, h1, q1) in zip(rows, rows[1:]):
            if x0 <= x <= x1:
                t = (x - x0) / (x1 - x0)
                h, q = h0 + (h1 - h0) * t, q0 + (q1 - q0) * t
                line = prof(q)[1:-1]
                for (y0, z0), (y1, z1) in zip(line, line[1:]):
                    if y0 <= y <= y1:
                        return H + h * (z0 + (z1 - z0) * (y - y0) / (y1 - y0))
        return H
    dark_ = coal()
    for s in (-1, 1):
        for i in range(4):  # slots like on a bonnet
            x = 2.35 - i * .55
            box('slot', (.34, 1.0, .09), o + V(x, s * 2.18, height(x, s * 2.18) + .02), dark_, rot=(-s * 7, 0, -14 * s), bevel=.03, detail=1.1, **k)
            box('lid', (.18, 1.0, .10), o + V(x + .13, s * 2.18, height(x + .1, s * 2.18) + .07), red(1), rot=(-s * 7, 12, -14 * s), bevel=.03, detail=1.1, **k)
        beam('edge', o + V(-3.55, s * 3.20, H - .06), o + V(3.55, s * 3.20, H - .06), .20, .26, steel_(), bevel=.05, **k)
        bolts('bolt', [(o + V(-3.2 + i * 1.28, s * 3.31, H - .06), (0, s, 0)) for i in range(6)], .05, bolt_mat(), detail=1.4, **k)
        # Round headlights in the front
        c = o + V(3.60, s * 2.35, H + .02)
        lathe('lampring', [(0, .32), (.12, .34), (.18, .30), (.16, .24)], steel_(), origin=c, axis=(1, 0, 0), seg=22, sharp=35, detail=1.3, **k)
        v = [c + V(.12, math.cos(t) * .25, math.sin(t) * .25) for t in (math.tau * i / 14 for i in range(14))]
        kit._glow('lamp', v + [c + V(.18, 0, 0)], [(i, (i + 1) % 14, 14) for i in range(14)], ['#ffd45a'] * 14 + ['#fffbe0'], node=node)
    for i in range(5):  # a grille
        box('grille', (.10, 2.6, .055), o + V(3.66, 0, H - .16 + i * .105), dark_ if i % 2 else steel_(), bevel=.015, seg=1, detail=1.2, **k)
    for y in (-.45, .45):  # pins with rings
        cyl('pin', o + V(2.9, y, height(2.9, 0) - .05), o + V(2.9, y, height(2.9, 0) + .10), .07, steel_(), seg=10, bevel=.02, detail=1.4, **k)
        ring('pinring', o + V(2.9, y, height(2.9, 0) + .10), (0, 1, .3), .09, .02, steel_(), seg=14, sides=6, detail=1.4, **k)
    spoiler(o, -2.45, H + .60, 6.3, red(0), white(), dark_, node, 1.05)


def build():
    walls_()
    gate('speedster_gate', steel('speed_slat', '#77748a', rust=.05, wear=.2, edge=.95, wheel=True), bar=hazard())
    roof_()
