"""Things that only the garage of Cute can have. +x is the front."""
import paint
from thingkit import *
from garagecute import berry, lolly, wafer
from leafkit import foliage, petals

PICTURE, SHARP = 2048, True
paint.LINES = .05


def horse(m, coat, node):
    k = dict(node=node)
    mane = pastel('mane', '#ff7ab8')
    ball('body', m @ V(0, 0, 0), .30, coat, (1.35, .75, .85), rot=(0, 0, math.degrees(m.to_euler().z)), seg=(12, 9), **k)
    tube('neck', [m @ V(.28, 0, .06), m @ V(.48, 0, .42)], .13, coat, sides=8, **k)
    ball('head', m @ V(.60, 0, .48), .15, coat, (1.5, .85, .95), rot=(0, 0, math.degrees(m.to_euler().z)), seg=(10, 8), **k)
    tube('mane', [m @ V(.42, 0, .60), m @ V(.28, 0, .42), m @ V(.12, 0, .22)], .08, mane, corner=.1, sides=6, **k)
    tube('tail', [m @ V(-.36, 0, .10), m @ V(-.56, 0, .06), m @ V(-.62, 0, -.22)], .07, mane, corner=.12, sides=6, **k)
    for x, z in ((.26, -.42), (-.24, -.42)):
        for s in (-1, 1):
            tube('leg', [m @ V(x, s * .12, -.10), m @ V(x + .08 * s, s * .13, z)], .055, coat, sides=6, **k)
    box('saddle', (.30, .46, .10), m @ V(-.02, 0, .24), pastel('saddle', '#ff4a8a'), rot=(0, 0, math.degrees(m.to_euler().z)), bevel=.04, **k)


def carousel():
    """Cake that turns: icing roof, a cherry, four horses."""
    o = spot('c_carousel')
    pink, cream, icing, gold_ = pastel('c_pink', '#ff6fae'), pastel('c_cream', '#ffe6cc'), pastel('c_icing', '#fff4f0', rough=.2), pastel('c_gold', '#ffc23a')
    k = dict(origin=o, axis=(0, 0, 1), node='c_carousel', sharp=35, seg=36)
    lathe('base', [(0, .0001), (0, 2.3), (.18, 2.35), (.30, 2.2), (.36, 2.2), (.36, .0001)], pink, **k)
    lathe('floor', [(.36, .0001), (.38, 2.05), (.30, 2.12)], gold_, **k)
    lathe('core', [(.36, .0001), (.36, .75), (2.5, .75), (2.5, .0001)], pink, **k)
    for i in range(8):
        a = math.tau * i / 8
        flat_shape('heart', heart(.20), place(o + V(math.cos(a) * 2.32, math.sin(a) * 2.32, .12), (0, 0, math.degrees(a))), icing, 0, .05, bevel=.01, node='c_carousel')
    for i in range(4):
        a = math.tau * i / 4 + .4
        p = o + V(math.cos(a) * 1.45, math.sin(a) * 1.45, 0)
        cyl('pole', p + V(0, 0, .36), p + V(0, 0, 2.5), .06, gold_, seg=10, node='c_carousel')
        horse(place(p + V(0, 0, 1.25 + .18 * (i % 2)), (0, 0, math.degrees(a) + 90)), pastel('coat', '#ffffff'), 'c_carousel')
    wave = lambda t: 1 + .045 * math.sin(14 * t)
    lathe('cake', [(2.45, .0001), (2.45, 1.9), (2.75, 2.05), (2.8, 1.6)], gold_, **k)
    lathe('icing', [(2.55, 1.9), (2.62, 2.32), (2.85, 2.42), (3.15, 2.25), (3.35, 1.75), (3.45, 1.25), (3.5, .0001)], icing, squash=wave, **{**k, 'seg': 56, 'sharp': 80})
    lathe('layer', [(3.4, .0001), (3.4, 1.1), (3.75, 1.1), (3.9, 1.3), (4.1, 1.2), (4.3, .75), (4.4, .0001)], icing, squash=lambda t: 1 + .05 * math.sin(9 * t), **{**k, 'seg': 40, 'sharp': 80})
    for i in range(22):
        a, r = i * 2.4, 1.45 + .55 * ((i * .37) % 1)
        z = 3.32 - (r - 1.2) * .42
        c = ('#ff6fae', '#5ad0ff', '#ffd23a', '#8ae05a', '#b87aff')[i % 5]
        d = V(math.cos(i * 1.3) * .10, math.sin(i * 1.3) * .10, 0)
        p = o + V(math.cos(a) * r, math.sin(a) * r, z + .15)
        cyl('sprinkle', p - d * 1.3, p + d * 1.3, .062, pastel('spr' + c, c), seg=7, bevel=.02, node='c_carousel')
    ball('cherry', o + V(0, 0, 4.72), .42, berry('cherry', '#e3132a'), seg=(20, 14), node='c_carousel')
    tube('stalk', [o + V(0, 0, 5.05), o + V(.05, .1, 5.4), o + V(.05, .36, 5.6)], .045, surface('stalk', '#4a9a2a', rough=.6, wear=0, scratch=0), corner=.2, sides=7, node='c_carousel')


