"""Rows that a player draws around a garden (one link of each, along x), what grows at the water, and the wooden bridge of a street."""
from garagekit import *
from housekit import stone
from ironkit import timber, tread_tyre
from leafkit import foliage, petals
from thingkit import boulder, rock

PICTURE, SHARP = 2048, True


def pale():
    return stone('curb_stone', '#d6ccb6')


def bloom():
    """One metre of a hedge on a low wall, white flowers in it; it reaches a little into the next one."""
    n = 'k_bloom'
    o = spot(n)
    box('curb', (1.02, .92, .16), o + V(0, 0, .06), pale(), bevel=.03, node=n)
    foliage(o, ((-.26, .02, .56, .44), (.26, -.03, .58, .45), (-.02, .05, .74, .38)), n, 'bush', .27, ground=.16, painted=4)
    for i, (x, y, z) in enumerate(((-.30, -.47, .68), (.28, .47, .72), (.40, -.47, .50), (-.40, .40, .92), (.12, .08, 1.14))):
        petals(frame(o + V(x, y, z), V(x * .3, y, (z - .4) * 1.5).normalized()), n, ('#fffaf2', '#ff8fb4')[i % 2], .13)


def half(name, color, light):
    """A painted tyre, buried to its middle."""
    o = spot(name)
    tread_tyre(o + V(0, -.16, .06), name, .50, .32, axis=(0, 1, 0), plain=True, color=color, light=light)


def post():
    n = 'k_post'
    o, k = spot(n), dict(node=n)
    red = surface('post_red', '#e02c22', rough=.5, edge=.8, edge_color='#ffd8d0', wear=.15, wear_color='#b9b4ba', tone=.14, scratch=.3, dirt=.2, wheel=True,
                  custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.split(g.pos)[2], 2.1)), .5), b, '#f8f4ec'))
    lathe('foot', [(0, .0001), (0, .30), (.10, .28), (.14, .0001)], pale(), origin=o, axis=(0, 0, 1), seg=10, sharp=35, **k)
    cyl('post', o + V(0, 0, .08), o + V(0, 0, 1.06), .155, red, seg=14, bevel=.02, **k)
    ball('cap', o + V(0, 0, 1.06), .175, steel('post_cap', '#c6cad8', rust=.05, wear=.1, edge=.9, wheel=True), (1, 1, .75), seg=(14, 8), **k)


def pebble():
    n = 'k_stone'
    o = spot(n)
    boulder(o + V(0, 0, .16), .42, n, 3)
    boulder(o + V(.34, .28, .06), .22, n, 5)
    tuft(o + V(-.32, .26, .06), n, .28, 2)


def reed():
    n = 'k_reed'
    o, k = spot(n), dict(node=n)
    leaf = surface('reed_leaf', '#5dab2e', rough=.8, edge=.8, edge_color='#d0f27a', wear=0, scratch=0, dirt=0, tone=.3)
    brown = surface('reed_head', '#8a4a22', rough=.95, edge=.5, edge_color='#d99a5c', wear=0, scratch=.3, dirt=.1, tone=.2)
    for i in range(9):
        a = i * 2.4
        r, h = .10 + .22 * (i % 3) / 2, 1.0 + .45 * math.sin(i * 1.7)
        p = o + V(math.cos(a) * r, math.sin(a) * r, 0)
        spike('blade', p, p + V(math.cos(a) * .34, math.sin(a) * .34, h), .075, leaf, sides=4, **k)
    for i, (x, y, h) in enumerate(((.05, .08, 1.5), (-.16, -.10, 1.25), (.18, -.16, 1.1))):
        p = o + V(x, y, 0)
        cyl('stem', p, p + V(x * .3, y * .3, h + .2), .022, leaf, seg=6, bevel=0, **k)
        cyl('head', p + V(x * .25, y * .25, h - .26), p + V(x * .29, y * .29, h + .06), .065, brown, seg=9, bevel=.02, **k)


