"""Things of the jungle town that only one car has: a camp in a tree and a crocodile to sit on for Rebel, a hide-out and an overgrown helicopter for Military."""
from housekit import lantern
from icerebel import camo
from ironkit import *
from junglebig import planks, skirt
from junglegarden import ORANGE, PINK
from junglekit import *

PICTURE, SHARP = 2560, True


def treecamp():
    """A platform around a trunk, 5.4 high: a tarpaulin over it, a ladder of ropes, boxes, a lantern."""
    n = 'a_treecamp'
    o, k, wood, bark_ = spot(n), dict(node='a_treecamp'), planks(), bark_mat()
    lathe('trunk', smoothed([(-.1, .95), (.2, .62), (1.0, .46), (2.6, .42), (4.4, .34), (4.6, .0001)], 3), bark_, origin=o + V(-.5, 0, 0), axis=(0, 0, 1), seg=18, sharp=180, squash=lambda t: 1 + .12 * math.sin(5 * t), **k)
    foliage(o, ((-.6, 0, 5.0, 1.0), (-1.4, .9, 4.55, .75), (-1.35, -.9, 4.6, .75), (.35, .9, 4.85, .72), (.35, -.95, 4.8, .72)), n, 'bush', .46, ground=3.4)
    for i in range(8):
        box('board', (3.5, .46, .14), o + V(.15, -1.72 + i * .49, 2.15 + .012 * (i % 2)), wood, bevel=.035, **k)
    for s in (-1, 1):
        beam('strut', o + V(-.3, s * .3, 1.0), o + V(1.5, s * 1.35, 2.06), .18, .18, wood, bevel=.04, **k)
        beam('strut', o + V(-.7, s * .3, 1.0), o + V(-1.4, s * 1.35, 2.06), .16, .16, wood, bevel=.04, **k)
        for x in (-1.5, 1.8):
            cane(o + V(x, s * 1.65, 2.1), o + V(x, s * 1.65, 3.0), .10, n)
        cane(o + V(-1.6, s * 1.68, 2.85), o + V(1.9, s * 1.68, 2.85), .07, n)
        tube('rope', [o + V(-1.5, s * 1.66, 2.5), o + V(.15, s * 1.66, 2.42), o + V(1.8, s * 1.66, 2.5)], .035, twine(), corner=.3, sides=6, **k)
    olive = surface('camp_tarp', '#7f8a3a', rough=.95, edge=.7, edge_color='#e0e8a0', wear=0, scratch=.2, dirt=.25, tone=.28, wheel=True, ink=.05)
    loft('tarp', [[o + V(-1.45 + 3.2 * u + .10 * abs(v), v * 1.75, 4.15 - .85 * abs(v) ** 1.2 - .14 * math.sin(math.pi * u) * (1 - abs(v)) + d) for d, line in ((.04, (-1, -.66, -.33, 0, .33, .66, 1)), (-.04, (1, .66, .33, 0, -.33, -.66, -1))) for v in line] for u in (0, .25, .5, .75, 1)], olive, bevel=0, sharp=60, **k)
    for s in (-1, 1):
        cane(o + V(1.65, s * 1.60, 2.95), o + V(1.65, s * 1.62, 3.42), .06, n)
    for s in (-1, 1):  # a ladder of rope
        tube('rope', [o + V(1.95, s * .30, 2.2), o + V(2.12, s * .30, 1.2), o + V(2.20, s * .32, .05)], .045, twine(), corner=.2, sides=7, **k)
    for i in range(5):
        cane(o + V(2.18 - .03 * i, -.42, .30 + i * .40), o + V(2.18 - .03 * i, .42, .30 + i * .40), .055, n)
    for x, y, s, t in ((.95, 1.05, .62, 12), (.55, -1.05, .52, -16)):
        woodcrate(o + V(x, y, 2.22), s, n, t)
    lantern(frame(o + V(1.70, -1.55, 3.35), (1, 0, 0)), (0, 0, 0), n, 1.0)
    tread_tyre(o + V(1.93, 1.05, 2.45), n, .34, .20, axis=(1, 0, 0), n=11, plain=True)
    for i, (x, y) in enumerate(((.4, 1.0), (-1.5, .9), (-1.2, -1.1), (.5, -1.0))):
        rosette(o + V(x, y, 0), .7, n, 7, seed=i + 5, turn=i)
    hibiscus(frame(o + V(.55, 1.05, .62), (1, .5, .5)), .34, n, *PINK)