def icecream():
    """Ice cream stand with a board."""
    o = spot('c_icecream')
    white, blue, wood = pastel('c_white', '#fff6ee', shadow='#8a7090'), pastel('c_blue', '#4aa8e0'), bedwood()
    k = dict(node='c_icecream')
    box('body', (1.6, 2.6, 1.15), o + V(0, 0, .78), white, bevel=.06, **k)
    box('counter', (1.0, 2.8, .14), o + V(.55, 0, 1.42), wood, bevel=.04, **k)
    box('back', (.16, 2.6, 1.5), o + V(-.72, 0, 2.05), blue, bevel=.04, **k)
    for y in (-1.2, 1.2):
        box('post', (.16, .16, 1.5), o + V(.72, y, 2.1), blue, bevel=.03, **k)
        cyl('wheel', o + V(.3, y * 1.06, .28), o + V(.3, y * 1.16, .28), .30, rubber('tyre', '#2e2c36'), seg=18, bevel=.04, **k)
    striped = surface('c_awning', '#ff5a9a', rough=.6, edge=.5, wear=0, tone=.1, scratch=0, dirt=.05, custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.split(g.pos)[1], 1.5)), .5), b, '#fff8f4'))
    hull('awning', [o + V(x, y, z) for y in (-1.5, 1.5) for x, z in ((-.9, 2.75), (-.9, 2.95), (.1, 3.35), (1.35, 2.65), (1.35, 2.52))], striped, bevel=.05, **k)
    for i in range(9):
        cyl('scallop', o + V(1.32, -1.33 + i * .333, 2.52), o + V(1.40, -1.33 + i * .333, 2.52), .165, striped, seg=12, bevel=0, **k)
    cone_ = surface('waffle', '#e0a04a', rough=.7, edge=.6, edge_color='#ffe6b0', wear=0, tone=.18, custom=lambda g, b: g.mix(g.mul(g.max(g.smooth(.86, .92, g.math('FRACT', g.mul(g.add(g.split(g.pos)[2], g.split(g.pos)[1]), 3.6))), g.smooth(.86, .92, g.math('FRACT', g.mul(g.sub(g.split(g.pos)[2], g.split(g.pos)[1]), 3.6)))), .6), b, '#9a5a20'))
    m = place(o + V(.1, 0, 3.2), (0, 0, 0))
    lathe('cone', [(0, .0001), (0, .10), (1.0, .55), (1.12, .60), (1.12, .0001)], cone_, origin=o + V(.1, 0, 3.15), axis=(.1, .35, 1), seg=22, sharp=40, **k)
    top = V(.1, .35, 1).normalized()
    c = o + V(.1, 0, 3.15) + top * 1.35
    ball('scoop', c, .66, pastel('scoop1', '#ff8fc4', tone=.16), (1, 1, .85), seg=(20, 14), **k)
    ball('scoop', c + top * .55, .50, pastel('scoop2', '#fff0dc'), seg=(18, 12), **k)
    ball('cherry', c + top * 1.05, .20, berry('cherry', '#e3132a'), seg=(14, 10), **k)
    for i in range(4):
        p = o + V(.75, -.75 + i * .5, 1.49)
        cyl('cup', p, p + V(0, 0, .22), .12, white, r2=.17, seg=12, **k)
        ball('ice', p + V(0, 0, .28), .16, pastel(f'ice{i}', ('#ff8fc4', '#8a5030', '#fff0b0', '#8ae0c0')[i]), seg=(12, 8), **k)
    for s in (-1, 1):
        box('board', (.08, .8, 1.25), o + V(1.55 + s * .16, -1.75, .62), wood, rot=(0, s * -12, 0), bevel=.03, **k)
    box('slate', (.04, .60, .85), o + V(1.79, -1.75, .66), surface('slate', '#2f3a3a', rough=.8, edge=.5, wear=0, tone=.2), rot=(0, -12, 0), bevel=.01, **k)


