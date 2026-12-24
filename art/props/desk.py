"""Things on a pupil's desk: pencil, eraser, sharpener, cup full of pencils, lamp, alarm clock."""
from paper import *

WOOD = '#d9a05c'


def draw_pencil(name, tip, along, color, long, r=.26, node='pencil', rubber_end=True, seg=6):
    """Hexagonal pencil whose graphite tip is at `tip` and which goes on along `along`."""
    k = dict(origin=tip, axis=along, node=node)
    wood = lacquer('raw_wood', '#e8bd86', rough=.7, edge=.3, scratch=.1)
    lathe('lead', [(0, .0001), (.03, .035), (.26, .075)], black('lead', '#24222c', edge=.4, edge_color='#8a86a0'), seg=12, **k)
    lathe('cone', [(.24, .07), (.86, r * .97)], wood, seg=18, **k)
    lathe('body', [(.78, r * .8), (.84, r), (long, r)], lacquer(name, color), seg=seg, sharp=30, **k)
    if not rubber_end:
        lathe('end', [(long, r), (long + .03, r * .9), (long + .03, .0001)], wood, seg=seg, sharp=30, **k)
        return
    lathe('ferrule', [(long - .04, r * .9), (long, r * 1.06), (long + .1, r * 1.06), (long + .13, r * .98), (long + .2, r * 1.06), (long + .32, r * 1.06), (long + .36, r * .95)], gold('ferrule', '#d9b45a'), seg=20, sharp=30, **k)
    lathe('rubber', [(long + .3, r * .95), (long + .62, r * .95), (long + .72, r * .75), (long + .74, .0001)], lacquer('pink', '#ef7f8e', rough=.8), seg=20, sharp=50, **k)


def pencil():
    """Lies along x, the tip at -x."""
    o = spot('pencil')
    draw_pencil('pencil_yellow', o + V(-3.2, 0, .25), V(1, 0, 0), '#f5b31c', 5.6)


def pencil_red():
    o = spot('pencil_red')
    draw_pencil('pencil_scarlet', o + V(-3.2, 0, .25), V(1, 0, 0), '#e0402f', 5.6, node='pencil_red', rubber_end=False)


def eraser():
    o = spot('eraser')
    k = dict(node='eraser')
    box('white', (2.6, 1.3, .8), o + V(0, 0, .42), lacquer('white_rubber', '#f6f2ec', rough=.85, dirt=.35, dirt_color='#8a8698', wear=0), bevel=.14, seg=3, **k)
    box('sleeve', (1.7, 1.38, .88), o + V(.42, 0, .43), lacquer('sleeve_blue', '#2f7de0', rough=.6), bevel=.05, seg=2, **k)
    for x, c in ((.0, '#ffffff'), (.16, '#f0483c')):
        box('stripe', (.10, 1.4, .90), o + V(x - .2, 0, .43), lacquer('stripe' + c, c, rough=.6), bevel=.05, seg=2, **k)


