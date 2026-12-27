"""Winter things that only one car has: an ice circle and a cannon for snowballs for Drifter, a ramp with a rocket and a stove for Speedster."""
from ironkit import *
from snowkit import *

PICTURE, SHARP = 2560, True


def circle():
    """A round rink to drift on: red and white blocks, tyres in the snow around it."""
    n = 'i_circle'
    o, k = spot(n), dict(node=n)
    lathe('ice', [(0, .0001), (0, 2.1), (.16, 2.1), (.17, .0001)], clear('circle_ice', '#6cc0fa'), origin=o, axis=(0, 0, 1), seg=40, sharp=35, **k)
    red, white_ = enamel('circle_red', '#e0302a', '#ffc4b4'), enamel('circle_white', '#f8f2ea')
    count = 22
    for i in range(count):
        a, w = math.tau * i / count, math.tau / count * .48
        hull('kerb', [o + V(math.cos(a + s * w) * r, math.sin(a + s * w) * r, z) for s in (-1, 1) for r, z in ((2.02, 0), (2.02, .24), (2.36, .30), (2.42, 0))], red if i % 2 else white_, bevel=.04, seg=1, **k)
    for i in range(10):
        a = math.tau * i / 10 + .1
        p = o + V(math.cos(a) * 2.62, math.sin(a) * 2.62, .04)
        tread_tyre(p, n, .40, .27, turn=i, plain=True, axis=(.10 * math.sin(i * 2), .10 * math.cos(i * 3), 1))
        cap('hat', p + V(math.cos(a) * .1, math.sin(a) * .1, .24), .30, .10, n, seg=11, seed=i)
        b = a + math.tau / 20
        drifts(o, ((math.cos(b) * 2.62, math.sin(b) * 2.62, .34 + .08 * math.sin(i * 1.9)),), n, i)


def snowgun():
    """A short fat cannon that throws snowballs, along +x and up."""
    n = 'i_snowgun'
    o, k = spot(n), dict(node=n)
    teal_, white_, iron_ = enamel('gun_teal', '#18a8a4', '#b8fff4'), enamel('gun_white', '#f4f2ee'), grey_()
    d = V(.86, 0, .50).normalized()
    p = o + V(-.85, 0, .98)
    lathe('barrel', [(-.30, .0001), (-.28, .22), (-.05, .56), (.05, .70), (.55, .74), (.56, .80), (.72, .80), (.74, .76), (1.30, .80), (1.32, .87), (1.52, .87), (1.54, .82), (1.95, .86), (1.97, .97), (2.20, .97), (2.22, .80), (1.6, .74), (1.6, .0001)], teal_, origin=p, axis=d, seg=30, sharp=35, **k)
    lathe('band', [(.80, .775), (.80, .80), (1.24, .82), (1.24, .79)], white_, origin=p, axis=d, seg=30, sharp=35, **k)
    ball('snowball', p + d * 2.18, .76, snow(), seg=(20, 14), **k)
    bolts('bolt', [(p + d * 2.21 + frame((0, 0, 0), d).to_3x3() @ V(0, math.cos(t) * .885, math.sin(t) * .885), d) for t in (math.tau * i / 10 for i in range(10))], .055, bolt_mat(), detail=1.4, **k)
    wood = timber()
    for s in (-1, 1):
        hull('cheek', [o + V(x, s * y, z) for y in (.88, 1.08) for x, z in ((-1.35, .30), (1.0, .30), (.55, 1.05), (.05, 1.45), (-.45, 1.38), (-1.25, .72))], teal_, bevel=.06, **k)
        lathe('axle', [(0, .0001), (0, .30), (.10, .30), (.16, .18), (.22, .0001)], iron_, origin=o + V(-.15, s * 1.06, 1.05), axis=(0, s, 0), seg=16, sharp=35, **k)
        beam('strut', o + V(.55, s * 1.18, .1), o + V(-.10, s * 1.14, 1.15), .20, .14, wood, bevel=.03, **k)
    box('base', (2.75, 2.45, .34), o + V(-.10, 0, .20), iron('gun_base', '#5b5766', .25, 53), bevel=.06, **k)
    box('stripe', (.08, 2.30, .26), o + V(1.28, 0, .20), hazard('gun_hazard', wide=.42), bevel=.02, **k)
    for x, y in ((-1.55, .95), (-1.75, .55), (-1.45, .35)):
        ball('spare', o + V(x, y, .24), .25, snow(), seg=(14, 9), **k)
    pillow(o, (-1.2, .98, .84), (-.6, .98, 1.36), .22, n, seed=2)
    pillow(o, (-1.2, -.98, .84), (-.6, -.98, 1.36), .22, n, seed=3)
    tube('pillow', [p + d * t + V(-.30, 0, .52 + .05 * t) for t in (.35, .75, 1.15, 1.6)], .30, snow(), corner=0, sides=9, radii=[.16, .30, .26, .14], **k)
    ringed(o, 1.75, 1.45, n, 14, .34, 8)


