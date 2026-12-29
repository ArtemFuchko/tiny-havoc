"""The bowling alley of First Snow. `host` is a giant snowman, built nine times smaller than he stands behind the bend; his arm and his hat move. `pin` is a small one that cars knock over, its bucket flies off."""
from festive import *

PICTURE, SHARP = 2048, True
SHOULDER = V(.05, -1.05, 3.55)  # where the waving arm turns
HEAD = V(-.06, 0, 5.56)  # where the hat sits


def wool(name, color, light, rows, band=None, wide=.62, at=(0, 0)):
    knit = knitted(rows)
    def look(g, base):
        if band:
            x, y, z = g.split(g.pos)
            k = g.math('FRACT', g.math('DIVIDE', g.add(g.math('ARCTAN2', g.add(y, -at[1]), g.add(x, -at[0])), g.mul(z, .35)), wide))
            base = g.mix(g.mul(g.smooth(.47, .50, k), g.inv(g.smooth(.97, 1.0, k))), base, band)
        return knit(g, base)
    return surface(name, color, rough=.92, edge=.6, edge_color=light, wear=0, scratch=0, dirt=0, tone=.1, custom=look, ink=.06)


def mats():
    return dict(
        coal=black('host_coal', '#1c1a22', rough=.45, edge=.7, edge_color='#8a86a4'),
        carrot=surface('host_carrot', '#ff7d14', rough=.5, edge=.6, edge_color='#ffd49a', wear=0, scratch=.25, dirt=.08, tone=.22, ink=.05),
        red=surface('host_mitten', '#e02531', rough=.9, edge=.6, edge_color='#ff9c90', wear=0, scratch=0, dirt=0, tone=.12, custom=knitted(8), ink=.05),
        cream=surface('host_cuff', '#fff2dc', rough=.95, edge=.4, edge_color='#ffffff', wear=0, scratch=0, dirt=0, tone=.1, shadow='#c98a78', custom=knitted(9), ink=.05),
        twig=surface('host_twig', '#6b4227', rough=.9, edge=.7, edge_color='#c99a68', wear=0, tone=.3, custom=frosted(.22), ink=.05),
        cheek=surface('host_cheek', '#ff9db4', rough=.9, edge=0, wear=0, scratch=0, dirt=0, tone=.1, shadow='#e0708c'),
        felt=surface('host_hat', '#2f2a4a', rough=.75, edge=.9, edge_color='#8f86c4', wear=.03, tone=.2, scratch=.15, dirt=.05, ink=.06),
        band=surface('host_band', '#ffc21c', rough=.3, metal=.2, edge=.7, edge_color='#fff4c4', wear=0, scratch=.1, tone=.12, ink=.05),
    )


def mitten(at, m, node, turn):
    """A fat mitten with a thumb and a fluffy cuff; `turn` is the frame of the hand, z along the fingers."""
    f = place(at, turn)
    ball('hand', f @ V(0, 0, .42), .40, m['red'], (.72, 1.0, 1.12), rot=turn, seg=(26, 18), node=node)
    ball('thumb', f @ V(0, .40, .30), .19, m['red'], (.85, .85, 1.35), rot=(turn[0] - 38, turn[1], turn[2]), seg=(18, 12), node=node)
    ring('cuff', f @ V(0, 0, .02), f.to_3x3() @ V(0, 0, 1), .26, .15, m['cream'], seg=26, sides=12, node=node)


