"""Winter world: log cabin, two-storey house and lighthouse, the arch over the start. +x is the front."""
from festive import *
from xmas import star

WARM = ('#ffe58c', '#f59a2a')


def pane(o, at, w, h, frame_, node, turn=0, lit=True):
    """Lit window with a cross and a snowy ledge; `turn` 0 looks to +x."""
    m = place(o + V(at), (0, 0, turn))
    t = .09
    if lit:
        lamp('pane', [m @ V(0, y, z) for y, z in ((-w / 2, 0), (w / 2, 0), (w / 2, h), (-w / 2, h))], *WARM, out=m.to_3x3() @ V(1, 0, 0), inset=.5, push=.03, node=node)
    k = dict(node=node, rot=(0, 0, turn))
    for s in (-1, 1):
        box('jamb', (.14, t, h + t), m @ V(.05, s * (w / 2 + t / 2), h / 2), frame_, bevel=.015, **k)
    box('head', (.16, w + t * 2.6, t * 1.2), m @ V(.06, 0, h + .04), frame_, bevel=.02, **k)
    box('sill', (.24, w + t * 2.6, t), m @ V(.09, 0, -.04), frame_, bevel=.02, **k)
    box('bar', (.08, .05, h), m @ V(.05, 0, h / 2), frame_, bevel=.01, **k)
    box('bar', (.08, w, .05), m @ V(.05, 0, h * .55), frame_, bevel=.01, **k)
    box('ledge', (.22, w + .2, .10), m @ V(.1, 0, .05), snow(), bevel=.045, seg=3, **k)


def roof(o, x0, x1, half, z, rise, node, board, thick=.42, over=.42):
    """Gable roof along x under a thick layer of snow that hangs over the edges."""
    slope = math.atan2(rise, half)
    long = math.hypot(half, rise) + over
    for s in (-1, 1):
        mid = lambda d, up: V((x0 + x1) / 2, s * (half - math.cos(slope) * (d - over)) + s * math.sin(slope) * up, z + math.sin(slope) * (d - over) + math.cos(slope) * up)
        turn = (-s * math.degrees(slope), 0, 0)
        box('roof', (x1 - x0 + .1, long, .14), o + mid(long / 2, .03), board, rot=turn, bevel=.02, node=node)
        box('snow', (x1 - x0 + .34, long + .16, thick), o + mid(long / 2 - .02, .10 + thick / 2), snow(), rot=turn, bevel=thick * .46, seg=4, node=node)
        n = int((x1 - x0) / .62)
        for i in range(n + 1):
            x = x0 + (x1 - x0) * i / n
            r = .20 + .09 * abs(math.sin(i * 2.7 + s))
            ball('drip', o + V(x - (x0 + x1) / 2, 0, -.06 * math.sin(i * 1.9)) + mid(-.02, .24), r, snow(), (1.25, 1, 1.0), seg=(10, 8), node=node)
    ball('ridge', o + V((x0 + x1) / 2, 0, z + rise + thick * .9), .34, snow(), ((x1 - x0 + .3) / .68, 1, .7), seg=(20, 10), node=node)
    icicles('icicle', [(o + V(x1 + .16 - .2 * (i % 2), s * (half * (i + .6) / 6 * 1.05), z + rise * (1 - (i + .6) / 6) + .02), .18 + .2 * abs(math.sin(i * 2.3 + s))) for s in (-1, 1) for i in range(1, 6)], node, r=.06)


def chimney(o, at, h, node):
    brick = surface('chimney', '#a4473a', rough=.85, edge=.5, edge_color='#ffb8a0', wear=0, tone=.18, scratch=0, dirt=.3, custom=bricks(5.0, '#5a3a44'))
    p = o + V(at)
    box('chimney', (.62, .62, h), p + V(0, 0, h / 2), brick, bevel=.03, node=node)
    box('rim', (.78, .78, .16), p + V(0, 0, h), brick, bevel=.04, node=node)
    cap('snow', p + V(0, 0, h + .06), .42, .26, node, seg=14, seed=2)


