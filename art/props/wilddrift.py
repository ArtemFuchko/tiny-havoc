"""Things of the jungle town that only one car has: a swing of a tyre and a ramp like a snake for Drifter, a canoe with jets and a small volcano for Speedster."""
from festive import glow_ball
from garagekit import fire
from ironkit import *
from junglebig import planks
from junglegarden import ORANGE, PINK
from junglekit import *

PICTURE, SHARP = 2560, True


def tyreswing():
    """A bent tree, a tyre with a red rim hangs from its branch, more of them lie around."""
    n = 'a_tyreswing'
    o, k, bark_ = spot(n), dict(node='a_tyreswing'), bark_mat()
    arm('trunk', [o + V(-1.7, .2, -.1), o + V(-1.65, .15, .9), o + V(-1.35, .05, 2.1), o + V(-.6, 0, 3.2), o + V(.7, 0, 3.75), o + V(1.75, -.1, 3.7)], [.55, .40, .36, .31, .24, .12], bark_, n, steps=4, sides=14)
    for i in range(5):
        a = math.tau * i / 5
        arm('root', [o + V(-1.65, .15, .75), o + V(-1.65 + math.cos(a) * .55, .15 + math.sin(a) * .55, .22), o + V(-1.65 + math.cos(a) * 1.05, .15 + math.sin(a) * 1.05, -.06)], [.24, .17, .06], bark_, n, steps=3, sides=8)
    foliage(o, ((-1.0, .1, 3.75, .85), (-.2, .75, 4.0, .75), (.1, -.7, 4.1, .78), (1.0, .15, 4.25, .80), (1.85, -.1, 3.95, .60), (-1.55, -.65, 3.3, .60)), n, 'bush', .46, ground=2.6)
    tread_tyre(o + V(.85, 0, 1.15), n, .66, .42, axis=(1, .25, 0), n=14, rim='#e0302a')
    for s in (-1, 1):
        tube('rope', [o + V(.85, 0, 3.72), o + V(.85 + s * .03, s * .12, 2.4), o + V(.85 - s * .08, s * .32, 1.68)], .05, twine(), corner=.1, sides=7, **k)
    lashing(o + V(.85, 0, 3.72), (1, 0, 0), .24, n, 3, .05)
    tread_tyre(o + V(1.75, 1.15, .02), n, .55, .36, n=13, rim='#fff2e2')
    tread_tyre(o + V(1.70, 1.10, .38), n, .55, .36, turn=.5, n=13, rim='#e0302a')
    tread_tyre(o + V(-.25, -1.5, .02), n, .50, .34, n=12, plain=True)
    rosette(o + V(-.25, -1.5, .22), .62, n, 7, seed=4)
    hibiscus(frame(o + V(-.15, -1.5, .75), (1, 0, .5)), .34, n, *PINK)
    for i, (x, y) in enumerate(((-2.2, -.7), (-1.0, 1.35), (1.4, -1.1))):
        rosette(o + V(x, y, 0), .62, n, 7, seed=i + 7, turn=i)


