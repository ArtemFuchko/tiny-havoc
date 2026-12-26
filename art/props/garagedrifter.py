"""The garage of the Drifter: white boards, a painted check, teal corners, tyres everywhere and a wing on the roof."""
import paint
from garagekit import *

PICTURE, SHARP = 2560, True
paint.LINES = .06


def white(i=0):
    return surface('drift_white%d' % (i % 2), ('#f4f1f5', '#e6e2ea')[i % 2], rough=.45, edge=.7, edge_color='#ffffff', wear=.18, wear_color='#a49cab', tone=.12, scratch=.55, dirt=.18, wheel=True)


def teal(i=0):
    return surface('drift_teal%d' % (i % 2), ('#22c3ca', '#17a9b4')[i % 2], rough=.35, edge=.85, edge_color='#d4ffff', wear=.18, wear_color='#e6f4f4', tone=.16, scratch=.5, dirt=.12, wheel=True)


def coal():
    return dark('drift_dark', '#34313d', edge=.9, edge_color='#a4a2ba', wear=.12, scratch=.4, wheel=True)


def spoiler(o, x, z, wide, mat, ends, foot, node, h=.95):
    """A racing wing across the back of a roof: two blades, end plates with holes, bolted feet."""
    k = dict(node=node)
    for s in (-1, 1):
        y = s * wide * .27
        hull('leg', [o + V(x + a, y + d, z + b) for d in (-.09, .09) for a, b in ((-.10, 0), (.62, 0), (.34, h * .55), (.18, h), (-.32, h), (-.20, h * .5))], foot, bevel=.03, **k)
        box('shoe', (.95, .42, .12), o + V(x + .22, y, z + .02), foot, bevel=.035, **k)
        bolts('bolt', [(o + V(x + .22 + a, y + b, z + .08), (0, 0, 1)) for a in (-.36, .36) for b in (-.14, .14)], .05, bolt_mat(), detail=1.4, **k)
        hull('end', [o + V(x + a, s * (wide / 2 + d), z + h + b) for d in (-.08, .08) for a, b in ((-.80, -.34), (.64, -.28), (.78, .02), (.62, .40), (-.74, .54), (-.90, .12))], ends, bevel=.05, detail=1.1, **k)
        for a in (-.42, .02, .40):
            cyl('hole', o + V(x + a, s * (wide / 2 + .075), z + h + .08), o + V(x + a, s * (wide / 2 + .105), z + h + .08), .11, coal(), seg=14, bevel=0, detail=1.3, **k)
    hull('wing', [o + V(x + a, s * wide / 2, z + h + b) for s in (-1, 1) for a, b in ((-.66, .22), (-.62, .38), (.10, .17), (.56, -.05), (.54, -.16), (.05, 0))], mat, bevel=.04, **k)
    hull('flap', [o + V(x + a, s * (wide / 2 - .02), z + h + b) for s in (-1, 1) for a, b in ((-.80, .50), (-.76, .62), (-.44, .50), (-.42, .42))], ends, bevel=.025, **k)


def number(m, text, mat, node, size=.5):
    """Digits out of thick strokes, on the plane of the matrix."""
    LINES_ = {'8': [((-.3, -.5), (.3, -.5)), ((-.3, 0), (.3, 0)), ((-.3, .5), (.3, .5)), ((-.3, -.5), (-.3, .5)), ((.3, -.5), (.3, .5))], '7': [((-.3, .5), (.3, .5)), ((.3, .5), (-.05, -.5))], '2': [((-.3, .5), (.3, .5)), ((.3, .5), (.3, 0)), ((.3, 0), (-.3, 0)), ((-.3, 0), (-.3, -.5)), ((-.3, -.5), (.3, -.5))]}
    for i, c in enumerate(text):
        y0 = (i - (len(text) - 1) / 2) * size * 1.0
        for a, b in LINES_[c]:
            beam('digit', m @ V(.03, y0 + a[0] * size, a[1] * size), m @ V(.03, y0 + b[0] * size, b[1] * size), .17 * size * 1.2, .06, mat, up=m.to_3x3() @ V(1, 0, 0), bevel=.012, detail=1.2, node=node)


