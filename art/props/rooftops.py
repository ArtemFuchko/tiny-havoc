"""The weapon of every car, two metres large, for the roof of its garage. Won with hits, never sold. Its origin is where its stand meets the roof."""
from festive import glow_ball
from ironkit import *
from ownthings1 import fire

PICTURE, SHARP = 2048, True
HEART = [(0, -1.35), (.45, -.95), (.85, -.55), (1.18, -.15), (1.36, .22), (1.36, .60), (1.22, .92), (.96, 1.12), (.66, 1.18), (.40, 1.08), (.18, .92), (0, .62), (-.18, .92), (-.40, 1.08), (-.66, 1.18), (-.96, 1.12), (-1.22, .92), (-1.36, .60), (-1.36, .22), (-1.18, -.15), (-.85, -.55), (-.45, -.95)]


def plain(name, color, **kw):
    return surface(name, color, **{**dict(rough=.35, edge=.9, edge_color='#ffffff', wear=.14, wear_color='#b9b2ba', tone=.14, scratch=.35, dirt=.12, wheel=True, ink=.06), **kw})


def stand(car, mat, turn=-40, bolts_=True):
    """A square platform on four legs that reach into the roof. Returns the matrix of everything above it; turned by -40 degrees +x looks at the camera of the town."""
    node = 'top_' + car
    o = spot(node)
    m = place(o, (0, 0, turn))
    k = dict(node=node)
    for x in (-1, 1):
        for y in (-1, 1):
            p = o + V(x * .66, y * .66, 0)
            box('leg', (.24, .24, .95), p + V(0, 0, -.18), mat, bevel=.03, detail=.8, **k)
    box('deck', (1.72, 1.72, .20), o + V(0, 0, .36), mat, bevel=.05, **k)
    if bolts_:
        bolts('bolt', [(o + V(x * .70, y * .70, .46), (0, 0, 1)) for x in (1, -1) for y in (-1, 1)], .075, bolt_mat(), detail=1.4, **k)
    return m @ Matrix.Translation(V(0, 0, .46)), k


def tank():
    m, k = stand('tank', hazard())
    ball_, tip = iron('mace', '#4e4854', .62, 9, edge_color='#b9aab0'), surface('mace_tip', '#cfccd8', rough=.35, metal=.6, edge=.9, wear=.2, tone=.14, scratch=.4, dirt=.1, wheel=True, ink=.05)
    c = m @ V(0, 0, 1.12)
    lathe('cup', [(-.02, .62), (.16, .70), (.34, .66), (.34, .50)], iron('cup', '#8d8a98', .3, 5), origin=m @ V(0, 0, 0), axis=(0, 0, 1), seg=20, sharp=30, **k)
    ball('ball', c, .86, ball_, seg=(26, 18), **k)
    ways = []
    for i in range(22):
        z, a = 1 - 2 * (i + .5) / 22, i * 2.39996
        d = V(math.cos(a) * math.sqrt(1 - z * z), math.sin(a) * math.sqrt(1 - z * z), z)
        if d.z > -.72:
            ways.append(d)
    first = ways[4]
    base = frame(c + first * .84, first)
    spin = [frame(c + d * .84, d) @ base.inverted() for d in ways if d is not first]
    lathe('spike', [(-.02, .20), (.07, .19), (.09, .14), (.50, .0001)], tip, origin=c + first * .84, axis=first, seg=9, sharp=30, copies=spin, detail=1.5, **k)
    chain('chain', [c + (m.to_3x3() @ V(.1, .5, .72)).normalized() * .9, m @ V(.1, 1.02, .75), m @ V(.62, 1.0, .06), m @ V(.86, .35, .06)], .24, .055, iron('links', '#a09dab', .2, 13), **k)