def cobra():
    """A quarter of a pipe on the body of a cobra: she lifts her head behind it. The way up is from +x."""
    n = 'a_cobra'
    o, k, wood = spot(n), dict(node='a_cobra'), planks()
    line = [(2.45, .03), (1.9, .10), (1.35, .30), (.85, .62), (.42, 1.08), (.12, 1.65), (.0, 2.05)]
    skin_ = surface('cobra_skin', '#5cb82a', rough=.45, edge=.6, edge_color='#d8ff8a', wear=0, scratch=0, dirt=0, tone=.2, shadow='#1c5a14', wheel=True, ink=.045,
                    custom=lambda g, b: g.mix(g.inv(g.smooth(.25, .28, g.voronoi(1.5))), g.mix(g.inv(g.smooth(.31, .34, g.voronoi(1.5))), b, '#eaffa4'), '#ff4f86'))
    loft('ramp', [[o + V(x, y, z) for x, z in line] + [o + V(x - .13, y, z - .12) for x, z in reversed(line)] for y in (-1.75, 1.75)], wood, bevel=0, sharp=50, **k)
    red, white_ = enamel('kerb_red', '#e0302a', '#ffc4b4'), enamel('kerb_white', '#f8f2ea')
    for i in range(7):
        y = -1.5 + i * .5
        box('lip', (.30, .49, .16), o + V(-.08, y, 2.08), red if i % 2 else white_, bevel=.04, **k)
    for s in (-1, 1):
        for x, z in ((1.0, .50), (.35, 1.15)):
            cane(o + V(x, s * 1.6, 0), o + V(x, s * 1.6, z), .10, n)
        arm('body', [o + V(2.2, s * 1.98, .20), o + V(1.3, s * 2.02, .30), o + V(.4, s * 2.0, .38), o + V(-.4, s * 1.75, .42)], [.10 if s > 0 else .22, .26, .34, .38], skin_, n, steps=4, sides=13)
    arm('back', [o + V(-.4, -1.75, .42), o + V(-1.15, -1.25, .45), o + V(-1.35, 0, .48), o + V(-1.15, 1.25, .45), o + V(-.4, 1.75, .42)], [.38, .42, .44, .42, .38], skin_, n, steps=4, sides=13)
    arm('neck', [o + V(-1.35, .2, .55), o + V(-1.55, .05, 1.4), o + V(-1.35, 0, 2.3), o + V(-1.0, 0, 3.05), o + V(-.72, 0, 3.35)], [.42, .36, .32, .30, .30], skin_, n, steps=4, sides=14)
    hood = [(-.95, 1.75), (-1.0, 2.35), (-.62, 3.10), (0, 3.45), (.62, 3.10), (1.0, 2.35), (.95, 1.75), (0, 1.55)]
    belly = plain('cobra_belly', '#ffeaa0', '#ffffff', rough=.5, shadow='#c8903a')
    lean = lambda y, z: o + V(-1.62 + (z - 1.5) * .42 + .16 * abs(y), y, z)
    hull('hood', [lean(y, z) + V(d, 0, 0) for y, z in hood for d in (-.08, .06)], skin_, bevel=.05, seg=2, **k)
    hull('front', [lean(y * .72, 1.7 + (z - 1.6) * .82) + V(.13, 0, 0) for y, z in hood] + [lean(y * .72, 1.7 + (z - 1.6) * .82) + V(.05, 0, 0) for y, z in hood], belly, bevel=.03, **k)
    ball('head', o + V(-.60, 0, 3.42), .42, skin_, (1.25, 1.0, .72), rot=(0, 12, 0), seg=(20, 13), **k)
    for s in (-1, 1):
        ball('eye', o + V(-.42, s * .30, 3.60), .13, plain('snake_eye', '#fff6d0', '#ffffff', rough=.1, ink=0), seg=(12, 8), **k)
        ball('pupil', o + V(-.32, s * .34, 3.60), .07, black(), (.8, .6, 1.3), seg=(9, 7), **k)
    tube('tongue', [o + V(-.12, 0, 3.32), o + V(.20, 0, 3.22), o + V(.36, .10, 3.26)], .035, enamel('tongue', '#e8243c', '#ff9aa0'), corner=0, sides=6, **k)
    tube('tongue', [o + V(.20, 0, 3.22), o + V(.36, -.10, 3.26)], .03, enamel('tongue', '#e8243c', '#ff9aa0'), corner=0, sides=6, **k)
    for i, (x, y) in enumerate(((-2.0, 1.2), (-2.0, -1.3), (2.2, 1.0))):
        if i < 2:
            rosette(o + V(x, y, 0), .7, n, 7, seed=i + 2, turn=i)


