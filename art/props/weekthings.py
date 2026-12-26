"""Prizes for the events of the week, they cannot be bought. +x is the front."""
from garagekit import *
from ownthings1 import dockwood

PICTURE = 1536


def balloon():
    """Hot-air balloon that hangs on a rope over its basket."""
    o = spot('e_balloon')
    gores = 12
    cloth = surface('balloon_cloth', '#ff5a36', rough=.7, edge=.3, wear=0, scratch=0, dirt=.04, tone=.10, custom=lambda g, b: g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.math('ARCTAN2', g.sub(g.split(g.pos)[1], o.y), g.sub(g.split(g.pos)[0], o.x)), gores / 2 / math.tau)), .5), g.mix(g.mul(g.smooth(4.35, 4.40, g.split(g.pos)[2]), g.inv(g.smooth(4.75, 4.80, g.split(g.pos)[2]))), b, '#2a8fe6'), '#ffd23a'))
    k = dict(origin=o, axis=(0, 0, 1), node='e_balloon')
    lathe('bag', [(2.55, .50), (2.75, .72), (3.4, 1.35), (4.2, 1.80), (4.9, 1.86), (5.6, 1.55), (6.1, .95), (6.32, .35), (6.36, .0001), (6.28, .0001), (6.0, .8), (3.4, 1.28), (2.62, .46)], cloth, seg=gores * 3, squash=lambda t: 1 - .06 * abs(math.sin(gores / 2 * t)), sharp=70, **k)
    wood, rope_ = dockwood(), surface('rope', '#d8b478', rough=.95, edge=.5, wear=0, tone=.3, scratch=0)
    lathe('ring', [(2.45, .44), (2.45, .56), (2.62, .56), (2.62, .44)], wood, seg=24, sharp=30, **k)
    basket = surface('basket', '#b9793a', rough=.85, edge=.6, edge_color='#ffd9a0', wear=0, tone=.2, scratch=.2, dirt=.2, custom=lambda g, b: g.scale(b, g.add(.70, g.mul(g.abs(g.mul(g.math('SINE', g.mul(g.split(g.pos)[2], 26)), g.math('SINE', g.mul(g.add(g.split(g.pos)[0], g.split(g.pos)[1]), 18)))), .5))))
    box('basket', (1.15, 1.15, .85), o + V(0, 0, .95), basket, bevel=.10, seg=3, taper=(1.08, 1.08), node='e_balloon')
    for s in (-1, 1):
        box('rim', (1.35, .16, .16), o + V(0, s * .60, 1.40), wood, bevel=.05, node='e_balloon')
        box('rim', (.16, 1.35, .16), o + V(s * .60, 0, 1.40), wood, bevel=.05, node='e_balloon')
        for q in (-1, 1):
            cyl('cord', o + V(s * .56, q * .56, 1.4), o + V(s * .36, q * .36, 2.5), .03, rope_, seg=6, bevel=0, node='e_balloon')
    lathe('fire', [(1.75, .0001), (1.75, .16), (2.02, .18), (2.02, .0001)], steel('own_steel', '#6f6c7a', rust=.25, wear=.4), seg=14, sharp=30, **k)
    from ownthings1 import fire
    fire(o + V(0, 0, 2.02), 'e_balloon', .34)
    for i in range(4):
        a = math.tau * i / 4 + .6
        d = V(math.cos(a), math.sin(a), 0)
        tube('rope', [o + d * .55 + V(0, 0, .75), o + d * 1.35 + V(0, 0, .12)], .03, rope_, sides=5, node='e_balloon')
        cyl('peg', o + d * 1.35 - V(0, 0, .05), o + d * 1.45 + V(0, 0, .32), .06, wood, seg=7, node='e_balloon')
        ball('sack', o + d * .72 + V(0, 0, .95), .19, surface('sack', '#cbb48a', rough=.95, edge=.6, edge_color='#fff0d0', wear=0, tone=.2, scratch=.1, dirt=.25), (1, 1, 1.2), seg=(12, 8), node='e_balloon')


