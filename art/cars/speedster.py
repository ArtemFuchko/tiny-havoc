"""SPEEDSTER: a drag muscle car with a jet engine on its back and oil barrels at the sides."""
from bodywork import *
from kit import *
from paint import *
from shapes import *
from sheets import Sheet
from trim import *
from wheels import *
from windows import *

PAINT = '#d31a1c'


def livery():
    s = Sheet('speedster', PAINT)
    white = '#eeeae8'
    s.fill('top', [(-3, .10), (3, .10), (3, .42), (-3, .42)], white)
    s.fill('front', [(.10, 0), (.10, 3), (.42, 3), (.42, 0)], white)
    s.fill('rear', [(.10, 0), (.10, 3), (.42, 3), (.42, 0)], white)
    # hood, trunk, nose
    s.seam('top', [(.66, 0), (.68, .84), (1.98, .80), (2.20, .62), (2.20, 0)])
    s.seam('top', [(-1.72, 0), (-1.72, .76), (-2.2, .78)])
    s.seam('top', [(2.20, .62), (2.6, .70)])
    # door
    s.seam('side', [(.66, 1.2), (.70, 1.02), (.58, .34), (-.36, .34), (-.60, .70), (-.62, 1.3)])
    s.seam('side', [(-2.6, .42), (2.6, .36)])
    s.rivets('top', [(.72, .60), (1.90, .52), (2.3, .24), (2.3, .6)])
    return s.ready()


