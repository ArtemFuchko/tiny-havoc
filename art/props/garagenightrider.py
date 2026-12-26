"""The garage of the Nightrider: black armour plates with bevelled edges, neon tubes in grooves, a machine that hums beside it."""
import paint
from garagekit import *
from ironkit import hazard

PICTURE, SHARP = 2560, True
paint.LINES = .06
NEON = ('#c04aff', '#f6dcff', '#c04aff')
CYAN = ('#2ad4ff', '#e4fbff', '#2ad4ff')


def plate_(i=0):
    return dark('night_plate%d' % (i % 3), ('#54497a', '#463c68', '#62578a')[i % 3], edge=1.0, edge_color='#a99cf0', wear=.16, wear_color='#8d86ae', tone=.18, scratch=.5, dirt=.12, wheel=True)


def frame_():
    return dark('night_frame', '#241f33', edge=1.0, edge_color='#8f82e0', wear=.12, wear_color='#7a72a0', tone=.16, scratch=.4, dirt=.1, wheel=True)


def groove(o, a, b, node, colors=NEON, r=.055, out=(0, 0, 0)):
    """A tube of light in a dark channel with two clamps."""
    a, b = V(a), V(b)
    d = (b - a).normalized()
    n = V(out)
    beam('channel', o + a - n * .02, o + b - n * .02, .22, .07, frame_(), up=n, bevel=.018, detail=.9, node=node)
    glow_rod('neon', o + a + n * .055 + d * .05, o + b + n * .055 - d * .05, r, colors, node=node)
    for p in (a + d * .10, b - d * .10):
        beam('clamp', o + p + n * .05 - d * .045, o + p + n * .05 + d * .045, .19, .13, plate_(2), up=n, bevel=.02, detail=1.2, node=node)


def panel(m, w, h, mat, node, thick=.09, cut=.16, detail=1.0, screws=True):
    """Armour plate with two cut corners; looks along +x of the matrix."""
    line = [(-w / 2 + cut, -h / 2), (w / 2, -h / 2), (w / 2, h / 2 - cut), (w / 2 - cut, h / 2), (-w / 2, h / 2), (-w / 2, -h / 2 + cut)]
    flat_shape('panel', line, m, mat, 0, thick, bevel=.028, detail=detail, node=node)
    if screws:
        bolts('bolt', [(m @ V(thick, x * (w / 2 - .11), z * (h / 2 - .11)), m.to_3x3() @ V(1, 0, 0)) for x, z in ((-1, 1), (1, -1))], .042, bolt_mat(), detail=1.5, node=node)


