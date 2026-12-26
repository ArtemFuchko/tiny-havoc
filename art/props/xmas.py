"""Winter world: decorated tree, presents, candy cane, lantern with a bow, fence."""
from festive import *


def star(center, r, node, thick=.16):
    """Golden star that shines, seen from +x and -x."""
    pts = [(math.sin(math.pi * i / 5) * (r if i % 2 == 0 else r * .46), math.cos(math.pi * i / 5) * (r if i % 2 == 0 else r * .46)) for i in range(10)]
    c = V(center)
    v = [c + V(0, y, z) for y, z in pts] + [c + V(thick, 0, 0), c + V(-thick, 0, 0)]
    f = [(i, (i + 1) % 10, 10) for i in range(10)] + [((i + 1) % 10, i, 11) for i in range(10)]
    kit._glow('star', v, f, ['#ffb81c'] * 10 + ['#fff6b0'] * 2, node=node)


def xtree():
    o = spot('xtree')
    green = surface('needles', '#1c7a48', rough=.9, edge=.9, edge_color='#9af0a8', wear=0, scratch=0, dirt=0, tone=.3, custom=frosted(.28), shade=.9)
    bark = surface('bark', '#5a3c28', rough=.9, edge=.6, edge_color='#b98c60', wear=0, tone=.35, custom=frosted(.2))
    lathe('trunk', [(0, .42), (.3, .32), (1.2, .25)], bark, origin=o, axis=(0, 0, 1), seg=12, node='xtree')
    balls = [lacquer_(c, i) for i, c in enumerate(('#e0252c', '#f0b01c', '#2f7fe8', '#b03ad0'))]
    tiers = ((.8, 2.15, 1.7), (1.85, 1.80, 1.6), (2.85, 1.42, 1.5), (3.8, 1.04, 1.4), (4.65, .68, 1.4))
    for i, (z, r, h) in enumerate(tiers):
        wave = lambda t, i=i: 1 + .12 * math.sin(10 * t + i) + .05 * math.sin(4 * t + i * 2)
        lathe('tier', [(z + .16, .0001), (z + .1, r * .55), (z, r), (z + .1, r * .96), (z + h * .45, r * .52), (z + h, r * .16), (z + h * 1.02, .0001)], green, origin=o, axis=(0, 0, 1), seg=40, squash=wave, sharp=60, node='xtree')
        for j in range(3):
            a = 2.1 * j + i * .8
            cap('load', o + V(math.cos(a) * r * .66, math.sin(a) * r * .66, z + h * .2), r * .30, .22, 'xtree', seg=12, seed=i + j)
        n = max(3, 7 - i)
        for j in range(n):
            a = math.tau * (j + .3 * i) / n
            ball('bauble', o + V(math.cos(a) * r * .99, math.sin(a) * r * .99, z - .02), .17 - .012 * i, balls[(i + j) % 4], seg=(12, 9), node='xtree')
        # A string of lights goes around half way up every tier.
        m = max(6, 12 - i * 2)
        for j in range(m):
            a = math.tau * j / m + i
            k = .30 + .10 * math.sin(3 * a)
            glow_ball(o + V(math.cos(a) * r * (1.0 - k) * 1.06, math.sin(a) * r * (1.0 - k) * 1.06, z + h * k), .085, ('#fff0a0', '#ffd23a')[j % 2], 'xtree', n=7, rows=4)
    star(o + V(0, 0, 6.35), .72, 'xtree')
    cap('foot', o + V(0, 0, -.03), 1.7, .34, 'xtree', seg=24, seed=4)


def lacquer_(color, i):
    return surface(f'bauble{i}', color, rough=.15, metal=.2, edge=.5, edge_color='#ffffff', wear=0, scratch=0, dirt=0, tone=.12, chrome=.25)


GIFTS = (('gift_red', '#d81f2c', '#ffc52e', (1.0, 1.0, .82)), ('gift_blue', '#2a6fe0', '#f4f0ea', (.86, 1.1, 1.0)), ('gift_green', '#1f9a4a', '#ffc52e', (1.1, .84, .72)), ('gift_violet', '#8a3ad0', '#ff9ad0', (.8, .8, 1.25)))


