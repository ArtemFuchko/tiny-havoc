"""DRIFTER: a wide-body drift coupe with huge chrome dishes, heavy camber and spare tyres on the roof."""
from bodywork import *
from kit import *
from paint import *
from shapes import *
from sheets import Sheet
from trim import *
from wheels import *
from windows import *

PAINT = '#e9e4ea'
TEAL = '#17b3b0'


def livery():
    s = Sheet('drifter', PAINT)
    s.seam('top', [(.72, 0), (.74, .80), (1.96, .80), (2.16, .66), (2.24, 0)])
    s.seam('top', [(.80, .34), (2.18, .26)], .013)
    s.seam('top', [(2.16, .66), (2.6, .74)])
    s.seam('top', [(-1.72, 0), (-1.74, .80), (-2.3, .84)])
    s.seam('side', [(.70, 1.34), (.74, 1.08), (.62, .40), (-.32, .40), (-.56, .74), (-.58, 1.42)])
    s.seam('side', [(-2.6, .66), (2.6, .62)])
    s.rivets('top', [(2.32, .2), (2.32, .5), (-2.0, .3), (-2.0, .6)])
    return s.ready()


def build():
    sheet = livery()
    white = surface('paint', PAINT, rough=.24, paint=True, sheet=sheet, edge=.7, edge_color='#ffffff', wear=.24, wear_color='#b08a78', tone=.13, scratch=.25, shadow='#4a4258')
    teal = surface('teal', TEAL, rough=.28, edge=.85, edge_color='#b8fff6', wear=.40, wear_color='#b9896c', tone=.2, scratch=.35)
    dk, bk, st, gl = dark(), black(), steel(), glass()
    tyre = rubber(custom=tread_paint(26, (0.0, .09), .34))
    def polished(g, base):
        # painted light rings and flares of a mirror-like dish
        x, y, z = g.split(g.pos)
        rad = g.math('SQRT', g.add(g.mul(x, x), g.mul(z, z)))
        ring_ = g.math('FRACT', g.mul(rad, 9.0))
        ang = g.math('ARCTAN2', x, z)
        flare = g.smooth(.25, .8, g.math('SINE', g.add(g.mul(ang, 2.0), .6)))
        c = g.mix(g.mul(g.smooth(.55, .62, ring_), .55), base, '#6f6d7c')
        c = g.mix(g.mul(g.smooth(.30, .10, ring_), .8), c, '#ffffff')
        return g.mix(g.mul(flare, .35), c, '#ffffff')
    ch = surface('dish', '#dcdce6', custom=polished, rough=.12, metal=.95, edge=1.0, edge_color='#ffffff', wear=.05, tone=.10, scratch=.3, dirt=.05, shade=.8, wheel=True)
    spoke = surface('spoke', '#8f8d9a', rough=.25, metal=.85, edge=1.0, wear=.1, tone=.14, scratch=.3, dirt=.08, wheel=True)
    au = gold('nut', '#c97f2a')

    rf, r = .67, .75
    hub('wheel_front', 1.45, 1.22, rf, True, camber=math.radians(10))
    hub('wheel_rear', -1.40, 1.28, r, False, camber=math.radians(10))
    for kind, dep, rr, w in (('wheel_front', .26, rf, .52), ('wheel_rear', .34, r, .60)):
        wheel(kind, rr, w, rr * .845, dict(tyre=tyre, lip=ch, dish=ch, spoke=spoke, hub=au), depth=dep, spokes=5, spoke=(.075, .06), twin=True, hub_r=.16, lip=.03, seg=44, band=ch, inner=.66)

    body = shell('body', [
        (2.50, .98, .38, .58, .82, .88, .76), (2.38, 1.14, .28, .58, .94, 1.01, .80), (2.0, 1.24, .24, .60, 1.18, 1.25, .84), (1.45, 1.28, .24, .62, 1.37, 1.42, .84),
        (.8, 1.14, .24, .60, 1.33, 1.46, .84), (.25, 1.03, .24, .60, 1.28, 1.47, .82), (-.5, 1.05, .24, .62, 1.31, 1.50, .84), (-1.0, 1.20, .26, .66, 1.46, 1.57, .84),
        (-1.6, 1.30, .30, .70, 1.54, 1.62, .84), (-2.15, 1.20, .40, .74, 1.44, 1.56, .82), (-2.34, 1.02, .52, .80, 1.26, 1.42, .80)], white)
    wells(body, bk, [(1.45, rf, rf), (-1.40, r, r)], gap=.04, y0=.84)
    # arches carry the teal flares: tall and close to the tyre
    fender('front_arch', 1.45, rf, teal, rf + .035, 1.02, 1.46, a0=-22, a1=198, swell=.075, front=.02, back=.06, peak=95, lip=.05, flat=.3, sym='mirror')
    fender('rear_arch', -1.40, r, teal, r + .04, 1.02, 1.58, a0=-26, a1=194, swell=.10, front=.12, back=.02, peak=85, lip=.055, flat=.3, sym='mirror')
    cabin('cabin', (.68, -1.66, .92, .90, 1.44, 1.55), (-.04, -.94, .71, .67, 1.99, 1.99), [white, bk, gl], pillars=(.58,), bevel=.05, inset=.075)
    skin = tree_of([body])
    sticker('hood', [body], (1.46, 0), 1.10)
    for sd, nm in ((1, 'left'), (-1, 'right')):
        sticker(nm, [body], (.08, .90), .62, side=sd)

    # nose
    eye('light', [(2.64, .50, .92), (2.66, .54, .71), (2.46, 1.18, .79), (2.42, 1.18, 1.01)], bk, '#ffffff', '#58c4f4', sym='mirror', border=.035)
    hull('grille', [(x, y, z) for x in (2.60, 2.3) for y, z in ((-.48, .86), (.48, .86), (-.46, .72), (.46, .72))], bk, bevel=.012, sym='center')
    for z in (.755, .80, .845):
        box('slat', (.04, .92, .016), (2.605, 0, z), dk, bevel=.004, sym='center')
    hull('lip', mirrored([(2.62, .0, .70), (2.62, .0, .62), (2.58, .56, .70), (2.58, .56, .60), (2.38, 1.12, .74), (2.38, 1.12, .62), (2.2, 0, .7), (2.2, 0, .62), (2.2, 1.1, .7), (2.2, 1.1, .62)]), white, bevel=.02, sym='center')
    hull('mouth', [(x, y, z) for x in (2.58, 2.2) for y, z in ((-.62, .60), (.62, .60), (-.52, .28), (.52, .28))], bk, bevel=.012, sym='center')
    for z in (.33, .39, .45, .51, .56):
        box('mouth_slat', (.04, 1.04 + (z - .33) * .6, .02), (2.585, 0, z), dk, bevel=.005, sym='center')
    plate('duct_wall', [(2.62, .64, .62), (2.66, .56, .26), (2.60, .84, .26), (2.54, .92, .62)], white, .06, sym='mirror')
    hull('duct', [(2.5, .92, .58), (2.5, .88, .28), (2.36, 1.24, .56), (2.36, 1.20, .28), (2.2, .92, .58), (2.2, 1.2, .56), (2.2, .9, .28), (2.2, 1.2, .28)], bk, bevel=.01, sym='mirror')
    plate('cheek', [(2.44, 1.20, .64), (2.60, .98, .60), (2.58, .96, .24), (2.36, 1.34, .24)], teal, .06, sym='mirror')
    deck('splitter', sym_outline([(2.92, 0), (2.92, .56), (2.80, .62), (2.84, .90), (2.62, 1.36), (2.32, 1.52), (2.12, 1.46), (2.14, 0)]), .12, .23, teal, bevel=.024, sym='center')
    plate('canard', [(2.64, 1.28, .22), (2.28, 1.50, .22), (2.20, 1.46, .66), (2.40, 1.36, .62)], teal, .06, sym='mirror')
    louvers('vent', skin, (1.30, .66), .32, .15, 4, bk, dk, skew=.06)

    # sides
    hull('mirror', [(.54, .98, 1.70), (.52, 1.26, 1.72), (.28, 1.27, 1.73), (.26, 1.00, 1.71), (.52, .98, 1.50), (.50, 1.25, 1.52), (.30, 1.25, 1.52), (.28, .99, 1.51)], teal, bevel=.03, sym='mirror')
    box('handle', (.18, .03, .035), (-.38, 1.05, 1.18), st, bevel=.008, sym='mirror')
    hull('skirt', [(.70, .96, .16), (-.62, .96, .16), (.70, 1.30, .16), (-.62, 1.42, .16), (.66, 1.26, .27), (-.58, 1.34, .27), (.62, .98, .42), (-.55, 1.0, .42)], teal, bevel=.024, sym='mirror')

    # roof rack with four tyres
    ring_pts = [(.06, .60), (-1.04, .60), (-1.04, -.60), (.06, -.60)]
    tube('rack', [(.08, 0, 2.06), (.08, .62, 2.06), (-1.08, .62, 2.06), (-1.08, 0, 2.06)], .035, dk, corner=.1, sides=8, sym='mirror')
    for x in (-.14, -.52, -.90):
        beam('rack_bar', (x, -.62, 2.03), (x, .62, 2.03), .07, .04, dk, bevel=.01, sym='center')
    for x in (-.02, -.98):
        beam('rack_leg', (x, .56, 1.96), (x, .62, 2.06), .06, .05, dk, up=(1, 0, 0), bevel=.01, sym='mirror')

    def flat_tyre(g, base):
        x, y, z = g.split(g.pos)
        ang = g.math('ARCTAN2', g.sub(x, -.23), g.sub(g.abs(y), .325))
        t = g.math('FRACT', g.mul(ang, 22 / (2 * math.pi)))
        lines_ = g.max(g.smooth(.07, .035, g.min(t, g.inv(t))), g.smooth(.014, .008, g.abs(g.sub(z, 2.26))))
        nx, ny, nz = g.split(g.normal)
        return g.mix(g.mul(g.mul(lines_, .85), g.smooth(.6, .4, g.abs(nz))), base, '#0e0c12')
    spare = surface('spare', '#38353d', rough=.86, edge=.55, edge_color='#8a8288', wear=0, scratch=.1, tone=.2, dirt=.2, custom=flat_tyre)
    prof = [(.03, .20), (.0, .24), (.0, .285), (.035, .315), (.10, .322), (.24, .322), (.305, .315), (.34, .285), (.34, .24), (.31, .20), (.03, .20)]
    lathe('spare', prof, spare, origin=(-.23, .325, 2.07), axis=(0, 0, 1), seg=28, sharp=45, sym='mirror', copies=[place((-.60, 0, 0))])
    strap = surface('strap', '#17a19f', rough=.6, edge=.6, edge_color='#b8fff6', wear=.15, tone=.22)
    for y, w in ((.325, .10),):
        sweep('strap_long', [(.15, y, 2.05), (.13, y, 2.30), (.05, y, 2.425), (-.23, y, 2.435), (-.52, y, 2.40), (-.83, y, 2.435), (-1.11, y, 2.425), (-1.19, y, 2.30), (-1.21, y, 2.05)], [(-w / 2, 0), (w / 2, 0), (w / 2, .02), (-w / 2, .02)], strap, bevel=.004, seg=1, sym='mirror')
    for x in (-.23, -.83):
        sweep('strap_wide', [(x, 0, 2.415), (x, .10, 2.43), (x, .56, 2.432), (x, .655, 2.40), (x, .675, 2.25), (x, .67, 2.05)], [(-.05, 0), (.05, 0), (.05, .02), (-.05, .02)], strap, bevel=.004, seg=1, sym='mirror')
        m = frame((x, .695, 2.26), (0, 1, 0))
        flat_shape('buckle', [(-.075, -.075), (.075, -.075), (.075, .075), (-.075, .075)], m, gold('buckle', '#b8946a'), -.01, .02, bevel=.008, hole=.62, sym='mirror')
    m = frame((.155, .325, 2.24), (1, 0, 0))
    flat_shape('buckle_f', [(-.075, -.075), (.075, -.075), (.075, .075), (-.075, .075)], m, gold('buckle'), -.01, .025, bevel=.008, hole=.62, sym='mirror')

    # wing
    w0 = V(-2.24, 0, 2.30)
    prof = [(-.30, -.045), (.30, -.02), (.32, .02), (.10, .055), (-.28, .02)]
    pts = [w0 + V(-a * .96 + b * .2, y, b + a * -.16) for y in (0,) for a, b in prof]
    loft('wing', [[w0 + V(a, y, b - a * .20) for a, b in prof] for y in (-1.22, -.45, .45, 1.22)], white, bevel=.014, sym='center')
    plate('wing_end', [(-1.84, 1.25, 2.10), (-2.60, 1.25, 2.26), (-2.66, 1.27, 2.62), (-2.20, 1.27, 2.60), (-1.84, 1.25, 2.34)], teal, .07, bevel=.02, sym='mirror')
    beam('wing_leg', (-1.96, .52, 1.48), (-2.24, .60, 2.28), .08, .24, dk, up=(1, 0, 0), taper=.8, bevel=.02, sym='mirror')

    # tail
    box('tail_panel', (.08, 1.80, .20), (-2.37, 0, 1.16), bk, bevel=.02, sym='center')
    lamp('tail_light', [(-2.42, .34, 1.22), (-2.42, .34, 1.10), (-2.39, .88, 1.10), (-2.39, .88, 1.22)], '#ff7a62', '#d5120c', sym='mirror')
    hull('bumper', mirrored([(-2.30, 1.06, .98), (-2.50, .9, .96), (-2.52, .9, .56), (-2.30, 1.10, .50), (-2.0, 1.1, .98), (-2.0, 1.1, .5)]), white, bevel=.04, sym='center')
    deck('rear_lip', sym_outline([(-2.05, 0), (-2.05, 1.34), (-2.46, 1.24), (-2.62, .86), (-2.62, 0)]), .30, .42, teal, bevel=.022, sym='center')
    for y in (.08, .24, .40):
        hull('diffuser', [(-2.68, y, .56), (-2.68, y + .035, .56), (-2.2, y, .56), (-2.2, y + .035, .56), (-2.72, y, .20), (-2.72, y + .035, .20), (-2.2, y, .26), (-2.2, y + .035, .26)], dk, bevel=.006, seg=1, sym='mirror')
    cyl('pipe', (-2.2, .72, .50), (-2.70, .72, .50), .115, chrome(), seg=18, bevel=.014, sym='mirror')
    cyl('pipe_in', (-2.6, .72, .50), (-2.706, .72, .50), .088, bk, seg=16, bevel=0, sym='mirror')
    mark('flame_0', (-2.70, .72, .50), (-1, 0, 0), 1.0)
    mark('flame_1', (-2.70, -.72, .50), (-1, 0, 0), 1.0)
    mark('smoke_0', (-1.75, 1.3, .1), (-1, 0, 0), 1.0)
    mark('smoke_1', (-1.75, -1.3, .1), (-1, 0, 0), 1.0)