def build():
    sheet = livery()
    red = surface('paint', PAINT, rough=.26, paint=True, sheet=sheet, edge=.62, edge_color='#ffb0a0', wear=.34, tone=.15)
    red2 = surface('paint2', PAINT, rough=.26, paint=True, edge=.75, edge_color='#ffb0a0', wear=.38, tone=.16)
    barrel = surface('barrel', '#a81a1c', rough=.38, edge=.5, edge_color='#ff9a86', wear=.42, tone=.24, rust=.12, scratch=.5)
    st, dk, bk, ch, gl = steel(), dark(), black(), steel('band', '#8f8d98', rust=.18), glass()
    tyre = rubber(custom=tread_paint(24, (0.0,), .40))
    rim_dark = dark('rim', '#3a3842', rough=.4, metal=.6, wear=.15)

    r1, r2 = .55, .80
    hub('wheel_front', 1.42, 1.16, r1, True)
    hub('wheel_rear', -1.36, 1.26, r2, False)
    wheel('wheel_front', r1, .48, .35, dict(tyre=tyre, lip=rim_dark, dish=bk, spoke=rim_dark, hub=st), band=gold(), depth=.17, spokes=6, spoke=(.07, .05))
    wheel('wheel_rear', r2, .74, .50, dict(tyre=tyre, lip=st, dish=bk, spoke=rim_dark, hub=st), band=st, depth=.26, spokes=6, spoke=(.09, .06))

    body = shell('body', [
        (2.54, .94, .36, .56, .76, .82, .74), (2.42, 1.09, .28, .56, .84, .91, .78), (2.0, 1.17, .24, .58, 1.00, 1.09, .82), (1.42, 1.18, .24, .60, 1.14, 1.24, .82),
        (.8, 1.08, .24, .58, 1.18, 1.31, .82), (.25, 1.01, .24, .58, 1.19, 1.36, .82), (-.5, 1.03, .24, .60, 1.22, 1.40, .84), (-1.0, 1.14, .26, .64, 1.30, 1.46, .84),
        (-1.6, 1.22, .30, .68, 1.36, 1.50, .82), (-2.12, 1.18, .38, .70, 1.28, 1.40, .82), (-2.30, 1.04, .48, .74, 1.16, 1.26, .80)], red)
    wells(body, bk, [(1.42, r1, r1), (-1.36, r2, r2)])
    fender('front_arch', 1.42, r1, red, r1 + .05, .66, 1.38, a0=6, a1=178, swell=.05, front=.03, back=.06, peak=100, sym='mirror')
    fender('rear_arch', -1.36, r2, red, r2 + .06, .74, 1.60, a0=4, a1=176, swell=.09, front=.10, back=.02, peak=80, sym='mirror')
    cab = cabin('cabin', (.62, -1.46, .88, .84, 1.32, 1.46), (-.10, -.98, .68, .64, 1.88, 1.88), [red, bk, gl], pillars=(.62,), bevel=.05, inset=.085)
    skin = tree_of([body])
    sticker('hood', [body], (1.40, 0), 1.10)
    for sd, nm in ((1, 'left'), (-1, 'right')):
        sticker(nm, [body], (.12, 1.10), .44, side=sd)

    # nose
    hull('grille', [(x, y, z) for x in (2.58, 2.3) for y, z in ((-.46, .78), (.46, .78), (-.42, .52), (.42, .52))], bk, bevel=.012, sym='center')
    for i, z in enumerate((.56, .62, .68, .74)):
        box('slat', (.05, .80 + i * .03, .02), (2.585, 0, z), dk, bevel=.005, sym='center')
    box('intake', (.06, 1.30, .13), (2.50, 0, .37), bk, bevel=.012, sym='center')
    eye('light', [(2.66, .47, .82), (2.68, .54, .57), (2.50, 1.12, .62), (2.48, 1.10, .90)], bk, '#f4fdff', '#3fb8f5', sym='mirror')
    deck('splitter', sym_outline([(2.90, 0), (2.84, .60), (2.66, 1.16), (2.34, 1.44), (2.10, 1.42), (2.14, .9), (2.14, 0)]), .13, .20, dk, bevel=.02, sym='center')
    plate('splitter_side', [(2.62, 1.18, .19), (2.26, 1.44, .19), (2.18, 1.42, .42), (2.48, 1.22, .34)], dk, .05, sym='mirror')
    hull('splitter_strut', [(2.74, .40, .20), (2.74, .50, .20), (2.50, .40, .50), (2.50, .50, .50), (2.42, .40, .2), (2.42, .5, .2)], dk, bevel=.012, sym='mirror')

    # hood vents, mirrors, handles
    louvers('vent', skin, (1.16, .70), .66, .22, 6, bk, dk, skew=.08)
    hull('mirror', [(.46, .93, 1.56), (.44, 1.17, 1.58), (.24, 1.18, 1.59), (.22, .95, 1.57), (.44, .93, 1.40), (.42, 1.16, 1.42), (.25, 1.16, 1.42), (.23, .94, 1.41)], red2, bevel=.025, sym='mirror')
    box('handle', (.17, .03, .03), (-.42, 1.06, 1.12), st, bevel=.008, sym='mirror')
    box('sill', (1.5, .16, .12), (.05, .98, .28), dk, bevel=.02, sym='mirror')

    # oil barrels
    c = V(.13, 1.27, .62)
    lathe('barrel', [(-.50, .0001), (-.50, .20), (-.46, .245), (-.28, .295), (0, .31), (.28, .295), (.46, .245), (.50, .20), (.50, .0001)], barrel, origin=c, axis=(1, 0, 0), seg=24, sharp=35, sym='mirror')
    for dx in (-.24, .24):
        lathe(f'hoop{dx}', [(dx - .035, .296), (dx - .035, .326), (dx + .035, .326), (dx + .035, .296)], ch, origin=c, axis=(1, 0, 0), seg=24, sharp=30, sym='mirror')
        box(f'buckle{dx}', (.10, .05, .11), (c.x + dx, c.y + .325, c.z - .02), ch, bevel=.012, sym='mirror')
    sweep('strap', [(-.40, 1.12, .60), (-.40, 1.44, .60), (-.22, 1.585, .60), (.48, 1.585, .60), (.66, 1.44, .60), (.66, 1.12, .60)], [(-.012, -.05), (.012, -.05), (.012, .05), (-.012, .05)], ch, bevel=.004, sym='mirror')

    # jet engine
    o = V(-.74, 0, 2.05)
    back = (-1, 0, .02)
    lathe('jet', [(.10, .50), (.0, .515), (-.03, .55), (.02, .60), (.16, .635), (.30, .645)], steel('jet', '#c4c4d0', chrome=.55, rust=.08), origin=o, axis=back, seg=36, sharp=40, sym='center')
    lathe('jet_band', [(.30, .64), (.30, .685), (.40, .685), (.40, .64)], dk, origin=o, axis=back, seg=36, sharp=30, sym='center')
    lathe('jet_mid', [(.40, .635), (.95, .63), (1.0, .615)], steel('jet'), origin=o, axis=back, seg=36, sym='center')
    lathe('jet_ring', [(1.0, .60), (1.0, .655), (1.09, .655), (1.09, .60)], steel('rusty', '#6d5a50', rust=.45), origin=o, axis=back, seg=36, sharp=30, sym='center')
    lathe('nozzle', [(1.09, .60), (1.35, .52), (1.56, .455), (1.57, .43), (1.40, .42), (1.22, .36), (1.20, .0001)], steel('burnt', '#5b5058', rust=.25, metal=.6), origin=o, axis=back, seg=36, sharp=50, sym='center')
    lathe('jet_in', [(.10, .50), (.34, .47), (.34, .0001)], bk, origin=o, axis=back, seg=36, sharp=50, sym='center')
    # fan: orange blades around a hot core, its own node so that it can spin
    f = frame(o, back)
    blade = lambda a, r, x: f @ V(x, math.cos(a) * r, math.sin(a) * r)
    hot = surface('blade', '#e2861c', rough=.4, metal=.4, edge=.9, edge_color='#ffe08a', wear=0, dirt=0, tone=.3, shade=.6)
    b = plate('blade', [blade(-.05, .15, .20), blade(.05, .15, .24), blade(.075, .455, .28), blade(-.015, .455, .22)], hot, .014, bevel=.004, seg=1, node='fan',
              copies=[f @ Matrix.Rotation(2 * math.pi * i / 18, 4, 'X') @ f.inverted() for i in range(1, 18)], detail=1.4)
    pivot('fan', f @ V(.24, 0, 0))
    bulb('core', f @ V(.20, 0, 0), (1, 0, -.02), .155, '#fff2b0', '#ff8a10', dome=.5, node='fan')
    bulb('burn', f @ V(1.24, 0, 0), back, .35, '#ffd07a', '#c8360a', dome=.1)
    mark('flame_0', f @ V(1.45, 0, 0), back, 2.3)
    hull('jet_hatch', [f @ V(x, y, z) for x in (.42, .86) for y in (-.16, .16) for z in (.60, .70)], steel('jet'), bevel=.03, sym='center')
    bolts('jet_bolts', [(f @ V(.35, math.cos(a) * .685, math.sin(a) * .685), (f.to_3x3() @ V(0, math.cos(a), math.sin(a)))) for a in [math.radians(20 + 40 * i) for i in range(5)]], .022, st, sym='mirror')

    # cradle and fins
    hull('cradle', mirrored([(-1.0, .50, 1.38), (-2.0, .50, 1.38), (-1.05, .56, 1.64), (-1.95, .56, 1.64), (-1.05, .30, 1.50), (-1.95, .30, 1.50)]), dk, bevel=.02, sym='center')
    hull('strut', [(-1.36, .60, 1.96), (-1.80, .60, 1.96), (-1.38, .60, 2.12), (-1.82, .60, 2.12), (-1.60, 1.20, 1.96), (-1.96, 1.20, 1.96), (-1.62, 1.20, 2.07), (-1.98, 1.20, 2.07)], dk, bevel=.02, sym='mirror')
    plate('fin', [(-1.34, 1.10, 1.70), (-1.90, 1.14, 1.68), (-2.52, 1.44, 2.26), (-2.30, 1.48, 2.42), (-1.52, 1.18, 2.02)], red2, .09, bevel=.022, sym='mirror')

    # tail
    box('tail_panel', (.08, 1.90, .28), (-2.31, 0, 1.02), bk, bevel=.02, sym='center')
    lamp('tail_light', [(-2.37, .30, 1.10), (-2.37, .30, .95), (-2.35, .90, .95), (-2.35, .90, 1.10)], '#ff6a50', '#d4100a', inset=.8, sym='mirror')
    box('bumper', (.22, 2.16, .24), (-2.34, 0, .60), dk, bevel=.035, sym='center')
    for y in (.14, .30, .46):
        box('diffuser', (.34, .03, .18), (-2.30, y, .36), dk, bevel=.008, sym='mirror')
    cyl('pipe', (-2.1, .74, .42), (-2.52, .74, .42), .085, chrome(), seg=16, bevel=.012, sym='mirror')
    cyl('pipe_in', (-2.40, .74, .42), (-2.525, .74, .42), .062, bk, seg=14, bevel=0, sym='mirror')