def pirate():
    wood = timber('deck_wood', '#93562c')
    m, k = stand('pirate', wood, -8)
    metal, gild = iron('gun', '#45424f', .25, 6, edge_color='#a9a6ba'), plain('gild', '#e8a838', edge_color='#fff0b0', metal=.4)
    d = (m.to_3x3() @ V(.86, 0, .50)).normalized()
    o = m @ V(-.12, 0, .86)
    lathe('barrel', [(-.95, .0001), (-.92, .24), (-.78, .38), (-.62, .44), (.72, .32), (.80, .42), (1.00, .42), (1.03, .27), (.70, .235), (.70, .0001)], metal, origin=o, axis=d, seg=28, sharp=40, detail=1.2, **k)
    for a, r in ((-.55, .45), (.02, .405), (.90, .43)):
        lathe('band', [(a - .07, r - .05), (a - .06, r + .03), (a + .06, r + .03), (a + .07, r - .05)], gild, origin=o, axis=d, seg=28, **k)
    ball('knob', o - d * 1.02, .16, gild, seg=(14, 10), **k)
    for s in (-1, 1):
        a = m @ V(-.10, s * .50, .42)
        side = (m.to_3x3() @ V(0, s, 0)).normalized()
        lathe('wheel', [(-.07, .0001), (-.09, .36), (-.06, .43), (.07, .43), (.10, .36), (.06, .30), (.06, .0001)], wood, origin=a, axis=side, seg=20, sharp=30, **k)
        lathe('hub', [(.05, .14), (.15, .11), (.17, .0001)], gild, origin=a, axis=side, seg=12, **k)
        hull('cheek', [m @ V(x, s * y, z) for y in (.26, .40) for x, z in ((-.62, .12), (.55, .12), (.40, .84), (-.50, .70))], wood, bevel=.04, **k)
    for at in ((.62, -.62, .20), (.30, -.72, .20), (.48, -.66, .50)):
        ball('shot', m @ V(*at), .20, metal, seg=(16, 10), **k)


def nightrider():
    dark_ = plain('night', '#2d2a3a', edge_color='#a48cff')
    m, k = stand('nightrider', dark_)
    violet = plain('coil', '#8a3df0', edge_color='#e4c8ff')
    lathe('body', [(0, .74), (.16, .74), (.24, .58), (.70, .40), (1.10, .34), (1.18, .46), (1.30, .46), (1.34, .0001)], dark_, origin=m @ V(0, 0, 0), axis=(0, 0, 1), seg=22, sharp=30, **k)
    for z, r in ((.40, .60), (.64, .52), (.88, .46)):
        ring('coil', m @ V(0, 0, z), (0, 0, 1), r, .075, violet, seg=26, sides=8, **k)
    glow_ball(m @ V(0, 0, 1.78), .46, '#8ff4ff', k['node'], rim='#2fc4ff', n=16, rows=9)
    zap = [(-.10, .62), (.26, .62), (.07, .12), (.32, .12), (-.20, -.72), (-.04, -.08), (-.30, -.08)]
    for y, z, lean in ((-.72, 1.66, 24), (.72, 1.66, -24), (0, 2.52, 90)):
        f = m @ place((.05, y, z), (lean, 0, 0), .82)
        n = len(zap)
        v = [f @ V(q, y * .8, z * .8) for q in (-.05, .05) for y, z in zap]
        kit._glow('zap', v, [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))] + [(j, (j + 1) % n, (j + 1) % n + n, j + n) for j in range(n)], ['#d79bff'] * (2 * n), **k)


def cute():
    white = plain('wing', '#fff4fa', edge_color='#ffffff')
    m, k = stand('cute', white, bolts_=False)
    pink = plain('heart', '#ff4f9e', edge_color='#ffc4e0', rough=.15, wear=.05)
    face = m @ place((0, 0, 1.14), (0, 0, 0))
    puff = [(1 - (1 - math.cos(a)) * .92, math.sin(a)) for a in (math.radians(d) for d in (0, 16, 32, 48, 64, 78, 87))]
    size = .80
    rings = [[face @ V((h * .44) * side, y * q * size, (z * q) * size) for y, z in HEART] for q, h, side in [(q, h, -1) for q, h in reversed(puff)] + [(q, h, 1) for q, h in puff[1:]]]
    loft('heart', rings, pink, sharp=80, detail=1.1, **k)
    ball('shine', face @ V(.40, -.50, .48), .15, surface('shine', '#ffe4f0', rough=.1, wear=0, scratch=0, dirt=0, tone=.02, shade=0), (.5, 1.3, .8), seg=(12, 8), **k)
    wing = [(.80, .05), (1.10, -.10), (1.45, .10), (1.72, .52), (1.80, 1.02), (1.42, .92), (1.38, .70), (1.12, .72), (1.08, .50), (.84, .50)]
    for s in (-1, 1):
        flat_shape('wing', [(s * y, z) for y, z in wing][::s], face, white, -.18, .06, bevel=.05, **k)


