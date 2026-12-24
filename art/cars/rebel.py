"""REBEL: a lifted expedition truck with giant muddy tyres, a roll cage, roof lamps and a harpoon turret."""
from bodywork import *
from kit import *
from paint import *
from shapes import *
from sheets import Sheet
from trim import *
from wheels import *
from windows import *

PAINT = '#f0a70a'
SCALE = 0.94


def livery():
    s = Sheet('rebel', PAINT)
    s.seam('top', [(.86, 0), (.88, .80), (2.10, .80), (2.14, 0)])
    s.seam('side', [(.72, 2.2), (.76, 1.72), (.72, 1.16), (-.30, 1.16), (-.34, 2.2)], .018)
    s.seam('side', [(-3, 1.40), (3, 1.40)], .013)
    s.rivets('side', [(.66, 1.24), (-.24, 1.24), (.66, 1.32), (-.24, 1.32)], .013)
    s.rivets('top', [(.98, .70), (2.02, .70), (1.5, .72)], .013)
    return s.ready()


def build():
    sheet = livery()
    yellow = surface('paint', PAINT, rough=.32, paint=True, sheet=sheet, edge=.85, edge_color='#fff0a8', wear=.32, wear_color='#8a4a22', tone=.17, scratch=.4, dirt=.6, dirt_color='#5a3a20')
    yel2 = surface('paint2', PAINT, rough=.32, paint=True, edge=.9, edge_color='#fff0a8', wear=.34, wear_color='#8a4a22', tone=.18, scratch=.4, dirt=.45, dirt_color='#5a3a20')
    dk, bk, gl = dark(wear=.3), black(), glass()
    st = steel(rust=.3)
    bright = steel('bright', '#b4b2bc', rust=.06, wear=.15, chrome=.5)
    au = gold('spikes', '#d08a2c')
    red = surface('red', '#d3161a', rough=.4, edge=.45, edge_color='#ff7a60', wear=.3, tone=.2, scratch=.3)

    def mud(g, base):
        n = g.noise(4.5, 8.0, .7, offset=70.0)
        return g.mix(g.smooth(.52, .60, n), base, g.mix(g.noise(11.0, 4.0, offset=71.0), '#3f2412', '#94602c'))
    tyre = surface('tyre', '#37333a', rough=.9, custom=mud, edge=.5, edge_color='#a08468', wear=0, scratch=.05, tone=.2, dirt=.3, wheel=True)
    rim = dark('rim', '#34323a', rough=.45, metal=.5, wear=.2)
    rimg = gold('rim_gold', '#a3602a', edge_color='#f2a860', wheel=True)

    r = .86
    hub('wheel_front', 1.46, 1.18, r, True)
    hub('wheel_front', -1.40, 1.20, r, False)
    wheel('wheel_front', r, .80, .43, dict(tyre=tyre, lip=rimg, dish=bk, spoke=rim, hub=rim), depth=.20, spokes=6, spoke=(.09, .06), tread='lugs', lugs=13, lug_h=.085, lug_skew=16, band=rimg, seg=32)

    # frame and suspension
    for y in (.42,):
        beam('rail', (2.10, y, 1.02), (-2.10, y, 1.02), .16, .22, dk, bevel=.025, sym='mirror')
    for x in (1.46, -1.40):
        cyl('axle', (x, 0, r), (x, .95, r), .12, dk, seg=12, sym='mirror')
        cyl('diff', (x, 0, r), (x, .22, r), .22, dk, seg=14, bevel=.05, sym='mirror')
        cyl('shock', (x + .10, .62, r + .02), (x + .02, .56, 1.44), .07, red, seg=10, bevel=.01, sym='mirror')
    box('belly', (2.2, 1.0, .26), (0, 0, 1.06), dk, bevel=.04, sym='center')

    # body: hood, cab, bed
    hood = shell('hood', [(2.30, 1.00, 1.24, 1.36, 1.56, 1.62, .90), (2.18, 1.08, 1.18, 1.40, 1.70, 1.76, .90), (1.46, 1.12, 1.16, 1.46, 1.84, 1.90, .88), (.70, 1.08, 1.12, 1.46, 1.86, 1.96, .86)], yellow, sub=0, bevel=.045, seg=3, angle=14, sharp=34)
    side = shell('side', [(.80, 1.04, 1.12, 1.46, 1.84, 1.90, .90), (-.40, 1.06, 1.12, 1.46, 1.86, 1.92, .90)], yellow, sub=0, bevel=.03, angle=14, sharp=34)
    bed = shell('bed', [(-.36, 1.06, 1.14, 1.46, 1.84, 1.86, .92), (-1.40, 1.08, 1.16, 1.48, 1.84, 1.86, .92), (-2.18, 1.04, 1.24, 1.50, 1.82, 1.84, .92), (-2.26, .98, 1.30, 1.50, 1.76, 1.78, .92)], yellow, sub=0, bevel=.04, angle=14, sharp=34)
    wells(hood, bk, [(1.46, r, r)], y0=.72, gap=.06)
    wells(bed, bk, [(-1.40, r, r)], y0=.72, gap=.06)
    cabin('cabin', (.78, -.42, .98, .98, 1.88, 1.90), (.30, -.36, .82, .84, 2.50, 2.50), [yellow, bk, gl], pillars=(.70,), side=(0, .5), bow=.03, crown=.03, bevel=.05, seg=3, inset=.085)
    skin = tree_of([hood])
    # raised middle of the hood with an air intake
    hull('hood_rise', mirrored([(2.10, .46, 1.76), (.80, .60, 1.94), (2.00, .38, 1.93), (.84, .50, 2.06), (2.10, .46, 1.70), (.80, .60, 1.86)]), yel2, bevel=.03, sym='center')
    hull('intake', mirrored([(2.115, .34, 1.79), (2.06, .30, 1.87), (1.8, .34, 1.78), (1.8, .30, 1.87)]), bk, bevel=.01, sym='center')
    hull('intake_lip', mirrored([(2.15, .38, 1.755), (2.14, .38, 1.79), (2.0, .38, 1.755), (2.0, .38, 1.79)]), dk, bevel=.008, sym='center')

    # arches: black guard outside, yellow edge above
    for nm, x in (('front', 1.46), ('rear', -1.40)):
        path = [(x + .94, 1.22), (x + .74, 1.60), (x + .36, 1.83), (x - .40, 1.83), (x - .78, 1.58), (x - .98, 1.16)]
        guard(f'{nm}_guard', path, .92, 1.36, dk, .10, drop=.05, bevel=.022, sym='mirror')
        guard(f'{nm}_edge', [(px, pz + .05) for px, pz in path[1:-1]], .92, 1.22, yel2, .07, drop=.02, bevel=.02, sym='mirror')

    # face
    hull('mask', [(x, y, z) for x in (2.35, 2.1) for y, z in ((-1.0, 1.60), (1.0, 1.60), (-.98, 1.26), (.98, 1.26))], dk, bevel=.03, sym='center')
    eye('light', [(2.40, .54, 1.58), (2.40, .54, 1.30), (2.38, 1.00, 1.30), (2.38, 1.00, 1.58)], yel2, '#fff6c0', '#ffb52e', sym='mirror', depth=.1, border=.03)
    for k in range(5):
        box('grille_slot', (.03, .055, .16), (2.35, k * .10, 1.46), yel2 if k % 2 else bk, bevel=.008, sym='center' if k == 0 else 'mirror')
    hull('bumper', mirrored([(2.56, .60, 1.20), (2.58, .58, .92), (2.42, 1.12, 1.20), (2.40, 1.14, .98), (2.2, .6, 1.2), (2.2, .58, .92), (2.2, 1.12, 1.2), (2.2, 1.12, .98)]), dk, bevel=.03, sym='center')
    for y in (.72, .97):
        spike('tooth', (2.50, y, 1.20), (2.64, y, .84), .075, au, sym='mirror')
    # bull bar
    tube('bull', [(2.50, .52, .84), (2.72, .50, 1.00), (2.72, .46, 1.60), (2.60, .42, 1.74), (2.60, 0, 1.74)], .07, dk, corner=.14, sides=9, sym='mirror')
    cyl('bull_cross', (2.72, 0, 1.28), (2.72, .47, 1.28), .055, dk, seg=9, bevel=0, sym='mirror')
    # winch with cable and hook
    rows = []
    for k in range(17):
        rows += [(-.34 + k * .0425, .125), (-.34 + k * .0425 + .021, .15)]
    lathe('winch', [(-.36, .0001), (-.36, .10)] + rows + [(.36, .10), (.36, .0001)], bright, origin=(2.66, 0, 1.04), axis=(0, 1, 0), seg=16, sharp=70)
    for s in (1,):
        cyl('winch_end', (2.66, .35, 1.04), (2.66, .44, 1.04), .17, dk, seg=12, bevel=.015, sym='mirror')
    tube('hook', [(2.76, 0, .94), (2.80, 0, .82), (2.88, .0, .72), (2.84, 0, .58), (2.70, 0, .58), (2.66, 0, .68)], .035, red, corner=.05, sides=8)
    box('hook_eye', (.08, .10, .12), (2.76, 0, .92), red, bevel=.02)

    # roll cage
    tube('cage_front', [(.92, 1.02, 1.80), (.38, .92, 2.56), (.38, 0, 2.60)], .075, dk, corner=.14, sides=9, sym='mirror')
    tube('cage_side', [(.40, .92, 2.55), (-.46, .94, 2.55), (-.92, 1.02, 1.92)], .07, dk, corner=.16, sides=9, sym='mirror')
    tube('cage_back', [(-.44, 0, 2.58), (-.44, .93, 2.56)], .065, dk, corner=0, sides=9, sym='mirror')
    tube('cage_door', [(-.50, 1.09, 2.30), (-.56, 1.12, 1.60), (-.44, 1.12, 1.16), (.62, 1.12, 1.10)], .065, dk, corner=.14, sides=9, sym='mirror')
    tube('bed_rail', [(-.60, 1.08, 1.98), (-2.10, 1.08, 1.98), (-2.30, 1.02, 1.70), (-2.30, 1.0, 1.30)], .065, dk, corner=.16, sides=9, sym='mirror')
    tube('bed_hoop', [(-.98, .92, 1.90), (-1.10, .86, 2.58), (-1.62, .86, 2.52), (-1.86, .94, 1.96)], .065, dk, corner=.16, sides=9, sym='mirror')
    cyl('hoop_cross', (-1.16, 0, 2.56), (-1.16, .86, 2.56), .055, dk, seg=9, bevel=0, sym='mirror')
    tube('spine', [(-.44, .34, 2.60), (-1.16, .34, 2.57)], .05, dk, corner=0, sides=8, sym='mirror')

    # roof lamps
    for y in (.23, .67):
        o = V(.40, y, 2.80)
        lathe('spot', [(-.16, .0001), (-.16, .10), (-.10, .165), (.05, .185), (.09, .185), (.10, .165), (.05, .15), (.05, .0001)], surface('spot', '#5a4636', rough=.4, metal=.4, edge=.95, edge_color='#ffdca0', wear=.2, tone=.2), origin=o, axis=(1, 0, .05), seg=18, sharp=45, sym='mirror')
        bulb('spot_light', o + V(.055, 0, .003), (1, 0, .05), .15, '#fffbe0', '#ffc04a', dome=.3, sym='mirror')
        box('spot_foot', (.09, .07, .12), (.38, y, 2.62), dk, bevel=.012, sym='mirror')

    # snorkel on the right side
    tube('snorkel', [(1.10, -1.02, 1.72), (.98, -1.14, 1.92), (.80, -1.12, 2.40), (.80, -1.12, 2.58)], .085, dk, corner=.14, sides=10)
    for t in (.25, .45, .65):
        p = V(.98, -1.14, 1.92).lerp(V(.80, -1.12, 2.40), t)
        ring('snorkel_rib', p, V(-.18, .02, .48), .088, .018, dk, seg=12, sides=5)
    hull('snorkel_head', [(x, y, z) for x in (.66, .98) for y in (-1.27, -.97) for z in (2.56, 2.82)], dk, bevel=.035)
    hull('snorkel_mouth', [(x, y, z) for x in (.9, .987) for y in (-1.22, -1.02) for z in (2.62, 2.76)], bk, bevel=.006)
    for z in (2.655, 2.69, 2.725):
        box('snorkel_slat', (.03, .20, .014), (.985, -1.12, z), dk, bevel=.003, seg=1)

    # jerry cans
    for k, x in enumerate((-.98, -1.38)):
        c = V(x, .86, 2.20)
        hull(f'can{k}', [c + V(a, b, z) for a, b, z in ((-.17, -.11, -.30), (.17, -.11, -.30), (-.17, .11, -.30), (.17, .11, -.30), (-.17, -.11, .20), (.17, -.11, .20), (-.17, .11, .20), (.17, .11, .20), (-.10, -.09, .28), (.13, -.09, .28), (-.10, .09, .28), (.13, .09, .28))], red, bevel=.035, seg=3, sym='mirror')
        for s in (1, -1):
            beam('can_x', c + V(-.11 * s, .115, -.20), c + V(.11 * s, .115, .10), .02, .03, red, up=(0, 1, 0), bevel=.006, seg=1, sym='mirror')
        tube('can_grip', [c + V(-.08, 0, .27), c + V(-.06, 0, .35), c + V(.08, 0, .35), c + V(.10, 0, .27)], .022, red, corner=.03, sides=6, sym='mirror')
        cyl('can_cap', c + V(-.12, 0, .26), c + V(-.17, 0, .33), .04, dk, seg=8, bevel=.006, sym='mirror')

    # harpoon turret, its own node
    t = V(-.42, 0, 2.62)
    lathe('turret_base', [(0, .30), (.08, .30), (.10, .24), (.18, .22), (.20, .0001)], dk, origin=t, axis=(0, 0, 1), seg=16, sharp=30)
    hull('turret_fork', mirrored([t + V(x, y, z) for x, y, z in ((-.16, .16, .16), (.14, .16, .16), (-.12, .15, .50), (.10, .15, .50), (-.16, .09, .16), (.14, .09, .16), (-.12, .09, .5), (.1, .09, .5))]), dk, bevel=.02, sym='center', node='harpoon')
    a = t + V(0, 0, .50)
    d = V(1, 0, .06).normalized()
    lathe('launcher', [(-.62, .0001), (-.62, .13), (-.56, .17), (-.44, .17), (-.42, .155)], dk, origin=a, axis=d, seg=20, sharp=30, node='harpoon')
    lathe('launcher_y', [(-.44, .19), (-.42, .205), (-.06, .205), (-.04, .19), (-.04, .16)], yel2, origin=a, axis=d, seg=20, sharp=30, node='harpoon')
    lathe('launcher_f', [(-.06, .16), (.42, .15), (.44, .17), (.50, .17), (.52, .12)], dk, origin=a, axis=d, seg=20, sharp=30, node='harpoon')
    lathe('coil', [(.50, .11), (.52, .135), (.55, .11), (.57, .135), (.60, .11), (.62, .135), (.65, .11), (.67, .13), (.70, .10), (.72, .06)], au, origin=a, axis=d, seg=16, sharp=60, node='harpoon')
    cyl('shaft', a + d * .60, a + d * 1.22, .05, surface('shaft', '#8a5a34', rough=.6, edge=.8, edge_color='#f0c08a', wear=.2, tone=.25), seg=10, bevel=.008, node='harpoon')
    f = frame(a + d * 1.18, d)
    hull('head', [f @ V(x, y, z) for x, y, z in ((.0, 0, .06), (0, 0, -.06), (0, .05, 0), (0, -.05, 0), (-.10, .24, 0), (-.10, -.24, 0), (.02, .20, .03), (.02, -.20, .03), (.02, .20, -.03), (.02, -.20, -.03), (.66, 0, 0), (.10, 0, .075), (.10, 0, -.075))], bright, bevel=.008, seg=1, node='harpoon')
    hull('head_fin', [f @ V(x, y, z) for x, y, z in ((-.06, .012, .17), (-.06, -.012, .17), (-.06, .012, -.17), (-.06, -.012, -.17), (.52, .012, 0), (.52, -.012, 0))], bright, bevel=.005, seg=1, node='harpoon')
    cable = surface('cable', '#6d4a30', rough=.8, edge=.7, edge_color='#d9a878', wear=0, tone=.3)
    tube('cable', [a + V(-.60, 0, .02), a + V(-.86, .10, .02), a + V(-.92, .16, -.22), a + V(-.66, .18, -.40), a + V(-.30, .14, -.42)], .034, cable, corner=.14, sides=7, node='harpoon')
    box('launcher_port', (.16, .02, .10), a + V(-.24, .205, .02), bk, bevel=.005, sym='mirror', node='harpoon')
    pivot('harpoon', t + V(0, 0, .16))

    # tail
    box('tailgate', (.07, 1.66, .40), (-2.29, 0, 1.56), yel2, bevel=.025, sym='center')
    box('tail_bar', (.05, 1.10, .07), (-2.33, 0, 1.56), dk, bevel=.012, sym='center')
    eye('tail_light', [(-2.33, .84, 1.70), (-2.33, .84, 1.44), (-2.31, .99, 1.44), (-2.31, .99, 1.70)], dk, '#ff7a50', '#d4180c', sym='mirror', depth=.1, border=.025)
    hull('rear_bumper', mirrored([(-2.24, 1.06, 1.22), (-2.48, .94, 1.20), (-2.50, .92, .98), (-2.24, 1.06, .98)]), dk, bevel=.03, sym='center')
    box('bed_floor', (1.60, 1.70, .08), (-1.34, 0, 1.86), bk, bevel=.015, sym='center')
    cyl('spare', (-1.84, 0, 1.90), (-1.84, 0, 2.18), .40, tyre, seg=22, bevel=.05)
    box('crate', (.40, .62, .34), (-1.30, 0, 2.06), surface('crate', '#7b5636', rough=.75, edge=.8, edge_color='#e2b482', wear=.2, tone=.25), bevel=.02)
    for y in (.56,):
        tube('pipe', [(-1.6, y, 1.02), (-2.42, y, 1.02), (-2.58, y, 1.10)], .08, st, corner=.08, sides=10, sym='mirror')
        cyl('pipe_in', (-2.52, y, 1.07), (-2.59, y, 1.105), .055, bk, seg=10, bevel=0, sym='mirror')
    mark('flame_0', (-2.58, .56, 1.10), (-1, 0, .2), .85)
    mark('flame_1', (-2.58, -.56, 1.10), (-1, 0, .2), .85)

    sticker('hood', [p for p in PARTS if p.name in ('hood', 'hood_rise')], (1.42, 0), .92)
    for sd, nm in ((1, 'left'), (-1, 'right')):
        sticker(nm, [side], (.20, 1.52), .56, side=sd)
