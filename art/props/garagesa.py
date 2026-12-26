"""Garages of the Tank, the Pirate, the Nightrider and Cute: walls, gate and roof of each are a separate thing, they are built one after another."""
from garagekit import *

PICTURE = 1536


def tank():
    rusty = lambda g, b: g.mix(g.mul(g.smooth(.40, .62, g.noise(1.1, 5, .62, vec=g.stretched(1, 1, .3), offset=7)), .9), b, '#9a4a22')
    ribs = lambda g, b: g.scale(rusty(g, b), g.add(.72, g.mul(g.abs(g.sub(g.math('FRACT', g.mul(g.add(g.split(g.pos)[0], g.split(g.pos)[1]), 2.6)), .5)), .9)))
    sheet_, plate_ = steel('tank_wall', '#7d6a62', rust=.6, wear=.4, edge=.8, custom=ribs), steel('tank_trim', '#7a7580', rust=.5, wear=.5, edge=.9)
    beam_ = surface('tank_beam', '#8a4e2a', rough=.7, edge=.8, edge_color='#e8b080', wear=.2, tone=.3, scratch=.4, dirt=.4)
    o = walls('tank_walls', sheet_, beam_, post=plate_, post_size=.5, foot=haze_warning())
    k = dict(node='tank_walls')
    bolts('bolt', [(o + V(L / 2 + .26, -2.2 + i * .55, HIGH + .12), (1, 0, 0)) for i in range(9)], .07, plate_, **k)
    for s in (-1, 1):
        window(o, (-.4, s * B / 2, 1.7), 1.3, 1.0, plate_, 'tank_walls', s)
        for i, (x, z, w, h) in enumerate(((1.7, 1.0, 1.1, 1.3), (-2.0, 2.2, 1.2, .9), (1.9, 2.4, .9, .7))):
            box('patch', (w, .07, h), o + V(x, s * (B / 2 + .03), z), plate_ if i % 2 else steel('patch', '#b05a2a', rust=.7), rot=(0, 3 - 3 * i, 0), bevel=.02, **k)
    tyre(o + V(1.6, -3.35, 0), 'tank_walls', stack=2)
    tyre(o + V(.3, -3.25, 0), 'tank_walls')
    barrel(o + V(-1.2, -3.3, 0), 'tank_walls', '#c8281e')
    tuft(o + V(2.7, -3.2, 0), 'tank_walls', seed=2)
    tuft(o + V(3.4, 3.1, 0), 'tank_walls', seed=4)
    gate('tank_gate', steel('tank_slat', '#5c5a68', rust=.25, wear=.3, edge=.8))
    # Roof: overlapping strips of old iron and a row of spikes
    o, top = arched('tank_roof', steel('tank_roof0', '#6f6a74', rust=.5, wear=.4), rise=.95)
    k = dict(node='tank_roof')
    tones = [steel(f'tank_strip{i}', c, rust=r, wear=.4, edge=.8) for i, (c, r) in enumerate((('#8d8a96', .3), ('#a4552c', .7), ('#6e6b78', .5), ('#b9b6c2', .2)))]
    for i in range(9):
        y = -2.75 + i * .69
        for j in range(3):
            x0 = -3.4 + j * 2.3 + (i % 2) * .4 - .2
            a, b = V(x0, y, top(y) + .04), V(min(x0 + 2.25, 3.55), y, top(y) + .04)
            slope = V(0, 1, (top(y + .3) - top(y - .3)) / .6).normalized()
            beam('strip', o + a, o + b, .66, .07, tones[(i * 2 + j * 3) % 4], up=V(1, 0, 0).cross(slope), bevel=.02, **k)
    for i in range(5):
        x = -2.6 + i * 1.3
        for s in (-1,):
            spike('spike', o + V(x, s * 2.75, top(2.75) - .05), o + V(x, s * 2.95, top(2.75) + 1.05), .24, steel('spike', '#c2c0cc', rust=.1, wear=.5, edge=1), sides=8, **k)
    beam('edge', o + V(3.56, -3.1, H - .1), o + V(3.56, -2.2, H + .30), .2, .3, tones[0], **k)


