"""Things of the jungle town that only one car has: mushrooms that glow and a bar with music for Nightrider, a flamingo and a bed of petals for Cute."""
from festive import glow_ball
from junglebig import planks, skirt
from junglecentre import petals_
from junglegarden import ORANGE, PINK, VIOLET, half_nut, parasol, straw
from junglekit import *

PICTURE, SHARP = 2560, True
NEON = (('#7af6ff', '#18a0ff'), ('#f29aff', '#b02aff'), ('#a4ff9a', '#1fd06a'))


def glowshrooms():
    n = 'a_glowshroom'
    o, k = spot(n), dict(node='a_glowshroom')
    dark_ = plain('neon_stem', '#4a3a7a', '#b8a4ff', rough=.5, shadow='#1a1238')
    for i, (x, y, h, r) in enumerate(((0, 0, 2.6, 1.15), (.95, .85, 1.5, .72), (-.85, -1.0, 1.75, .78), (1.05, -.75, .95, .50), (-1.05, .85, 1.0, .52))):
        light, rim = NEON[i % 3]
        p = o + V(x, y, 0)
        arm('stem', [p, p + V(.10 * math.sin(i), .08, h * .5), p + V(0, 0, h)], [r * .30, r * .19, r * .22], dark_, n, sides=12)
        cap_ = plain('neon_cap%d' % (i % 3), ('#1f4aa0', '#6a1fb0', '#1a7a4a')[i % 3], light, rough=.25, shadow='#0c0a2a')
        lathe('cap', smoothed([(-.12 * r, .0001), (-.14 * r, r * .80), (-.05 * r, r), (.22 * r, r * .92), (.55 * r, r * .55), (.70 * r, .0001)], 3), cap_, origin=p + V(0, 0, h), axis=(0, 0, 1), seg=24, sharp=180, **k)
        for j in range(12):  # a ring of light under the edge
            a, b = math.tau * j / 12, math.tau * (j + .8) / 12
            q = lambda t, s, z: p + V(math.cos(t) * r * s, math.sin(t) * r * s, h + z * r)
            lamp('gill', [q(a, .55, -.155), q(b, .55, -.155), q(b, .92, -.13), q(a, .92, -.13)], light, rim, out=(0, 0, -1), inset=.5, node=n)
        for j, (a, s, z) in enumerate(((.3, .62, .44), (1.5, .74, .32), (2.8, .60, .46), (4.0, .78, .28), (5.2, .66, .40), (0, .05, .66))):
            glow_ball(p + V(math.cos(a) * r * s, math.sin(a) * r * s, h + z * r), r * .105, light, n, rim=rim, n=9, rows=6)
    for i, (x, y) in enumerate(((.5, 1.7), (-1.6, .1), (1.6, .1), (0, -1.7))):
        rosette(o + V(x, y, 0), .55, n, 7, seed=i, turn=i, color=GREENERY[0])
    pebbles(o, [(1.5, 1.3, .22), (-1.4, -1.5, .20), (-1.6, 1.3, .18)], n)


