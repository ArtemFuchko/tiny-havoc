"""NIGHTRIDER: a low armoured night hunter with barred windows and two plasma guns."""
from bodywork import *
from kit import *
from paint import *
from shapes import *
from sheets import Sheet
from trim import *
from wheels import *
from windows import *

BLACK = '#24212b'
PAINT = '#60269a'
CYAN = '#35f0e6'


def livery():
    s = Sheet('nightrider', BLACK, base_paint=False)
    p = dict(color=PAINT, paint=True)
    # hood: long side wedges, roof ribs, haunches
    s.fill('top', [(2.38, .50), (1.95, .86), (1.20, .90), (.74, .98), (.74, .60), (1.30, .52), (2.0, .34)], **p)
    s.fill('top', [(.55, .30), (.55, .44), (-1.2, .40), (-1.2, .28)], **p)
    s.fill('top', [(-.70, .98), (-.50, 1.30), (-1.75, 1.9), (-2.1, 1.0)], **p)
    s.fill('top', [(-1.75, .20), (-2.4, .20), (-2.4, .72), (-1.75, .60)], **p)
    s.fill('side', [(.62, .98), (.50, 1.24), (-.62, 1.36), (-.40, .84)], **p)
    s.fill('side', [(-.55, 1.0), (-.75, 1.7), (-1.9, 1.7), (-2.1, 1.3), (-1.2, 1.62)], **p)
    s.fill('rear', [(.10, 1.22), (.10, 1.36), (1.0, 1.36), (.86, 1.22)], **p)
    s.seam('top', [(2.7, 0), (.6, 0)], .016)
    s.seam('top', [(.68, 0), (.72, .66), (.95, .98)])
    s.seam('top', [(2.05, .62), (2.25, .0)])
    s.seam('top', [(2.05, .62), (2.3, .98)])
    s.seam('side', [(.70, 1.3), (.72, 1.05), (.60, .36), (-.34, .36), (-.58, .72), (-.60, 1.4)])
    s.seam('side', [(-2.6, .60), (2.6, .56)])
    s.rivets('top', [(2.15, .12), (2.05, .5), (1.2, .9), (.8, .8), (.0, .56), (-.6, .54)])
    return s.ready()


