"""Winter things that only one car has: a rink and a snowflake of neon for Nightrider, a pink igloo and a fountain of cocoa for Cute."""
from snowkit import *
from wintergarden import blocks, entrance

PICTURE, SHARP = 2560, True


def night_dark():
    return dark('night_dark', '#3a3452', edge=1.0, edge_color='#a99cf0', wear=.08, scratch=.4, wheel=True)


def rink():
    """A square rink with glowing rails."""
    n = 'i_rink'
    o, k = spot(n), dict(node=n)
    iron, ice = night_dark(), clear('rink_ice', '#6cc0fa')
    box('ice', (4.9, 4.9, .16), o + V(0, 0, .10), ice, bevel=.02, **k)
    for q in range(4):
        m = place(o, (0, 0, q * 90))
        rot = (0, 0, q * 90)
        if q == 0:  # the way in, half of this side is open
            sides = ((-1.62, 1.55), (1.62, 1.55))
        else:
            sides = ((0, 4.7),)
        for y, long in sides:
            box('board', (.22, long, .62), m @ V(2.48, y, .34), iron, rot=rot, bevel=.05, **k)
            glow_rod('rail', m @ V(2.48, y - long / 2 + .05, .84), m @ V(2.48, y + long / 2 - .05, .84), .075, ('#c85cff', '#f0b8ff'), node=n)
            for i in range(max(1, round(long / 1.15))):
                yy = y - long / 2 + long * (i + .5) / max(1, round(long / 1.15))
                glow_rod('tube', m @ V(2.62, yy - .30, .36), m @ V(2.62, yy + .30, .36), .045, ('#4fd8ff', '#c8f6ff'), node=n)
            pillow(o, tuple(m @ V(2.60, y - long / 2 + .1, .66) - o), tuple(m @ V(2.60, y + long / 2 - .1, .66) - o), .16, n, seed=q + int(y))
        c = m @ V(2.48, 2.48, 0)
        box('post', (.46, .46, 1.28), c + V(0, 0, .64), iron, rot=rot, bevel=.06, **k)
        for a in range(4):
            p = place(c, (0, 0, a * 90 + q * 90))
            glow_rod('mark', p @ V(.235, 0, .35), p @ V(.235, 0, 1.0), .05, ('#c85cff', '#f0b8ff'), node=n)
        cap('hat', c + V(0, 0, 1.25), .34, .26, n, seg=13, seed=q)
    ringed(o, 2.72, 2.72, n, 6, .01, 1)
    for i in range(20):
        a = i / 20 * 4
        q, t = int(a), (a % 1 - .5) * 5.2
        if q == 0 and abs(t) < .9:
            continue
        p = place((0, 0, 0), (0, 0, q * 90)) @ V(2.74, t, 0)
        drifts(o, ((p.x, p.y, .26 + .10 * math.sin(i * 2.7)),), n, i)


def flake():
    """A tall snowflake of light on a pedestal of ice."""
    n = 'i_flake'
    o, k = spot(n), dict(node=n)
    iron, ice = night_dark(), clear()
    lathe('foot', [(0, .0001), (0, 1.0), (.22, .98), (.30, .78), (1.25, .56), (1.32, .70), (1.55, .70), (1.62, .0001)], iron, origin=o, axis=(0, 0, 1), seg=6, sharp=20, **k)
    for i in range(6):
        a = math.tau * (i + .5) / 6
        d = V(math.cos(a), math.sin(a), 0)
        glow_rod('line', o + d * .74 + V(0, 0, .42), o + d * .56 + V(0, 0, 1.16), .05, ('#4fd8ff', '#d8faff'), node=n)
        crystal(o, tuple(V(math.cos(a + .5) * .96, math.sin(a + .5) * .96, 0)), .42 + .16 * (i % 2), .13, n, (math.cos(a + .5) * .12, math.sin(a + .5) * .12), ice)
    cap('hat', o + V(0, 0, 1.56), .60, .16, n, seg=16)
    c = o + V(0, 0, 3.05)
    for i in range(6):
        a = math.tau * i / 6 + math.pi / 6
        d = V(0, math.cos(a), math.sin(a))
        s = V(0, -math.sin(a), math.cos(a))
        glow_rod('ray', c, c + d * 1.22, .075, ('#2fc0ff', '#a4ecff'), node=n)
        for t, w in ((.55, .40), (.88, .28)):
            for e in (-1, 1):
                glow_rod('twig', c + d * 1.22 * t, c + d * (1.22 * t + w * .62) + s * e * w * .70, .06, ('#2fc0ff', '#a4ecff'), node=n)
    ringed(o, 1.05, 1.05, n, 10, .30, 4)