def ufo():
    """Flying saucer over its landing legs, light comes out below."""
    o = spot('e_ufo')
    silver, dark_ = steel('ufo_silver', '#b9c2da', rust=0, wear=.1, edge=.9, tone=.14), dark('ufo_dark', '#3a3a52', edge=.8, edge_color='#a8b0d8')
    k = dict(origin=o, axis=(0, 0, 1), node='e_ufo', seg=40)
    lathe('hull', [(1.55, .0001), (1.55, .75), (1.70, 1.25), (1.98, 2.0), (2.10, 2.08), (2.22, 2.0), (2.42, 1.35), (2.55, .95), (2.55, .0001)], silver, sharp=28, **k)
    lathe('belt', [(1.96, 2.02), (1.98, 2.14), (2.10, 2.18), (2.22, 2.14), (2.24, 2.02)], dark_, sharp=40, **k)
    lathe('dome', [(2.52, .96), (2.85, .90), (3.15, .66), (3.32, .32), (3.36, .0001)], surface('ufo_glass', '#59e0ff', rough=.08, edge=.5, edge_color='#ffffff', wear=0, scratch=0, dirt=0, tone=.34), sharp=80, **k)
    green = surface('alien', '#7ee04a', rough=.45, edge=.5, wear=0, scratch=0, dirt=0, tone=.14)
    ball('alien', o + V(0, 0, 3.42), .34, green, (1, 1.12, .95), seg=(16, 12), node='e_ufo')
    for s in (-1, 1):
        ball('eye', o + V(.27, s * .15, 3.46), .12, surface('alien_eye', '#1c1a2a', rough=.1, wear=0, scratch=0), (.6, .8, 1.2), seg=(10, 8), node='e_ufo')
        tube('feeler', [o + V(0, s * .14, 3.70), o + V(.02, s * .24, 3.95), o + V(.06, s * .30, 4.02)], .03, green, corner=.05, sides=6, node='e_ufo')
        ball('tip', o + V(.06, s * .30, 4.06), .07, green, seg=(8, 6), node='e_ufo')
    for i in range(12):
        a = math.tau * i / 12
        glow_ball(o + V(math.cos(a) * 2.17, math.sin(a) * 2.17, 2.10), .15, ('#ffe04a', '#ff5ab8', '#5affc8')[i % 3], 'e_ufo', rim=('#ff9a1c', '#d8208a', '#18b088')[i % 3])
    for i in range(3):
        a = math.tau * i / 3 + .5
        d = V(math.cos(a), math.sin(a), 0)
        tube('leg', [o + d * .85 + V(0, 0, 1.65), o + d * 1.55 + V(0, 0, .12)], .09, dark_, sides=8, node='e_ufo')
        lathe('foot', [(0, .0001), (0, .36), (.12, .32), (.14, .0001)], silver, origin=o + d * 1.58, axis=(0, 0, 1), seg=16, sharp=30, node='e_ufo')
    n = 24
    ring_ = lambda r, z: [o + V(math.cos(math.tau * i / n) * r, math.sin(math.tau * i / n) * r, z) for i in range(n)]
    kit._glow('beam', ring_(.66, 1.53) + ring_(.30, 1.52), [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)] + [tuple(range(n, 2 * n))], ['#4affc0'] * n + ['#e8fff4'] * n, node='e_ufo')


