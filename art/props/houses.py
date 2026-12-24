"""House fronts for the far side of the street: +x is the street side, 3.4 wide. Lit windows glow by themselves."""
from frost import *

WARM = ('#ffd873', '#f09a2c')
DEEP = 1.0


def window(o, y, z, w, h, frame_, node, lit=True, ledge=True, bars=(1, 1), x=.5):
    """Opening with a frame, bars and a snowy ledge; the pane glows if somebody is at home."""
    k = dict(node=node)
    p = o + V(x, y, z)
    if lit:
        lamp('pane', [p + V(.0, -w / 2, 0), p + V(.0, w / 2, 0), p + V(.0, w / 2, h), p + V(.0, -w / 2, h)], *WARM, out=(1, 0, 0), inset=.55, push=.015, **k)
    else:
        box('pane', (.03, w, h), p + V(.01, 0, h / 2), surface('dark_pane', '#27356a', rough=.2, edge=.4, edge_color='#6f86d0', wear=0, scratch=0, dirt=0, tone=.1), bevel=0, **k)
    t = .07
    for s in (-1, 1):
        box('jamb', (.14, t, h + t), p + V(.05, s * (w / 2 + t / 2), h / 2), frame_, bevel=.015, **k)
    box('head', (.2, w + t * 3.4, .12), p + V(.07, 0, h + .05), frame_, bevel=.025, **k)
    for i in range(1, bars[0] + 1):
        box('bar', (.06, .035, h), p + V(.04, -w / 2 + w * i / (bars[0] + 1), h / 2), frame_, bevel=.008, **k)
    for i in range(1, bars[1] + 1):
        box('bar', (.06, w, .035), p + V(.04, 0, h * (i / (bars[1] + 1)) ** .8), frame_, bevel=.008, **k)
    if ledge:
        box('sill', (.26, w + .24, .08), p + V(.1, 0, -.05), frame_, bevel=.02, **k)
        slab('sill_snow', (.24, w + .2, .11), p + V(.12, 0, -.01), node)
        slab('head_snow', (.18, w + .18, .08), p + V(.09, 0, h + .11), node)


def walls(o, node, wall, stone, h, bands=()):
    k = dict(node=node)
    box('wall', (DEEP, 3.36, h), o + V(0, 0, h / 2), wall, bevel=.02, **k)
    box('plinth', (DEEP + .16, 3.4, .5), o + V(0, 0, .25), stone, bevel=.03, **k)
    slab('plinth_snow', (.14, 3.3, .08), o + V(.55, 0, .5), node)
    for z in bands:
        box('band', (DEEP + .12, 3.4, .1), o + V(0, 0, z), stone, bevel=.025, **k)
        slab('band_snow', (.12, 3.3, .07), o + V(.53, 0, z + .05), node)
    box('cornice', (DEEP + .34, 3.44, .2), o + V(0, 0, h + .04), stone, bevel=.05, **k)
    slab('roof_snow', (DEEP + .36, 3.46, .34), o + V(0, 0, h + .13), node)
    icicles('icicle', [(o + V(.64, -1.6 + i * .29, h - .04), .12 + .16 * abs(math.sin(i * 2.3))) for i in range(12)], node, r=.05)


def redhouse():
    o = spot('redhouse')
    wall = surface('red_brick', '#8f3a33', rough=.85, edge=.4, edge_color='#e09a80', wear=0, tone=.18, scratch=0, dirt=.3, dirt_color='#3a2838', custom=bricks())
    stone = surface('stone', '#8b88a0', rough=.8, edge=.8, edge_color='#dcdcf5', wear=.08, tone=.2, scratch=.2, dirt=.3, custom=frosted(.1))
    walls(o, 'redhouse', wall, stone, 5.4, (2.0, 3.7))
    for z in (2.3, 4.0):
        for y in (-1.08, 0, 1.08):
            window(o, y, z, .62, 1.05, stone, 'redhouse', lit=(z, y) not in ((4.0, 0), (2.3, 1.08)))
    window(o, .78, .72, 1.3, 1.0, stone, 'redhouse', bars=(2, 1))
    door = surface('door', '#25506b', rough=.5, edge=.7, edge_color='#8fd0f0', wear=.1, tone=.16, scratch=.3, dirt=.3)
    box('door', (.1, .72, 1.45), o + V(.57, -.95, .78), door, bevel=.03, node='redhouse')
    lamp('fan', [o + V(.63, -1.2, 1.2), o + V(.63, -.7, 1.2), o + V(.63, -.7, 1.42), o + V(.63, -1.2, 1.42)], *WARM, out=(1, 0, 0), inset=.6, node='redhouse')
    ball('knob', o + V(.66, -.68, .78), .045, gold('brass'), seg=(10, 8), node='redhouse')
    for i in range(3):
        box('step', (.3 + .22 * i, 1.0, .1), o + V(.62, -.95, .26 - .1 * i), stone, bevel=.02, node='redhouse')
    box('porch', (.6, 1.1, .1), o + V(.7, -.95, 1.66), stone, bevel=.03, node='redhouse')
    slab('porch_snow', (.6, 1.1, .2), o + V(.7, -.95, 1.7), 'redhouse')