def host():
    o, m = spot('host'), mats()
    k = dict(node='host')
    white = snow()
    for z, r, q in ((1.20, 1.72, .86), (3.10, 1.26, .92), (4.86, .98, .95)):
        ball('ball', o + V(0, 0, z), r, white, (1, 1, q), seg=(52, 34), **k)
    cap('foot', o + V(0, 0, -.06), 2.45, .62, 'host', seg=40, seed=2)
    for a, r, h in ((40, .75, .5), (-65, .9, .6), (150, .8, .5), (-150, .65, .42)):
        cap('heap', o + V(math.cos(math.radians(a)) * 2.0, math.sin(math.radians(a)) * 2.0, -.05), r, h, 'host', seg=20, seed=a)
    # Scarf: a fat ring and two tails with fringes
    stripe = wool('host_scarf', '#e02531', '#ff9c90', 6, band='#fff2dc')
    ring('scarf', o + V(.02, 0, 3.94), (.05, 0, 1), .86, .25, stripe, seg=48, sides=16, flat=.85, **k)
    for y, x, z, lean in ((.30, 1.12, 2.40, .10), (.72, 1.00, 2.72, .34)):
        rows = [(3.95, 1.02, .24), (3.4, 1.22, .27), (2.95, 1.32, .29), (z, x + .16, .30)]
        loft('tail', [[o + V(xx + dx, y + lean * (3.95 - zz) + dy, zz) for dx, dy in ((-.07, -w), (.07, -w), (.10, 0), (.07, w), (-.07, w))] for zz, xx, w in rows], stripe, bevel=.03, sharp=60, **k)
        for i in range(5):
            yy = y + lean * (3.95 - z) + (i - 2) * .125
            cyl('fringe', o + V(x + .16, yy, z + .03), o + V(x + .20, yy + .01, z - .24), .045, m['cream'], r2=.055, seg=8, bevel=.01, **k)
    # Face: large eyes with a spark, a wide open laugh, cheeks and the carrot
    for s in (-1, 1):
        ball('eye', o + V(.80, s * .34, 5.10), .165, m['coal'], (.6, 1, 1.28), seg=(22, 16), detail=1.6, **k)
        glow_ball(o + V(.905, s * .34 + .05, 5.19), .042, '#ffffff', 'host')
        tube('brow', [o + V(.78, s * .20, 5.50), o + V(.78, s * .37, 5.54), o + V(.69, s * .55, 5.43)], .045, m['coal'], corner=.1, sides=8, **k)
        ball('cheek', o + V(.76, s * .56, 4.76), .17, m['cheek'], (.35, 1, .8), rot=(0, 0, s * 34), seg=(20, 14), **k)
    mouth = surface('host_mouth', '#7a1430', rough=.6, edge=0, wear=0, scratch=0, dirt=0, tone=.1)
    rim_ = [(math.sin(t) * .46, 4.66 - .38 * math.cos(t)) for t in (math.pi * .5 * (i / 7 - 1) for i in range(15))]
    top = [(y, 4.68 - .05 * math.cos(y * 3)) for y in (.46, .23, 0, -.23, -.46)]
    face = lambda y, z, out=0.0: o + V(math.sqrt(max(.01, .98 ** 2 - y * y - ((z - 4.86) / .95) ** 2)) + out, y, z)
    hull('mouth', [face(y, z, .035) for y, z in rim_ + top] + [face(y * .9, z, -.10) for y, z in rim_ + top], mouth, bevel=.02, seg=2, **k)
    ball('tongue', face(0, 4.41, -.01), .17, m['red'], (.45, 1.2, .55), seg=(18, 12), **k)
    for i in range(9):
        t = math.pi * .5 * (i / 4 - 1)
        y, z = math.sin(t) * .55, 4.70 - .47 * math.cos(t)
        ball('lip', face(y, z, .01), .055, m['coal'], (.7, 1, 1), seg=(12, 8), **k)
    path = [o + V(.88, 0, 4.90), o + V(1.35, .02, 4.92), o + V(1.85, .03, 4.86), o + V(2.12, .03, 4.80)]
    tube('nose', path, .2, m['carrot'], corner=0, sides=18, radii=[.205, .16, .085, .015], **k)
    for x in (1.10, 1.36, 1.62):
        ring('nose_line', o + V(x, .015, 4.91), (1, 0, 0), .19 - (x - .9) * .155, .014, m['carrot'], seg=18, sides=6, arc=(20, 200), **k)
    for z, x in ((3.42, 1.17), (2.92, 1.24), (2.42, 1.08), (1.55, 1.68), (.95, 1.70)):
        ball('button', o + V(x + .02, 0, z), .13, m['coal'], (.7, 1, 1), seg=(16, 12), **k)
    # The left arm leans on a broom
    grip = o + V(.75, 2.10, 3.05)
    tube('arm', [o + V(.05, 1.05, 3.45), o + V(.25, 1.65, 3.55), grip - V(.05, .1, .05)], .12, m['twig'], corner=.3, sides=10, **k)
    stick, straw = stripes('host_stick', long=.55, lean=.7), surface('host_straw', '#e8b04a', rough=.95, edge=.7, edge_color='#ffe9a8', wear=0, tone=.35, scratch=.5, dirt=.1, shadow='#9a5a1c', ink=.05)
    foot, tip = V(.95, 2.30, .0), V(.62, 1.98, 4.9)
    way = (tip - foot).normalized()
    cyl('stick', o + foot + way * .9, o + tip, .085, stick, seg=16, bevel=.03, **k)
    for i in range(22):
        a, r = math.tau * i * .382, .30 * math.sqrt((i + .5) / 22)
        cyl('straw', o + foot + way * 1.15 + V(math.cos(a) * r * .45, math.sin(a) * r * .45, 0), o + foot + V(math.cos(a) * r * 1.35, math.sin(a) * r * 1.7, .02 + .06 * (i % 3)), .06, straw, r2=.085, seg=7, bevel=.012, **k)
    ring('tie', o + foot + way * 1.05, way, .17, .06, m['red'], seg=20, sides=8, **k)
    ring('tie', o + foot + way * .84, way, .235, .05, m['red'], seg=20, sides=8, **k)
    mitten(grip - V(.04, .02, .30), m, 'host', (4, 6, 0))
    for y, z, r in ((-.75, 4.15, .3), (.95, 3.95, .26)):
        cap('load', o + V(-.35, y, z - .25), r, .22, 'host', seg=14, seed=y)