def walls_():
    node = 'drifter_walls'
    o = walls(node, white(), teal(1), post=teal(), post_size=.54, foot=teal(1), skin=False, inner=white(1), floor='#8a8894')
    k = dict(node=node)
    for s in (-1, 1):
        y = s * (B / 2 - .10)
        box('skin', (L - .3, .10, H - .1), o + V(0, y, H / 2), coal(), bevel=.02, detail=.4, **k)
        # Boards above, a check of real tiles in the middle, a teal band at the ground
        for i, (z0, z1) in enumerate(((2.02, 2.48), (2.50, 2.96))):
            for j, (x0, x1) in enumerate(((-2.95, -.55), (-.53, 2.95)) if i else ((-2.95, .95), (.97, 2.95))):
                box('board', (x1 - x0, .13, z1 - z0), o + V((x0 + x1) / 2, y + s * .10, (z0 + z1) / 2), white(i + j), bevel=.025, **k)
                bolts('bolt', [(o + V(x, y + s * .165, (z0 + z1) / 2), (0, s, 0)) for x in (x0 + .16, x1 - .16)], .042, bolt_mat(), detail=1.4, **k)
        q = .42
        black_ = surface('drift_black', '#2b2832', rough=.45, edge=.8, edge_color='#8c88a0', wear=.12, tone=.16, scratch=.4, dirt=.1, wheel=True)
        for tone_, mat in enumerate((white(), black_)):
            spots = [(-2.74 + i * q, .80 + j * q) for i in range(14) for j in range(3) if (i + j) % 2 == tone_ and -2.8 < -2.74 + i * q < 2.95]
            (x, z), *more = spots
            box('check', (q - .015, .12, q - .015), o + V(x, y + s * .10, z), mat, bevel=.018, seg=1, copies=[Matrix.Translation(V(a - x, 0, b - z)) for a, b in more], detail=1.1, **k)
        box('band', (L - .4, .16, .44), o + V(0, y + s * .11, .34), teal(), bevel=.045, **k)
        # A panel with the number, a vent
        m = frame(o + V(-1.55, y + s * .19, 1.55), (0, s, 0))
        flat_shape('disc', [(math.cos(t) * .72, math.sin(t) * .72) for t in (math.tau * i / 28 for i in range(28))], m, white(), -.04, .07, bevel=.025, detail=1.2, **k)
        number(place((0, 0, 0)) @ m @ Matrix.Translation(V(.07, 0, 0)), '27', teal(1), node, .62)
        box('vent', (1.10, .18, .92), o + V(1.55, y + s * .16, 2.42), teal(), bevel=.045, **k)
        box('vent_in', (.88, .08, .68), o + V(1.55, y + s * .26, 2.42), coal(), bevel=.02, **k)
        for i in range(4):
            box('fin', (.86, .13, .07), o + V(1.55, y + s * .29, 2.17 + i * .165), white(1), rot=(s * 24, 0, 0), bevel=.015, seg=1, detail=1.2, **k)
    for at_, n in (((2.3, -3.48, 0), 2), ((1.12, -3.52, 0), 1), ((-2.4, -3.46, 0), 3), ((2.5, 3.45, 0), 2)):
        tyre(o + V(at_), node, stack=n, rim='#2bc4cc')
    # Cones and a red and white block
    cone = surface('drift_cone', '#ff6a1c', rough=.45, edge=.8, edge_color='#ffd8b0', wear=.1, tone=.14, scratch=.25, dirt=.15, wheel=True, custom=lambda g, b: g.mix(g.mul(g.smooth(.36, .38, g.split(g.pos)[2]), g.inv(g.smooth(.58, .60, g.split(g.pos)[2]))), b, '#fff6ee'))
    for x, y in ((.05, -3.40), (-.75, -3.62)):
        box('cone_foot', (.62, .62, .10), o + V(x, y, .05), cone, bevel=.03, detail=1.2, **k)
        lathe('cone', [(.08, .25), (.86, .075), (.90, .06), (.90, .0001)], cone, origin=o + V(x, y, 0), axis=(0, 0, 1), seg=18, sharp=40, detail=1.4, **k)
    tuft(o + V(3.35, -3.25, 0), node, .34, seed=3)
    tuft(o + V(-1.5, -3.35, 0), node, .32, seed=6)


def roof_():
    node = 'drifter_roof'
    o, top = arched(node, white(), rise=.75, over=.32)
    k = dict(node=node)
    n, half = 14, B / 2 + .34
    band = lambda x, w, mat, up=.10, y0=-half, y1=half, m=n: loft('band', [[o + V(x + d, y, top(y * .99) + e) for d, e in ((-w / 2, -.28 if up > .09 else -.02), (-w / 2, up), (w / 2, up), (w / 2, -.28 if up > .09 else -.02))] for y in (y0 + (y1 - y0) * i / m for i in range(m + 1))], mat, bevel=.028, sharp=40, **k)
    band(3.22, .70, teal())
    band(-3.22, .70, teal())
    for i, x in enumerate((-2.05, -.60, .85, 2.24)):  # plates between the bands
        band(x, 1.42 if i < 3 else 1.24, white(i), .05, -half + .12, half - .12)
    for y0, y1 in ((-1.62, -.94), (.94, 1.62)):  # two teal stripes run over all of them
        loft('stripe', [[o + V(x, y, top(y) + e) for x, e in ((-2.84, .03), (-2.84, .085), (2.84, .085), (2.84, .03))] for y in (y0, (y0 + y1) / 2, y1)], teal(1), bevel=.015, sharp=40, **k)
    box('scoop', (1.45, 1.15, .40), o + V(.30, 0, top(0) + .20), coal(), bevel=.09, taper=(.80, .88), top_shift=(-.12, 0), **k)
    box('mouth', (.08, .80, .20), o + V(1.00, 0, top(0) + .20), black('drift_mouth'), bevel=.02, detail=1.2, **k)
    for s in (-1, 1):
        box('lampbox', (.46, .52, .52), o + V(3.52, s * 2.72, H + .10), coal(), bevel=.07, **k)
        lamp('light', [o + V(3.77, s * 2.72 + a, H + .10 + b) for a, b in ((-.17, -.17), (.17, -.17), (.17, .17), (-.17, .17))], '#ffffff', '#9ff4ff', out=(1, 0, 0), node=node)
    flat_shape('plate', [(-.95, -.24), (.95, -.24), (.95, .16), (.80, .28), (-.80, .28), (-.95, .16)], frame(o + V(3.56, 0, H + .42), (1, 0, 0)), white(1), 0, .12, bevel=.03, **k)
    number(frame(o + V(3.69, 0, H + .44), (1, 0, 0)), '27', coal(), node, .30)
    spoiler(o, -2.55, top(1.4) + .02, 6.3, teal(), teal(1), coal(), node, 1.0)


def build():
    walls_()
    gate('drifter_gate', white(), surface('drift_black', '#2b2832', rough=.45, edge=.8, edge_color='#8c88a0', wear=.12, tone=.16, scratch=.4, dirt=.1, wheel=True), bar=teal())
    roof_()