def gift(name, color, tape, size):
    o = spot(name)
    w, d, h = (s * 1.8 for s in size)
    paper = surface(name, color, rough=.35, edge=.7, edge_color='#ffffff', wear=0, scratch=.1, dirt=.05, tone=.14, custom=frosted(.12))
    band = surface('tape' + tape, tape, rough=.25, edge=.6, edge_color='#ffffff', wear=0, scratch=.1, dirt=.05, tone=.14)
    box('box', (w, d, h), o + V(0, 0, h / 2), paper, bevel=.06, seg=3, node=name)
    box('lid', (w * 1.08, d * 1.08, h * .22), o + V(0, 0, h * .92), paper, bevel=.06, seg=3, node=name)
    for a, b in ((.24, d * 1.03), (w * 1.03, .24)):
        box('band', (a, b, h * .84), o + V(0, 0, h * .42), band, bevel=.02, node=name)
        box('band', (a * (1 if a > 1 else 1.05), b * (1 if b > 1 else 1.05), h * .24), o + V(0, 0, h * .92), band, bevel=.02, taper=(1.05, 1.05), node=name)
    bow(o + V(0, 0, h * 1.02), .62, band, name, 20)
    for s in (-1, 1):
        cap('snow', o + V(s * w * .33, s * d * .3, h * 1.02), .34, .14, name, seg=14, seed=s + 2)
    cap('foot', o + V(0, 0, -.03), max(w, d) * .74, .16, name, seg=22, seed=3)


def cane():
    o = spot('cane')
    path = [o + V(0, 0, 0), o + V(0, 0, 3.0)] + [o + V(0, .75 - math.cos(t) * .75, 3.0 + math.sin(t) * .85) for t in (math.pi * i / 10 for i in range(1, 11))] + [o + V(0, 1.5, 2.55)]
    tube('cane', path, .27, stripes('candy_cane', long=.72, lean=.6), corner=0, sides=14, node='cane')
    ball('end', path[-1], .27, stripes('candy_cane'), seg=(14, 8), node='cane')
    red = surface('bow_red', '#c81f28', rough=.5, edge=.6, edge_color='#ff9a90', wear=0, tone=.14, scratch=0, dirt=.05)
    bow(o + V(.26, 0, 1.55), .6, red, 'cane', 12)
    cap('foot', o + V(0, 0, -.03), 1.1, .42, 'cane', seg=20, seed=6)


def xlamp():
    """Street lantern with a red bow."""
    o = spot('xlamp')
    iron = dark('lantern_iron', '#2c3048', edge=.8, edge_color='#9aa4dc', custom=frosted(.12))
    k = dict(node='xlamp')
    lathe('foot', [(0, .0001), (0, .46), (.16, .46), (.22, .34), (.5, .30), (.6, .22), (.7, .22), (.78, .13), (3.5, .10), (3.56, .2), (3.66, .2), (3.7, .0001)], iron, origin=o, axis=(0, 0, 1), seg=16, sharp=30, **k)
    for i in range(4):
        a, b = math.pi / 4 + i * math.pi / 2, math.pi / 4 + (i + 1) * math.pi / 2
        p = lambda t, r, z: o + V(math.cos(t) * r, math.sin(t) * r, z)
        beam('rib', p(a, .27, 3.7), p(a, .46, 4.6), .06, .06, iron, bevel=.012, **k)
        lamp('pane', [p(a, .26, 3.74), p(b, .26, 3.74), p(b, .44, 4.58), p(a, .44, 4.58)], '#fff3b8', '#ffab2e', out=p((a + b) / 2, 1, 0) - o, inset=.55, **k)
    lathe('roof', [(4.58, .0001), (4.58, .62), (4.66, .64), (4.98, .24), (5.06, .1), (5.24, .1), (5.3, .0001)], iron, origin=o, axis=(0, 0, 1), seg=16, sharp=30, **k)
    cap('hat', o + V(0, 0, 4.7), .56, .3, 'xlamp', seg=16, seed=3)
    red = surface('bow_red', '#c81f28', rough=.5, edge=.6, edge_color='#ff9a90', wear=0, tone=.14, scratch=0, dirt=.05)
    bow(o + V(.12, 0, 3.0), .62, red, 'xlamp', 12)
    cap('foot_snow', o + V(0, 0, -.03), .85, .26, 'xlamp', seg=18, seed=6)


def xfence():
    """Snowy garden fence, 4 m along y."""
    o = spot('xfence')
    wood = surface('fence_wood', '#a05a2c', rough=.8, edge=.8, edge_color='#ffd0a0', wear=0, tone=.24, scratch=.3, dirt=.15, custom=frosted(.2))
    for y in (-1.9, 0, 1.9):
        box('post', (.24, .24, 1.35), o + V(0, y, .67), wood, bevel=.03, node='xfence')
        cap('hat', o + V(0, y, 1.33), .2, .16, 'xfence', seg=12, seed=y)
    for z in (.5, .98):
        for s in (-1, 1):
            box('rail', (.10, 1.72, .22), o + V(0, s * .95, z), wood, rot=(s * 1.5, 0, 0), bevel=.025, node='xfence')
            slab('rail_snow', (.13, 1.64, .07), o + V(0, s * .95, z + .10), 'xfence')
    cap('foot', o + V(0, 0, -.05), .6, .24, 'xfence', stretch=(1, 3.6), seg=24, seed=2)


def build():
    xtree()
    for one in GIFTS:
        gift(*one)
    cane()
    xlamp()
    xfence()