def host_arm():
    """The waving arm: its shoulder is the origin, it points up and out along -y."""
    o, m = spot('host_arm', 2.0, turns=True), mats()
    k = dict(node='host_arm')
    path = [o + V(0, .15, -.08), o + V(.12, -.65, .12), o + V(.30, -1.15, .95), o + V(.34, -1.28, 1.35)]
    tube('arm', path, .12, m['twig'], corner=.35, sides=10, **k)
    cyl('twig', o + V(.18, -.80, .38), o + V(.10, -1.10, .28), .05, m['twig'], r2=.03, seg=8, bevel=0, **k)
    mitten(o + V(.34, -1.28, 1.35), m, 'host_arm', (10, 4, 0))


def host_hat():
    """A tall hat, bent a little, with a golden band and a skittle on it; stands on the origin."""
    o, m = spot('host_hat', 1.0, turns=True), mats()
    k = dict(node='host_hat')
    h = dict(origin=o, axis=(-.10, .06, 1), seg=44, sharp=40, **k)
    lathe('brim', [(0, .0001), (0, .98), (.05, 1.06), (.12, 1.05), (.15, .96), (.14, .0001)], m['felt'], **h)
    lathe('band', [(.13, .70), (.17, .715), (.40, .69), (.44, .675)], m['band'], **h)
    lathe('hat', [(.12, .66), (.44, .665), (.80, .66), (1.18, .72), (1.27, .69), (1.30, .60), (1.29, .0001)], m['felt'], **h)
    cap('snow', o + V(-.16, .08, 1.27), .60, .26, 'host_hat', seg=28, seed=4)
    cap('snow', o + V(-.62, -.55, .12), .30, .14, 'host_hat', seg=16, seed=2)
    # Holly on the band
    leaf = surface('host_leaf', '#2f9a48', rough=.5, edge=.8, edge_color='#b4f0a8', wear=0, tone=.15, ink=.04)
    for s in (-1, 1):
        points = [(0, 0), (.10, .10), (.20, .06), (.28, .14), (.38, .06), (.50, 0), (.38, -.06), (.28, -.14), (.20, -.06), (.10, -.10)]
        plate('leaf', [o + V(.70 - abs(a) * .28, s * a, .31 + b + a * .35) for a, b in points], leaf, thick=.05, bevel=.012, direction=(1, s * .3, 0), **k)
    for y, z in ((-.07, .28), (.07, .27), (0, .39)):
        ball('berry', o + V(.76, y, z), .075, m['red'], seg=(14, 10), **k)


