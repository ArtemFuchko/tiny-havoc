"""Things that only the garage of the Nightrider can have. +x is the front."""
import paint
from thingkit import *
from garagenightrider import CYAN, NEON, frame_, groove, panel, plate_

PICTURE, SHARP = 2048, True
paint.LINES = .05


def violet():
    return surface('night_violet', '#7a3ad0', rough=.3, metal=.2, edge=.8, edge_color='#e0c0ff', wear=.12, tone=.16, scratch=.3, dirt=.1)


def lift():
    """Way down to the cellar: a glowing frame, a ramp, warning stripes."""
    o = spot('n_lift')
    box_, vio = plate_(), violet()
    k = dict(node='n_lift')
    box('floor', (3.4, 3.4, .22), o + V(0, 0, .11), box_, bevel=.05, **k)
    for s in (-1, 1):
        box('side', (2.4, .55, 2.7), o + V(-.4, s * 1.35, 1.45), box_, bevel=.10, **k)
        box('trim', (.7, .72, 1.1), o + V(.7, s * 1.35, .75), vio, bevel=.08, **k)
        box('trim', (.7, .72, .6), o + V(.7, s * 1.35, 2.55), vio, bevel=.08, **k)
        glow_rod('neon', o + V(.88, s * 1.02, .35), o + V(.88, s * 1.02, 2.8), .06, NEON, node='n_lift')
        for i, (z, h) in enumerate(((.62, .72), (2.32, .56))):
            panel(frame(o + V(-.55, s * 1.62, z), (0, s, 0)), 1.7, h, plate_(i + 1), 'n_lift')
        heads(frame(o + V(1.05, s * 1.35, 0), (1, 0, 0)), [(0, -.24, z) for z in (.35, 1.15, 2.38, 2.72)], 'n_lift', .05)
        lamp('panel', [o + V(.0 + a, s * 1.64, 1.6 + b) for a, b in ((-.5, -.3), (.5, -.3), (.5, .3), (-.5, .3))], '#7ff0ff', '#4a6aff', out=(0, s, 0), node='n_lift')
    box('top', (2.6, 3.4, .5), o + V(-.4, 0, 2.95), box_, bevel=.10, **k)
    for i in range(3):
        panel(frame(o + V(-1.2 + i * .82, 0, 3.19), (0, 0, 1), (0, 1, 0)), .72, 2.7, plate_(i), 'n_lift', cut=.14)
    glow_rod('neon', o + V(.95, -1.05, 2.8), o + V(.95, 1.05, 2.8), .06, NEON, node='n_lift')
    lamp('arrow', [o + V(.93, a, 3.0 + b) for a, b in ((-.3, .14), (.3, .14), (0, -.16))], '#fff4a0', '#ffb82e', out=(1, 0, 0), node='n_lift')
    box('hole', (1.9, 2.1, .06), o + V(-.4, 0, .25), black(), bevel=.01, **k)
    box('platform', (1.5, 2.0, .10), o + V(-.4, 0, .30), hazard(), bevel=.03, **k)
    hull('ramp', [o + V(x, y, z) for y in (-1.0, 1.0) for x, z in ((.9, .30), (.9, .05), (2.2, .02), (2.2, .08))], vio, bevel=.03, **k)


def disco():
    """Mirror ball that hangs from a stand."""
    o = spot('n_disco')
    grey, box_ = bright(), plate_()
    k = dict(node='n_disco')
    lathe('foot', [(0, .0001), (0, .92), (.12, .92), (.16, .84), (.26, .80), (.28, .0001)], box_, origin=o, axis=(0, 0, 1), seg=30, sharp=30, **k)
    ring('halo', o + V(0, 0, .15), (0, 0, 1), .90, .035, violet(), seg=30, sides=6, **k)
    heads(frame(o + V(0, 0, .27), (0, 0, 1)), [(0, math.cos(t) * .62, math.sin(t) * .62) for t in (math.tau * i / 6 for i in range(6))], 'n_disco', .055)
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
    vio, box_ = violet(), plate_()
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
    box('sole', (1.1, 2.0, .12), o + V(0, 0, .06), frame_(), bevel=.03, **k)
    heads(frame(o + V(0, 0, .34), (0, 0, 1), (0, 1, 0)), [(0, x, y) for y in (-.78, .78) for x in (-.34, .34)], 'n_bolt', .05)
    for y in (-.4, .4):
        cyl('leg', o + V(-.05, y, .3), o + V(-.05, y, 1.2), .09, box_, seg=10, **k)
    for i in range(3):
        glow_ball(o + V(.5, -.5 + i * .5, .20), .09, ('#ffe04a', '#ff6af0', '#5ad0ff')[i], 'n_bolt', n=8, rows=4)