def door(o, at, h, w, node, color='#7a3a1c'):
    wood = surface('door' + color, color, rough=.6, edge=.8, edge_color='#ffc890', wear=0, tone=.2, scratch=.2, dirt=.2)
    p = o + V(at)
    hull('frame', [p + V(x, y, z) for x in (0, .12) for y, z in ((-w / 2 - .12, 0), (w / 2 + .12, 0), (w / 2 + .12, h - .3), (0, h + .22), (-w / 2 - .12, h - .3))], surface('trim_wood', '#5c2f1c', rough=.7, edge=.8, edge_color='#e8a878', wear=0, tone=.2), bevel=.03, node=node)
    hull('door', [p + V(x, y, z) for x in (.1, .19) for y, z in ((-w / 2, .02), (w / 2, .02), (w / 2, h - .36), (0, h + .06), (-w / 2, h - .36))], wood, bevel=.03, node=node)
    ball('knob', p + V(.24, w * .32, h * .45), .06, gold('brass'), seg=(10, 8), node=node)
    leaf = surface('wreath', '#1f7a42', rough=.9, edge=.9, edge_color='#a0f0a8', wear=0, scratch=0, dirt=0, tone=.3)
    ring('wreath', p + V(.24, 0, h * .70), (1, 0, 0), .24, .085, leaf, seg=20, sides=8, node=node)
    for i in range(5):
        a = math.tau * i / 5 + .3
        ball('berry', p + V(.32, math.sin(a) * .24, h * .70 + math.cos(a) * .24), .045, surface('berry', '#e8262c', rough=.3, wear=0, scratch=0), seg=(8, 6), node=node)
    for i in range(2):
        box('step', (.5 + .3 * i, w + .5 + .3 * i, .14), p + V(.3 + .1 * i, 0, .07 - .10 * i), surface('step', '#8b88a0', rough=.8, edge=.7, edge_color='#dcdcf5', wear=0, tone=.2, custom=frosted(.3)), bevel=.03, node=node)


def cabin():
    o = spot('cabin')
    wall, trim_ = logs('log_wall'), surface('trim_wood', '#5c2f1c', rough=.7, edge=.8, edge_color='#e8a878', wear=0, tone=.2)
    k = dict(node='cabin')
    box('wall', (4.0, 4.0, 2.5), o + V(0, 0, 1.25), wall, bevel=.03, **k)
    hull('gable', [o + V(x, y, z) for x in (-2.0, 2.0) for y, z in ((-2.0, 2.4), (2.0, 2.4), (0, 4.3))], wall, bevel=.03, **k)
    for x in (-2, 2):
        for y in (-2, 2):
            cyl('corner', o + V(x, y, 0), o + V(x, y, 2.6), .17, trim_, seg=12, **k)
    beam('beam', o + V(2.06, -2.1, 2.45), o + V(2.06, 2.1, 2.45), .2, .2, trim_, **k)
    roof(o, -2.3, 2.45, 2.0, 2.45, 1.95, 'cabin', trim_)
    for y in (-1.25, 1.25):
        pane(o, (2.02, y, .95), .78, .95, trim_, 'cabin')
    pane(o, (2.02, 0, 2.95), .7, .62, trim_, 'cabin')
    for s in (-1, 1):
        for x in (-.95, .95):
            pane(o, (x, s * 2.02, .95), .85, .95, trim_, 'cabin', turn=s * 90)
    door(o, (2.02, 0, 0), 1.75, .8, 'cabin')
    chimney(o, (-.9, 1.05, 3.0), 2.3, 'cabin')
    cap('foot', o + V(0, 0, -.05), 3.3, .3, 'cabin', stretch=(1.0, 1.0), seg=30, seed=5)