def parasol():
    """Round table with a sunshade and two stools."""
    o = spot('c_parasol')
    red = surface('c_shade', '#ff3f6a', rough=.6, edge=.5, wear=0, tone=.1, scratch=0, dirt=.05, custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.math('ARCTAN2', g.sub(g.split(g.pos)[1], o.y), g.sub(g.split(g.pos)[0], o.x)), 5 / math.tau)), .5), b, '#fff8f4'))
    white, wood = pastel('c_white', '#fff6ee', shadow='#8a7090'), bedwood()
    k = dict(origin=o, axis=(0, 0, 1), node='c_parasol', sharp=35)
    lathe('table', [(0, .0001), (0, .55), (.12, .52), (.2, .14), (1.05, .12), (1.1, 1.0), (1.22, 1.05), (1.24, .0001)], white, seg=30, **k)
    cyl('pole', o + V(0, 0, 1.2), o + V(0, 0, 3.1), .07, wood, seg=10, node='c_parasol')
    lathe('shade', [(2.35, .0001), (2.40, 1.72), (2.52, 1.76), (2.85, 1.25), (3.12, .55), (3.22, .0001)], red, seg=30, squash=lambda t: 1 - .035 * abs(math.sin(5 * t)), **k)
    ball('knob', o + V(0, 0, 3.28), .10, gold('brass'), seg=(10, 8), node='c_parasol')
    for y, c in ((-1.35, '#2f7fe0'), (1.35, '#e8302a')):
        cyl('seat', o + V(.4, y, .62), o + V(.4, y, .74), .36, pastel('stool' + c, c, shadow='#3a2a50'), seg=20, bevel=.04, node='c_parasol')
        for i in range(3):
            a = math.tau * i / 3
            cyl('leg', o + V(.4 + math.cos(a) * .24, y + math.sin(a) * .24, .62), o + V(.4 + math.cos(a) * .34, y + math.sin(a) * .34, 0), .05, wood, seg=7, node='c_parasol')
    cyl('glass', o + V(.35, .3, 1.24), o + V(.35, .3, 1.55), .11, pastel('drink', '#7ad8ff'), r2=.14, seg=12, node='c_parasol')
    cyl('straw', o + V(.35, .3, 1.5), o + V(.42, .38, 1.85), .025, pastel('straw', '#ff3f6a'), seg=6, bevel=0, node='c_parasol')


def lollipops():
    """Bed of flowers and lollipops, 2.6 along y."""
    o = spot('c_lollies')
    wood = bedwood()
    k = dict(node='c_lollies')
    for s in (-1, 1):
        box('board', (.14, 2.7, .55), o + V(s * .55, 0, .30), wood, bevel=.04, **k)
        box('end', (1.2, .14, .55), o + V(0, s * 1.33, .30), wood, bevel=.04, **k)
    box('soil', (1.0, 2.6, .4), o + V(0, 0, .28), surface('soil', '#5a3820', rough=1, wear=0, scratch=0, tone=.3), bevel=.02, **k)
    foliage(o, [(.20 * (-1) ** i, -1.06 + i * .30, .62 + .05 * math.sin(i * 2), .34) for i in range(8)], 'c_lollies', 'bush', .22, dense=.8, painted=4, ground=.5)
    for i in range(11):
        x = (-.34, .04, .36)[i % 3]
        petals(frame(o + V(x, -1.12 + i * .22, .99 - abs(x) * .34 + .05 * math.sin(i * 2.3)), V(x * 1.3 + .2, 0, 1).normalized()), 'c_lollies', ('#ffffff', '#ffffff', '#ff6fa8')[i % 3], .17)
    for y, z, r, c in ((-.85, 1.65, .42, '#ff5aa0'), (0, 2.1, .56, '#e8202a'), (.85, 1.75, .44, '#ff7ab8')):
        p = o + V(-.05, y, z)
        def swirl(g, base, p=p):
            yy, zz = g.sub(g.split(g.pos)[1], p.y), g.sub(g.split(g.pos)[2], p.z)
            rr = g.math('SQRT', g.add(g.pow(yy, 2), g.pow(zz, 2)))
            a = g.mul(g.math('ARCTAN2', zz, yy), 3 / math.tau)
            return g.mix(g.math('GREATER_THAN', g.math('FRACT', g.add(a, g.mul(rr, 2.6))), .5), base, '#fff4f4')
        cyl('stick', o + V(-.05, y, .4), p, .05, pastel('stick', '#ffffff'), seg=8, **k)
        cyl('candy', p - V(.10, 0, 0), p + V(.10, 0, 0), r, pastel('lolly' + str(y), c, rough=.15, custom=swirl), seg=30, bevel=.07, **k)


