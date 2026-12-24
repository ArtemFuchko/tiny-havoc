"""MILITARY: a wide camouflaged rapid-response truck with two rocket pods, a dish and a long antenna."""
from bodywork import *
from kit import *
from paint import *
from shapes import *
from sheets import Sheet
from trim import *
from wheels import *
from windows import *

PAINT = '#6c7a36'


def camo(g, base):
    """Four-colour camouflage with crisp, slightly angular patches, the same on every side of the car."""
    def patch(offset, level):
        n = g.noise(1.35, 1.8, 0.5, vec=g.stretched(1.25, 1.0, 1.25), offset=offset, warp=0.6)
        return g.smooth(level, level + 0.012, n)
    c = g.mix(patch(3.1, 0.535), base, '#ad8e4e')
    c = g.mix(patch(8.4, 0.545), c, '#3f5a2c')
    return g.mix(patch(14.2, 0.60), c, '#46392c')


def livery():
    s = Sheet('military', PAINT)
    s.seam('top', [(2.5, 0), (.66, 0)], .014)
    s.seam('top', [(.72, 0), (.74, .78), (2.02, .74), (2.3, .52)])
    s.seam('side', [(.72, 1.6), (.74, 1.30), (.62, .70), (-.36, .70), (-.58, 1.0), (-.60, 1.6)])
    s.rivets('top', [(.85, .66), (1.9, .62), (2.1, .2), (-.2, .5), (-.8, .5)])
    return s.ready()