def croc():
    """A bench cut out of a log; it grins along +x."""
    n = 'a_croc'
    o, k = spot(n), dict(node='a_croc')
    green = surface('croc', '#5f9a34', rough=.8, edge=.9, edge_color='#d8f08a', wear=0, scratch=.35, dirt=.15, tone=.28, shadow='#1f4a18', wheel=True, ink=.055, custom=lambda g, b: g.mix(g.mul(g.inv(g.smooth(.02, .07, g.voronoi(3.2, feature='DISTANCE_TO_EDGE'))), .6), b, '#3a6a22'))
    belly = plain('croc_belly', '#f0d890', '#fff8d0', rough=.7, shadow='#a07030')
    body = [(-2.9, .05, .30), (-2.4, .16, .30), (-1.7, .34, .40), (-1.0, .52, .52), (-.1, .60, .58), (.7, .52, .56), (1.1, .42, .56)]
    loft('body', [[o + V(x, math.cos(a) * r * 1.15, max(.02, z + math.sin(a) * r * .85)) for a in (math.tau * i / 18 for i in range(18))] for x, r, z in body], green, bevel=0, sharp=180, **k)
    box('seat', (1.75, .95, .12), o + V(-.35, 0, 1.08), planks(), bevel=.05, **k)
    for x in (-.95, .25):
        box('foot', (.14, .8, .16), o + V(x, 0, .98), planks(), bevel=.03, **k)
    jaw = lambda z0, z1, w0, w1, mat: loft('jaw', [[o + V(x, u * w, z + v) for u, v in ((-1, 0), (-.9, .16), (-.4, .24), (.4, .24), (.9, .16), (1, 0), (.8, -.06), (-.8, -.06))] for x, w, z in ((1.0, w0, z0), (1.6, (w0 + w1) / 2, (z0 + z1) / 2), (2.3, w1, z1), (2.62, w1 * .72, z1 + .02))], mat, bevel=.02, sharp=50, **k)
    jaw(.62, .98, .46, .32, green)
    jaw(.22, .20, .44, .30, green)
    hull('gum', [o + V(x, s * w, z) for s in (-1, 1) for x, w, z in ((1.05, .38, .50), (2.45, .24, .44), (1.05, .38, .58), (2.45, .24, .50))], plain('croc_gum', '#d8405a', '#ffa0a8', ink=0), bevel=.02, **k)
    white_ = plain('croc_tooth', '#fff6e0', '#ffffff', rough=.4)
    for s in (-1, 1):
        for i in range(6):
            x, w = 1.30 + i * .22, .42 - i * .026
            spike('tooth', o + V(x, s * w, .42), o + V(x, s * w, .62), .07, white_, sides=6, **k)
            top = .70 + (x - 1.0) * .23
            spike('tooth', o + V(x + .11, s * (w - .01), top), o + V(x + .11, s * (w - .01), top - .19), .07, white_, sides=6, **k)
        ball('lid', o + V(1.18, s * .28, 1.02), .21, green, seg=(14, 9), **k)
        ball('eye', o + V(1.27, s * .31, 1.06), .155, plain('croc_eye', '#ffe45a', '#ffffff', rough=.1, ink=0), seg=(14, 9), **k)
        ball('pupil', o + V(1.39, s * .33, 1.08), .07, black(), (.8, .5, 1.5), seg=(9, 7), **k)
        ball('nostril', o + V(2.45, s * .13, 1.24), .10, green, seg=(10, 7), **k)
        for x, a in ((.75, 30), (-1.05, -20)):
            arm('leg', [o + V(x, s * .48, .42), o + V(x + .12, s * .86, .30), o + V(x + .25, s * .95, .08)], [.20, .17, .13], green, n, steps=3, sides=9)
            for j in (-1, 0, 1):
                ball('claw', o + V(x + .42, s * .95 + j * .12, .06), .065, white_, (1.6, .8, .8), seg=(8, 5), **k)
    for i in range(9):
        x = -2.55 + i * .26
        if x > -1.35:
            break
        spike('ridge', o + V(x, 0, .42 + (x + 2.6) * .24), o + V(x - .10, 0, .66 + (x + 2.6) * .26), .12, green, sides=4, **k)
    cap_, band = plain('croc_hat', '#d98a34', '#ffd894', rough=.85), plain('penguin_leather', '#7a3f1c', '#d08a50', rough=.7)
    c = o + V(1.05, 0, 1.18)
    lathe('hat', [(0, .0001), (0, .46), (.05, .48), (.07, .26), (.28, .22), (.33, .12), (.30, .0001)], cap_, origin=c, axis=(-.12, 0, 1), seg=20, sharp=50, **k)
    lathe('band', [(.07, .262), (.07, .275), (.14, .265), (.14, .25)], band, origin=c, axis=(-.12, 0, 1), seg=20, sharp=50, **k)
    for i, (x, y) in enumerate(((-1.6, 1.0), (.1, -1.25), (1.7, 1.0))):
        rosette(o + V(x, y, 0), .52, n, 7, seed=i + 1, turn=i)
    hibiscus(frame(c + V(.10, .27, .14), (.4, 1, .3)), .16, n, *PINK)


