"""The garage of Cute, a cake: wafer walls, corners of icing blocks, a roof of poured icing with sprinkles and a cherry."""
import paint
from garagekit import *

PICTURE, SHARP = 2560, True
paint.LINES = .06
ROSE = '#c2487f'


def candy_(name, color, **kw):
    """Smooth sweet paint with pink instead of black in its corners."""
    return surface(name, color, **{**dict(rough=.28, edge=.75, edge_color='#ffffff', wear=0, tone=.10, scratch=.08, dirt=.03, shadow=ROSE, wheel=True), **kw})


def cream():
    return candy_('cute_cream', '#fff2e2', rough=.45)


def pink():
    return candy_('cute_pink', '#ff86ba')


def wafer():
    """Light biscuit with a grid pressed into it."""
    def look(g, base):
        x, y, z = g.split(g.pos)
        nx = g.abs(g.split(g.normal)[0])
        u = g.add(g.mul(g.math('GREATER_THAN', nx, .6), y), g.mul(g.inv(g.math('GREATER_THAN', nx, .6)), x))
        line = lambda v: g.smooth(.405, .435, g.abs(g.sub(g.math('FRACT', g.mul(v, 2.35)), .5)))
        a, b = line(g.add(u, z)), line(g.sub(u, z))
        shine = g.smooth(.30, .36, g.abs(g.sub(g.math('FRACT', g.mul(g.add(u, z), 2.35)), .5)))
        base = g.mix(g.mul(shine, .25), base, '#fff4c8')
        return g.mix(g.mul(g.max(a, b), .8), base, '#c9742e')
    return surface('wafer', '#f7bd6c', rough=.75, edge=.7, edge_color='#fff2c8', wear=0, tone=.16, scratch=.1, dirt=.05, shadow='#8a4a20', wheel=True, custom=look)


def berry(name='sprinkle', color='#e01226'):
    return surface(name + color, color, rough=.12, edge=.4, edge_color='#ffffff', wear=0, tone=.10, scratch=0, dirt=0, shadow='#5a0010', wheel=True, ink=.045)


def lolly(p, node, r=.42, high=1.5, colors=('#ff5a9a', '#fff4f8'), turn=0):
    """Round sweet with a spiral on a stick."""
    c, m = V(p) + V(0, 0, high), place(V(p) + V(0, 0, high), (0, 0, turn))
    def look(g, base):
        x, y, z = g.split(g.pos)
        u, v = g.add(g.mul(g.sub(y, c.y), math.cos(math.radians(turn))), g.mul(g.sub(x, c.x), -math.sin(math.radians(turn)))), g.sub(z, c.z)
        t = g.add(g.mul(g.math('ARCTAN2', v, u), 2 / math.tau), g.mul(g.math('SQRT', g.add(g.pow(u, 2), g.pow(v, 2))), 2.4 / r))
        return g.mix(g.smooth(.47, .53, g.abs(g.sub(g.mul(g.math('FRACT', t), 2), 1))), base, colors[1])
    cyl('stick', p, c, .05, cream(), seg=9, node=node)
    lathe('sweet', [(-.12, .0001), (-.12, r * .82), (-.07, r * .97), (0, r), (.07, r * .97), (.12, r * .82), (.12, .0001)], surface(f'lolly{colors[0]}{round(c.x * 10)}{round(c.y * 10)}', colors[0], rough=.12, edge=.4, edge_color='#ffffff', wear=0, tone=.08, scratch=0, dirt=0, shadow=ROSE, wheel=True, custom=look), origin=c, axis=m.to_3x3() @ V(1, 0, 0), seg=26, sharp=50, detail=1.4, node=node)