def sharpener():
    o = spot('sharpener')
    k = dict(node='sharpener')
    st, bright = steel('sharp_metal', '#a9adc0', rust=0, wear=.12), steel('sharp_blade', '#dfe3f0', rust=0, wear=.05)
    body = hull('body', [o + V(x, y, z) for x, y, z in ((-.9, -.75, 0), (-.9, .75, 0), (.9, -.5, 0), (.9, .5, 0), (-.9, -.75, .9), (-.9, .75, .9), (.9, -.5, .7), (.9, .5, .7))], st, bevel=.05, seg=2, **k)
    lathe('hole', [(-.02, .34), (.0, .42), (.03, .42), (.03, .0001)], black(), origin=o + V(-.93, 0, .45), axis=(-1, 0, 0), seg=20, sharp=40, **k)
    plate('blade', [o + V(-.75, -.42, .93), o + V(.75, -.2, .77), o + V(.75, .30, .77), o + V(-.75, .34, .93)], bright, thick=.05, **k)
    cyl('screw', o + V(.0, .04, .84), o + V(.0, .04, .95), .17, gold('screw', '#d9b45a'), seg=14, bevel=.02, **k)
    box('slot', (.26, .05, .03), o + V(0, .04, .955), black(), bevel=0, **k)
    # Curly shavings: ruffled rings of wood with a coloured rim.
    wood, rim = lacquer('shaving', '#f0cd9a', rough=.8, edge=.3), lacquer('shaving_rim', '#e0402f')
    for cx, cy, tilt, size, turn in ((1.9, .3, 25, .8, 0), (1.5, -1.1, -20, .62, 140), (2.7, -.6, 12, .55, 70)):
        m = place(o + V(cx, cy, .16), (tilt, 8, turn), size)
        n = 34
        point = lambda i, r, h: m @ V(math.cos(i / n * 5.6) * r * (1 + .05 * math.sin(i * 2.2)), math.sin(i / n * 5.6) * r * (1 + .05 * math.sin(i * 2.2)), h + .06 * math.sin(i * 2.2) + i / n * .35)
        loft('curl', [[point(i, .28, .30), point(i, .92, .02), point(i, .92, -.03), point(i, .28, .25)] for i in range(n + 1)], wood, **k)
        loft('curl_rim', [[point(i, .91, .03), point(i, 1.0, -.01), point(i, 1.0, -.05), point(i, .91, -.03)] for i in range(n + 1)], rim, **k)


def cup():
    o = spot('cup')
    k = dict(origin=o, axis=(0, 0, 1), node='cup', seg=36)
    clay = surface('cup_clay', '#2fb5ad', rough=.28, edge=.7, edge_color='#d8fff8', wear=.08, wear_metal=0, tone=.14, scratch=.15, dirt=.15, wheel=True,
                   custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.split(g.pos)[2], .9)), .62), b, '#f7f3e6'))
    lathe('cup', [(0, .0001), (0, .92), (.06, 1.0), (2.5, 1.08), (2.6, 1.12), (2.66, 1.08), (2.62, 1.0), (.3, .92), (.3, .0001)], clay, sharp=50, **k)
    n = dict(node='cup')
    lean = lambda a, d, h: (o + V(math.cos(a) * d * .3, math.sin(a) * d * .3, .35), V(math.cos(a) * d, math.sin(a) * d, h).normalized())
    for a, d, long, color in ((.4, .75, 4.6, '#f5b31c'), (1.7, .7, 4.2, '#3c74e0'), (2.9, .8, 4.9, '#43a85a'), (4.2, .7, 4.4, '#e0402f'), (5.4, .8, 4.0, '#8a4fd0')):
        foot, up = lean(a, d, 3.0)
        draw_pencil('cup' + color, foot + up * (long + .3), -up, color, long, r=.2, rubber_end=False, **n)
    foot, up = lean(3.6, .9, 3.0)
    side = up.cross(V(0, 0, 1)).normalized()
    ruler_ = surface('cup_ruler', '#f3d36a', rough=.4, edge=.6, wear=.05, wear_metal=0, tone=.12, scratch=.2, wheel=True,
                     custom=lambda g, b: g.mix(g.mul(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.split(g.pos)[2], 6.0)), .82), .8), b, '#3a3048'))
    beam('ruler', foot, foot + up * 5.4, .62, .07, ruler_, up=side.cross(up), bevel=.015, **n)


