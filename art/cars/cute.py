"""CUTE: a puffed-up pink retro coupe with a giant bow, heart hubcaps and heart cannons."""
from bodywork import *
from kit import *
from paint import *
from shapes import *
from sheets import Sheet
from trim import *
from wheels import *
from windows import *

PAINT = '#f9589f'
CREAM = '#f4e6d8'


def livery():
    s = Sheet('cute', PAINT)
    s.fill('top', [(2.3, .16), (1.6, .30), (.6, .33), (-3, .33), (-3, 0), (2.3, 0)], CREAM)
    s.fill('rear', [(0, 0), (0, 3), (.33, 3), (.33, 0)], CREAM)
    s.fill('front', [(0, 1.15), (0, 3), (.33, 3), (.30, 1.4), (.18, 1.15)], CREAM)
    s.seam('top', [(3, .0), (-3, .0)], .013)
    s.seam('top', [(2.2, .40), (1.5, .60), (.62, .66)], .015)
    s.seam('top', [(-1.45, 0), (-1.5, .55), (-2.0, .5), (-2.25, 0)])
    s.seam('side', [(.60, 1.5), (.66, 1.20), (.56, .52), (-.40, .52), (-.60, .84), (-.62, 1.6)])
    s.rivets('top', [(2.0, .10), (2.0, .20)])
    return s.ready()