def pirate():
    wood = logs('ship_wood', '#8a5026', rows=2.9)
    trim_, iron = surface('ship_trim', '#a8682e', rough=.65, edge=.9, edge_color='#ffd09a', wear=.1, tone=.26, scratch=.3, dirt=.2), dark('ship_iron', '#4c4a58', edge=.8, edge_color='#b0aec0')
    o = walls('pirate_walls', wood, trim_, post=surface('ship_post', '#7a441f', rough=.7, edge=.9, edge_color='#f0b884', wear=.1, tone=.28, scratch=.3, dirt=.2), foot=iron)
    k = dict(node='pirate_walls')
    for s in (-1, 1):
        for x in (-1.5, .7):
            window(o, (x, s * B / 2, 1.65), 1.3, 1.3, iron, 'pirate_walls', s, round_=True)
        box('band', (L + .1, .1, .22), o + V(0, s * (B / 2 + .04), .55), trim_, bevel=.03, **k)
        box('band', (L + .1, .1, .22), o + V(0, s * (B / 2 + .04), 2.75), trim_, bevel=.03, **k)
    barrel(o + V(1.9, -3.4, 0), 'pirate_walls', '#a8642c')
    rope_ = surface('rope', '#d8b478', rough=.95, edge=.5, wear=0, tone=.3, scratch=0)
    for i in range(3):
        ring('coil', o + V(.4, -3.35, .09 + i * .13), (0, 0, 1), .42 - i * .05, .08, rope_, seg=20, sides=8, **k)
    lamp_post(o + V(L / 2 + .25, 2.55, 2.5), 'pirate_walls')
    tuft(o + V(3.3, -3.1, 0), 'pirate_walls', seed=1)
    gate('pirate_gate', surface('ship_gate', '#7a4422', rough=.7, edge=.8, edge_color='#e0a470', wear=.1, tone=.3, scratch=.35, dirt=.25))
    # Roof: a striped sail between two spars, a mast and a steering wheel in the gable
    o = spot('pirate_roof')
    k = dict(node='pirate_roof')
    cloth = surface('sail', '#f3e6cc', rough=.9, edge=.4, edge_color='#ffffff', wear=0, scratch=.1, dirt=.1, tone=.12, custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.split(g.pos)[1], .72)), .5), b, '#dba76a'))
    dip = lambda x: H + .62 + 1.25 * ((-x + 3.0) / 6.0) ** 2.0
    loft('sail', [[o + V(x, y, dip(x) + .10 * math.cos(y / 2.7 * math.pi / 2) + d) for d, ys in ((0, [-2.5 + 5.0 * i / 10 for i in range(11)]), (-.08, [2.5 - 5.0 * i / 10 for i in range(11)])) for y in ys] for x in (3.0 - 6.2 * i / 10 for i in range(11))], cloth, sharp=70, **k)
    for y in (-2.75, 2.75):
        tube('spar', [o + V(3.5, y, H + .55), o + V(1.0, y, H + .62), o + V(-1.6, y, H + 1.3), o + V(-3.4, y, H + 2.25)], .15, trim_, corner=.8, sides=9, **k)
    tube('yard', [o + V(-3.1, -3.2, H + 2.1), o + V(-3.1, 3.2, H + 2.1)], .16, trim_, sides=9, **k)
    tube('yard', [o + V(3.1, -3.2, H + .5), o + V(3.1, 3.2, H + .5)], .15, trim_, sides=9, **k)
    for y in (-2.7, 2.7):
        cyl('mast', o + V(-3.1, y, H - .6), o + V(-3.1, y, H + 2.9), .19, trim_, seg=12, **k)
        cyl('cap', o + V(-3.1, y, H + 2.9), o + V(-3.1, y, H + 3.15), .27, trim_, seg=12, **k)
    hull('gable', [o + V(x, y, z) for x in (2.95, 3.15) for y, z in ((-2.6, H - .02), (2.6, H - .02), (1.1, H + 1.75), (-1.1, H + 1.75), (-2.2, H + .7), (2.2, H + .7))], wood, bevel=.04, **k)
    for s in (-1, 1):
        beam('rafter', o + V(3.25, s * 3.0, H + .1), o + V(3.25, s * .3, H + 2.15), .26, .26, trim_, **k)
    wheel_(o + V(3.32, 0, H + .95), .72, trim_, 'pirate_roof')
    box('under', (L - .1, B - .1, .12), o + V(0, 0, H + .02), wood, bevel=.02, **k)


def wheel_(c, r, mat, node):
    ring('wheel', c, (1, 0, 0), r * .72, r * .11, mat, seg=28, sides=8, node=node)
    ball('hub', c + V(.06, 0, 0), r * .22, gold('brass'), (.7, 1, 1), seg=(14, 10), node=node)
    for i in range(8):
        a = math.tau * i / 8
        d = V(0, math.cos(a), math.sin(a))
        cyl('spoke', c + d * r * .15, c + d * r * 1.08, r * .055, mat, seg=8, node=node)
        ball('grip', c + d * r * 1.08, r * .09, mat, seg=(8, 6), node=node)