def jetcanoe():
    """A long red canoe on two stands, a jet on each side; its nose is a wild face, +x."""
    n = 'a_jetcanoe'
    o, k, wood = spot(n), dict(node='a_jetcanoe'), planks()
    red, white_ = enamel('canoe_red', '#e0301f', '#ffc8b4'), enamel('canoe_white', '#fff4e4')
    for x in (-1.3, 1.2):
        for s in (-1, 1):
            cane(o + V(x, s * .85, 0), o + V(x, -s * .35, 1.05), .10, n)
        lashing(o + V(x, .16, .62), (0, 0, 1), .16, n, 2, .045)
    stations = [(-2.75, .06, 1.75, 1.30), (-2.3, .34, 1.45, .92), (-1.3, .56, 1.28, .74), (0, .62, 1.24, .70), (1.3, .56, 1.30, .74), (2.3, .34, 1.52, .94), (2.8, .10, 1.95, 1.35)]
    ring_ = ((-.18, 0), (-.72, .30), (-1, .80), (-1, 1.0), (-.86, 1.0), (-.80, .70), (0, .45), (.80, .70), (.86, 1.0), (1, 1.0), (1, .80), (.72, .30), (.18, 0))
    loft('canoe', [[o + V(x, u * w, lo + (hi - lo) * t) for u, t in ring_] for x, w, hi, lo in stations], red, bevel=0, sharp=48, **k)
    for s in (-1, 1):
        tube('edge', [o + V(x, s * w * .95, hi + .03) for x, w, hi, _ in stations], .055, white_, corner=0, sides=7, **k)
        q = o + V(-.75, s * 1.02, 1.12)
        h = dict(origin=q, axis=(1, 0, 0), node=n, seg=22, sharp=35)
        lathe('jet', [(-.95, .24), (-.92, .18), (-.70, .0001)], grey_(), **h)
        lathe('jet', [(-.85, .0001), (-.88, .25), (-.35, .36), (.35, .40), (.72, .34), (.74, .28), (.55, .0001)], bright(), **h)
        lathe('band', [(-.10, .38), (-.10, .415), (.12, .42), (.12, .395)], red, **h)
        for i in range(8):
            a = math.tau * i / 8
            spike('vane', q + V(.62, 0, 0), q + V(.66, math.cos(a) * .28, math.sin(a) * .28), .05, grey_(), sides=4, **k)
        ball('hub', q + V(.66, 0, 0), .09, red, (1.4, 1, 1), seg=(10, 7), **k)
        beam('mount', o + V(-.75, s * .55, 1.12), q, .30, .12, grey_(), bevel=.02, **k)
        fire(q - V(1.0, 0, 0), n, .24)
        ball('eye', o + V(2.30, s * .33, 1.42), .15, white_, (1, .5, 1), rot=(0, 0, -s * 24), seg=(12, 8), **k)
        ball('pupil', o + V(2.35, s * .39, 1.42), .075, black(), (1, .5, 1), seg=(8, 6), **k)
        for i in range(4):  # teeth painted as boards
            hull('tooth', [o + V(2.05 + i * .14, s * (.42 - i * .055) + d * s, 1.12 + e) for d in (0, .05) for e in (.0, .0)] + [o + V(1.98 + i * .14 + h, s * (.42 - i * .055) + d * s, 1.24) for d in (0, .05) for h in (0, .14)], white_, bevel=.005, **k)
    for x in (-1.35, .05, 1.35):
        box('seat', (.26, 1.02, .07), o + V(x, 0, 1.16), wood, bevel=.02, **k)
    beam('paddle', o + V(-.4, .25, 1.20), o + V(1.9, -.25, 1.72), .07, .06, wood, bevel=.02, **k)
    box('blade', (.55, .07, .30), o + V(2.05, -.29, 1.76), wood, rot=(0, -12, -12), bevel=.03, **k)
    for i, (x, y) in enumerate(((1.6, 1.2), (-2.4, 1.0), (.4, -1.35))):
        rosette(o + V(x, y, 0), .6, n, 7, seed=i + 2, turn=i)