def dino():
    """Skeleton of a small dinosaur on a museum stand; it looks along +x."""
    o = spot('e_dino')
    bone, wood = surface('bone', '#f0e4c4', rough=.7, edge=.7, edge_color='#fffbe8', wear=0, tone=.22, scratch=.2, dirt=.2, dirt_color='#a8885a'), dockwood()
    k = dict(node='e_dino')
    box('stand', (4.4, 1.9, .34), o + V(0, 0, .17), wood, bevel=.06, **k)
    box('plate', (.06, .9, .22), o + V(2.22, 0, .18), gold('sign_gold', '#e8b03a'), bevel=.02, **k)
    spine = [o + V(x, 0, z) for x, z in ((-2.3, 1.7), (-1.7, 1.75), (-1.1, 1.95), (-.5, 2.15), (.1, 2.35), (.6, 2.65), (.95, 3.05), (1.2, 3.4))]
    tube('spine', spine, .10, bone, corner=.25, sides=8, radii=None, **k)
    for i in range(15):
        t = i / 14 * (len(spine) - 1)
        j = min(int(t), len(spine) - 2)
        p = spine[j].lerp(spine[j + 1], t - j)
        ball('joint', p, .13 + .05 * math.sin(i / 14 * math.pi), bone, seg=(10, 8), **k)
        hull('fin', [p + V(-.05, -.03, .08), p + V(.05, -.03, .08), p + V(-.05, .03, .08), p + V(.05, .03, .08), p + V(-.05, 0, .34 + .10 * math.sin(i / 14 * math.pi))], bone, bevel=.01, **k)
    for i in range(5):
        x = -.62 + i * .26
        z = 2.12 + i * .10
        for s in (-1, 1):
            tube('rib', [o + V(x, s * .06, z), o + V(x + .02, s * .46, z - .16), o + V(x + .06, s * .50, z - .52), o + V(x + .12, s * .20, z - .82)], .05, bone, corner=.16, sides=6, **k)
    for s in (-1, 1):
        tube('leg', [o + V(-.7, s * .22, 1.95), o + V(-.25, s * .46, 1.30), o + V(-.72, s * .46, .82), o + V(-.48, s * .46, .42)], .10, bone, corner=.05, sides=8, **k)
        ball('knee', o + V(-.25, s * .46, 1.30), .16, bone, seg=(10, 8), **k)
        ball('heel', o + V(-.72, s * .46, .82), .13, bone, seg=(10, 8), **k)
        for dy in (-.14, 0, .14):
            spike('toe', o + V(-.5, s * .46 + dy * .6, .44), o + V(-.05, s * .46 + dy * 1.6, .36), .07, bone, sides=6, **k)
        tube('arm', [o + V(.55, s * .22, 2.45), o + V(.72, s * .34, 2.05), o + V(1.0, s * .30, 2.05)], .05, bone, corner=.04, sides=6, **k)
    skull = o + V(1.55, 0, 3.55)
    hull('skull', [skull + V(*p) for p in ((-.45, -.24, -.10), (-.45, .24, -.10), (-.40, -.26, .30), (-.40, .26, .30), (.10, -.24, .32), (.10, .24, .32), (.85, -.15, .10), (.85, .15, .10), (.88, -.14, -.10), (.88, .14, -.10))], bone, bevel=.07, **k)
    hull('jaw', [skull + V(*p) for p in ((-.38, -.20, -.22), (-.38, .20, -.22), (-.30, -.20, -.38), (-.30, .20, -.38), (.72, -.13, -.50), (.72, .13, -.50), (.70, -.12, -.62), (.70, .12, -.62))], bone, bevel=.05, **k)
    for i in range(6):
        for s in (-1, 1):
            x = .12 + i * .125
            spike('tooth', skull + V(x, s * (.21 - i * .012), -.08), skull + V(x + .01, s * (.20 - i * .012), -.26), .045, surface('tooth', '#ffffff', rough=.3, wear=0, scratch=0), sides=5, **k)
    for s in (-1, 1):
        ball('eye', skull + V(-.05, s * .25, .12), .10, dark('hole', '#2a2026'), (1, .5, 1), seg=(10, 8), **k)
    cyl('pole', o + V(.1, 0, .3), o + V(.1, 0, 2.3), .05, steel('own_steel', '#6f6c7a', rust=.1, wear=.3), seg=8, **k)