def ramp():
    """A rocket on a sledge waits on a wooden ramp, along +x."""
    n = 'i_ramp'
    o, k = spot(n), dict(node=n)
    wood, red, white_ = dockwood(), enamel('rocket_red', '#e8301f', '#ffc8b4'), enamel('rocket_white', '#f8f4f2')
    z = lambda x: .12 + max(0, (x + 2.7) / 4.9) ** 1.25 * 1.95
    xs = [-2.7 + i * .245 for i in range(21)]
    for i, x in enumerate(xs):
        slope = math.degrees(math.atan2(z(x + .1) - z(x - .1), .2))
        box('board', (.225, 1.9, .09), o + V(x, 0, z(x)), red if abs(x) < 9 and i % 4 in (0, 1) else white_, rot=(0, -slope, 0), bevel=.02, **k)
    for s in (-1, 1):
        tube('edge', [o + V(x, s * .98, z(x) + .08) for x in xs[::2]], .10, wood, corner=0, sides=8, **k)
        tube('pillow', [o + V(x, s * .98, z(x) + .18) for x in xs[::2]], .08, snow(), corner=0, sides=7, radii=[.05, .10, .07, .11, .08, .10, .12, .08, .11, .09, .06], **k)
        for x in (-.6, .6, 1.9):
            box('leg', (.20, .20, z(x)), o + V(x, s * .86, z(x) / 2 - .04), wood, bevel=.03, **k)
        beam('brace', o + V(.62, s * .90, .15), o + V(1.88, s * .90, z(1.9) - .25), .14, .10, wood, bevel=.02, **k)
        beam('brace', o + V(1.88, s * .90, .15), o + V(.62, s * .90, z(.6) - .20), .14, .10, wood, bevel=.02, **k)
    box('back', (.14, 1.9, .34), o + V(2.28, 0, z(2.2) - .10), wood, bevel=.03, **k)
    d = V(1, 0, .50).normalized()
    p = o + V(.0, 0, z(0) + .62)
    k2 = dict(origin=p, axis=d, node=n, seg=24, sharp=35)
    lathe('nozzle', [(-.62, .30), (-.60, .22), (-.30, .16), (-.28, .0001)], grey_(), **k2)
    lathe('body', [(-.34, .0001), (-.34, .26), (-.05, .40), (.5, .44), (1.25, .38), (1.45, .32), (1.45, .0001)], white_, **k2)
    lathe('nose', [(1.44, .32), (1.46, .34), (1.85, .24), (2.20, .09), (2.32, .0001)], red, **k2)
    for t in (.12, .72):
        lathe('band', [(t, .40), (t, .455), (t + .24, .465), (t + .24, .41)], red, **k2)
    for i in range(3):
        m = frame(p, d) @ Matrix.Rotation(math.tau * i / 3, 4, 'X')
        hull('fin', [m @ V(x, e, r) for e in (-.04, .04) for x, r in ((-.30, .22), (.35, .40), (-.02, .74), (-.42, .80))], red, bevel=.02, **k)
    for s in (-1, 1):
        beam('runner', o + V(-.55, s * .30, z(-.55) + .16), o + V(1.45, s * .30, z(1.45) + .22), .10, .12, grey_(), bevel=.02, **k)
    fire(p - d * .72, n, .30)
    ringed(o, 2.55, 1.10, n, 14, .32, 6, gap=(160, 200))