def build():
    sheet = livery()
    skin_m = surface('paint', PAINT, rough=.55, paint=True, sheet=sheet, custom=lambda g, b: camo(g, b), edge=.6, edge_color='#dcd68c', wear=.28, wear_color='#b98a5c', tone=.14, scratch=.3, dirt=.35)
    pod = surface('pod', PAINT, rough=.55, paint=True, custom=lambda g, b: camo(g, b), edge=.75, edge_color='#dcd68c', wear=.28, wear_color='#c08a58', tone=.14, scratch=.35)
    olive = surface('olive', '#8b9240', rough=.5, paint=True, edge=.95, edge_color='#e2e08a', wear=.2, tone=.2, wheel=True)
    dk, bk, st, gl = dark(), black(), steel(rust=.15), glass()
    red = surface('warhead', '#c4201c', rough=.3, edge=.6, edge_color='#ffb0a0', wear=.12, tone=.2, dirt=.05)
    tyre = rubber('tyre', '#39363e', dirt=.4)
    rim = dark('rim', '#3a3a34', rough=.5, wear=.15)

    r = .76
    hub('wheel_front', 1.42, 1.27, r, True)
    hub('wheel_front', -1.42, 1.29, r, False)
    wheel('wheel_front', r, .66, .44, dict(tyre=tyre, lip=olive, dish=bk, spoke=rim, hub=st), depth=.17, spokes=6, spoke=(.09, .06), tread='lugs', lugs=16, lug_h=.035, lug_skew=4, band=olive, seg=36)

    box('chassis', (3.9, 1.30, .40), (0, 0, .72), dk, bevel=.04, sym='center')
    body = shell('body', [
        (2.42, 1.00, .74, .92, 1.16, 1.22, .78), (2.20, 1.20, .70, .96, 1.30, 1.36, .74), (1.42, 1.26, .68, 1.04, 1.44, 1.56, .62), (.74, 1.16, .66, 1.02, 1.42, 1.66, .66),
        (-.45, 1.12, .66, 1.02, 1.42, 1.66, .74), (-1.00, 1.18, .68, 1.06, 1.48, 1.66, .76), (-1.80, 1.18, .74, 1.08, 1.48, 1.62, .78), (-2.24, 1.02, .88, 1.10, 1.40, 1.50, .78)], skin_m, sub=0, bevel=.035, angle=9, sharp=20)
    wells(body, bk, [(1.42, r, r), (-1.42, r, r)])
    # angular arches made of folded plates
    for nm, cx, y1, top in (('front', 1.42, 1.46, 1.70), ('rear', -1.42, 1.48, 1.74)):
        path = [(cx + .98, 1.14), (cx + .74, 1.44), (cx + .38, top - .04), (cx - .28, top), (cx - .66, top - .20), (cx - .92, .96)]
        guard(f'{nm}_arch', path, .80, y1 - .16, skin_m, .10, drop=.03, bevel=.022, sym='mirror')
        a, b, c, d = (side_offset(path, q) for q in (-.02, -.11, -.19, -.14))
        rings = [[(p[0], y1 - .17, p[1]), (q[0], y1, q[1]), (u[0], y1 - .02, u[1]), (w[0], y1 - .17, w[1])] for p, q, u, w in zip(a, b, c, d)]
        loft(f'{nm}_lip', rings, skin_m, bevel=.016, sym='mirror')
    cabin('cabin', (.70, -.98, .92, .92, 1.62, 1.66), (.06, -.62, .72, .74, 2.18, 2.18), [skin_m, bk, gl], pillars=(.52,), bow=.0, crown=.01, bevel=.03, seg=2, inset=.075)
    sticker('hood', [body], (1.42, 0), 1.0)
    for sd, nm in ((1, 'left'), (-1, 'right')):
        sticker(nm, [body], (.12, 1.18), .60, side=sd)

    # nose
    eye('light', [(2.55, .46, 1.18), (2.57, .48, .94), (2.40, 1.12, .96), (2.36, 1.12, 1.24)], bk, '#ffffff', '#dfe9f2', sym='mirror', border=.035)
    hull('light_brow', [(2.60, .40, 1.17), (2.38, 1.20, 1.23), (2.56, .40, 1.26), (2.34, 1.20, 1.34), (2.2, .40, 1.17), (2.0, 1.20, 1.23), (2.2, .40, 1.34), (2.0, 1.20, 1.38)], skin_m, bevel=.02, sym='mirror')
    hull('light_chin', [(2.60, .40, .95), (2.40, 1.20, .95), (2.56, .44, .86), (2.34, 1.20, .84), (2.2, .40, .95), (2.0, 1.20, .95), (2.2, .44, .84), (2.0, 1.20, .84)], skin_m, bevel=.02, sym='mirror')
    hull('nose', mirrored([(2.61, .0, 1.13), (2.60, .44, 1.17), (2.58, 0, 1.22), (2.56, .44, 1.26), (2.10, 0, 1.36), (2.05, .5, 1.40), (2.2, 0, 1.1), (2.2, .4, 1.1)]), skin_m, bevel=.02, sym='center')
    hull('grille', [(x, y, z) for x in (2.54, 2.2) for y, z in ((-.42, 1.12), (.42, 1.12), (-.40, .90), (.40, .90))], bk, bevel=.012, sym='center')
    for z in (.93, .985, 1.04, 1.095):
        box('slat', (.05, .80, .022), (2.545, 0, z), dk, bevel=.005, sym='center')
    hull('bumper', mirrored([(2.70, .62, .86), (2.72, .60, .56), (2.52, 1.02, .84), (2.50, 1.04, .54), (2.2, .62, .86), (2.2, .6, .56), (2.2, 1.0, .84), (2.2, 1.0, .54)]), dk, bevel=.03, sym='center')
    hull('bumper_ear', [(2.74, .42, .92), (2.74, .82, .90), (2.72, .40, .74), (2.70, .86, .72), (2.5, .42, .94), (2.5, .82, .92), (2.5, .4, .74), (2.5, .86, .72)], dk, bevel=.025, sym='mirror')
    box('shackle_eye', (.12, .09, .16), (2.78, .60, .70), st, bevel=.02, sym='mirror')
    cyl('shackle_pin', (2.84, .50, .68), (2.84, .70, .68), .03, st, seg=10, bevel=.006, sym='mirror')
    tube('shackle', [(2.84, .52, .68), (2.86, .50, .56), (2.87, .54, .46), (2.87, .66, .46), (2.86, .70, .56), (2.84, .68, .68)], .032, steel('steel'), corner=.06, sides=7, sym='mirror')
    hull('skid', mirrored([(2.55, .55, .56), (2.1, .7, .40), (2.1, .6, .60), (2.5, .5, .60)]), dk, bevel=.02, sym='center')

    # details on the sides
    box('handle', (.18, .03, .04), (-.40, 1.15, 1.40), dk, bevel=.008, sym='mirror')
    box('step', (.95, .26, .10), (0, 1.20, .62), dk, bevel=.02, sym='mirror')
    louvers('vent', tree_of([body]), (1.02, .64), .26, .18, 3, bk, dk)

    # rocket pods on pylons
    box('pod_base', (.62, 1.50, .10), (-.20, 0, 2.22), dk, bevel=.02, sym='center')
    c = V(-.16, .56, 2.62)
    hull('pylon', [c + V(x, y, z) for x, y, z in ((-.20, -.17, -.38), (.20, -.17, -.38), (-.20, .17, -.38), (.20, .17, -.38), (-.12, -.11, -.16), (.12, -.11, -.16), (-.12, .11, -.16), (.12, .11, -.16))], dk, bevel=.02, sym='mirror')
    a, b = .37, .30
    prof = [(-a, -b * .45), (-a * .72, -b * .92), (a * .72, -b * .92), (a, -b * .45), (a, b * .55), (a * .74, b), (-a * .74, b), (-a, b * .55)]
    m = frame(c, V(1, 0, .06))
    flat_shape('pod', prof, m, pod, -.62, .56, bevel=.028, sym='mirror')
    flat_shape('pod_rim', [(p * .97, q * .97) for p, q in prof], m, pod, .50, .62, bevel=.018, hole=.80, sym='mirror')
    flat_shape('pod_hole', [(p * .80, q * .80) for p, q in prof], m, bk, .50, .572, bevel=0, sym='mirror')
    spots = [m @ V(.50, y, z) for y in (-.145, .145) for z in (-.105, .135)]
    ax = (m.to_3x3() @ V(1, 0, 0))
    lathe('warhead', [(0, .098), (.08, .098), (.17, .075), (.25, .035), (.28, .0001)], red, origin=spots[0], axis=ax, seg=14, sharp=35, sym='mirror', copies=[Matrix.Translation(p - spots[0]) for p in spots[1:]], detail=1.4)
    flat_shape('pod_back', [(p * .82, q * .82) for p, q in prof], m, dk, -.68, -.60, bevel=.015, sym='mirror')
    dots('pod_port', [(m @ V(-.685, y, z), -ax) for y in (-.145, .145) for z in (-.105, .135)], .085, bk, sym='mirror')
    box('pod_box', (.24, .06, .20), c + V(-.36, .385, .02), dk, bevel=.015, sym='mirror')

    # rear frame and gear
    tube('hoop', [(-1.02, .84, 1.66), (-1.36, .80, 2.28), (-1.98, .80, 2.28), (-2.14, .84, 1.60)], .075, dk, corner=.16, sides=9, sym='mirror')
    for x in (-1.44, -1.92):
        cyl('hoop_cross', (x, 0, 2.28), (x, .80, 2.28), .06, dk, seg=9, bevel=0, sym='mirror')
    box('gear', (.80, 1.30, .26), (-1.58, 0, 1.76), dk, bevel=.03, sym='center')
    box('gear_top', (.42, .50, .16), (-1.40, .36, 1.94), dark('dark2', '#2c2b30'), bevel=.025, sym='mirror')
    box('tail_box', (.16, .26, .46), (-2.28, 1.02, 1.32), dk, bevel=.02, sym='mirror')
    lamp('tail_light', [(-2.37, .94, 1.42), (-2.37, .94, 1.20), (-2.37, 1.10, 1.20), (-2.37, 1.10, 1.42)], '#ff7a50', '#d4180c', sym='mirror')
    hull('rear_bumper', mirrored([(-2.20, 1.0, .92), (-2.46, .9, .90), (-2.48, .88, .62), (-2.20, 1.0, .58)]), dk, bevel=.03, sym='center')
    box('tail_plate', (.06, 1.30, .30), (-2.27, 0, 1.20), bk, bevel=.02, sym='center')
    cyl('spare', (-2.28, 0, 1.30), (-2.56, 0, 1.30), .46, tyre, seg=28, bevel=.06, sym='center')
    cyl('spare_rim', (-2.55, 0, 1.30), (-2.585, 0, 1.30), .25, olive, seg=22, bevel=.015, sym='center')
    cyl('spare_hub', (-2.57, 0, 1.30), (-2.62, 0, 1.30), .10, st, seg=12, bevel=.012, sym='center')

    # dish: its own node, it turns
    d = V(-1.40, -.02, 2.36)
    cyl('dish_base', d + V(0, .0, -.06), d + V(0, 0, .14), .17, dk, seg=8, bevel=.02)
    cyl('dish_neck', d + V(0, 0, .12), d + V(0, 0, .34), .07, dk, seg=12, bevel=.01, node='dish')
    cream = surface('dish_m', '#a9a093', rough=.5, edge=.95, edge_color='#fff6e4', wear=.2, tone=.18, scratch=.3)
    look = V(.80, .25, .62).normalized()
    p0 = d + V(.02, 0, .48)
    lathe('dish', [(.17, .33), (.08, .27), (.01, .17), (-.02, .0001)], cream, origin=p0, axis=look, seg=26, node='dish')
    lathe('dish_backside', [(.17, .33), (.185, .35), (.16, .355), (.05, .29), (-.03, .18), (-.07, .06), (-.12, .05), (-.12, .0001)], cream, origin=p0, axis=look, seg=26, sharp=60, node='dish')
    fr = frame(p0, look)
    for k in range(3):
        t = 2 * math.pi * k / 3
        beam('dish_arm', fr @ V(.14, math.cos(t) * .28, math.sin(t) * .28), fr @ V(.36, 0, 0), .022, .022, dk, bevel=.004, seg=1, node='dish')
    ball('dish_tip', fr @ V(.37, 0, 0), .042, dk, seg=(10, 6), node='dish')
    pivot('dish', d)

    # antenna
    p = V(-1.94, -.62, 2.30)
    cyl('ant_base', p + V(0, 0, -.04), p + V(0, 0, .16), .10, dk, seg=8, bevel=.015)
    cyl('ant_spring', p + V(0, 0, .14), p + V(0, 0, .46), .055, dk, r2=.045, seg=10, bevel=.01, node='antenna')
    cyl('ant_rod', p + V(0, 0, .44), p + V(0, 0, 1.66), .024, dk, r2=.018, seg=7, bevel=0, node='antenna')
    cyl('ant_tip', p + V(0, 0, 1.64), p + V(0, 0, 1.76), .04, dk, seg=8, bevel=.01, node='antenna')
    pivot('antenna', p)
    for y in (.52, .70):
        cyl('pipe', (-2.0, y, .62), (-2.52, y, .62), .07, st, seg=12, bevel=.012, sym='mirror')
        cyl('pipe_in', (-2.4, y, .62), (-2.525, y, .62), .05, bk, seg=12, bevel=0, sym='mirror')
    mark('flame_0', (-2.52, .61, .62), (-1, 0, 0), .85)
    mark('flame_1', (-2.52, -.61, .62), (-1, 0, 0), .85)