def pink_igloo():
    n = 'i_igloo'
    o, k = spot(n), dict(node=n)
    pinks = pastel('igloo_pink', '#ff9ccb'), pastel('igloo_rose', '#ff6fb0')
    blocks(o, n, 2.05, pinks[0], seed=5, high=2.1)
    entrance(o, n, pinks[1], 1.6, 2.55, hole='#7a2f7a')
    lathe('icing', [(.0, .0001), (.02, 1.32), (.10, 1.36), (.34, 1.05), (.56, .52), (.62, .0001)], snow(), origin=o + V(0, 0, 1.64), axis=(0, 0, 1), seg=30, squash=lambda t: 1 + .10 * math.sin(7 * t) + .05 * math.sin(4 * t + 1), sharp=80, **k)
    from bodywork import heart
    m = frame(o + V(1.72, 0, 1.50), V(.86, 0, .55).normalized())
    flat_shape('heart', [(y * 1.0, z * 1.0) for y, z in heart(.42)], m, pastel('igloo_white', '#fff4f8'), 0, .10, bevel=.03, **k)
    flat_shape('heart', [(y, z) for y, z in heart(.28)], m, pinks[1], .08, .18, bevel=.03, **k)
    glass_ = surface('igloo_glass', '#ffd870', rough=.2, edge=.3, wear=0, scratch=0, dirt=0, tone=.1)
    for s in (-1, 1):
        w = frame(o + V(.35, s * 1.86, .78), V(.10, s, .32).normalized())
        lamp('window', [w @ V(.10, y, z) for y, z in ((-.30, -.24), (.30, -.24), (.30, .24), (-.30, .24))], '#fff2b8', '#ffc24a', out=w.to_3x3() @ V(1, 0, 0), inset=.6, **k)
        flat_shape('frame', [(-.40, -.34), (.40, -.34), (.40, .34), (-.40, .34)], w, pinks[1], -.04, .15, bevel=.03, hole=.70, **k)
        for t in ((0, .62, .07), (1, .07, .50)):
            box('bar', (.05, t[1], t[2]) if not t[0] else (.05, .07, .50), w @ V(.13, 0, 0), pinks[1], rot=tuple(math.degrees(e) for e in w.to_euler()), bevel=.015, **k)
        lolly(o + V(2.35, s * 1.28, 0), n, s)
    ringed(o, 2.12, 2.12, n, 13, .42, 7, gap=(328, 392))


def lolly(p, n, s):
    """A cane of sugar in the snow."""
    way = [p, p + V(0, 0, 1.15), p + V(0, 0, 1.42), p + V(.06, s * .16, 1.60), p + V(.08, s * .36, 1.56), p + V(.08, s * .46, 1.38)]
    tube('cane', way, .085, stripes('cane_stripes', '#ff5fa8', long=.34, lean=.8), corner=.12, sides=10, node=n)
    cap('drift', p + V(0, 0, -.04), .30, .16, n, seg=11)


def cocoa():
    """Chocolate runs over three bowls into a barrel, marshmallows swim in it."""
    n = 'i_cocoa'
    o, k = spot(n), dict(node=n)
    wood, iron, cream_ = dockwood(), grey_iron(), surface('marsh', '#fff6ee', rough=.7, edge=.5, wear=0, scratch=0, dirt=0, tone=.08, shade=.6, shadow='#d8a0b0')
    choc = surface('choc', '#7a3d1e', rough=.18, edge=.8, edge_color='#e0a070', wear=0, scratch=0, dirt=0, tone=.16, wheel=True)
    count = 18
    for i in range(count):
        a, w = math.tau * i / count, math.tau / count * .49
        hull('stave', [o + V(math.cos(a + s * w) * r, math.sin(a + s * w) * r, z) for s in (-1, 1) for r, z in ((1.62, 0), (1.46, 0), (1.72, .92), (1.56, .92))], wood, bevel=.03, seg=1, detail=.9, **k)
    for z, r in ((.20, 1.665), (.72, 1.735)):
        ring('hoop', o + V(0, 0, z), (0, 0, 1), r, .055, iron, seg=34, sides=6, **k)
    k2 = dict(origin=o, axis=(0, 0, 1), node=n, sharp=40)
    lathe('choc', [(.60, .0001), (.60, 1.60), (.80, 1.60), (.80, .0001)], choc, seg=34, **k2)
    for z, r, h in ((.80, .98, .72), (1.50, .70, .60), (2.08, .44, .50)):
        lathe('bowl', [(z, .0001), (z, r * .34), (z + h * .42, r * .36), (z + h * .52, r * .86), (z + h * .42, r * 1.02), (z + h * .62, r * 1.10), (z + h * .84, r * 1.04), (z + h * .90, r * .80), (z + h * .92, .0001)], choc, seg=26, squash=lambda t: 1 + .03 * math.sin(6 * t), **k2)
        for i in range(9):
            a = math.tau * i / 9 + z
            p = o + V(math.cos(a) * r * 1.02, math.sin(a) * r * 1.02, z + h * .52)
            cyl('drip', p, p - V(0, 0, h * (.34 + .16 * math.sin(i * 2.3))), .075 * (r + .3), choc, r2=.05, seg=8, bevel=0, **k)
    ball('top', o + V(0, 0, 2.66), .24, choc, (1, 1, .9), seg=(14, 10), **k)
    for i in range(9):
        a = math.tau * i / 9 + .3
        p, d = o + V(math.cos(a) * 1.32, math.sin(a) * 1.32, .86), V(math.sin(i * 2.1), math.cos(i * 1.3), .7).normalized()
        cyl('marsh', p - d * .13, p + d * .13, .17, cream_, seg=14, bevel=.06, **k)
    for s in (-1, 1):
        lolly(o + V(.3, s * 1.98, 0), n, s)
    ringed(o, 1.66, 1.66, n, 14, .32, 5)


def grey_iron():
    return steel('cocoa_iron', '#77748a', rust=.2, wear=.3, edge=.95, wheel=True)


def build():
    for make in (rink, flake, pink_igloo, cocoa):
        make()