def stove():
    """A stove made of an engine; warm light comes out of its front (+x)."""
    n = 'i_stove'
    o, k = spot(n), dict(node=n)
    red, iron_, dark_ = enamel('stove_red', '#d92a20', '#ffc0a8'), grey_(), iron('stove_dark', '#4c4856', .25, 53)
    box('base', (2.9, 1.9, .30), o + V(0, 0, .24), dark_, bevel=.05, **k)
    box('stripe', (.08, 1.8, .24), o + V(1.46, 0, .24), hazard('stove_hazard', wide=.42), bevel=.02, **k)
    lathe('kettle', [(-1.25, .0001), (-1.22, .52), (-1.05, .78), (-.95, .84), (.80, .84), (.88, .92), (1.05, .92), (1.08, .84), (1.08, .0001)], red, origin=o + V(0, 0, 1.28), axis=(1, 0, 0), seg=30, sharp=35, **k)
    for x in (-.55, .15):
        lathe('band', [(x, .84), (x, .90), (x + .16, .90), (x + .16, .84)], iron_, origin=o + V(0, 0, 1.28), axis=(1, 0, 0), seg=30, sharp=35, **k)
    c = o + V(1.10, 0, 1.28)
    lamp('glow', [c + V(0, math.cos(a) * .66, math.sin(a) * .66) for a in [math.tau * i / 12 for i in range(12)]], '#fff0a0', '#ff8a1c', out=(1, 0, 0), inset=.55, **k)
    ring('mouth', c + V(.02, 0, 0), (1, 0, 0), .74, .10, iron_, seg=26, sides=8, **k)
    for y in (-.36, -.12, .12, .36):
        box('bar', (.07, .07, 1.36 * math.sqrt(1 - (y / .74) ** 2)), c + V(.08, y, 0), dark_, bevel=.015, **k)
    for z in (-.24, .24):
        box('bar', (.07, 1.36 * math.sqrt(1 - (z / .74) ** 2), .07), c + V(.08, 0, z), dark_, bevel=.015, **k)
    lathe('chimney', [(0, .30), (0, .24), (.95, .22), (.96, .32), (1.12, .32), (1.14, .22), (1.14, .16), (.8, .15), (.8, .0001)], iron_, origin=o + V(-.62, 0, 2.02), axis=(0, 0, 1), seg=20, sharp=35, **k)
    for y, h in ((.62, 1.0), (.36, 1.3)):
        tube('pipe', [o + V(-1.05, y, .9), o + V(-1.40, y, .9), o + V(-1.40, y, .9 + h)], .10, iron_, corner=.14, sides=10, **k)
        cap('hat', o + V(-1.40, y, .88 + h), .12, .10, n, seg=9)
    m = o + V(-.2, -1.05, .82)  # the turbo at its side
    lathe('turbo', [(-.10, .0001), (-.10, .46), (.10, .52), (.30, .40), (.34, .24), (.52, .22), (.52, .0001)], iron_, origin=m, axis=(0, -1, 0), seg=22, sharp=35, **k)
    for i in range(7):
        a = math.tau * i / 7
        spike('vane', m + V(0, -.36, 0), m + V(math.cos(a) * .30, -.32, math.sin(a) * .30), .07, bright(), sides=4, **k)
    wood = surface('fire_log', '#7a4526', rough=.9, edge=.6, edge_color='#e0a468', wear=0, tone=.3, scratch=.3, dirt=.2)
    for i, (y, z) in enumerate(((1.10, .12), (1.34, .12), (1.22, .32))):
        cyl('log', o + V(-.55, y, z), o + V(.55, y, z), .12, wood, seg=10, bevel=.02, **k)
    pillow(o, (-.80, 0, 2.10), (.70, 0, 2.12), .95, n, seed=4)
    ringed(o, 1.62, 1.32, n, 13, .30, 5, gap=(-24, 24))


def build():
    for make in (circle, snowgun, ramp, stove):
        make()