def chalet():
    """Two storeys, a balcony and a lower wing."""
    o = spot('chalet')
    red = surface('red_wall', '#a8382e', rough=.8, edge=.5, edge_color='#ffb8a0', wear=0, tone=.18, scratch=.1, dirt=.2, custom=lambda g, b: logs_lines(g, b))
    cream, trim_ = surface('plaster', '#d9b48c', rough=.9, edge=.4, edge_color='#fff0d8', wear=0, tone=.2, scratch=.1, dirt=.2), surface('trim_dark', '#4a2a22', rough=.7, edge=.8, edge_color='#e0a080', wear=0, tone=.2)
    k = dict(node='chalet')
    box('ground', (3.8, 4.4, 2.3), o + V(0, 0, 1.15), cream, bevel=.03, **k)
    box('upper', (4.1, 4.7, 2.1), o + V(.05, 0, 3.3), red, bevel=.03, **k)
    hull('gable', [o + V(x, y, z) for x in (-2.0, 2.1) for y, z in ((-2.35, 4.3), (2.35, 4.3), (0, 6.2))], red, bevel=.03, **k)
    for z in (2.28, 4.34):
        box('band', (4.3, 4.9, .2), o + V(.05, 0, z), trim_, bevel=.03, **k)
    for y in (-2.33, 2.33):
        beam('post', o + V(2.12, y, 2.3), o + V(2.12, y, 4.3), .2, .2, trim_, **k)
    roof(o, -2.45, 2.7, 2.35, 4.38, 1.95, 'chalet', trim_)
    for y in (-1.4, 1.4):
        pane(o, (1.92, y, .85), 1.0, .95, trim_, 'chalet')
        pane(o, (2.12, y, 2.85), .85, 1.0, trim_, 'chalet')
    pane(o, (2.12, 0, 2.85), .85, 1.0, trim_, 'chalet')
    pane(o, (2.12, 0, 4.75), .8, .7, trim_, 'chalet')
    for s in (-1, 1):
        for x in (-1.0, 1.0):
            pane(o, (x, s * 2.22, .85), .9, .95, trim_, 'chalet', turn=s * 90)
            pane(o, (x, s * 2.37, 2.85), .85, 1.0, trim_, 'chalet', turn=s * 90, lit=x * s > 0)
    door(o, (1.92, 0, 0), 1.8, .85, 'chalet', '#25506b')
    box('balcony', (.8, 3.2, .12), o + V(2.5, 0, 2.42), trim_, bevel=.02, **k)
    for i in range(9):
        box('rung', (.08, .1, .62), o + V(2.84, -1.5 + i * .375, 2.75), trim_, bevel=.015, **k)
    box('rail', (.14, 3.2, .12), o + V(2.84, 0, 3.08), trim_, bevel=.03, **k)
    slab('rail_snow', (.2, 3.1, .14), o + V(2.84, 0, 3.13), 'chalet')
    string([o + V(2.72, -2.6 + 5.2 * i / 14, 4.42 - .24 * math.sin(math.pi * ((i / 14 * 3) % 1))) for i in range(15)], 'chalet', 13, r=.09)
    chimney(o, (-1.0, -1.1, 5.0), 2.2, 'chalet')
    cap('foot', o + V(0, 0, -.05), 3.5, .3, 'chalet', seg=30, seed=8)


def logs_lines(g, base):
    x, y, z = g.split(g.pos)
    line = g.smooth(.93, .97, g.math('FRACT', g.mul(z, 3.2)))
    return g.mix(g.mul(line, .7), base, '#4a1820')