def drifter():
    m, k = stand('drifter', plain('teal', '#1fb8b0', edge_color='#d0fffa'))
    look = (m.to_3x3() @ V(1, .10, .10)).normalized()
    tread_tyre(m @ V(-.24, 0, .98), k['node'], r=.92, h=.62, rim='#e9e7ef', axis=look, detail=.8)
    for s in (-1, 1):
        box('chock', (.62, .26, .30), m @ V(0, s * .72, .13), hazard(), rot=(0, 0, -40), bevel=.04, **k)
    for y, z, size in ((-.62, 1.52, .55), (0, 1.80, .82), (.62, 1.52, .55)):
        fire(m @ V(-.05, y, z), k['node'], size)


def speedster():
    grey = plain('stand', '#4a4754', edge_color='#c8c4d4')
    m, k = stand('speedster', grey, -14)
    red, white = plain('red', '#e0261e', edge_color='#ffc4b8'), plain('white', '#fff6ee')
    d = (m.to_3x3() @ V(1, 0, .16)).normalized()
    o = m @ V(-.05, 0, 1.02)
    lathe('shell', [(-1.15, .30), (-1.18, .40), (-1.05, .46), (-.40, .66), (.45, .74), (.72, .72), (.84, .64), (.80, .54), (.30, .50), (.28, .0001)], red, origin=o, axis=d, seg=30, sharp=40, detail=1.2, **k)
    for a, r in ((-.34, .675), (.30, .735)):
        lathe('band', [(a - .09, r - .05), (a - .08, r + .025), (a + .08, r + .025), (a + .09, r - .05)], white, origin=o, axis=d, seg=30, **k)
    f = frame(o + d * .50, d)
    blade = [f @ V(x, y, z) for x, y, z in ((-.06, -.07, .16), (.08, .07, .16), (-.09, -.02, .50), (.05, .22, .50), (-.04, -.09, .16), (.06, .05, .16))]
    hull('blade', blade, steel('fan', '#cfccd8', rust=0, ink=.04), bevel=.006, seg=1, copies=[f @ Matrix.Rotation(math.tau * i / 11, 4, 'X') @ f.inverted() for i in range(1, 11)], detail=1.3, **k)
    glow_ball(o + d * .58, .19, '#fff2b0', k['node'], rim='#ff8a10', n=12, rows=7)
    glow_ball(o - d * 1.02, .30, '#ffd04a', k['node'], rim='#ff6a10', n=12, rows=7)
    hull('foot', [m @ V(x, y, z) for x, y, z in ((-.55, -.30, 0), (.55, -.30, 0), (-.55, .30, 0), (.55, .30, 0), (-.34, -.18, .55), (.34, -.18, .55), (-.34, .18, .55), (.34, .18, .55))], grey, bevel=.05, **k)