def build():
    sheet = livery()
    spark = lambda g, b: g.mix(g.mul(g.smooth(.80, .86, g.noise(38.0, 2.0, .7, offset=44.0)), .35), b, '#ffffff')
    pink = surface('paint', PAINT, rough=.22, paint=True, sheet=sheet, custom=spark, edge=.6, edge_color='#ffd0ea', wear=.16, wear_color='#c47a86', tone=.15, scratch=.12, shadow='#94305f', dirt=.08, gradient=.04)
    bow_m = surface('bow', '#f0408f', rough=.35, paint=True, custom=spark, edge=.85, edge_color='#ffc6e6', wear=.06, tone=.24, scratch=0, shadow='#8a1f55', dirt=0, gradient=.04)
    bow_in = surface('bow_in', '#a31d5e', rough=.6, paint=True, edge=.4, edge_color='#ff9ccb', wear=0, tone=.2, scratch=0, dirt=0)
    ruby = surface('ruby', '#cf2462', rough=.15, edge=.9, edge_color='#ff9cc0', wear=0, tone=.22, scratch=.1, dirt=0, wheel=True)
    ch, bk, dk, gl = chrome(), black(), dark(), glass()
    ch2 = surface('chrome_wheel', '#c9c9d4', rough=.14, metal=.9, edge=1.0, edge_color='#ffffff', wear=.05, tone=.15, scratch=.2, dirt=.08, wheel=True)
    tyre = rubber(custom=tread_paint(22, (0.0,), .36))

    r = .70
    hub('wheel_front', 1.32, 1.14, r, True)
    hub('wheel_front', -1.32, 1.16, r, False)
    wheel('wheel_front', r, .52, .50, dict(tyre=tyre, lip=ch2, dish=dk, spoke=ch2, hub=ch2), depth=.10, spokes=0, nuts=0, lip=.03, hub_r=.01, seg=36)
    m = frame((0, 40 + .20, 0), (0, 1, 0))
    m = m @ Matrix.Rotation(math.pi / 2 if abs(m.col[2].z) < .5 else 0, 4, 'X')
    flat_shape('heart_rim', heart(.47), m, ch2, -.02, .10, bevel=.018, hole=.80, node='wheel_front', detail=1.4)
    # puffed ruby heart
    ol = heart(.35)
    rings = [[m @ V(d, a * k, (b + .005) * k) for a, b in ol] for d, k in ((0, 1.0), (.05, .97), (.085, .80), (.11, .5), (.12, .08))]
    loft('heart_gem', rings, ruby, sharp=70, node='wheel_front', detail=1.4)

    # round body
    body = shell('body', [
        (2.24, .52, .56, .74, .96, 1.06, .66), (2.14, .80, .44, .74, 1.12, 1.26, .68), (1.80, 1.00, .36, .72, 1.28, 1.50, .70), (1.20, 1.08, .32, .72, 1.36, 1.64, .72),
        (.60, 1.06, .30, .72, 1.36, 1.68, .76), (.0, 1.02, .30, .72, 1.34, 1.60, .80), (-.70, 1.00, .30, .72, 1.34, 1.60, .78), (-1.30, .94, .34, .74, 1.28, 1.52, .74),
        (-1.80, .84, .42, .76, 1.16, 1.32, .70), (-2.12, .62, .56, .78, 1.00, 1.08, .66)], pink, crease={2: .2, 4: .15, 5: .1, 9: .1, 10: .15, 12: .2, 'ends': .3})
    wells(body, bk, [(1.32, r, r), (-1.32, r, r)], y0=.82)
    for nm, x, k in (('front', 1.32, 1), ('rear', -1.32, -1)):
        fender(f'{nm}_arch', x, r, pink, r + .04, .66, 1.52, a0=-14, a1=194, swell=.24, front=.10 if k > 0 else .04, back=.04 if k > 0 else .10, peak=90, flat=.35, lip=.05, steps=14, sym='mirror')
    # a dome instead of a faceted cabin, the windows follow it
    dome = [(.92, .50, 1.50, 1.60), (.74, .90, 1.44, 1.72), (.34, .96, 1.42, 2.08), (-.14, .95, 1.42, 2.27), (-.62, .92, 1.42, 2.24), (-1.06, .88, 1.40, 2.02), (-1.44, .78, 1.36, 1.68), (-1.64, .50, 1.36, 1.48)]
    rings = []
    for x, w, z0, z1 in dome:
        h = z1 - z0
        rings.append(half_ring(x, [(0, z0 - .12), (w * .9, z0 - .12), (w, z0), (w * .985, z0 + h * .34), (w * .88, z0 + h * .70), (w * .62, z0 + h * .93), (w * .30, z1), (0, z1 + .01)]))
    roof = loft('cabin', rings, pink, sub=2, crease={'ends': .2}, sym='center')
    shape = tree_of([roof])
    pane('windshield', shape, [(-.74, 1.60), (.74, 1.60), (.56, 2.04), (-.56, 2.04)], 'front', bow_m, gl, rim=.055, sym='center')
    pane('back_window', shape, [(-.52, 1.60), (.52, 1.60), (.40, 1.98), (-.40, 1.98)], 'back', bow_m, gl, rim=.05, sym='center')
    pane('side_front', shape, [(.40, 1.60), (-.20, 1.60), (-.20, 2.02), (.16, 2.00)], 'side', bow_m, gl, rim=.045)
    pane('side_rear', shape, [(-.30, 1.60), (-.92, 1.60), (-.74, 1.92), (-.30, 2.01)], 'side', bow_m, gl, rim=.045, corner=.12)
    skin = tree_of([body])
    sticker('hood', [body], (1.30, 0), .98)
    for sd, nm in ((1, 'left'), (-1, 'right')):
        sticker(nm, [body], (.0, .98), .58, side=sd)
    box('sill', (1.3, .22, .12), (0, 1.0, .36), ch, bevel=.04, seg=3, sym='mirror')
    box('handle', (.17, .035, .035), (-.40, 1.045, 1.24), ch, bevel=.012, sym='mirror')

    # face: round lamps, chrome grille, bumper
    f = frame((2.25, 1.02, 1.04), V(1, .12, .12))
    lathe('lamp_ring', [(-.36, .22), (-.02, .29), (.04, .30), (.075, .276), (.06, .235), (.0, .215), (.0, .0001)], ch, origin=f.translation, axis=f.col[0].to_3d(), seg=26, sharp=60, sym='mirror')
    bulb('light', f @ V(.02, 0, 0), f.col[0].to_3d(), .215, '#fffbe6', '#ffc24a', dome=.28, sym='mirror')
    g = frame((2.34, 0, .86), (1, 0, .10))
    arc = [(math.cos(math.radians(a)) * .46, math.sin(math.radians(a)) * .34 - .02) for a in range(0, 181, 15)] + [(-.46, -.14), (.46, -.14)]
    flat_shape('grille_rim', arc, g, ch, -.10, .06, bevel=.02, hole=.84, sym='center')
    flat_shape('grille_bed', [(a * .9, b * .9) for a, b in arc], g, bk, -.10, .0, bevel=0, sym='center')
    for z, w in ((-.08, .74), (.0, .74), (.08, .72), (.16, .62), (.235, .44)):
        tube('grille_bar', [g @ V(.02, -w / 2, z), g @ V(.035, 0, z), g @ V(.02, w / 2, z)], .020, ch, corner=0, sides=6, sym='center')
    tube('bumper', [(2.44, 0, .50), (2.42, .70, .50), (2.26, 1.16, .50), (1.96, 1.44, .50)], .16, ch, corner=.3, steps=5, sides=12, sym='mirror')
    ball('bumper_end', (1.96, 1.44, .50), .16, ch, seg=(12, 8), sym='mirror')
    tube('overrider', [(2.52, .54, .24), (2.63, .55, .36), (2.65, .55, .52), (2.61, .55, .74), (2.48, .54, .84)], .115, ch, corner=.1, sides=10, sym='mirror')
    for z, x in ((.24, 2.52), (.84, 2.48)):
        ball('over_end', (x, .54, z), .115, ch, seg=(10, 6), sym='mirror')

    # tail
    tube('bumper_r', [(-2.36, 0, .50), (-2.34, .70, .50), (-2.20, 1.16, .50), (-1.92, 1.46, .50)], .125, ch, corner=.3, steps=5, sides=12, sym='mirror')
    ball('bumper_r_end', (-1.92, 1.46, .50), .125, ch, seg=(12, 8), sym='mirror')
    tube('overrider_r', [(-2.42, .54, .26), (-2.52, .55, .38), (-2.54, .55, .54), (-2.48, .55, .74)], .095, ch, corner=.1, sides=10, sym='mirror')
    ball('over_r_end', (-2.48, .55, .74), .095, ch, seg=(10, 6), sym='mirror')
    h = frame((-2.30, 1.02, 1.02), V(-1, .16, .10))
    h = h @ Matrix.Rotation(0, 4, 'X')
    flat_shape('tail_rim', heart(.22), h, ch, -.20, .05, bevel=.014, hole=.80, sym='mirror')
    ol = heart(.18)
    kit._glow('tail_heart', [h @ V(.055, 0, .02)] + [h @ V(.03, a, b) for a, b in ol], [(0, 1 + i, 1 + (i + 1) % len(ol)) for i in range(len(ol))], ['#ff9a9a'] + ['#e0122e'] * len(ol), sym='mirror')
    cyl('pipe', (-2.0, .30, .40), (-2.46, .30, .38), .085, ch, seg=16, bevel=.014, sym='mirror')
    cyl('pipe_in', (-2.36, .30, .385), (-2.466, .30, .38), .06, bk, seg=14, bevel=0, sym='mirror')
    mark('flame_0', (-2.46, .30, .38), (-1, 0, 0), .85)
    mark('flame_1', (-2.46, -.30, .38), (-1, 0, 0), .85)

    # heart cannons
    c = V(1.02, 1.00, 1.98)
    hull('gun_foot', [c + V(x, y, z) for x, y, z in ((-.24, -.15, -.44), (.18, -.15, -.44), (-.24, .15, -.44), (.18, .15, -.44), (-.20, -.13, -.32), (.14, -.13, -.32), (-.20, .13, -.32), (.14, .13, -.32))], dk, bevel=.02, sym='mirror')
    hull('gun_neck', [c + V(x, y, z) for x, y, z in ((-.14, -.09, -.34), (.10, -.09, -.34), (-.14, .09, -.34), (.10, .09, -.34), (-.08, -.06, -.10), (.06, -.06, -.10), (-.08, .06, -.10), (.06, .06, -.10))], dk, bevel=.015, sym='mirror')
    lathe('gun', [(-.40, .0001), (-.42, .10), (-.40, .16), (-.22, .175), (-.20, .155), (-.17, .155), (-.15, .135), (.32, .135), (.36, .15), (.40, .15)], ch, origin=c, axis=(1, 0, 0), seg=20, sharp=30, sym='mirror')
    hm = frame(c + V(.36, 0, 0), (1, 0, 0))
    flat_shape('gun_heart', heart(.27), hm, ch, -.02, .10, bevel=.02, hole=.80, sym='mirror', detail=1.3)
    flat_shape('gun_pink', heart(.225), hm, bow_m, .0, .13, bevel=.016, hole=.74, sym='mirror', detail=1.3)
    flat_shape('gun_deep', heart(.18), hm, ruby, -.02, .045, bevel=.01, sym='mirror')

    # the bow: two ribbon loops, a knot and two tails; it sways a little
    o = V(-.36, 0, 2.27)
    # puffed lobes: gathered at the knot, wide and open at the outer end
    lobe = [(.08, .11, .11, .20, 0), (.26, .17, .20, .26, .02), (.50, .27, .33, .33, .05), (.78, .36, .44, .37, .10), (1.04, .42, .49, .35, .16), (1.24, .42, .45, .30, .20)]
    n, rings = 20, []
    for i, (y, z, h, d, lean) in enumerate(lobe + [(1.27, .41, .39, .25, .20), (1.20, .40, .36, .22, .18), (.95, .38, .30, .20, .12), (.70, .34, .10, .10, .08)]):
        fold = max(0, .16 - y * .14) if i < 6 else 0
        ring_ = []
        for k in range(n):
            t = 2 * math.pi * k / n
            f = 1 + fold * math.cos(5 * t + .5)
            c_, s_ = math.cos(t), math.sin(t)
            ring_.append(o + V(c_ * d * f, y - lean * s_ * .8 + (.06 if s_ > 0 and .9 < y else 0) * s_, z + s_ * h * f))
        rings.append(ring_)
    loft('bow_loop', rings[:7], bow_m, caps=False, sub=1, sym='mirror', node='bow', detail=1.3)
    loft('bow_hollow', rings[6:], bow_in, caps=False, sub=0, sym='mirror', node='bow', detail=.7)
    hull('knot', [o + V(x, y, z) for x, y, z in ((-.27, -.15, -.02), (.27, -.15, -.02), (-.27, .15, -.02), (.27, .15, -.02), (-.30, -.17, .14), (.30, -.17, .14), (-.30, .17, .14), (.30, .17, .14), (-.24, -.14, .28), (.24, -.14, .28), (-.24, .14, .28), (.24, .14, .28))], bow_m, bevel=.06, seg=3, node='bow', sym='center')
    tail = [(o + V(-.10, .10, .04), .16), (o + V(-.40, .30, .10), .22), (o + V(-.74, .52, -.02), .28), (o + V(-1.10, .70, -.10), .34)]
    rings = []
    for i, (q, w) in enumerate(tail):
        s = V(.45, .9, 0).normalized()
        rings.append([q - s * w + V(0, 0, -.025), q - s * w + V(0, 0, .025), q + V(0, 0, .06), q + s * w + V(0, 0, .025), q + s * w + V(0, 0, -.025), q + V(-.0, 0, .0)])
    last = rings[-1]
    rings[-1] = [last[0] + V(-.10, .02, -.02), last[1] + V(-.10, .02, -.02), last[2] + V(.16, -.08, 0), last[3] + V(-.10, .10, 0), last[4] + V(-.10, .10, 0), last[5] + V(.16, -.08, 0)]
    loft('bow_tail', rings, bow_m, sub=1, crease={0: .6, 1: .6, 3: .6, 4: .6, 'ends': .9}, sym='mirror', node='bow')
    pivot('bow', o)