def walls_():
    node = 'cute_walls'
    o = walls(node, wafer(), pink(), foot=None, header=.50, floor='#f0c8d6', inner=wafer())
    k = dict(node=node)
    # Corners of icing blocks, pink and cream in turns
    n = 6
    for x in (-1, 1):
        for y in (-1, 1):
            for i in range(n):
                wide = .74 if i % 2 else .62
                box('block', (wide, wide, H / n - .02), o + V(x * (L / 2 - .10), y * (B / 2 - .10), (i + .5) * H / n + .04), pink() if i % 2 else cream(), bevel=.085, seg=3, detail=1.1, **k)
    for s in (-1, 1):
        y = s * B / 2
        window(o, (-.35, y, 1.72), 1.42, 1.05, cream(), node, s, lit=('#fff3a8', '#ffc24a'))
        box('skirt', (L - .5, .14, .34), o + V(0, y + s * .03, .27), pink(), bevel=.055, seg=3, **k)
        # Cream runs down from the roof
        for i in range(11):
            x = -2.55 + i * .51
            long = .20 + .16 * abs(math.sin(i * 1.9 + s))
            ball('drop', o + V(x, y + s * .06, H - .20 - long * .6), .27, cream(), (1.0, .55, .75 + long * 2.2), seg=(12, 9), **k)
        for x in (-2.05, 1.55):
            flat_shape('heart', heart(.30), place(o + V(x, y + s * .02, 1.62), (0, 0, s * 90)), pink(), 0, .12, bevel=.04, detail=1.3, **k)
        for x in (1.12, 1.98):
            flat_shape('heart', heart(.15), place(o + V(x, y + s * .02, 1.05), (0, 0, s * 90)), berry('heart', '#ff4f8f'), 0, .10, bevel=.03, detail=1.4, **k)
    bush(o + V(2.05, -3.45, 0), node, .56, 1, ('#ff5f9a', '#ffffff'))
    bush(o + V(-2.55, -3.45, 0), node, .62, 3, ('#ffffff', '#ffd23a'))
    lolly(o + V(.95, -3.42, 0), node, .46, 1.55, turn=-60)
    lolly(o + V(.38, -3.52, 0), node, .34, 1.05, ('#4ab8ff', '#fff4f8'), turn=-75)
    # A box of macaroons
    for i, c in enumerate(('#ff8fc0', '#9fe08a', '#ffd86a')):
        q = o + V(-.75 + .02 * i, -3.45 + .03 * math.sin(i * 2), .16 + i * .33)
        mat = candy_('macaroon' + c, c, rough=.6)
        for z, t in ((-.09, -1), (.09, 1)):
            lathe('shell', [(0, .34), (.03, .37), (.07, .36), (.13, .26), (.155, .0001)], mat, origin=q + V(0, 0, .03 * t), axis=(0, 0, t), seg=20, sharp=60, detail=1.3, **k)
        cyl('filling', q - V(0, 0, .05), q + V(0, 0, .05), .325, cream(), seg=20, bevel=.02, detail=1.2, **k)
    tuft(o + V(3.4, -3.25, 0), node, .34, seed=2)
    tuft(o + V(3.5, 3.2, 0), node, .36, seed=4)