def duck():
    """A giant bath duck in a tub of foam."""
    o = spot('e_duck')
    yellow, orange_, tub, foam = surface('duck', '#ffc81c', rough=.25, edge=.5, edge_color='#fff6b0', wear=0, tone=.12, scratch=.05, dirt=0), surface('beak', '#ff7a1c', rough=.3, edge=.5, wear=0, tone=.12), surface('tub', '#f4f6fb', rough=.25, edge=.6, wear=.08, tone=.10, scratch=.15, dirt=.08), surface('foam', '#eaf6ff', rough=.6, edge=.3, wear=0, scratch=0, dirt=0, tone=.10)
    k = dict(node='e_duck')
    lathe('tub', [(.18, .0001), (.18, 1.25), (.40, 1.52), (1.05, 1.68), (1.16, 1.80), (1.24, 1.72), (1.16, 1.60), (.95, 1.55), (.95, .0001)], tub, origin=o, axis=(0, 0, 1), seg=36, sharp=50, **k)
    for i in range(4):
        a = math.tau * i / 4 + math.pi / 4
        ball('foot', o + V(math.cos(a) * 1.36, math.sin(a) * 1.36, .17), .24, gold('tub_gold', '#e8b03a'), (1, 1, .9), seg=(12, 9), **k)
    lathe('water', [(1.0, .0001), (1.0, 1.55)], surface('tub_water', '#5cc4f4', rough=.08, wear=0, scratch=0, dirt=0, tone=.2), origin=o, axis=(0, 0, 1), seg=30, **k)
    for i in range(16):
        a = math.tau * i / 16 + .2 * math.sin(i * 3)
        r = 1.28 + .16 * math.sin(i * 2.3)
        ball('foam', o + V(math.cos(a) * r, math.sin(a) * r, 1.10 + .06 * math.sin(i)), .26 + .08 * math.sin(i * 1.7), foam, seg=(12, 9), **k)
    c = o + V(-.10, 0, 1.55)
    ball('body', c, .95, yellow, (1.12, .92, .78), seg=(26, 16), **k)
    hull('tail', [c + V(*p) for p in ((-.75, -.28, .1), (-.75, .28, .1), (-.85, -.2, .45), (-.85, .2, .45), (-1.28, 0, .80), (-1.20, 0, .62))], yellow, bevel=.10, seg=3, **k)
    ball('head', c + V(.48, 0, 1.08), .62, yellow, seg=(24, 16), **k)
    for s in (-1, 1):
        ball('wing', c + V(-.10, s * .84, .16), .46, yellow, (1.25, .34, .72), rot=(0, 14, 0), seg=(16, 10), **k)
        ball('eye', c + V(.96, s * .26, 1.24), .12, dark('eye', '#1c1820'), seg=(12, 9), **k)
        ball('spark', c + V(1.05, s * .24, 1.29), .04, surface('spark', '#ffffff', wear=0, scratch=0), seg=(8, 6), **k)
    ball('beak', c + V(1.10, 0, 1.02), .27, orange_, (1.1, 1.25, .36), seg=(16, 10), **k)
    ball('beak', c + V(1.04, 0, .92), .22, orange_, (1.0, 1.15, .30), seg=(16, 10), **k)