def beacon():
    """Lighthouse in candy colours."""
    o = spot('beacon')
    def look(g, base):
        z = g.split(g.pos)[2]
        return g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(z, .36)), .5), base, '#f7efe8')
    tower = surface('tower', '#cf2a2c', rough=.7, edge=.6, edge_color='#ffffff', wear=0, tone=.16, scratch=.1, dirt=.2, custom=look)
    iron, trim_ = dark('lantern_iron', '#2c3048', edge=.8, edge_color='#9aa4dc', custom=frosted(.12)), surface('trim_dark', '#4a2a22', rough=.7, edge=.8, edge_color='#e0a080', wear=0, tone=.2)
    k = dict(origin=o, axis=(0, 0, 1), node='beacon', sharp=35)
    lathe('tower', [(0, .0001), (0, 1.75), (.4, 1.7), (7.0, 1.1), (7.0, .0001)], tower, seg=28, **k)
    lathe('walk', [(7.0, .0001), (7.0, 1.55), (7.18, 1.6), (7.22, .0001)], iron, seg=28, **k)
    ring('rail', o + V(0, 0, 7.75), (0, 0, 1), 1.5, .05, iron, seg=28, sides=6, node='beacon')
    for i in range(10):
        a = math.tau * i / 10
        p = lambda r, z, t=a: o + V(math.cos(t) * r, math.sin(t) * r, z)
        cyl('rung', p(1.5, 7.2), p(1.5, 7.75), .04, iron, seg=6, bevel=0, node='beacon')
        if i % 2 == 0:
            b = a + math.tau / 5
            lamp('light', [p(.8, 7.25), p(.8, 7.25, b), p(.8, 8.5, b), p(.8, 8.5)], '#fffbd8', '#ffc23a', out=p(1, 0, (a + b) / 2) - o, inset=.6, node='beacon')
            beam('rib', p(.84, 7.2), p(.84, 8.55), .09, .09, iron, bevel=.015, node='beacon')
    lathe('roof', [(8.5, .0001), (8.5, 1.15), (8.62, 1.18), (9.5, .3), (9.7, .1), (10.1, .06), (10.12, .0001)], surface('roof_red', '#b8262a', rough=.6, edge=.7, edge_color='#ffb0a0', wear=0, tone=.16, custom=frosted(.2)), seg=20, **k)
    cap('hat', o + V(0, 0, 8.72), 1.05, .62, 'beacon', seg=20, seed=2)
    slab('walk_snow', (1.2, 1.6, .16), o + V(-1.0, .2, 7.18), 'beacon')
    pane(o, (1.38, 0, 3.4), .6, .8, trim_, 'beacon')
    pane(o, (1.2, 0, 5.4), .55, .75, trim_, 'beacon')
    door(o, (1.68, 0, 0), 1.7, .8, 'beacon', '#25506b')
    cap('foot', o + V(0, 0, -.05), 2.7, .5, 'beacon', seg=28, seed=5)


def xarch():
    """Candy arch over the road, 8.6 wide along y; the road goes along x."""
    o = spot('xarch')
    stone = surface('arch_stone', '#8286a8', rough=.85, edge=.8, edge_color='#dfe4ff', wear=0, tone=.22, scratch=.2, dirt=.2, custom=frosted(.25))
    candy = stripes('arch_candy', along='y', long=1.0, lean=.3)
    rise = lambda t: V(0, -math.cos(t) * 4.1, .9 + math.sin(t) ** .8 * 2.75)
    tube('arch', [o + rise(math.pi * (.0 + 1.0 * i / 28)) for i in range(29)], .40, candy, corner=0, sides=14, node='xarch')
    for s in (-1, 1):
        box('base', (1.3, 1.25, .95), o + V(0, s * 4.1, .47), stone, bevel=.10, seg=3, taper=(.86, .86), node='xarch')
        cap('base_snow', o + V(0, s * 4.1, .9), .62, .22, 'xarch', seg=18, seed=s + 3)
        cap('heap', o + V(.2, s * 4.35, -.05), 1.2, .4, 'xarch', seg=20, seed=s + 5)
    for i in range(-3, 4):
        if i:
            t = math.pi / 2 + i * .24
            cap('load', o + rise(t) + V(0, 0, .28), .42, .22, 'xarch', seg=14, seed=i + 4)
    star(o + V(.36, 0, 3.9), 1.05, 'xarch', .22)
    string([o + V(.44, 0, -.45) + rise(math.pi * (.10 + .80 * i / 30)) - V(0, 0, .16 * abs(math.sin(math.pi * 6 * i / 30))) for i in range(31)], 'xarch', 19, r=.11)


def build():
    cabin()
    chalet()
    beacon()
    xarch()