def hideout():
    """A low shelter of logs and sacks under leaves, a periscope looks out of it; open towards +x."""
    n = 'a_hideout'
    o, k, log = spot(n), dict(node='a_hideout'), bark_mat()
    green = camo('hide_camo')
    for i in range(5):
        for s in (-1, 1):
            cyl('log', o + V(-1.9, s * (1.75 - .03 * i), .22 + i * .36), o + V(1.6 - .1 * i, s * (1.75 - .03 * i), .22 + i * .36), .20, log, seg=11, bevel=.03, **k)
        cyl('log', o + V(-1.85, -1.8, .40 + i * .36), o + V(-1.85, 1.8, .40 + i * .36), .20, log, seg=11, bevel=.03, **k)
    for i in range(3):  # sacks in front, a slit over them
        for j in range(6):
            y = -1.45 + j * .58 + .20 * (i % 2)
            if y > 1.6 or (j > 3 and i > -1):
                continue
            ball('sack', o + V(1.55 - .05 * i, y, .20 + i * .30), .32, plain('sack', '#d8b878', '#fff0c8', rough=.95, shadow='#8a6030'), (.8, 1.05, .56), seg=(14, 9), **k)
    box('dark', (3.0, 3.1, 1.6), o + V(-.3, 0, .95), black('hide_dark', '#1c1712'), bevel=.02, **k)
    loft('roof', [[o + V(x, y, 2.16 + .42 * math.cos(y * .72) + .10 * math.sin(x * 2) + d) for d, line in ((.06, (-2.15, -1.4, -.7, 0, .7, 1.4, 2.15)), (-.10, (2.15, 1.4, .7, 0, -.7, -1.4, -2.15))) for y in line] for x in (-2.15, -1.2, -.3, .7, 1.75)], green, bevel=0, sharp=60, **k)
    rnd = random.Random(3)
    for i in range(26):
        x, y = rnd.uniform(-2.1, 1.75), rnd.uniform(-2.1, 2.1)
        a = rnd.uniform(0, math.tau)
        big_leaf(o + V(x, y, 2.18 + .42 * math.cos(y * .72)), (math.cos(a), math.sin(a), .35), rnd.uniform(.7, 1.1), .42, n, GREENERY[i % 3], droop=.45, n=4)
    steel_ = iron('periscope', '#6a7238', .2, 9, edge_color='#e0e8a0')
    tube('pipe', [o + V(-.3, .5, 2.2), o + V(-.3, .5, 3.35), o + V(.15, .5, 3.35)], .15, steel_, corner=.12, sides=12, **k)
    ring('rim', o + V(.17, .5, 3.35), (1, 0, 0), .17, .05, grey_(), seg=16, sides=6, **k)
    ball('lens', o + V(.14, .5, 3.35), .14, surface('lens_blue', '#4ab0ff', rough=.06, edge=0, wear=0, tone=.2), (.4, 1, 1), seg=(12, 8), **k)
    for s in (-1, 1):
        lamp('eye', [o + V(1.22, .75 + s * .16 + a, 1.28 + b) for a, b in ((-.07, 0), (0, -.05), (.07, 0), (0, .05))], '#fff8d0', '#ffd23a', out=(1, 0, 0), inset=.5, node=n)
    woodcrate(o + V(1.9, 1.75, 0), .62, n, 14)
    for i, (x, y) in enumerate(((2.1, -1.5), (-2.2, 1.9), (-2.1, -2.0), (.2, 2.3))):
        rosette(o + V(x, y, 0), .72, n, 7, seed=i + 9, turn=i)