def robot():
    """An old tin robot, 4 high, one hand waves."""
    o = spot('e_robot')
    blue, red, silver, dark_ = surface('robot_blue', '#2f8ad8', rough=.35, metal=.25, edge=.9, edge_color='#c8ecff', wear=.3, tone=.16, scratch=.4, dirt=.2), surface('robot_red', '#e2352a', rough=.35, edge=.8, edge_color='#ffc0b0', wear=.2, tone=.14, scratch=.3, dirt=.15), steel('robot_silver', '#c0c6d4', rust=.06, wear=.2), dark('robot_dark', '#33323e', edge=.8, edge_color='#a0a0b8')
    k = dict(node='e_robot')
    for s in (-1, 1):
        box('shoe', (1.0, .72, .42), o + V(.10, s * .48, .21), red, bevel=.12, seg=3, **k)
        for i in range(3):
            ring('knee', o + V(0, s * .48, .56 + i * .20), (0, 0, 1), .19, .09, silver, seg=16, sides=8, **k)
    box('body', (1.15, 1.65, 1.35), o + V(0, 0, 1.80), blue, bevel=.16, seg=3, taper=(1.0, 1.06), **k)
    box('panel', (.08, 1.05, .72), o + V(.60, 0, 1.90), silver, bevel=.05, **k)
    n = 20
    c = o + V(.66, -.22, 1.98)
    kit._glow('dial', [c + V(0, math.cos(math.tau * i / n) * .20, math.sin(math.tau * i / n) * .20) for i in range(n)] + [c + V(.02, 0, 0)], [(i, (i + 1) % n, n) for i in range(n)], ['#ffb020'] * n + ['#fff4c0'], node='e_robot')
    for i, col in enumerate(('#ff4a3a', '#ffe04a', '#5aff7a')):
        glow_ball(o + V(.66, .12 + i * .15, 2.05), .055, col, 'e_robot', rim=col)
        box('button', (.05, .11, .11), o + V(.65, .12 + i * .15, 1.80), red, bevel=.02, **k)
    lathe('neck', [(2.45, .30), (2.62, .30)], silver, origin=o, axis=(0, 0, 1), seg=18, **k)
    box('head', (1.0, 1.25, .92), o + V(.02, 0, 3.08), blue, bevel=.14, seg=3, **k)
    for s in (-1, 1):
        cyl('socket', o + V(.48, s * .29, 3.18), o + V(.62, s * .29, 3.18), .23, silver, seg=20, bevel=.03, **k)
        glow_ball(o + V(.62, s * .29, 3.18), .15, '#fff6b0', 'e_robot', rim='#ffb01c')
        cyl('ear', o + V(0, s * .62, 3.08), o + V(0, s * .84, 3.08), .20, red, seg=16, bevel=.04, **k)
    for i in range(5):
        box('tooth', (.05, .13, .16), o + V(.54, -.30 + i * .15, 2.82), silver if i % 2 else dark_, bevel=.015, **k)
    cyl('aerial', o + V(0, 0, 3.5), o + V(0, 0, 3.95), .04, silver, seg=8, **k)
    glow_ball(o + V(0, 0, 4.03), .12, '#ff6a5a', 'e_robot', rim='#c01810')
    for s, pts in ((-1, [(0, -.86, 2.25), (.10, -1.20, 1.95), (.25, -1.22, 1.45)]), (1, [(0, .86, 2.25), (.05, 1.28, 2.45), (.10, 1.40, 3.05)])):
        cyl('shoulder', o + V(0, s * .80, 2.25), o + V(0, s * 1.0, 2.25), .24, red, seg=16, bevel=.04, **k)
        tube('arm', [o + V(*p) for p in pts], .13, silver, corner=.16, sides=10, **k)
        h = o + V(*pts[-1])
        up = -1 if s < 0 else 1
        cyl('wrist', h, h + V(0, 0, up * .16), .19, red, seg=14, bevel=.03, **k)
        for y in (-1, 1):
            hull('claw', [h + V(x, y * a, up * b) for x in (-.09, .09) for a, b in ((.08, .14), (.24, .26), (.24, .46), (.12, .58), (.10, .42), (.14, .30))], silver, bevel=.03, **k)