def pin():
    """A snowman as fat as a skittle, 3 m high without his bucket; looks along +x."""
    o, m = spot('pin', turns=True), mats()
    k = dict(node='pin')
    lathe('body', [(-.05, .0001), (-.05, .80), (.10, 1.02), (.55, 1.14), (1.0, 1.02), (1.45, .72), (1.72, .56), (1.9, .54), (2.1, .62), (2.4, .74), (2.7, .68), (2.95, .42), (3.05, .0001)], snow(), origin=o, axis=(0, 0, 1), seg=30, sharp=80, **k)
    stripe = wool('pin_scarf', '#e02531', '#ff9c90', 9, band='#fff2dc', wide=.785, at=o)
    ring('scarf', o + V(0, 0, 1.82), (0, 0, 1), .56, .17, stripe, seg=26, sides=9, flat=.9, **k)
    hull('tail', [o + V(x, y, z) for x, y, z in ((.62, .18, 1.8), (.62, .46, 1.8), (.72, .18, 1.8), (.72, .46, 1.8), (1.02, .30, 1.12), (.98, .62, 1.12), (1.12, .30, 1.12), (1.08, .62, 1.12))], stripe, bevel=.04, seg=2, **k)
    for s in (-1, 1):
        ball('eye', o + V(.62, s * .24, 2.56), .10, m['coal'], (.6, 1, 1.25), seg=(12, 8), **k)
        tube('arm', [o + V(0, s * .9, 1.25), o + V(.08, s * 1.35, 1.45), o + V(.1, s * 1.62, 1.95)], .06, m['twig'], corner=.1, sides=6, **k)
    ball('mouth', o + V(.66, 0, 2.20), .11, m['coal'], (.5, 1.1, 1), seg=(12, 8), **k)
    cyl('nose', o + V(.62, 0, 2.42), o + V(1.32, .03, 2.38), .13, m['carrot'], r2=.015, seg=10, bevel=0, **k)
    for z, x in ((1.30, .84), (.86, 1.08)):
        ball('button', o + V(x, 0, z), .10, m['coal'], (.6, 1, 1), seg=(10, 8), **k)


def pin_bucket():
    """His hat, upside down: also what ends up on the roof of a car."""
    o = spot('pin_bucket', 1.0, turns=True)
    k = dict(node='pin_bucket')
    blue = enamel_('pin_blue', '#2f8fe8', '#c4e8ff')
    lathe('bucket', [(0, .74), (.02, .80), (.10, .80), (.12, .74), (.86, .56), (.92, .52), (.92, .0001)], blue, origin=o, axis=(0, 0, 1), seg=26, sharp=35, **k)
    lathe('inside', [(.02, .70), (.80, .52), (.80, .0001)], enamel_('pin_inside', '#1a4c86', '#6fb0e8'), origin=o, axis=(0, 0, 1), seg=20, sharp=35, **k)
    for z, r in ((.34, .69), (.62, .625)):
        ring('hoop', o + V(0, 0, z), (0, 0, 1), r, .035, enamel_('pin_hoop', '#ffc21c', '#fff2b8'), seg=26, sides=6, **k)
    tube('handle', [o + V(0, -.78, .10), o + V(.52, -.60, -.02), o + V(.80, 0, -.08), o + V(.52, .60, -.02), o + V(0, .78, .10)], .035, black('pin_wire', '#5a5a6a', edge=.8, edge_color='#d0d0e0'), corner=.3, sides=6, **k)
    cap('snow', o + V(0, 0, .90), .46, .2, 'pin_bucket', seg=16, seed=3)


def enamel_(name, color, light):
    return surface(name, color, rough=.25, edge=.9, edge_color=light, wear=.05, wear_color='#8a94a4', scratch=.2, dirt=.05, tone=.12, ink=.04)


def build():
    host()
    host_arm()
    host_hat()
    pin()
    pin_bucket()
