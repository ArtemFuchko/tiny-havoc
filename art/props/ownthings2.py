"""Things that only the garages of the Nightrider and of Cute can have. +x is the front."""
from garagekit import *
from garagesa import wheel_  # noqa: F401  (the same words for wheels)
from townhouses import blossom

PICTURE = 1536
NEON = ('#c04aff', '#f4d0ff', '#c04aff')
BLUE = ('#3ab8ff', '#d8f6ff', '#3ab8ff')


def nightmat():
    return dark('night_box', '#363144', edge=.85, edge_color='#9a8fd0', wear=.12, tone=.2, scratch=.35)


def violet():
    return surface('night_violet', '#7a3ad0', rough=.3, metal=.2, edge=.8, edge_color='#e0c0ff', wear=.12, tone=.16, scratch=.3, dirt=.1)


def lift():
    """Way down to the cellar: a glowing frame, a ramp, warning stripes."""
    o = spot('n_lift')
    box_, vio = nightmat(), violet()
    k = dict(node='n_lift')
    box('floor', (3.4, 3.4, .22), o + V(0, 0, .11), box_, bevel=.05, **k)
    for s in (-1, 1):
        box('side', (2.4, .55, 2.7), o + V(-.4, s * 1.35, 1.45), box_, bevel=.10, **k)
        box('trim', (.7, .72, 1.1), o + V(.7, s * 1.35, .75), vio, bevel=.08, **k)
        box('trim', (.7, .72, .6), o + V(.7, s * 1.35, 2.55), vio, bevel=.08, **k)
        glow_rod('neon', o + V(.88, s * 1.02, .35), o + V(.88, s * 1.02, 2.8), .06, NEON, node='n_lift')
        lamp('panel', [o + V(.0 + a, s * 1.64, 1.6 + b) for a, b in ((-.5, -.3), (.5, -.3), (.5, .3), (-.5, .3))], '#7ff0ff', '#4a6aff', out=(0, s, 0), node='n_lift')
    box('top', (2.6, 3.4, .5), o + V(-.4, 0, 2.95), box_, bevel=.10, **k)
    glow_rod('neon', o + V(.95, -1.05, 2.8), o + V(.95, 1.05, 2.8), .06, NEON, node='n_lift')
    lamp('arrow', [o + V(.93, a, 3.0 + b) for a, b in ((-.3, .14), (.3, .14), (0, -.16))], '#fff4a0', '#ffb82e', out=(1, 0, 0), node='n_lift')
    box('hole', (1.9, 2.1, .06), o + V(-.4, 0, .25), black(), bevel=.01, **k)
    box('platform', (1.5, 2.0, .10), o + V(-.4, 0, .30), haze_warning(), bevel=.03, **k)
    hull('ramp', [o + V(x, y, z) for y in (-1.0, 1.0) for x, z in ((.9, .30), (.9, .05), (2.2, .02), (2.2, .08))], vio, bevel=.03, **k)


def disco():
    """Mirror ball that hangs from a stand."""
    o = spot('n_disco')
    grey, box_ = steel('own_steel2', '#c8ccd8', rust=.05, wear=.1), nightmat()
    k = dict(node='n_disco')
    cyl('foot', o, o + V(0, 0, .2), .9, box_, seg=28, bevel=.05, **k)
    tube('stand', [o + V(-.6, 0, .2), o + V(-.6, 0, 3.9), o + V(0, 0, 3.9), o + V(0, 0, 3.4)], .09, grey, corner=.35, sides=10, **k)
    c, r = o + V(0, 0, 2.4), .95
    rows, n = 10, 20
    tones = ('#8a6aff', '#5ab8ff', '#d86aff', '#a8e8ff', '#6a8aff', '#f0b8ff')
    v, f, col = [], [], []
    for i in range(rows):
        b0, b1 = math.pi * (i + .06) / rows, math.pi * (i + .94) / rows
        for j in range(n):
            a0, a1 = math.tau * (j + .05) / n, math.tau * (j + .95) / n
            p = lambda b, a: c + V(math.sin(b) * math.cos(a), math.sin(b) * math.sin(a), math.cos(b)) * r
            m = len(v)
            v += [p(b1, a0), p(b1, a1), p(b0, a1), p(b0, a0)]
            f.append((m, m + 1, m + 2, m + 3))
            col += [tones[(i * 3 + j * 5 + i * j) % 6]] * 4
    kit._glow('mirrors', v, f, col, node='n_disco')
    ball('core', c, r * .985, box_, seg=(20, 12), **k)
    cyl('cap', c + V(0, 0, r - .05), c + V(0, 0, r + .15), .18, grey, seg=14, **k)