def walls_():
    node = 'nightrider_walls'
    o = walls(node, plate_(1), frame_(), post=frame_(), post_size=.62, foot=plate_(2), skin=False, inner=plate_(1), floor='#6a6480')
    k = dict(node=node)
    for s in (-1, 1):
        y = s * (B / 2 - .04)
        box('skin', (L - .3, .12, H - .1), o + V(0, y - s * .05, H / 2), frame_(), bevel=.02, detail=.5, **k)
        rows = ((-2.35, .72, 1.1, 1.10), (-2.35, 2.05, 1.1, 1.40), (2.25, .72, 1.1, 1.10), (2.25, 2.05, 1.1, 1.40), (-.05, .48, 3.3, .66))
        for i, (x, z, w, h) in enumerate(rows):
            m = frame(o + V(x, y, z), (0, s, 0))
            panel(m, w, h, plate_(i + (s > 0)), node)
        for i in range(3):  # slits over the window
            box('slit', (2.9 - i * .5, .16, .075), o + V(-.05, y + s * .05, 2.58 + i * .13), plate_(i), bevel=.02, seg=1, **k)
        window(o, (-.05, s * (B / 2 - .03), 1.62), 1.85, .86, frame_(), node, s)
        yy = y + s * .10
        x0, x1, z0, z1 = -1.40, 1.30, .98, 2.32
        for a, b in (((x0, z0), (x1, z0)), ((x1, z0), (x1, z1)), ((x1, z1), (x0, z1)), ((x0, z1), (x0, z0))):
            groove(o, (a[0], yy, a[1]), (b[0], yy, b[1]), node, out=(0, s, 0))
        # Pipes that run along the ground
        for i, (z, r) in enumerate(((.16, .085), (.34, .06))):
            tube('pipe', [o + V(-2.9, yy + s * .05, z), o + V(-1.0, yy + s * .05, z), o + V(-.8, yy + s * .05, z + .0), o + V(2.9, yy + s * .05, z)], r, steel('night_pipe', '#8d86a8', rust=0, wear=.15), sides=9, detail=.9, **k)
    x = L / 2 + .27
    for a, b in (((x, -2.02, .10), (x, -2.02, 2.52)), ((x, 2.02, .10), (x, 2.02, 2.52)), ((x + .06, -2.12, 2.62), (x + .06, 2.12, 2.62))):
        groove(o, a, b, node, r=.07, out=(1, 0, 0))
    # The machine: a cabinet with three screens, a fan, a cable
    p = o + V(-2.2, -3.32, 0)
    box('cabinet', (1.0, .72, 1.95), p + V(0, 0, 1.0), plate_(0), bevel=.09, **k)
    box('foot', (1.16, .88, .22), p + V(0, 0, .12), frame_(), bevel=.05, **k)
    box('head', (1.12, .84, .20), p + V(0, 0, 2.0), frame_(), bevel=.05, **k)
    for i, (c, e) in enumerate((('#8ff4ff', '#1a78d8'), ('#ff8af4', '#8a1ad0'), ('#c8a0ff', '#4a20c0'))):
        z = .62 + i * .46
        box('bezel', (.78, .10, .38), p + V(0, -.36, z), frame_(), bevel=.03, detail=1.3, **k)
        lamp('screen', [p + V(a, -.425, z + b) for a, b in ((-.30, -.13), (.30, -.13), (.30, .13), (-.30, .13))], c, e, out=(0, -1, 0), node=node)
    tube('cable', [p + V(.48, -.1, .5), p + V(.95, -.15, .10), p + V(1.35, .18, .08), p + V(1.4, .42, .6)], .06, rubber('night_cable', '#2c2738'), corner=.3, sides=8, **k)
    # A gas bottle that glows, tyres
    q = o + V(.55, -3.42, 0)
    lathe('bottle', [(0, .0001), (0, .30), (.05, .34), (.95, .34), (1.12, .22), (1.18, .12), (1.30, .12), (1.32, .0001)], plate_(2), origin=q, axis=(0, 0, 1), seg=20, sharp=40, detail=1.3, **k)
    for z in (.32, .72):
        ring('halo', q + V(0, 0, z), (0, 0, 1), .355, .045, frame_(), seg=22, sides=6, **k)
    for i in range(3):
        a = -math.pi / 2 + (i - 1) * .75
        glow_rod('neon', q + V(math.cos(a) * .35, math.sin(a) * .35, .38), q + V(math.cos(a) * .35, math.sin(a) * .35, .66), .045, CYAN, node=node)
    tyre(o + V(1.65, -3.48, 0), node, stack=2)
    tuft(o + V(2.55, -3.35, 0), node, .34, seed=2)
    tuft(o + V(3.5, 3.2, 0), node, .34, seed=4)