def djbar():
    """A desk of bamboo with two turntables under straw, loudspeakers of hollow trunks; +x is the dance floor."""
    n = 'a_djbar'
    o, k, wood = spot(n), dict(node='a_djbar'), planks()
    for i in range(9):
        cane(o + V(.55, -1.6 + i * .4, 0), o + V(.55, -1.6 + i * .4, 1.12), .19, n, step=.7, cap=False)
    box('top', (1.15, 3.7, .14), o + V(.30, 0, 1.19), wood, bevel=.05, **k)
    steel_, disc = bright(), plain('vinyl', '#1c1824', '#7a7090', rough=.25)
    for s in (-1, 1):
        c = o + V(.30, s * 1.0, 1.28)
        box('deck', (.95, 1.0, .10), c, plain('deck_dark', '#3a3050', '#a494d8', rough=.4), bevel=.03, **k)
        lathe('disc', [(.05, .0001), (.05, .40), (.09, .40), (.10, .14), (.105, .0001)], disc, origin=c, axis=(0, 0, 1), seg=24, sharp=40, **k)
        lathe('label', [(.095, .13), (.115, .12), (.115, .0001)], plain('label%d' % s, '#ff4fd0' if s > 0 else '#3fe0ff', '#ffffff', rough=.4), origin=c, axis=(0, 0, 1), seg=14, **k)
        tube('needle', [c + V(-.38, s * .38, .16), c + V(.05, s * .36, .18), c + V(.18, s * .22, .13)], .025, steel_, corner=.05, sides=6, **k)
        # A loudspeaker in a hollow trunk
        p = o + V(.25, s * 2.55, 0)
        lathe('trunk', smoothed([(0, .78), (.2, .64), (1.2, .60), (2.05, .66), (2.1, .0001)], 2), bark_mat(), origin=p, axis=(0, 0, 1), seg=18, sharp=180, squash=lambda t: 1 + .05 * math.sin(6 * t), **k)
        for z, r in ((.72, .42), (1.52, .30)):
            q = p + V(.56, 0, z)
            ring('rim', q + V(.05, 0, 0), (1, 0, 0), r, .07, steel_, seg=22, sides=7, **k)
            lathe('cone', [(.05, r), (-.10, r * .45), (-.06, r * .30), (.0, .0001)], disc, origin=q, axis=(1, 0, 0), seg=22, sharp=60, **k)
        glow = [p + V(.60, y, z) for y, z in ((-.40, 1.92), (.40, 1.92), (.40, 2.0), (-.40, 2.0))]
        lamp('bar', glow, '#c8fbff', '#28b4ff', out=(1, 0, 0), inset=.7, node=n)
        rosette(p + V(.1, s * .2, 2.08), .5, n, 6, seed=s + 5)
        cane(o + V(-.75, s * 1.65, 0), o + V(-.75, s * 1.65, 3.0), .12, n)
        cane(o + V(.75, s * 1.65, 1.2), o + V(.75, s * 1.65, 2.85), .11, n)
    skirt(o + V(0, 0, 0), 3.55, .30, 2.35, 1.0, n, 24, 7)
    skirt(o, 4.05, .06, 1.20, .72, n, 14, 8)
    for i in range(7):  # lamps under the roof
        glow_ball(o + V(1.35 - .35 * abs(i - 3) / 3, -1.5 + i * .5, 2.62), .11, NEON[i % 3][0], n, rim=NEON[i % 3][1], n=9, rows=6)
    lamp('sign', [o + V(.76, y, z) for y, z in ((-.30, .70), (.0, .42), (.30, .70), (.0, .98))], '#ffd0ff', '#d02aff', out=(1, 0, 0), inset=.45, node=n)
    half_nut(o + V(.45, 0, 1.45), .18, n, filled='#ff6ad0')
    straw(o + V(.45, 0, 1.42), .32, n, '#3fe0ff')


def flamingo():
    """3.9 high, on one leg in a small pond."""
    n = 'a_flamingo'
    o, k = spot(n), dict(node='a_flamingo')
    lathe('pond', [(0, .0001), (0, 1.75), (.07, 1.70), (.08, .0001)], surface('fountain_water', '#7fe0ff', rough=.1, edge=.9, edge_color='#ffffff', wear=0, scratch=0, dirt=0, tone=.2, shade=.3, shadow='#2f9ae0', wheel=True), origin=o, axis=(0, 0, 1), seg=30, sharp=40, **k)
    pebbles(o, [(math.cos(i * .52) * 1.80, math.sin(i * .52) * 1.80, .22 + .05 * (i % 3)) for i in range(12)], n, 2)
    pink, deep = plain('flamingo', '#ff6aae', '#ffd0e6', rough=.45, shadow='#b01a5a'), plain('flamingo_deep', '#f0318a', '#ffa8d0', rough=.5, shadow='#8a0c4a')
    leg_ = plain('flamingo_leg', '#ff8a5a', '#ffd0b0', rough=.5)
    tube('leg', [o + V(-.05, .10, .05), o + V(-.08, .10, .85), o + V(-.05, .10, 1.65)], .065, leg_, corner=.05, sides=8, **k)
    ball('knee', o + V(-.08, .10, .85), .11, leg_, seg=(10, 7), **k)
    tube('leg', [o + V(-.10, -.15, 1.65), o + V(.42, -.18, 1.12), o + V(-.05, -.20, 1.0)], .06, leg_, corner=.05, sides=8, **k)
    for a in (-30, 0, 30):
        ball('toe', o + V(.14, .10 + math.sin(math.radians(a)) * .16, .10), .06, leg_, (2.4, .7, .5), rot=(0, 0, a), seg=(10, 5), **k)
    body = [(-1.25, .02, 2.30), (-.95, .22, 2.15), (-.45, .52, 2.02), (.10, .60, 2.02), (.50, .42, 2.14), (.75, .22, 2.32)]
    loft('body', [[o + V(x, math.cos(a) * r * .88, z + math.sin(a) * r * .92) for a in (math.tau * i / 20 for i in range(20))] for x, r, z in body], pink, bevel=0, sharp=180, **k)
    arm('neck', [o + V(.55, 0, 2.20), o + V(1.05, 0, 2.55), o + V(.80, 0, 3.15), o + V(.62, 0, 3.55), o + V(.90, 0, 3.85), o + V(1.10, 0, 3.80)], [.24, .17, .15, .15, .19, .20], pink, n, steps=4, sides=13)
    ball('head', o + V(1.10, 0, 3.78), .25, pink, (1.15, .9, .95), seg=(18, 12), **k)
    arm('bill', [o + V(1.28, 0, 3.76), o + V(1.52, 0, 3.70), o + V(1.62, 0, 3.48)], [.13, .12, .05], plain('flamingo_bill', '#fff0dc', '#ffffff', rough=.3), n, sides=10)
    ball('tip', o + V(1.60, 0, 3.52), .095, black(), (.9, .8, 1.3), seg=(10, 7), **k)
    feathers = [(m, deep) for m in (deep, pink)]
    for s in (-1, 1):
        ball('eye', o + V(1.18, s * .20, 3.86), .06, black(), seg=(9, 6), **k)
        tube('lash', [o + V(1.12, s * .23, 3.92), o + V(1.06, s * .30, 3.99)], .015, black(), corner=0, sides=5, **k)
        for i in range(6):  # a wing of feathers
            x, z = .30 - i * .19, 2.38 - .02 * i
            big_leaf(o + V(x, s * .46, z), (-1, s * .10, -.10 - .07 * i), .95, .36, n, droop=.18, thick=.05, n=5, mats=feathers[i % 2])
    for i in range(5):
        big_leaf(o + V(-1.05, 0, 2.32), (-1, (i - 2) * .32, .55), .62, .26, n, droop=.35, n=4, mats=feathers[i % 2])
    for x, y, c in ((1.25, .9, PINK), (-1.1, -1.05, VIOLET), (.2, 1.55, ORANGE)):
        rosette(o + V(x, y, .06), .45, n, 6, seed=int(x * 7) + 9)
        hibiscus(frame(o + V(x, y, .38), (.7, y * .2, .8)), .26, n, *c)