def bolt_():
    """Lightning sign."""
    o = spot('n_bolt')
    vio, box_ = violet(), nightmat()
    k = dict(node='n_bolt')
    shape = [(.25, 3.6), (-.95, 1.75), (-.15, 1.85), (-.55, .55), (1.0, 2.35), (.20, 2.30), (.85, 3.45)]
    m = place(o)
    flat_shape('back', [(y * 1.22, (z - 2.05) * 1.16 + 2.15) for y, z in shape], m, vio, -.16, .10, bevel=.06, **k)
    c = V(.14, 0, 0)
    pts = [o + c + V(0, y, z) for y, z in shape]
    mid = sum(pts, V(0, 0, 0)) / len(pts)
    n = len(pts)
    kit._glow('light', pts + [mid + (p - mid) * .55 + V(.02, 0, 0) for p in pts], [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)] + [tuple(range(n, 2 * n))], ['#ffb020'] * n + ['#fff8b0'] * n, node='n_bolt')
    box('foot', (1.0, 1.9, .34), o + V(0, 0, .17), box_, bevel=.07, **k)
    for y in (-.4, .4):
        cyl('leg', o + V(-.05, y, .3), o + V(-.05, y, 1.2), .09, box_, seg=10, **k)
    for i in range(3):
        glow_ball(o + V(.5, -.5 + i * .5, .20), .09, ('#ffe04a', '#ff6af0', '#5ad0ff')[i], 'n_bolt', n=8, rows=4)


def speakers():
    o = spot('n_speakers')
    box_, cone_ = nightmat(), dark('cone', '#1f1c28', edge=.6, edge_color='#7a70a8')
    k = dict(node='n_speakers')
    for y, h, turn in ((-.95, 2.7, 10), (.95, 2.3, -14)):
        m = place(o + V(0, y, 0), (0, 0, turn))
        box('case', (1.1, 1.35, h), m @ V(0, 0, h / 2), box_, rot=(0, 0, turn), bevel=.09, **k)
        d = m.to_3x3() @ V(1, 0, 0)
        for z, r in ((h * .34, .48), (h * .76, .28)):
            c = m @ V(.54, 0, z)
            lathe('cone', [(.04, r), (.07, r * .92), (-.10, r * .35), (-.02, r * .28), (.03, .0001)], cone_, origin=c, axis=d, seg=26, sharp=40, **k)
            n = 26
            ax, up = m.to_3x3() @ V(0, 1, 0), V(0, 0, 1)
            pt = lambda t, q: c + d * .09 + (ax * math.cos(t) + up * math.sin(t)) * q
            kit._glow('ring', [pt(math.tau * i / n, q) for q in (r * .98, r * 1.14) for i in range(n)], [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)], [('#e080ff' if q == 0 else '#8a3aff') for q in range(2) for _ in range(n)], node='n_speakers')
        for s in (-1, 1):
            glow_rod('neon', m @ V(.56, s * .60, .15), m @ V(.56, s * .60, h - .15), .03, BLUE if s > 0 else NEON, node='n_speakers')