def rebel():
    wood, yellow = timber('rebel_wood', '#8f5a2e'), plain('mustard', '#e8a81c', edge_color='#fff0a8')
    m, k = stand('rebel', wood, 16)
    metal, rope = steel('harpoon', '#c9c7d4', rust=.05, ink=.05), surface('rope', '#dcb878', rough=.95, edge=.6, edge_color='#fff0c8', wear=0, tone=.3, scratch=0, dirt=.15, wheel=True, ink=.05)
    r3 = m.to_3x3()
    d, side = (r3 @ V(.80, 0, .60)).normalized(), (r3 @ V(0, 1, 0)).normalized()
    up = d.cross(side).normalized()
    o = m @ V(-.05, 0, .92)
    for s in (-1, 1):
        hull('fork', [m @ V(x, s * y, z) for y in (.30, .44) for x, z in ((-.40, 0), (.40, 0), (.16, 1.08), (-.22, 1.08))], yellow, bevel=.04, **k)
        lathe('pin', [(-.04, .17), (.06, .17), (.10, .10), (.10, .0001)], metal, origin=o + side * s * .42, axis=side * s, seg=12, **k)
    lathe('launcher', [(-.86, .0001), (-.86, .20), (-.78, .27), (.42, .25), (.46, .30), (.60, .30), (.62, .18), (.40, .16), (.40, .0001)], yellow, origin=o, axis=d, seg=22, sharp=35, detail=1.2, **k)
    cyl('shaft', o + d * .40, o + d * 1.10, .075, wood, seg=12, bevel=.01, **k)
    hull('head', [o + d * a + side * b + up * c for a, b, c in ((1.92, 0, 0), (1.18, .30, 0), (1.18, -.30, 0), (1.10, 0, .13), (1.10, 0, -.13), (1.02, .07, 0), (1.02, -.07, 0))], metal, bevel=.015, detail=1.3, **k)
    for s in (-1, 1):
        hull('barb', [o + d * a + side * s * b + up * c for a, b in ((1.22, .24), (.88, .44), (1.10, .10)) for c in (-.05, .05)], metal, bevel=.012, detail=1.3, **k)
    for i in range(4):
        ring('rope', m @ V(-.62, -.52, .06 + i * .10), (0, 0, 1), .26 - .02 * (i % 2), .055, rope, seg=18, sides=7, **k)
    tube('rope', [m @ V(-.40, -.44, .42), m @ V(-.52, -.10, .62), o - d * .84], .05, rope, corner=.2, sides=7, **k)


def military():
    olive, red, cream = plain('olive', '#7f9440', edge_color='#d8e89a'), plain('nose', '#e0301f', edge_color='#ffc4a8'), plain('cream', '#fff3d8')
    m, k = stand('military', plain('launcher', '#5c6440', edge_color='#c0c890'), 16)
    r3 = m.to_3x3()
    d, side = (r3 @ V(.62, 0, .78)).normalized(), (r3 @ V(0, 1, 0)).normalized()
    up = d.cross(side).normalized()
    o = m @ V(-.02, 0, 1.12)
    spin = dict(origin=o, axis=d, seg=26, sharp=45, detail=1.2, **k)
    lathe('body', [(-.98, .0001), (-.98, .26), (-.90, .34), (-.45, .40), (.38, .39), (.50, .38)], olive, **spin)
    lathe('nose', [(.48, .40), (.80, .33), (1.10, .18), (1.24, .07), (1.28, .0001)], red, **spin)
    for a, r in ((.42, .40), (-.50, .40)):
        lathe('band', [(a - .07, r - .04), (a - .06, r + .025), (a + .06, r + .025), (a + .07, r - .04)], cream, **spin)
    turn = lambda i: frame(o, d) @ Matrix.Rotation(math.tau * i / 4 + math.pi / 4, 4, 'X')
    hull('fin', [turn(0) @ V(a, b, t) for a, b in ((-1.02, .28), (-.42, .34), (-1.22, .72), (-.88, .74)) for t in (-.045, .045)], red, bevel=.02, copies=[turn(i) @ turn(0).inverted() for i in (1, 2, 3)], detail=1.2, **k)
    for s in (-1, 1):
        beam('rail', o + side * s * .24 - up * .36 * (1 if up.z > 0 else -1) - d * .95, o + side * s * .24 - up * .36 * (1 if up.z > 0 else -1) + d * .55, .12, .16, hazard(), bevel=.02, **k)
        beam('strut', m @ V(.35, s * .34, 0), m @ V(.42, s * .26, 1.0), .14, .14, plain('launcher', '#5c6440'), bevel=.02, **k)


def build():
    for car in (tank, pirate, nightrider, cute, drifter, speedster, rebel, military):
        car()