def chocolate():
    """Chocolate fountain behind a rope."""
    o = spot('c_choco')
    pink, choco, wood = pastel('c_pink', '#ff6fae'), surface('choco', '#6a3418', rough=.12, edge=.5, edge_color='#e0a070', wear=0, tone=.16, scratch=0, dirt=0), bedwood()
    stone = surface('c_stone', '#cdbcc6', rough=.85, edge=.8, wear=0, tone=.2, scratch=.25, dirt=.12, wheel=True)
    k = dict(origin=o, axis=(0, 0, 1), node='c_choco', sharp=40, seg=32)
    lathe('ground', [(0, .0001), (0, 2.2), (.12, 2.2), (.14, .0001)], stone, **k)
    lathe('tub', [(.12, .0001), (.12, 1.15), (.8, 1.25), (.92, 1.32), (.92, 1.12), (.8, 1.05), (.78, .0001)], pink, **k)
    lathe('pool', [(.70, .0001), (.70, 1.11), (.84, 1.1), (.86, .0001)], choco, **k)
    lathe('tiers', [(.8, .0001), (.8, .28), (1.35, .24), (1.4, .82), (1.5, .86), (1.55, .60), (1.6, .22), (2.0, .18), (2.05, .56), (2.15, .60), (2.2, .38), (2.25, .16), (2.6, .13), (2.65, .32), (2.75, .32), (2.85, .0001)], choco, **k)
    for r, z0, z1, n in ((.84, 1.42, .84, 11), (.58, 2.08, 1.52, 8)):
        for i in range(n):
            a = math.tau * i / n
            d = V(math.cos(a), math.sin(a), 0)
            tube('drip', [o + d * r * .92 + V(0, 0, z0), o + d * r * 1.06 + V(0, 0, z0 - .12), o + d * r * 1.08 + V(0, 0, z1)], .07 + .02 * math.sin(i * 2.1), choco, corner=.08, sides=6, node='c_choco')
    for i in range(7):
        a = math.tau * i / 7 + .2
        flat_shape('heart', heart(.20), place(o + V(math.cos(a) * 1.21, math.sin(a) * 1.21, .48), (0, 0, math.degrees(a))), pastel('c_red', '#ff2f6a'), 0, .06, bevel=.02, node='c_choco')
    posts = [o + V(math.cos(math.tau * i / 8) * 1.95, math.sin(math.tau * i / 8) * 1.95, 0) for i in range(8)]
    rope = twine()
    for i, p in enumerate(posts):
        cyl('post', p, p + V(0, 0, .85), .10, wood, seg=8, node='c_choco')
        q = posts[(i + 1) % 8]
        tube('rope', [p + V(0, 0, .74), p.lerp(q, .5) + V(0, 0, .52), q + V(0, 0, .74)], .035, rope, corner=.3, sides=5, node='c_choco')


def bowarch():
    """Garden arch with a big bow, the way through is along x."""
    o = spot('c_arch')
    pinks = stripes('arch_pink', '#ffa0cc', '#fff4f0', along='z', long=1.0, lean=.4)
    k = dict(node='c_arch')
    path = [o + V(0, -1.4, 0), o + V(0, -1.4, 1.9)] + [o + V(0, -math.cos(t) * 1.4, 1.9 + math.sin(t) * 1.3) for t in (math.pi * i / 14 for i in range(1, 14))] + [o + V(0, 1.4, 1.9), o + V(0, 1.4, 0)]
    sweep('arch', path, [(-.32, -.22), (.32, -.22), (.32, .22), (-.32, .22)], pinks, up=(1, 0, 0), bevel=.06, **k)
    for s in (-1, 1):
        box('foot', (.95, .75, .5), o + V(0, s * 1.4, .25), pastel('c_cream', '#ffe6cc'), bevel=.07, **k)
        bush(o + V(.35, s * 1.95, 0), 'c_arch', .5, s)
        foliage(o, [(.24 * math.cos(i * 1.1), s * (1.42 + .20 * math.sin(i * 1.1)), .62 + i * .24, .20 - .012 * i) for i in range(9)], 'c_arch', 'bush', .17, dense=.7, seed=5 + s, painted=3, ground=.4)
        for i in range(5):
            petals(frame(o + V(.40, s * (1.36 + .16 * (i % 2)), .80 + i * .42), V(1, s * .2, .35).normalized()), 'c_arch', ('#ffffff', '#ff6fa8')[i % 2], .13)
    bow(o + V(.30, 0, 3.05), 1.0, pastel('bow_pink', '#ff3f94', rough=.35), 'c_arch', 8)
    for i in range(6):
        box('stone', (.62, .62, .10), o + V(-.66 + .66 * (i % 3), -.40 + .80 * (i // 3), .05), surface('c_stone', '#cdbcc6', rough=.85, edge=.8, wear=0, tone=.2, scratch=.25, dirt=.12, wheel=True), rot=(0, 0, 8 * math.sin(i * 2.3)), bevel=.04, **k)


def build():
    for make in (carousel, icecream, parasol, lollipops, chocolate, bowarch):
        make()