def petalbed():
    """A bed inside an open flower, under a roof of a leaf."""
    n = 'a_petalbed'
    o, k = spot(n), dict(node='a_petalbed')
    petals_(o + V(0, 0, -.12), 9, 1.95, 1.45, .55, .10, n, '#ff6aae', '#ffd6ea', droop=.28, thick=.08)
    for i in range(7):
        a = math.tau * i / 7
        big_leaf(o + V(math.cos(a) * .6, math.sin(a) * .6, .05), (math.cos(a), math.sin(a), .10), 1.75, .8, n, GREENERY[i % 3], droop=.12, n=6)
    lathe('mattress', smoothed([(.10, .0001), (.12, 1.05), (.35, 1.18), (.62, 1.05), (.70, .0001)], 2), plain('bed_yellow', '#ffd23a', '#fff6b8', rough=.9, shadow='#c8801a'), origin=o, axis=(0, 0, 1), seg=26, sharp=180, **k)
    blanket = surface('blanket', '#fff4ea', rough=.9, edge=.5, wear=0, scratch=0, dirt=0, tone=.14, shadow='#e08ab0', wheel=True, custom=lambda g, b: g.mix(g.inv(g.smooth(.16, .20, g.voronoi(2.6))), b, '#ff5a9a'))
    loft('blanket', [[o + V(x, y, .74 + .05 * math.cos(y * 2.2) - (.34 if abs(y) > .95 else 0) - (.30 if x > .95 else 0) + d) for d, line in ((.05, (-1.12, -.9, -.45, 0, .45, .9, 1.12)), (-.03, (1.12, .9, .45, 0, -.45, -.9, -1.12))) for y in line] for x in (-.25, .2, .6, .9, 1.08)], blanket, bevel=0, sharp=60, **k)
    for y, c in ((-.45, '#ff8ac0'), (.45, '#fff4ea')):
        ball('pillow', o + V(-.70, y, .88), .36, plain('pillow' + c, c, '#ffffff', rough=.9), (.75, 1.1, .5), rot=(0, -24, 0), seg=(16, 9), **k)
    arm('stalk', [o + V(-1.55, 0, .0), o + V(-1.75, 0, 1.4), o + V(-1.45, 0, 2.7), o + V(-.75, 0, 3.15)], [.16, .13, .11, .08], leaf_mat('#4fb02e'), n, sides=10)
    big_leaf(o + V(-1.35, 0, 2.95), (1, 0, .35), 2.9, 2.0, n, '#46b83a', droop=.34, thick=.07, n=9)
    for i in range(3):
        p = o + V(-.25 + i * .5, (-1) ** i * .42, 3.62)
        tube('thread', [p, p - V(0, 0, .55 + .1 * i)], .014, twine(), corner=0, sides=4, **k)
        glow_ball(p - V(0, 0, .65 + .1 * i), .12, '#ffe9a0', n, rim='#ffa42e', n=10, rows=6)
    hibiscus(frame(o + V(-1.62, .12, 1.9), (.8, .5, .3)), .38, n, *VIOLET)
    parasol(o + V(1.45, 1.35, .05), .34, n, '#3fa0ff', (.1, .15))


def build():
    for make in (glowshrooms, djbar, flamingo, petalbed):
        make()