def lamp_post(at, node, color=('#fff3b0', '#ffae2e')):
    """Ship lantern on a hook."""
    iron, p = dark('ship_iron', '#4c4a58', edge=.8, edge_color='#b0aec0'), V(at)
    tube('hook', [p + V(-.2, 0, .55), p + V(.15, 0, .60), p + V(.15, 0, .36)], .035, iron, corner=.1, sides=6, node=node)
    glow_ball(p + V(.15, 0, .05), .17, color[0], node, rim=color[1])
    for z, r in ((-.22, .2), (.28, .2)):
        cyl('plate', p + V(.15, 0, z - .04), p + V(.15, 0, z + .04), r, iron, seg=12, node=node)
    for i in range(4):
        a = math.tau * i / 4 + .4
        cyl('rib', p + V(.15 + math.cos(a) * .18, math.sin(a) * .18, -.2), p + V(.15 + math.cos(a) * .18, math.sin(a) * .18, .28), .02, iron, seg=5, bevel=0, node=node)


def nightrider():
    black_ = dark('night_wall', '#3a3448', edge=.8, edge_color='#8f84c0', wear=.1, tone=.2)
    trim_ = dark('night_trim', '#2a2536', edge=.9, edge_color='#a89ae0', wear=.1)
    neon = ('#c04aff', '#f0c8ff', '#c04aff')
    o = walls('nightrider_walls', black_, trim_, post=trim_, post_size=.62)
    k = dict(node='nightrider_walls')
    x = L / 2 + .27
    for a, b in (((x, -2.05, .1), (x, -2.05, 2.6)), ((x, 2.05, .1), (x, 2.05, 2.6)), ((x, -2.05, 2.6), (x, 2.05, 2.6))):
        glow_rod('neon', o + V(a), o + V(b), .065, neon, node='nightrider_walls')
    for s in (-1, 1):
        window(o, (-.2, s * B / 2, 1.7), 1.9, .9, trim_, 'nightrider_walls', s)
        y = s * (B / 2 + .17)
        for a, b in (((-1.4, 1.05), (1.0, 1.05)), ((1.0, 1.05), (1.0, 2.35)), ((1.0, 2.35), (-1.4, 2.35)), ((-1.4, 2.35), (-1.4, 1.05))):
            glow_rod('neon', o + V(a[0], y, a[1]), o + V(b[0], y, b[1]), .05, neon, node='nightrider_walls')
    box('console', (.8, .6, 1.9), o + V(-2.3, -3.2, .95), trim_, bevel=.08, **k)
    for i in range(3):
        lamp('screen', [o + V(-2.3 + a, -3.52, .75 + i * .4 + b) for a, b in ((-.24, -.12), (.24, -.12), (.24, .12), (-.24, .12))], ('#7ff0ff', '#ff7af0', '#b08aff')[i], '#5a2ad0', out=(0, -1, 0), node='nightrider_walls')
    tyre(o + V(1.5, -3.35, 0), 'nightrider_walls', stack=2)
    tuft(o + V(.2, -3.2, 0), 'nightrider_walls', seed=2)
    gate('nightrider_gate', dark('night_slat', '#46415a', edge=.8, edge_color='#9a90d0', wear=.05))
    o = spot('nightrider_roof')
    k = dict(node='nightrider_roof')
    prof = [(-3.1, H - .25), (-3.1, H + .35), (-2.3, H + 1.05), (2.3, H + 1.05), (3.1, H + .35), (3.1, H - .25)]
    loft('roof', [[o + V(x, y * q, z) for y, z in prof] for x, q in ((-3.6, 1.0), (3.6, 1.0))], black_, bevel=.08, sharp=30, **k)
    for y in (-1.5, 1.5):
        box('rail', (7.0, .5, .24), o + V(0, y, H + 1.12), trim_, bevel=.06, **k)
        glow_rod('neon', o + V(-3.3, y, H + 1.28), o + V(3.3, y, H + 1.28), .055, neon, node='nightrider_roof')
    for i in range(7):
        box('slat', (.62, 2.2, .10), o + V(-2.7 + i * .9, 0, H + 1.08), trim_, bevel=.03, **k)
    for s in (-1, 1):
        a, b = o + V(3.64, s * 2.95, H + .3), o + V(3.64, s * 2.25, H + .92)
        glow_rod('neon', a, b, .05, neon, node='nightrider_roof')
        box('block', (.5, .7, .8), o + V(3.4, s * 2.9, H + .1), trim_, bevel=.08, **k)
    box('badge', (.2, 1.3, .7), o + V(3.66, 0, H + .45), trim_, bevel=.08, **k)
    lamp('sign', [o + V(3.78, a, H + .45 + b) for a, b in ((-.48, -.2), (.48, -.2), (.34, .2), (-.34, .2))], '#d8f8ff', '#5ad0ff', out=(1, 0, 0), inset=.5, node='nightrider_roof')