def volcano():
    """3 m high, lava glows in its mouth and runs down; a small flag of the finish on its side."""
    n = 'a_volcano'
    o, k = spot(n), dict(node='a_volcano')
    stone_ = surface('volcano_rock', '#6a5460', rough=.95, edge=.9, edge_color='#d8b8b8', wear=0, scratch=.2, dirt=.2, tone=.34, shadow='#241620', wheel=True, ink=.055)
    wave = lambda t: 1 + .07 * math.sin(5 * t) + .05 * math.sin(9 * t + 1)
    lathe('hill', [(-.05, 2.35), (.35, 2.10), (.95, 1.62), (1.6, 1.18), (2.2, .86), (2.65, .74), (2.75, .62), (2.55, .50), (2.45, .0001)], stone_, origin=o, axis=(0, 0, 1), seg=26, sharp=34, squash=wave, **k)
    ring_ = [o + V(math.cos(a) * .56, math.sin(a) * .56, 2.60) for a in (math.tau * i / 14 for i in range(14))]
    lamp('lava', ring_, '#fff3a0', '#ff7a1c', out=(0, 0, 1), inset=.5, node=n)
    lava = surface('lava', '#ff7a1c', rough=.4, edge=.9, edge_color='#fff08a', wear=0, scratch=0, dirt=0, tone=.3, shade=.2, shadow='#d8200c', wheel=True, custom=lambda g, b: g.mix(g.smooth(.50, .62, g.noise(1.6, 4, .6, offset=3)), b, '#ffd23a'))
    r = lambda z: 2.12 - .62 * z + .035 * z * z
    for a, low, w in ((.25, .15, .20), (1.9, 1.0, .15), (3.4, .55, .17), (4.9, .95, .14), (-.65, 1.35, .13)):
        way = [2.72, 2.4, 1.9, 1.3, .8, .4, .15]
        pts = [o + V(math.cos(a + .12 * math.sin(z * 4)) * (r(z) * wave(a) - .05), math.sin(a + .12 * math.sin(z * 4)) * (r(z) * wave(a) - .05), z) for z in way if z >= low]
        arm('flow', pts, [w * .8] + [w] * (len(pts) - 2) + [w * 1.5], lava, n, steps=3, sides=8)
        glow_ball(pts[-1] + V(math.cos(a) * .08, math.sin(a) * .08, .02), w * .8, '#fff0a0', n, rim='#ff7a1c', n=9, rows=6)
    for i in range(7):
        a = i * 2.4
        q = .25 + .10 * (i % 3)
        ball('spark', o + V(math.cos(a) * q * 1.4, math.sin(a) * q * 1.4, 3.0 + .32 * (i % 4)), .07 + .03 * (i % 2), lava, seg=(8, 6), **k)
    fire(o + V(0, 0, 2.55), n, .55)
    p = o + V(1.35, -1.55, .55)
    cyl('pole', p - V(0, 0, .5), p + V(0, 0, 1.5), .05, bright(), seg=8, **k)
    for i in range(4):
        for j in range(3):
            box('check', (.24, .05, .20), p + V(.14 + i * .24, .03 * math.sin(i * 1.4), 1.38 - j * .20), enamel('flag_white', '#fff8ee') if (i + j) % 2 else black(), rot=(0, 0, 8 * math.cos(i)), bevel=.008, **k)
    for i in range(7):
        a = math.tau * i / 7 + .6
        rosette(o + V(math.cos(a) * 2.35, math.sin(a) * 2.35, 0), .55 + .1 * (i % 2), n, 7, seed=i + 1, turn=a)
        if i % 3 == 0:
            hibiscus(frame(o + V(math.cos(a) * 2.45, math.sin(a) * 2.45, .55), (math.cos(a), math.sin(a), .6)), .32, n, *ORANGE)


def build():
    for make in (tyreswing, cobra, jetcanoe, volcano):
        make()