def lamp_():
    """Desk lamp: the shade looks down in front of its foot, along +x."""
    o = spot('desklamp')
    k = dict(node='desklamp')
    red = lacquer('lamp_red', '#e5452f', rough=.3, wear=.12)
    st = steel('lamp_steel', '#c3c7d6', rust=0, wear=.05)
    lathe('foot', [(0, .0001), (0, 1.5), (.08, 1.62), (.2, 1.6), (.32, 1.3), (.42, .5), (.42, .0001)], red, origin=o, axis=(0, 0, 1), seg=40, sharp=45, **k)
    a, b, c = o + V(-.4, 0, .4), o + V(-1.7, 0, 4.1), o + V(1.5, 0, 6.3)
    for s in (-.16, .16):
        d = V(0, s, 0)
        cyl('arm', a + d, b + d, .075, st, seg=10, **k)
        cyl('arm', b + d, c + d, .075, st, seg=10, **k)
    for p, r in ((a, .3), (b, .34), (c, .28)):
        cyl('joint', p + V(0, -.3, 0), p + V(0, .3, 0), r, red, seg=20, bevel=.04, **k)
    for p, q in ((a.lerp(b, .12), a.lerp(b, .62)), (b.lerp(c, .1), b.lerp(c, .5))):
        off = (q - p).cross(V(0, 1, 0)).normalized() * .2
        n = 26
        tube('spring', [p.lerp(q, i / n) + off + V(0, math.cos(i * 1.6) * .1, 0) + off * math.sin(i * 1.6) * .5 for i in range(n + 1)], .03, st, corner=0, sides=5, **k)
    down = V(.55, 0, -1).normalized()
    lathe('shade', [(-.5, .0001), (-.5, .30), (-.3, .42), (0, .46), (.3, .62), (1.25, 1.36), (1.32, 1.4), (1.34, 1.36), (1.26, 1.28), (.35, .52), (.3, .0001)], red, origin=c + down * .2, axis=down, seg=40, sharp=50, **k)
    bulb('light', c + down * 1.0, down, .62, '#fff6d8', '#ffd070', dome=.8, **k)


def clock():
    """Alarm clock with two bells, looks along +x."""
    o = spot('clock') + V(0, 0, 1.5)
    k = dict(node='clock')
    shell_ = lacquer('clock_mint', '#35b98f', rough=.3)
    st, dk = gold('clock_gold', '#e0b34a'), black('clock_dark', '#262433', edge=.4)
    ax = dict(origin=o, axis=(1, 0, 0), node='clock')
    lathe('case', [(-.55, .0001), (-.55, .9), (-.42, 1.18), (.30, 1.24), (.42, 1.22), (.44, 1.1)], shell_, seg=44, sharp=45, **ax)
    lathe('rim', [(.36, 1.24), (.46, 1.27), (.52, 1.2), (.46, 1.08), (.38, 1.06)], st, seg=44, sharp=60, **ax)
    lathe('face', [(.34, 1.1), (.345, .0001)], lacquer('dial', '#fffaf0', rough=.5, wear=0, scratch=0, edge=0), seg=36, **ax)
    for i in range(12):
        a = math.pi / 6 * i
        out = V(0, math.sin(a), math.cos(a))
        beam('tick', o + V(.36, 0, 0) + out * (.80 if i % 3 else .72), o + V(.36, 0, 0) + out * .95, .07 if i % 3 else .11, .03, dk, up=(1, 0, 0), bevel=.005, **k)
    for a, r, w in ((-.95, .52, .1), (1.05, .78, .07)):
        beam('hand', o + V(.385, 0, 0) - V(0, math.sin(a), math.cos(a)) * .12, o + V(.385, 0, 0) + V(0, math.sin(a), math.cos(a)) * r, w, .03, dk, up=(1, 0, 0), taper=.5, bevel=.006, **k)
    ball('pin', o + V(.40, 0, 0), .07, st, seg=(12, 8), **k)
    for s in (-1, 1):
        up = V(0, s * .62, .8).normalized()
        lathe('bell', [(0, .0001), (0, .05), (.0, .50), (.06, .54), (.24, .46), (.38, .24), (.42, .0001)], st, origin=o + up * 1.32, axis=up, seg=26, sharp=45, **k)
        cyl('stem', o + up * 1.15, o + up * 1.4, .06, dk, seg=8, **k)
        cyl('leg', o + V(0, s * .75, -.85), o + V(0, s * 1.02, -1.46), .10, st, r2=.07, seg=12, **k)
    cyl('hammer', o + V(0, 0, 1.2), o + V(0, 0, 1.72), .045, dk, seg=8, **k)
    ball('hammer_head', o + V(0, 0, 1.76), .14, st, (1, 1.5, 1), seg=(12, 8), **k)
    ring('handle', o + V(0, 0, 1.62), (1, 0, 0), .62, .06, dk, arc=(-4, 184), seg=16, sides=8, **k)


def build():
    for make in (pencil, pencil_red, eraser, sharpener, cup, lamp_, clock):
        make()