def bluehouse():
    """Darker house with a bay window."""
    o = spot('bluehouse')
    wall = surface('grey_brick', '#5a5f86', rough=.85, edge=.4, edge_color='#b8c0ee', wear=0, tone=.18, scratch=0, dirt=.3, dirt_color='#2a2844', custom=bricks(6.0, '#34344e'))
    trim_ = surface('dark_trim', '#3f4464', rough=.6, edge=.8, edge_color='#b4bcf0', wear=.08, tone=.18, scratch=.2, dirt=.2, custom=frosted(.1))
    walls(o, 'bluehouse', wall, trim_, 4.7, (1.75, 3.3))
    for z in (2.0, 3.55):
        window(o, -1.05, z, .62, .95, trim_, 'bluehouse', lit=z < 3)
        window(o, -.28, z, .5, .95, trim_, 'bluehouse')
    window(o, -.9, .66, .9, .85, trim_, 'bluehouse', bars=(1, 1))
    window(o, .75, 3.62, 1.1, .8, trim_, 'bluehouse', bars=(2, 1))
    bay = [(.45, .1), (.95, .36), (.95, 1.14), (.45, 1.4)]
    at = lambda q, z: V(o.x + q[0], o.y + q[1], z)
    for z0, z1, m in ((.0, .7, trim_), (1.66, 2.0, trim_), (2.95, 3.12, trim_)):
        hull('bay', [at(q, z) for q in bay for z in (z0, z1)], m, bevel=.03, node='bluehouse')
    hull('bay_core', [at((q[0] - .08, .75 + (q[1] - .75) * .92), z) for q in bay for z in (.6, 3.0)], trim_, bevel=0, node='bluehouse')
    for z0, z1 in ((.72, 1.64), (2.02, 2.93)):
        for a, b in zip(bay, bay[1:]):
            n = V(b[1] - a[1], a[0] - b[0], 0).normalized()
            pa, pb = V(a[0], a[1], 0), V(b[0], b[1], 0)
            qa, qb = pa.lerp(pb, .14) - n * .02, pa.lerp(pb, .86) - n * .02
            lamp('bay_pane', [o + qa + V(0, 0, z0), o + qb + V(0, 0, z0), o + qb + V(0, 0, z1), o + qa + V(0, 0, z1)], *WARM, out=n, inset=.55, node='bluehouse')
            mid = pa.lerp(pb, .5) + n * .02
            beam('bar', o + mid + V(0, 0, z0), o + mid + V(0, 0, z1), .04, .04, trim_, up=n, bevel=.008, node='bluehouse')
        for q in bay:
            beam('post', at(q, z0 - .02), at(q, z1 + .02), .1, .1, trim_, up=(1, 0, 0), bevel=.02, node='bluehouse')
    slab('bay_snow', (.7, 1.36, .3), o + V(.66, .75, 3.1), 'bluehouse')
    slab('bay_snow', (.2, .9, .1), o + V(1.0, .75, 1.98), 'bluehouse')


def shop():
    """Bakery with a striped awning."""
    o = spot('shop')
    wall = surface('cream', '#b08a72', rough=.85, edge=.4, edge_color='#ffe0c0', wear=0, tone=.2, scratch=0, dirt=.35, dirt_color='#4a3040', custom=bricks(8.0, '#6a4a48'))
    trim_ = surface('green_trim', '#1f5a4c', rough=.5, edge=.8, edge_color='#8fe8c8', wear=.1, tone=.16, scratch=.3, dirt=.2, custom=frosted(.1))
    walls(o, 'shop', wall, trim_, 4.0, (2.15,))
    for y in (-1.05, 0, 1.05):
        window(o, y, 2.45, .66, 1.05, trim_, 'shop', lit=y != 1.05)
    window(o, .55, .62, 1.9, 1.05, trim_, 'shop', bars=(3, 0))
    box('door', (.1, .7, 1.45), o + V(.57, -1.15, .78), trim_, bevel=.03, node='shop')
    lamp('door_pane', [o + V(.63, -1.38, .75), o + V(.63, -.92, .75), o + V(.63, -.92, 1.4), o + V(.63, -1.38, 1.4)], *WARM, out=(1, 0, 0), inset=.6, node='shop')
    stripes = surface('awning', '#c8282a', rough=.7, edge=.5, edge_color='#ffb0a0', wear=0, tone=.12, scratch=0, dirt=.15,
                      custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.split(g.pos)[1], 2.4)), .5), b, '#f4ece4'))
    hull('awning', [o + V(x, y, z) for y in (-1.6, 1.6) for x, z in ((.5, 2.12), (.5, 1.98), (1.2, 1.78), (1.2, 1.62), (1.16, 1.62))], stripes, bevel=.015, node='shop')
    snowy = [[o + V(x, y, z) for x, z in ((.5, 2.1), (1.22, 1.77), (1.24, 1.84 + .03 * math.sin(y * 7)), (.95, 2.04), (.5, 2.24))] for y in (-1.62, -1.3, -.8, -.3, .2, .7, 1.2, 1.62)]
    loft('awning_snow', snowy, snow(), sub=1, node='shop')
    icicles('icicle', [(o + V(1.2, -1.5 + i * .33, 1.64), .1 + .14 * abs(math.sin(i * 1.9))) for i in range(10)], 'shop', r=.045)
    # Hanging sign: a pretzel
    iron = dark('sign_iron', '#2c2c3a', edge=.8, edge_color='#a8a8d0')
    beam('bracket', o + V(.5, -1.62, 3.1), o + V(1.3, -1.62, 3.1), .05, .07, iron, bevel=.015, node='shop')
    dough = surface('dough', '#c9762a', rough=.5, edge=.7, edge_color='#ffd090', wear=0, tone=.3)
    knot = [(0, .02), (.24, -.2), (.36, .05), (.2, .3), (-.02, .16), (-.2, -.2), (.0, -.3), (.2, -.2), (.02, .16), (-.2, .3), (-.36, .05), (-.24, -.2)]
    tube('pretzel', [o + V(.95 + a, -1.62 + .05 * (i % 2), 2.7 + b) for i, (a, b) in enumerate(knot)], .065, dough, corner=.14, sides=8, closed=True, node='shop')


def build():
    for make in (redhouse, bluehouse, shop):
        make()