def cute():
    pink = surface('cute_wall', '#ffa8cf', rough=.6, edge=.6, edge_color='#ffffff', wear=0, tone=.10, scratch=.1, dirt=.06, shadow='#b0487e',
                   custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.split(g.pos)[2], .5)), .5), b, '#fff0f4'))
    trim_, cream = surface('cute_trim', '#ff7fb6', rough=.4, edge=.7, edge_color='#ffffff', wear=0, tone=.1, scratch=0, dirt=.05), surface('cute_cream', '#fff1e6', rough=.5, edge=.5, edge_color='#ffffff', wear=0, tone=.08, scratch=0, dirt=.05)
    o = walls('cute_walls', pink, trim_, post=cream, post_size=.46, floor='#e8c8d0')
    k = dict(node='cute_walls')
    for s in (-1, 1):
        window(o, (-.2, s * B / 2, 1.55), 1.3, 1.1, cream, 'cute_walls', s, lit=('#fff0a0', '#ffc24a'))
        for x in (-1.4, 1.0):
            flat_shape('heart', heart(.22), place(o + V(x + (.9 if x > 0 else -.6), s * (B / 2 + .02), 2.35), (0, 0, s * 90)), trim_, 0, .08, bevel=.02, **k)
    bush(o + V(2.0, -3.3, 0), 'cute_walls', .48, 1)
    bush(o + V(-2.4, -3.3, 0), 'cute_walls', .6, 3)
    barrel(o + V(1.0, -3.4, 0), 'cute_walls', '#ff8fc0', .34, .9)
    gate('cute_gate', surface('cute_slat', '#ff9cc8', rough=.4, edge=.8, edge_color='#ffffff', wear=0, tone=.1, scratch=.1, dirt=.05))
    icing = surface('icing', '#ff7ab8', rough=.18, edge=.4, edge_color='#ffe0f0', wear=0, tone=.08, scratch=0, dirt=0, shadow='#c04a86')
    o, top = arched('cute_roof', icing, rise=1.35, thick=.55, over=.5, x_over=.5, power=1.1)
    k = dict(node='cute_roof')
    for s in (-1, 1):
        for i in range(12):
            x = -3.5 + i * .64
            r = .30 + .12 * math.sin(i * 2.3 + s)
            ball('drip', o + V(x, s * 3.22, H - .30 - .22 * abs(math.sin(i * 1.7 + s))), r, icing, (1.05, .7, 1.7), seg=(9, 7), **k)
        for i in range(10):
            y = -2.9 + i * .645
            ball('drip', o + V(s * 3.62, y, top(y) - .62 - .24 * abs(math.sin(i * 1.9 + s))), .30, icing, (.6, 1.05, 1.8), seg=(9, 7), **k)
    for i in range(26):
        x, y = -3.0 + 6.0 * ((i * .7549) % 1), -2.5 + 5.0 * ((i * .5698 + .2) % 1)
        if math.hypot(x, y) < .8:
            continue
        a, c = i * 1.3, ('#4ad0ff', '#ffe04a', '#fff6f0', '#8ae05a', '#b06aff')[i % 5]
        d = V(math.cos(a) * .16, math.sin(a) * .16, 0)
        p = o + V(x, y, top(y) + .05)
        cyl('sprinkle', p - d, p + d, .075, surface('sprinkle' + c, c, rough=.3, wear=0, scratch=0, dirt=0), seg=8, bevel=.03, **k)
    ball('cherry', o + V(0, 0, top(0) + .52), .72, surface('cherry', '#e01226', rough=.08, edge=.3, edge_color='#ff9aa0', wear=0, tone=.1, scratch=0, dirt=0, shadow='#5a0010'), (1, 1, .92), seg=(20, 14), **k)
    tube('stalk', [o + V(0, 0, top(0) + 1.12), o + V(.08, .1, top(0) + 1.6), o + V(.1, .5, top(0) + 1.95)], .07, surface('stalk', '#4a9a2a', rough=.6, wear=0, scratch=0), corner=.3, sides=8, **k)
    disc = place(o + V(3.72, 0, H + .55))
    flat_shape('plate', [(math.cos(t) * .58, math.sin(t) * .58) for t in (math.tau * i / 26 for i in range(26))], disc, cream, 0, .14, bevel=.04, **k)
    flat_shape('heart', heart(.36), disc, trim_, .12, .24, bevel=.04, **k)


def build():
    tank()
    pirate()
    nightrider()
    cute()