def lily():
    n = 'k_lily'
    o, k = spot(n), dict(node=n)
    pad = surface('lily_pad', '#4fae34', rough=.6, edge=.7, edge_color='#c8f07a', wear=0, scratch=0, dirt=0, tone=.2, wheel=True)
    for x, y, r, turn in ((0, 0, .46, 20), (.62, .34, .32, 130), (.18, -.62, .36, 250)):
        a0 = math.radians(turn)
        flat_shape('pad', [(0, 0)] + [(math.cos(a0 + math.radians(22 + 316 * i / 14)) * r, math.sin(a0 + math.radians(22 + 316 * i / 14)) * r) for i in range(15)], frame(o + V(x, y, .0), (0, 0, 1)), pad, 0, .045, bevel=.012, **k)
    for ring_, (count, r, lean, color) in enumerate(((8, .34, .55, '#ff7ab4'), (6, .25, .95, '#ffb0d4'))):
        rose = surface(f'lotus{ring_}', color, rough=.5, edge=.7, edge_color='#fff0f6', wear=0, scratch=0, dirt=0, tone=.16, shade=.2, shadow='#d8508c', wheel=True)
        for i in range(count):
            a = math.tau * i / count + ring_ * .3
            d = V(math.cos(a), math.sin(a), 0)
            side = V(-d.y, d.x, 0)
            q = o + V(0, 0, .05)
            hull('petal', [q + d * .03, q + d * r * .6 + side * r * .32 + V(0, 0, r * lean * .5), q + d * r * .6 - side * r * .32 + V(0, 0, r * lean * .5), q + d * r + V(0, 0, r * lean), q + d * r * .6 + V(0, 0, r * lean * .3)], rose, bevel=0, **k)
    ball('heart', o + V(0, 0, .13), .07, surface('lotus_heart', '#ffd23a', rough=.6, wear=0, scratch=0, dirt=0), (1, 1, .7), seg=(8, 6), **k)


LONG, HIGH, SIDE = 11.6, .52, 4.3


def rise(x):
    """How high the way of the bridge lies, from one end to the other."""
    return HIGH * (.5 + .5 * math.cos(math.pi * max(-1, min(1, x / (LONG / 2 - .3)))))


def span():
    n = 'k_span'
    o, k = spot(n), dict(node=n)
    wood, beam_, grey = timber('span_wood', '#b9783e', '#ffdca6', wear=.05, ink=.05), timber('span_beam', '#8a5229', '#e8b47c', wear=.08, ink=.05), rock()
    count = 27
    for i in range(count):
        x = (i + .5) / count * LONG - LONG / 2
        slope = math.degrees(math.atan2(rise(x + .1) - rise(x - .1), .2))
        box('board', (LONG / count - .035, 2 * SIDE + .1 * (i % 2), .14), o + V(x, 0, rise(x) - .04), wood, rot=(0, -slope, .35 * math.sin(i * 2.3)), bevel=.03, detail=.8, **k)
    for s in (-1, 1):
        y = s * (SIDE - .12)
        tube('girder', [o + V(x / 8 * LONG / 2, y, rise(x / 8 * LONG / 2) - .30) for x in range(-8, 9)], .20, beam_, corner=0, sides=8, **k)
        for z, r in ((.62, .085), (1.12, .11)):
            tube('rail', [o + V(x / 8 * (LONG / 2 - .35), y, rise(x / 8 * (LONG / 2 - .35)) + z) for x in range(-8, 9)], r, beam_, corner=0, sides=8, **k)
        for i in range(5):
            x = (i / 4 - .5) * (LONG - .7)
            z = rise(x)
            box('post', (.34, .34, 1.62), o + V(x, y, z + .55), beam_, bevel=.05, **k)
            box('cap', (.46, .46, .14), o + V(x, y, z + 1.42), wood, bevel=.045, **k)
        for e in (-1, 1):
            boulder(o + V(e * (LONG / 2 - 1.1), s * (SIDE + .35), -.1), .72, n, int(3 + e + s * 2), grey)
            boulder(o + V(e * (LONG / 2 - 2.1), s * (SIDE + .30), -.35), .55, n, int(7 + e + s * 2), grey)


def build():
    bloom()
    half('k_tyre_red', '#d8342a', '#ffb4a4')
    half('k_tyre_white', '#efe8dc', '#ffffff')
    for make in (post, pebble, reed, lily, span):
        make()