def roof_():
    node = 'nightrider_roof'
    o = spot(node)
    k = dict(node=node)
    prof = [(-3.12, H - .25), (-3.12, H + .32), (-2.35, H + 1.00), (2.35, H + 1.00), (3.12, H + .32), (3.12, H - .25)]
    loft('roof', [[o + V(x, y, z) for y, z in prof] for x in (-3.55, 3.55)], frame_(), bevel=.07, sharp=30, detail=.7, **k)
    # Plates on the slopes and on the top
    for s in (-1, 1):
        n = V(0, s * .68, .77).normalized()
        for i in range(4):
            c = o + V(-2.62 + i * 1.75, s * 2.76, H + .69)
            m = frame(c, n, (1, 0, 0)) @ place((0, 0, 0), (90, 0, 0))
            panel(m, 1.62, .92, plate_(i + (s > 0)), node, cut=.2)
        for i in range(4):
            panel(frame(o + V(-2.62 + i * 1.75, s * 3.10, H + .02), (0, s, 0)), 1.62, .44, plate_(i + 1), node, cut=.1, screws=False)
    for i in range(6):
        m = frame(o + V(-2.75 + i * 1.10, 0, H + .99), (0, 0, 1), (0, 1, 0))
        flat_shape('slat', [(-1.05, -.46), (1.05, -.46), (1.05, .30), (.88, .46), (-1.05, .46)], m, plate_(i), 0, .10 + .03 * (i % 2), bevel=.03, **k)
    for y in (-1.52, 1.52):
        beam('rail', o + V(-3.62, y, H + 1.10), o + V(3.62, y, H + 1.10), .56, .28, plate_(2), bevel=.07, **k)
        groove(o, (-3.35, y, H + 1.25), (3.35, y, H + 1.25), node, r=.065, out=(0, 0, 1))
        for x in (-3.62, 3.62):
            box('end', (.24, .74, .46), o + V(x, y, H + 1.08), frame_(), bevel=.06, **k)
    for s in (-1, 1):
        groove(o, (3.58, s * 2.98, H + .30), (3.58, s * 2.20, H + .98 - .0), node, out=(1, 0, 0))
        box('block', (.56, .78, .86), o + V(3.40, s * 2.92, H + .02), plate_(0), bevel=.10, **k)
        lamp('eye', [o + V(3.69, s * 2.92 + a, H + .04 + b) for a, b in ((-.2, -.10), (.2, -.10), (.2, .10), (-.2, .10))], '#f6dcff', '#a030ff', out=(1, 0, 0), node=node)
    box('badge', (.24, 1.7, .86), o + V(3.62, 0, H + .50), plate_(2), bevel=.10, **k)
    box('badge_in', (.14, 1.36, .56), o + V(3.72, 0, H + .50), frame_(), bevel=.05, detail=1.2, **k)
    zig = [(-.50, -.18), (-.16, .20), (.02, -.04), (.34, .20), (.50, .20), (.06, -.20), (-.12, .02), (-.34, -.18)]
    v = [o + V(3.81, a, H + .50 + b) for a, b in zig]
    kit._glow('sign', v, [tuple(range(len(v)))], ['#eefcff', '#6adcff', '#eefcff', '#6adcff'] * 2, node=node)
    # An air machine at the back
    box('air', (1.15, 1.5, .55), o + V(-2.45, 0, H + 1.35), plate_(0), bevel=.08, **k)
    lathe('fan_ring', [(0, .50), (.12, .50), (.12, .40), (.02, .38)], frame_(), origin=o + V(-2.45, 0, H + 1.61), axis=(0, 0, 1), seg=24, sharp=35, detail=1.2, **k)
    for i in range(5):
        a = math.tau * i / 5
        hull('blade', [o + V(-2.45, 0, H + 1.66) + V(math.cos(a + t) * r, math.sin(a + t) * r, z) for r, t, z in ((.06, 0, 0), (.36, .1, .05), (.36, .75, -.03), (.06, .8, 0), (.2, .4, .05))], steel('night_blade', '#a49dc4', rust=0), bevel=.01, detail=1.3, **k)


def build():
    walls_()
    gate('nightrider_gate', dark('night_slat', '#4b4562', edge=1.0, edge_color='#a99cf0', wear=.08, scratch=.4, wheel=True), bar=hazard('night_hazard', '#a23cf0', wide=.5, edge_color='#f0c8ff'))
    roof_()