def build():
    sheet = livery()
    body_m = surface('paint', BLACK, rough=.55, paint=True, sheet=sheet, edge=.8, edge_color='#c98fe6', wear=.22, wear_color='#b98a78', tone=.22, scratch=.45)
    fade = lambda g, b: g.mix(g.smooth(1.15, .55, g.split(g.pos)[2]), b, BLACK)
    haunch = surface('haunch', PAINT, rough=.50, paint=True, custom=fade, edge=.95, edge_color='#e0a4ff', wear=.22, tone=.34)
    plum = surface('plum', PAINT, rough=.50, paint=True, edge=.95, edge_color='#e0a4ff', wear=.22, tone=.34)
    arm = surface('armour', '#2a2632', rough=.55, edge=.7, edge_color='#a06cc4', wear=.3, wear_color='#c08a70', tone=.2, scratch=.5)
    dk, bk, st = dark(color='#2a2831', edge_color='#a99ab4'), black('black', '#0f0d14'), steel('steel', '#6c6874', rust=.12)
    tyre = rubber(custom=tread_paint(24, (0.0,), .40))
    rim = dark('rim', '#33303c', rough=.4, metal=.6, wear=.12)
    neon = surface('band', '#b13fd8', rough=.35, edge=1.0, edge_color='#ffc9ff', wear=.1, wheel=True, dirt=0, shade=.3)

    r1, r2 = .57, .80
    hub('wheel_front', 1.45, 1.16, r1, True)
    hub('wheel_rear', -1.36, 1.24, r2, False)
    wheel('wheel_front', r1, .48, .36, dict(tyre=tyre, lip=rim, dish=bk, spoke=rim, hub=st), band=neon, depth=.17, spokes=6, spoke=(.075, .05))
    wheel('wheel_rear', r2, .70, .50, dict(tyre=tyre, lip=rim, dish=bk, spoke=rim, hub=st), band=neon, depth=.24, spokes=6, spoke=(.095, .06))

    # faceted body
    st_ = [(2.62, .86, .40, .56, .70, .76, .70), (2.30, 1.10, .28, .56, .88, .98, .72), (1.45, 1.18, .24, .60, 1.12, 1.22, .74), (.75, 1.10, .24, .58, 1.16, 1.32, .76),
           (-.45, 1.06, .24, .60, 1.18, 1.38, .78), (-1.05, 1.16, .28, .66, 1.28, 1.44, .78), (-1.75, 1.22, .34, .72, 1.34, 1.46, .76), (-2.30, 1.08, .48, .78, 1.20, 1.30, .74)]
    body = shell('body', st_, body_m, sub=0, bevel=.035, seg=2, angle=9, sharp=20)
    wells(body, bk, [(1.45, r1, r1), (-1.36, r2, r2)])
    fender('front_arch', 1.45, r1, arm, r1 + .05, .66, 1.40, a0=2, a1=176, swell=.07, front=.04, back=.06, peak=95, steps=7, sub=0, bevel=.02, angle=14, sharp=18, sym='mirror')
    fender('rear_arch', -1.36, r2, haunch, r2 + .06, .74, 1.60, a0=0, a1=174, swell=.09, front=.10, back=.02, peak=85, steps=8, sub=0, bevel=.022, angle=14, sharp=18, sym='mirror')
    cabin('cabin', (.72, -1.62, .90, .82, 1.30, 1.44), (-.08, -.98, .68, .62, 1.82, 1.82), [body_m, bk, bk], pillars=(.58,), bow=.03, bevel=.03, inset=.07, crown=.03)
    skin = tree_of([body])

    # bars on the windows
    lo, hi = V(.76, 0, 1.33), V(-.05, 0, 1.84)
    n = V(.52, 0, .82).normalized()
    for y in (.0, .27, .54):
        beam('bar', lo + V(-.07, y * 1.22, .07) + n * .02, hi + V(.07, y * .92, -.06) + n * .02, .06, .06, arm, up=n, bevel=.012, sym='center' if y == 0 else 'mirror')
    for k in range(4):
        t = .22 + .19 * k
        p = lo.lerp(hi, t) - n * .015
        beam(f'slat{k}', p + V(0, -.70 + t * .16, 0), p + V(0, .70 - t * .16, 0), .09, .03, dk, up=(1, 0, .15), bevel=.006, seg=1, sym='center')
    for x in (.10, -.12, -.34):
        beam('side_bar', (x + .10, .905, 1.42), (x - .10, .72, 1.76), .05, .05, arm, up=(0, 1, 0), bevel=.01, sym='mirror')
    for x in (-.86, -1.06):
        beam('back_bar', (x - .06, .84, 1.50), (x + .02, .69, 1.74), .045, .05, arm, up=(0, 1, 0), bevel=.01, sym='mirror')
    hull('roof_plate', mirrored([(-.18, .26, 1.76), (-.82, .24, 1.76), (-.24, .20, 1.915), (-.78, .19, 1.915)]), arm, bevel=.012, sym='center')

    # hood scoop: slim, the rest of the hood stays free for a sticker
    hull('scoop', mirrored([(1.02, .36, 1.30), (.72, .40, 1.34), (.98, .28, 1.42), (.74, .32, 1.46)]), plum, bevel=.022, sym='center')
    hull('scoop_in', mirrored([(1.035, .26, 1.33), (1.0, .23, 1.40), (.9, .26, 1.33), (.9, .23, 1.40)]), bk, bevel=.006, sym='center')
    louvers('vent', skin, (1.30, .86), .40, .14, 4, bk, dk)
    sticker('hood', [body], (1.55, 0), 1.0)
    for sd, nm in ((1, 'left'), (-1, 'right')):
        sticker(nm, [body], (.12, .84), .62, side=sd)

    # nose
    hull('grille', [(x, y, z) for x in (2.68, 2.4) for y, z in ((-.50, .74), (.50, .74), (-.44, .46), (.44, .46))], bk, bevel=.012, sym='center')
    for i, z in enumerate((.49, .55, .61, .67, .72)):
        box('slat', (.05, .88 + i * .02, .024), (2.685, 0, z), dk, bevel=.005, sym='center')
    eye('light', [(2.71, .54, .84), (2.72, .58, .66), (2.50, 1.16, .72), (2.44, 1.18, .90)], bk, '#f2ffff', CYAN, sym='mirror', border=.035)
    deck('splitter', sym_outline([(3.02, 0), (2.98, .34), (2.80, .60), (2.96, .78), (2.66, 1.32), (2.30, 1.50), (2.10, 1.44), (2.14, 0)]), .13, .21, arm, bevel=.022, sym='center')
    plate('blade_out', [(2.72, 1.24, .20), (2.24, 1.50, .20), (2.16, 1.46, .62), (2.44, 1.36, .60)], arm, .06, sym='mirror')
    plate('blade_mid', [(2.92, .66, .20), (2.60, .98, .22), (2.42, 1.08, .58), (2.62, .74, .52)], plum, .06, sym='mirror')
    hull('chin', mirrored([(2.90, .10, .21), (2.62, .14, .46), (2.55, .10, .21), (2.55, .30, .44)]), arm, bevel=.016, sym='center')

    # side skirts
    hull('skirt', [(.72, 1.02, .16), (-.48, 1.02, .16), (.72, 1.36, .16), (-.36, 1.44, .16), (.66, 1.30, .28), (-.30, 1.36, .30), (.6, 1.02, .40), (-.40, 1.02, .46)], arm, bevel=.022, sym='mirror')
    plate('skirt_fin', [(-.02, 1.30, .28), (-.46, 1.40, .28), (-.52, 1.24, .80), (-.30, 1.18, .74)], plum, .07, sym='mirror')

    # plasma guns
    g = V(.98, 1.10, 1.66)
    hull('gun_mount', [g + V(x, y, z) for x, y, z in ((-.24, -.12, -.40), (.18, -.12, -.40), (-.24, .10, -.40), (.18, .10, -.40), (-.18, -.09, -.12), (.12, -.09, -.12), (-.18, .09, -.12), (.12, .09, -.12))], dk, bevel=.02, sym='mirror')
    lathe('gun_back', [(-.52, .0001), (-.52, .13), (-.48, .18), (-.26, .20), (-.24, .185), (-.18, .185), (-.16, .20), (-.10, .20), (-.08, .15), (-.04, .15)], st, origin=g, axis=(1, 0, 0), seg=20, sharp=30, sym='mirror')
    glow_rod('coil', g + V(-.06, 0, 0), g + V(.40, 0, 0), .125, [CYAN, '#0f8d93', '#aefff8', '#12a0a4', CYAN, '#0f8d93', '#aefff8', '#12a0a4', CYAN], sym='mirror')
    for s in (.75, 0, -.75):
        beam('coil_rail', g + V(-.12, math.sin(s) * .15, math.cos(s) * .15 - .01), g + V(.46, math.sin(s) * .15, math.cos(s) * .15 - .01), .05, .035, dk, up=(0, math.sin(s), math.cos(s)), bevel=.008, seg=1, sym='mirror') if s else None
    lathe('gun_front', [(.38, .13), (.38, .185), (.52, .185), (.54, .16), (.66, .15), (.68, .125), (.80, .115), (.80, .09), (.70, .085)], st, origin=g, axis=(1, 0, 0), seg=20, sharp=30, sym='mirror')
    bulb('gun_eye', g + V(.76, 0, 0), (1, 0, 0), .092, '#e6fffd', CYAN, dome=.45, sym='mirror')

    # tail: slatted deck and two blades
    for k, x in enumerate((-1.60, -1.90, -2.20)):
        hull(f'deck{k}', mirrored([(x + .14, .90, 1.76 + k * .03), (x - .14, .90, 1.82 + k * .03), (x + .14, .90, 1.67 + k * .03), (x - .14, .90, 1.73 + k * .03)]), plum if k != 1 else arm, bevel=.018, sym='center')
    hull('deck_leg', [(-1.45, .62, 1.40), (-2.1, .62, 1.30), (-1.45, .74, 1.40), (-2.1, .74, 1.30), (-1.62, .62, 1.72), (-2.25, .62, 1.78), (-1.62, .74, 1.72), (-2.25, .74, 1.78)], dk, bevel=.018, sym='mirror')
    plate('blade_tail', [(-1.42, .94, 1.60), (-2.20, 1.00, 1.62), (-2.74, 1.28, 2.36), (-2.48, 1.26, 2.46), (-1.62, 1.00, 1.98)], plum, .10, bevel=.024, sym='mirror')
    plate('blade_tail_in', [(-1.56, .965, 1.68), (-2.12, .995, 1.68), (-2.48, 1.17, 2.18), (-1.72, 1.00, 1.90)], arm, .14, bevel=.015, sym='mirror')
    box('tail_panel', (.08, 1.90, .22), (-2.31, 0, 1.02), bk, bevel=.02, sym='center')
    lamp('tail_light', [(-2.36, .20, 1.06), (-2.36, .20, 1.00), (-2.33, .92, 1.02), (-2.33, .92, 1.10)], '#ff8df0', '#c41fd0', sym='mirror', inset=.85)
    box('bumper', (.24, 2.14, .24), (-2.34, 0, .62), arm, bevel=.04, sym='center')
    for y in (.10, .30, .50):
        hull('diffuser', [(-2.56, y, .50), (-2.56, y + .035, .50), (-2.1, y, .50), (-2.1, y + .035, .50), (-2.60, y, .24), (-2.60, y + .035, .24), (-2.1, y, .30), (-2.1, y + .035, .30)], dk, bevel=.006, seg=1, sym='mirror')
    for y in (.72, .94):
        cyl('pipe', (-2.2, y, .46), (-2.60, y, .46), .09, st, seg=6, bevel=.014, sym='mirror')
        cyl('pipe_in', (-2.5, y, .46), (-2.605, y, .46), .06, bk, seg=6, bevel=0, sym='mirror')
    mark('flame_0', (-2.60, .83, .46), (-1, 0, 0), .9)
    mark('flame_1', (-2.60, -.83, .46), (-1, 0, 0), .9)
    # light strips under the car
    for a, b in (((2.62, .10, .125), (2.40, 1.20, .125)), ((.70, 1.10, .15), (-.40, 1.16, .15))):
        glow_rod('strip', a, b, .028, [CYAN, '#c8fffb', CYAN], seg=6, sym='mirror')
    mark('underglow', (0, 0, .03), (1, 0, 0), 1.0)