def arcade():
    """A machine from a game hall, 3 high."""
    o = spot('e_arcade')
    side = surface('arcade_side', '#7a2fd8', rough=.4, edge=.8, edge_color='#dcb8ff', wear=.12, tone=.16, scratch=.25, dirt=.1, custom=lambda g, b: g.mix(g.mul(g.math('GREATER_THAN', g.math('FRACT', g.mul(g.add(g.split(g.pos)[2], g.mul(g.split(g.pos)[0], .7)), .62)), .72), 1), b, '#ffb81c'))
    dark_, red = dark('arcade_dark', '#2c2836', edge=.8, edge_color='#a090c8'), surface('robot_red', '#e2352a', rough=.35, edge=.8, edge_color='#ffc0b0', wear=.2, tone=.14)
    k = dict(node='e_arcade')
    prof = [(-.75, 0), (.55, 0), (.55, 1.05), (.98, 1.22), (.98, 1.38), (.42, 1.52), (.16, 2.42), (.60, 2.55), (.60, 3.05), (-.75, 3.05)]
    for s in (-1, 1):
        flat_ = [[o + V(x, y, z) for x, z in prof] for y in (s * .80, s * .92)]
        loft('side', flat_ if s > 0 else flat_[::-1], side, bevel=.03, sharp=20, **k)
    box('back', (1.0, 1.62, 3.0), o + V(-.26, 0, 1.5), dark_, bevel=.03, **k)
    box('front', (1.2, 1.62, 1.05), o + V(-.06, 0, .53), dark_, bevel=.03, **k)
    hull('desk', [o + V(x, y, z) for y in (-.81, .81) for x, z in ((.50, 1.0), (.92, 1.20), (.92, 1.34), (.40, 1.48), (.2, 1.1))], red, bevel=.03, **k)
    a, b = V(.42, 0, 1.58), V(.20, 0, 2.38)
    lamp('screen', [o + a + V(0, -.68, 0), o + a + V(0, .68, 0), o + b + V(0, .68, 0), o + b + V(0, -.68, 0)], '#58e0ff', '#1c4ad8', out=(.96, 0, .26), inset=.70, node='e_arcade')
    out = V(.96, 0, .26) * .03
    at = lambda u, v: o + a.lerp(b, v) + V(0, u, 0) + out
    for u, v, c in ((-.45, .78, '#ff5ab8'), (-.15, .78, '#ff5ab8'), (.15, .78, '#ff5ab8'), (.45, .78, '#ff5ab8'), (-.30, .58, '#ffe04a'), (0, .58, '#ffe04a'), (.30, .58, '#ffe04a'), (.05, .14, '#7dff5a')):
        kit._glow('pixel', [at(u - .07, v - .06), at(u + .07, v - .06), at(u + .07, v + .06), at(u - .07, v + .06)], [(0, 1, 2, 3)], [c] * 4, node='e_arcade')
    lamp('sign', [o + V(.61, y, z) for y, z in ((-.78, 2.60), (.78, 2.60), (.78, 3.0), (-.78, 3.0))], '#fff6c0', '#ffb01c', out=(1, 0, 0), inset=.8, node='e_arcade')
    pts = [(math.cos(math.pi / 2 + math.pi * i / 5) * (.17 if i % 2 == 0 else .08), math.sin(math.pi / 2 + math.pi * i / 5) * (.17 if i % 2 == 0 else .08)) for i in range(10)]
    for y in (-.48, 0, .48):
        flat_shape('star', pts, place(o + V(.62, y, 2.80)), red, 0, .05, bevel=.01, **k)
    p = o + V(.68, -.42, 1.36)
    cyl('stick', p, p + V(.05, 0, .26), .035, steel('own_steel2', '#c8ccd8', rust=.05, wear=.1), seg=8, **k)
    ball('knob', p + V(.05, 0, .32), .10, red, seg=(14, 10), **k)
    for i, c in enumerate(('#ffe04a', '#5aff7a', '#58c8ff')):
        glow_ball(o + V(.70 + .04 * (i % 2), .10 + i * .22, 1.37), .08, c, 'e_arcade', rim=c)
    for y in (-.25, .25):
        box('slot', (.05, .26, .34), o + V(.56, y, .62), steel('own_steel', '#6f6c7a', rust=.1, wear=.3), bevel=.03, **k)
        lamp('coin', [o + V(.60, y + dy, .62 + dz) for dy, dz in ((-.03, -.08), (.03, -.08), (.03, .08), (-.03, .08))], '#ffb0a0', '#ff3a2a', out=(1, 0, 0), node='e_arcade')


def build():
    for make in (balloon, ufo, dino, duck, robot, arcade):
        make()