def dj():
    """Turntables on a glowing desk, 3 m along y."""
    o = spot('n_dj')
    box_, vio, disc_ = nightmat(), violet(), dark('vinyl', '#1c1a24', edge=.6, edge_color='#8a86a8')
    k = dict(node='n_dj')
    box('desk', (1.4, 3.1, 1.0), o + V(0, 0, .6), box_, bevel=.10, **k)
    for y in (-1.45, 1.45):
        box('corner', (1.55, .42, 1.15), o + V(0, y, .62), vio, bevel=.09, **k)
    lamp('screen', [o + V(.72, a, .62 + b) for a, b in ((-.8, -.22), (.8, -.22), (.8, .22), (-.8, .22))], '#c8faff', '#2aa8ff', out=(1, 0, 0), node='n_dj')
    for s in (-1, 1):
        c = o + V(0, s * .85, 1.12)
        cyl('plate', c, c + V(0, 0, .06), .56, steel('own_steel2', '#c8ccd8', rust=.05, wear=.1), seg=30, bevel=.02, **k)
        cyl('vinyl', c + V(0, 0, .06), c + V(0, 0, .10), .50, disc_, seg=30, bevel=.01, **k)
        cyl('label', c + V(0, 0, .10), c + V(0, 0, .115), .18, surface('label' + str(s), '#ff4ad0' if s > 0 else '#3ad0ff', rough=.4, wear=0, scratch=0), seg=18, bevel=0, **k)
        tube('arm', [c + V(-.5, s * .48, .12), c + V(-.1, s * .42, .20), c + V(.18, s * .22, .13)], .03, steel('own_steel2', '#c8ccd8'), corner=.1, sides=6, **k)
    box('mixer', (.9, .42, .14), o + V(0, 0, 1.16), vio, bevel=.04, **k)
    for i in range(6):
        glow_ball(o + V(-.3 + .3 * (i % 3), -.1 + .2 * (i // 3), 1.27), .05, ('#ffe04a', '#5aff8a', '#ff5a7a')[i % 3], 'n_dj', n=6, rows=3)


def neonlamp():
    o = spot('n_lamp')
    box_ = nightmat()
    k = dict(node='n_lamp')
    lathe('foot', [(0, .0001), (0, .48), (.24, .46), (.32, .30), (.9, .24), (1.0, .14), (3.0, .11), (3.1, .24), (3.22, .24), (3.24, .0001)], box_, origin=o, axis=(0, 0, 1), seg=8, sharp=25, **k)
    for i in range(6):
        a, b = math.tau * i / 6, math.tau * (i + 1) / 6
        p = lambda t, r, z: o + V(math.cos(t) * r, math.sin(t) * r, z)
        lamp('pane', [p(a, .26, 3.26), p(b, .26, 3.26), p(b, .44, 4.05), p(a, .44, 4.05)], '#f4d4ff', '#a83aff', out=p((a + b) / 2, 1, 0) - o, inset=.55, node='n_lamp')
        beam('rib', p(a, .28, 3.22), p(a, .46, 4.08), .06, .06, box_, bevel=.012, **k)
    lathe('roof', [(4.05, .0001), (4.05, .62), (4.15, .62), (4.45, .30), (4.6, .12), (4.85, .10), (4.86, .0001)], box_, origin=o, axis=(0, 0, 1), seg=6, sharp=25, **k)


def pastel(name, color, light='#ffffff', **kw):
    return surface(name, color, **{**dict(rough=.3, edge=.6, edge_color=light, wear=0, scratch=.08, dirt=.03, tone=.10, shadow='#a04878'), **kw})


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
        p = o + V(math.cos(a) * r, math.sin(a) * r, z + .06)
        cyl('sprinkle', p - d, p + d, .05, pastel('spr' + c, c), seg=7, bevel=.02, node='c_carousel')
    ball('cherry', o + V(0, 0, 4.72), .42, surface('cherry', '#e01226', rough=.08, edge=.3, edge_color='#ff9aa0', wear=0, tone=.1, scratch=0, dirt=0, shadow='#5a0010'), seg=(20, 14), node='c_carousel')
    tube('stalk', [o + V(0, 0, 5.05), o + V(.05, .1, 5.4), o + V(.05, .36, 5.6)], .045, surface('stalk', '#4a9a2a', rough=.6, wear=0, scratch=0), corner=.2, sides=7, node='c_carousel')


def icecream():
    """Ice cream stand with a board."""
    o = spot('c_icecream')
    white, blue, wood = pastel('c_white', '#fff6ee', shadow='#8a7090'), pastel('c_blue', '#4aa8e0'), surface('planter_wood', '#b8713a', rough=.7, edge=.9, edge_color='#ffd8a0', wear=.05, tone=.26, scratch=.3, dirt=.2)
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
    ball('cherry', c + top * 1.05, .20, surface('cherry', '#e01226', rough=.08, edge=.3, edge_color='#ff9aa0', wear=0, tone=.1, scratch=0, dirt=0, shadow='#5a0010'), seg=(14, 10), **k)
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
    white, wood = pastel('c_white', '#fff6ee', shadow='#8a7090'), surface('planter_wood', '#b8713a', rough=.7, edge=.9, edge_color='#ffd8a0', wear=.05, tone=.26, scratch=.3, dirt=.2)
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
    wood = surface('planter_wood', '#b8713a', rough=.7, edge=.9, edge_color='#ffd8a0', wear=.05, tone=.26, scratch=.3, dirt=.2)
    k = dict(node='c_lollies')
    for s in (-1, 1):
        box('board', (.14, 2.7, .55), o + V(s * .55, 0, .30), wood, bevel=.04, **k)
        box('end', (1.2, .14, .55), o + V(0, s * 1.33, .30), wood, bevel=.04, **k)
    box('soil', (1.0, 2.6, .4), o + V(0, 0, .28), surface('soil', '#5a3820', rough=1, wear=0, scratch=0, tone=.3), bevel=.02, **k)
    for i in range(12):
        blossom(o + V(-.32 + .32 * (i % 3), -1.12 + i * .20, .72 + .08 * math.sin(i * 2.3)), 'c_lollies', 2 if i % 3 else i % 5, .16)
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
    pink, choco, wood = pastel('c_pink', '#ff6fae'), surface('choco', '#6a3418', rough=.12, edge=.5, edge_color='#e0a070', wear=0, tone=.16, scratch=0, dirt=0), surface('planter_wood', '#b8713a', rough=.7, edge=.9, edge_color='#ffd8a0', wear=.05, tone=.26, scratch=.3, dirt=.2)
    stone = surface('c_stone', '#b8a8b0', rough=.85, edge=.6, wear=0, tone=.18, scratch=.15, dirt=.15)
    k = dict(origin=o, axis=(0, 0, 1), node='c_choco', sharp=40, seg=32)
    lathe('ground', [(0, .0001), (0, 2.2), (.12, 2.2), (.14, .0001)], stone, **k)
    lathe('tub', [(.12, .0001), (.12, 1.15), (.8, 1.25), (.92, 1.32), (.92, 1.12), (.8, 1.05), (.78, .0001)], pink, **k)
    lathe('pool', [(.82, .0001), (.84, 1.1)], choco, **k)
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
    rope_ = surface('rope', '#d8b478', rough=.95, edge=.5, wear=0, tone=.3, scratch=0)
    for i, p in enumerate(posts):
        cyl('post', p, p + V(0, 0, .85), .10, wood, seg=8, node='c_choco')
        q = posts[(i + 1) % 8]
        tube('rope', [p + V(0, 0, .74), p.lerp(q, .5) + V(0, 0, .52), q + V(0, 0, .74)], .035, rope_, corner=.3, sides=5, node='c_choco')


def bowarch():
    """Garden arch with a big bow, the way through is along x."""
    o = spot('c_arch')
    pinks = stripes('arch_pink', '#ffa0cc', '#fff4f0', along='z', long=1.0, lean=.4)
    leaf = surface('bush', '#3f8f2a', rough=.85, edge=.9, edge_color='#a8e05a', wear=0, scratch=0, dirt=0, tone=.36)
    k = dict(node='c_arch')
    path = [o + V(0, -1.4, 0), o + V(0, -1.4, 1.9)] + [o + V(0, -math.cos(t) * 1.4, 1.9 + math.sin(t) * 1.3) for t in (math.pi * i / 14 for i in range(1, 14))] + [o + V(0, 1.4, 1.9), o + V(0, 1.4, 0)]
    sweep('arch', path, [(-.32, -.22), (.32, -.22), (.32, .22), (-.32, .22)], pinks, up=(1, 0, 0), bevel=.06, **k)
    for s in (-1, 1):
        box('foot', (.95, .75, .5), o + V(0, s * 1.4, .25), pastel('c_cream', '#ffe6cc'), bevel=.07, **k)
        bush(o + V(.35, s * 1.95, 0), 'c_arch', .5, s)
        for i in range(7):
            p = o + V(.28 * math.cos(i * 1.4), s * (1.4 + .26 * math.sin(i * 1.4)), .5 + i * .24)
            ball('ivy', p, .13, leaf, seg=(7, 5), **k)
        for i in range(3):
            blossom(o + V(.62, s * (1.7 + .24 * i), .45 + .12 * (i % 2)), 'c_arch', 2, .12)
    bow(o + V(.30, 0, 3.05), 1.0, pastel('bow_pink', '#ff3f94', rough=.35), 'c_arch', 8)
    for i in range(6):
        box('stone', (.62, .62, .10), o + V(-.66 + .66 * (i % 3), -.40 + .80 * (i // 3), .05), surface('c_stone', '#b8a8b0', rough=.85, edge=.6, wear=0, tone=.18, scratch=.15, dirt=.15), rot=(0, 0, 8 * math.sin(i * 2.3)), bevel=.04, **k)


def build():
    for make in (lift, disco, bolt_, speakers, dj, neonlamp, carousel, icecream, parasol, lollipops, chocolate, bowarch):
        make()