def speakers():
    o = spot('n_speakers')
    box_, cone_ = plate_(), dark('cone', '#1f1c28', edge=.6, edge_color='#7a70a8')
    k = dict(node='n_speakers')
    for y, h, turn in ((-.95, 2.7, 10), (.95, 2.3, -14)):
        m = place(o + V(0, y, 0), (0, 0, turn))
        box('case', (1.1, 1.35, h), m @ V(0, 0, h / 2), box_, rot=(0, 0, turn), bevel=.09, **k)
        d = m.to_3x3() @ V(1, 0, 0)
        box('front', (.10, 1.16, h - .22), m @ V(.545, 0, h / 2), frame_(), rot=(0, 0, turn), bevel=.03, detail=1.1, **k)
        box('foot', (1.0, 1.2, .10), m @ V(0, 0, .05), frame_(), rot=(0, 0, turn), bevel=.03, **k)
        for s in (-1, 1):
            panel(frame(m @ V(0, s * .67, h / 2), m.to_3x3() @ V(0, s, 0)), .82, h - .5, plate_(1), 'n_speakers', thick=.05)
            tube('handle', [m @ V(-.2, s * .70, h * .80), m @ V(-.2, s * .84, h * .80), m @ V(.2, s * .84, h * .80), m @ V(.2, s * .70, h * .80)], .035, bright(), corner=.05, sides=7, detail=1.2, **k)
        heads(m, [(.595, y, z) for y in (-.46, .46) for z in (.24, h - .24)], 'n_speakers', .045)
        for z, r in ((h * .34, .48), (h * .76, .28)):
            c = m @ V(.58, 0, z)
            lathe('cone', [(.04, r), (.07, r * .92), (-.10, r * .35), (-.02, r * .28), (.03, .0001)], cone_, origin=c, axis=d, seg=26, sharp=40, **k)
            n = 26
            ax, up = m.to_3x3() @ V(0, 1, 0), V(0, 0, 1)
            pt = lambda t, q: c + d * .09 + (ax * math.cos(t) + up * math.sin(t)) * q
            kit._glow('ring', [pt(math.tau * i / n, q) for q in (r * .98, r * 1.14) for i in range(n)], [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)], [('#e080ff' if q == 0 else '#8a3aff') for q in range(2) for _ in range(n)], node='n_speakers')
        for s in (-1, 1):
            glow_rod('neon', m @ V(.60, s * .53, .20), m @ V(.60, s * .53, h - .20), .035, CYAN if s > 0 else NEON, node='n_speakers')


def dj():
    """Turntables on a glowing desk, 3 m along y."""
    o = spot('n_dj')
    box_, vio, disc_ = plate_(), violet(), dark('vinyl', '#1c1a24', edge=.6, edge_color='#8a86a8')
    k = dict(node='n_dj')
    box('desk', (1.4, 3.1, 1.0), o + V(0, 0, .6), box_, bevel=.10, **k)
    for y in (-1.45, 1.45):
        box('corner', (1.55, .42, 1.15), o + V(0, y, .62), vio, bevel=.09, **k)
    box('bezel', (.10, 1.9, .66), o + V(.69, 0, .62), frame_(), bevel=.035, detail=1.1, **k)
    for s in (-1, 1):
        heads(frame(o + V(.775, s * 1.45, .62), (1, 0, 0)), [(0, y, z) for y in (-.12, .12) for z in (-.44, .44)], 'n_dj', .045)
        panel(frame(o + V(0, s * 1.66, .62), (0, s, 0)), 1.1, .72, plate_(1), 'n_dj', thick=.05)
    for i in range(5):
        box('rib', (1.34, .05, .06), o + V(0, -.42 + i * .21, 1.115), frame_(), bevel=.015, seg=1, **k)
    lamp('screen', [o + V(.75, a, .62 + b) for a, b in ((-.8, -.22), (.8, -.22), (.8, .22), (-.8, .22))], '#c8faff', '#2aa8ff', out=(1, 0, 0), node='n_dj')
    for s in (-1, 1):
        c = o + V(0, s * .85, 1.12)
        cyl('plate', c, c + V(0, 0, .06), .56, bright(), seg=30, bevel=.02, **k)
        cyl('vinyl', c + V(0, 0, .06), c + V(0, 0, .10), .50, disc_, seg=30, bevel=.01, **k)
        cyl('label', c + V(0, 0, .10), c + V(0, 0, .115), .18, surface('label' + str(s), '#ff4ad0' if s > 0 else '#3ad0ff', rough=.4, wear=0, scratch=0), seg=18, bevel=0, **k)
        tube('arm', [c + V(-.5, s * .48, .12), c + V(-.1, s * .42, .20), c + V(.18, s * .22, .13)], .03, bright(), corner=.1, sides=6, **k)
    box('mixer', (.9, .42, .14), o + V(0, 0, 1.16), vio, bevel=.04, **k)
    for i in range(6):
        glow_ball(o + V(-.3 + .3 * (i % 3), -.1 + .2 * (i // 3), 1.27), .05, ('#ffe04a', '#5aff8a', '#ff5a7a')[i % 3], 'n_dj', n=6, rows=3)


def neonlamp():
    o = spot('n_lamp')
    box_ = plate_()
    k = dict(node='n_lamp')
    lathe('foot', [(0, .0001), (0, .48), (.24, .46), (.32, .30), (.9, .24), (1.0, .14), (3.0, .11), (3.1, .24), (3.22, .24), (3.24, .0001)], box_, origin=o, axis=(0, 0, 1), seg=8, sharp=25, **k)
    for i in range(6):
        a, b = math.tau * i / 6, math.tau * (i + 1) / 6
        p = lambda t, r, z: o + V(math.cos(t) * r, math.sin(t) * r, z)
        lamp('pane', [p(a, .26, 3.26), p(b, .26, 3.26), p(b, .44, 4.05), p(a, .44, 4.05)], '#f4d4ff', '#a83aff', out=p((a + b) / 2, 1, 0) - o, inset=.55, node='n_lamp')
        beam('rib', p(a, .28, 3.22), p(a, .46, 4.08), .06, .06, box_, bevel=.012, **k)
    lathe('roof', [(4.05, .0001), (4.05, .62), (4.15, .62), (4.45, .30), (4.6, .12), (4.85, .10), (4.86, .0001)], box_, origin=o, axis=(0, 0, 1), seg=6, sharp=25, **k)


def build():
    for make in (lift, disco, bolt_, speakers, dj, neonlamp):
        make()