def copter():
    """An old helicopter that the jungle has taken; +x is its nose."""
    n = 'a_copter'
    o, k = spot(n), dict(node='a_copter')
    olive, dark_ = iron('copter_olive', '#6f7d38', .32, 13, edge_color='#e6f0a0'), iron('copter_dark', '#4a4a44', .3, 31)
    body = [(-1.0, .30, 1.35, .40), (-.75, .62, 1.32, .66), (.0, .80, 1.25, .82), (.8, .78, 1.20, .80), (1.45, .56, 1.08, .60), (1.75, .24, .98, .28)]
    loft('cabin', [[o + V(x, math.cos(a) * w, z + math.sin(a) * h) for a in (math.tau * i / 20 for i in range(20))] for x, w, z, h in body], olive, bevel=0, sharp=180, **k)
    glass_ = surface('cab_glass', '#5fb4e8', rough=.12, edge=.3, wear=0, scratch=0, dirt=0, tone=.3, wheel=True)
    ball('glass', o + V(1.02, 0, 1.36), .70, glass_, (.98, 1.02, .80), seg=(22, 14), **k)
    for a in (-1, 0, 1):
        tube('frame', [o + V(1.02 + math.cos(t) * .705, a * .36 * math.cos(t * .4), 1.36 + math.sin(t) * .58) for t in (-.3, .1, .5, .9, 1.3, 1.6)], .035, olive, corner=0, sides=6, **k)
    arm('tail', [o + V(-.85, 0, 1.45), o + V(-1.9, 0, 1.62), o + V(-2.75, 0, 1.78)], [.34, .20, .13], olive, n, sides=12)
    hull('fin', [o + V(x, d, z) for d in (-.05, .05) for x, z in ((-2.35, 1.72), (-2.85, 1.75), (-3.05, 2.55), (-2.75, 2.55))], olive, bevel=.03, **k)
    for i in range(3):
        a = math.tau * i / 3 + .4
        beam('blade', o + V(-2.85, .16, 2.1), o + V(-2.85 + math.cos(a) * .48, .16, 2.1 + math.sin(a) * .48), .12, .03, dark_, up=(0, 1, 0), bevel=.01, **k)
    cyl('mast', o + V(.05, 0, 1.95), o + V(.05, 0, 2.55), .13, dark_, seg=12, **k)
    lathe('hub', [(-.08, .0001), (-.08, .26), (.08, .26), (.16, .0001)], grey_(), origin=o + V(.05, 0, 2.52), axis=(0, 0, 1), seg=16, sharp=35, **k)
    for i, (a, long, drop) in enumerate(((.35, 2.75, .30), (1.92, 2.75, .34), (3.5, 2.70, .28), (5.06, 1.55, .10))):  # one is broken
        d = V(math.cos(a), math.sin(a), 0)
        s = V(-d.y, d.x, 0)
        pts = [(.15, 0), (long * .5, -drop * .25), (long, -drop)]
        loft('rotor', [[o + V(.05, 0, 2.55 + z) + d * r + s * u + V(0, 0, h) for u, h in ((-.15, 0), (.15, 0), (.15, .045), (-.15, .045))] for r, z in pts], dark_, bevel=.01, sharp=40, **k)
    for s in (-1, 1):
        tube('skid', [o + V(-1.0, s * .82, .14), o + V(1.25, s * .82, .14), o + V(1.55, s * .82, .32)], .085, dark_, corner=.12, sides=9, **k)
        for x in (-.55, .75):
            tube('leg', [o + V(x, s * .50, .80), o + V(x, s * .82, .18)], .06, dark_, corner=0, sides=8, **k)
        ring('ring', o + V(-.32, s * .775, 1.30), (0, s, 0), .24, .035, enamel('copter_white', '#fff4e4'), seg=20, sides=6, **k)
        hull('star', [o + V(-.32 + math.cos(math.radians(90 + j * 72)) * .17, s * (.79 + d), 1.30 + math.sin(math.radians(90 + j * 72)) * .17) for j in range(5) for d in (0, .03)], enamel('copter_white', '#fff4e4'), bevel=.01, **k)
    for i, (x, y, z, r) in enumerate(((-.3, .2, 2.02, .55), (.35, -.35, 1.98, .45), (-1.7, .05, 1.78, .45), (1.35, -.9, 0, .75), (-1.2, 1.0, 0, .75), (-2.4, -.5, 0, .7), (.3, 1.35, 0, .6))):
        rosette(o + V(x, y, z), r, n, 7, seed=i + 14, turn=i)
    for a, b in (((-.6, .45, 2.0), (-.9, .95, .6)), ((.1, -.55, 2.0), (.2, -1.0, .5))):
        tube('vine', [o + V(*a), o + (V(*a) + V(*b)) * .5 + V(-.1, .12, .15), o + V(*b)], .05, plain('liana', '#4a9a34', '#a8e060', rough=.7), corner=.2, sides=7, **k)
    hibiscus(frame(o + V(-.25, .30, 2.42), (.6, .3, 1)), .34, n, *ORANGE)
    hibiscus(frame(o + V(1.35, -.95, .62), (.8, -.4, .7)), .30, n, *PINK)


def build():
    for make in (treecamp, croc, hideout, copter):
        make()