def roof_():
    node = 'cute_roof'
    icing = surface('icing', '#ff78b8', rough=.10, edge=.35, edge_color='#ffe6f4', wear=0, tone=.07, scratch=0, dirt=0, shadow=ROSE, wheel=True, ink=.05, custom=lambda g, b: g.mix(g.mul(g.smooth(.78, .97, g.split(g.normal)[2]), .30), b, '#ffc4e2'))
    o, top = arched(node, icing, rise=1.35, thick=.55, over=.5, x_over=.5, power=1.1)
    k = dict(node=node)
    for s in (-1, 1):
        for i in range(13):  # icing that has run over the edge
            x, r = -3.55 + i * .59, .32 + .10 * math.sin(i * 2.3 + s)
            ball('drip', o + V(x, s * 3.20, H - .20 - .26 * abs(math.sin(i * 1.7 + s))), r, icing, (1.12, .72, 1.18), seg=(12, 9), **k)
        for i in range(11):
            y = -2.95 + i * .59
            ball('drip', o + V(s * 3.60, y, top(y) - .54 - .24 * abs(math.sin(i * 1.9 + s))), .34, icing, (.62, 1.12, 1.15), seg=(12, 9), **k)
        box('rim', (7.0, .16, .20), o + V(0, s * 2.92, H - .02), cream(), bevel=.05, **k)
    colors = ('#42c4ff', '#ffe04a', '#ffffff', '#86e05a', '#b06aff', '#ff4a5a')
    for i in range(34):  # sprinkles
        x, y = -3.1 + 6.2 * ((i * .7549) % 1), -2.65 + 5.3 * ((i * .5698 + .2) % 1)
        if math.hypot(x, y) < 1.0 or (abs(x - 2.3) < 1.0 and abs(y) < .9):
            continue
        a, d = i * 1.3, V(1, 0, 0)
        slope = V(0, 1, (top(y + .1) - top(y - .1)) / .2).normalized()
        d = (V(1, 0, 0) * math.cos(a) + slope * math.sin(a)) * .19
        p = o + V(x, y, top(y) + .055)
        tube('sprinkle', [p - d, p + d], .085, berry('sprinkle', colors[i % 6]), sides=9, bevel=.03, detail=1.4, **k)
    whip = cream()
    for i in range(9):  # a wreath of cream around the cherry
        a = math.tau * i / 9
        lathe('whip', [(0, .30), (.12, .32), (.26, .22), (.38, .10), (.46, .0001)], whip, origin=o + V(math.cos(a) * .72, math.sin(a) * .72, top(math.sin(a) * .72) - .06), axis=(math.cos(a) * .2, math.sin(a) * .2, 1), seg=12, squash=lambda t: 1 + .13 * math.cos(6 * t), detail=1.2, **k)
    c = o + V(0, 0, top(0) + .62)
    red = surface('cherry', '#e3132a', rough=.06, edge=0, wear=0, tone=.12, scratch=0, dirt=0, shadow='#5a0010', wheel=True, custom=lambda g, b: g.mix(g.mul(g.smooth(.55, .95, g.split(g.normal)[2]), .4), b, '#ff5a5a'))
    lathe('cherry', [(-.66, .0001), (-.62, .30), (-.36, .64), (0, .76), (.32, .70), (.54, .46), (.58, .22), (.48, .08), (.44, .0001)], red, origin=c, axis=(0, 0, 1), seg=30, sharp=70, detail=1.2, **k)
    ball('shine', c + V(.42, -.38, .38), .15, surface('shine', '#ffe4ea', rough=.1, edge=0, wear=0, tone=0, scratch=0, dirt=0, ink=0), (.55, .55, .9), rot=(-28, 28, 45), seg=(10, 8), **k)
    tube('stalk', [c + V(0, 0, .44), c + V(.08, .1, 1.05), c + V(.1, .52, 1.42)], .075, surface('stalk', '#4f9f2c', rough=.6, wear=0, scratch=0), corner=.3, sides=9, detail=1.3, **k)
    hull('leaf', [c + V(.1, .5, 1.42), c + V(.34, .75, 1.52), c + V(-.12, .80, 1.50), c + V(.12, 1.16, 1.36), c + V(.1, .8, 1.58)], surface('stalk', '#4f9f2c'), bevel=.02, detail=1.3, **k)
    # A big biscuit with a heart in the gable
    disc = place(o + V(3.72, 0, H + .60))
    round_ = lambda r, n=30: [(math.cos(t) * r * (1 + .045 * math.cos(12 * t)), math.sin(t) * r * (1 + .045 * math.cos(12 * t))) for t in (math.tau * i / n for i in range(n))]
    flat_shape('plate', round_(.66, 48), disc, wafer(), 0, .16, bevel=.05, detail=1.2, **k)
    flat_shape('ring', round_(.54, 48), disc, cream(), .14, .22, bevel=.03, detail=1.2, **k)
    flat_shape('heart', heart(.38), disc, berry('heart', '#ff4f8f'), .20, .34, bevel=.05, detail=1.4, **k)


def build():
    walls_()
    gate('cute_gate', candy_('cute_slat', '#ffa9d0'), bar=cream())
    roof_()
