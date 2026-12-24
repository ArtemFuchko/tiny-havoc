"""TANK: a post-apocalyptic six-wheeler made of scrap, with a huge plough and wrecking balls."""
from bodywork import *
from kit import *
from paint import *
from sheets import Sheet

SCALE = 0.92
PAINT = '#6f6064'


def livery():
    s = Sheet('tank', PAINT)
    # yellow door with hazard marks
    s.fill('side', [(-.30, 1.38), (.20, 1.38), (.02, 2.02), (-.40, 2.02)], '#c8941c')
    for k in range(4):
        x = -.36 + k * .15
        s.fill('side', [(x, 1.40), (x + .07, 1.40), (x + .20, 1.62), (x + .13, 1.62)], '#2a2422')
    for z in (1.30, 1.70):
        s.seam('side', [(-3, z), (3, z)], .014)
    for x in (.62, -.42, -1.2, -1.85):
        s.seam('side', [(x, 0), (x, 3)], .014)
    for x in (1.62, 1.18, .35, -.2, -.72, -1.5):
        s.seam('top', [(x, 0), (x, 1.9)], .014)
    s.seam('top', [(-3, .34), (3, .34)], .014)
    s.rivets('side', [(x, z) for x in (.70, .54, -.34, -.50, -1.12, -1.28, -1.77, -1.93) for z in (1.38, 1.52, 1.62, 1.84)], .018)
    s.rivets('top', [(x, y) for x in (1.70, 1.54, 1.26, 1.10, .43, .27, -.12, -.28) for y in (.26, .42, .66)], .018)
    return s.ready()


def build():
    sheet = livery()
    scrap = surface('scrap', PAINT, rough=.6, metal=.25, paint=True, sheet=sheet, edge=.75, edge_color='#e8cdb8', wear=.40, wear_color='#a9a2a4', rust=.50, tone=.24, scratch=.7, dirt=.3)
    plate_m = surface('plate', '#5a5560', rough=.5, metal=.55, edge=.9, edge_color='#efe4e0', wear=.42, wear_color='#c4bfc6', rust=.60, tone=.26, scratch=1.0, dirt=.35)
    rusty = surface('rusty', '#74442c', rough=.7, metal=.2, edge=.7, edge_color='#f0b88a', wear=.35, rust=.66, tone=.25, scratch=.4)
    st, dk, bk = steel(rust=.3), dark(rust=.22), black()
    bright = steel('bright', '#a5a3ae', rust=.12, wear=.2, edge=1.0)
    tyre = rubber('tyre', '#322e35', dirt=.55)
    rim = surface('rim', '#8a5a26', rough=.5, metal=.5, edge=.8, edge_color='#f0c37a', wear=.35, rust=.35, tone=.25, wheel=True)

    r = .68
    for kind, x, steer in (('wheel_front', 1.45, True), ('wheel_rear', .02, False), ('wheel_front', -1.40, False)):
        hub(kind, x, 1.18, r, steer)
    for kind in ('wheel_front', 'wheel_rear'):
        wheel(kind, r, .60, .36, dict(tyre=tyre, lip=rim, dish=bk, spoke=rim, hub=rim), depth=.15, spokes=6, spoke=(.08, .05), tread='lugs', lugs=13, lug_h=.055, seg=32)
    # chains across the tread
    o = V(0, 40, 0)
    q = r + .035
    for i, a0 in enumerate((0,)):
        path = [(-.36, .52), (-.33, .62), (-.20, q), (0, q + .01), (.20, q), (.33, .62), (.37, .50), (.36, .40)]
        pts = [Matrix.Translation(o) @ Matrix.Rotation(math.radians(a0 + yy * 40), 4, 'Y') @ V(0, yy, rr) for yy, rr in path]
        if i == 0:
            c = chain('wrap', pts, .105, .019, bright, node='wheel_front')
            c.copies += [Matrix.Translation(o) @ Matrix.Rotation(math.radians(90 * k), 4, 'Y') @ Matrix.Translation(-o) @ m for k in (2,) for m in [Matrix(), *list(c.copies)]]

    # chassis
    box('chassis', (4.5, 1.30, .42), (-.10, 0, .74), dk, bevel=.03, sym='center')
    for x in (1.45, .02, -1.40):
        cyl('axle', (x, 0, r), (x, .95, r), .11, dk, seg=12, sym='mirror')
        box('spring', (.26, .20, .34), (x, .72, .92), st, bevel=.03, sym='mirror')

    # hood and cab
    hull('hood', mirrored([(2.12, .74, .92), (2.06, .70, 1.32), (.95, .92, 1.52), (.95, 1.0, .92)]), scrap, bevel=.03, sym='center')
    hull('hood_rib', mirrored([(2.02, .16, 1.36), (2.02, .16, 1.28), (1.05, .20, 1.56), (1.05, .20, 1.46)]), plate_m, bevel=.02, sym='center')
    hull('cab', mirrored([(1.10, 1.0, 1.36), (1.12, 1.02, .95), (-.62, 1.04, .95), (-.62, 1.0, 1.52), (.78, .86, 2.02), (-.62, .88, 2.02)]), scrap, bevel=.03, sym='center')
    hull('brow', mirrored([(1.00, .92, 2.02), (.94, .90, 2.12), (.70, .92, 2.02), (.60, .80, 2.14), (1.02, .92, 1.95)]), plate_m, bevel=.022, sym='center')
    # visor: two louvred slits with an orange glow
    f = frame((1.02, .44, 1.70), V(1.10 - .78, 0, 0).cross(V(0, 1, 0)) + V(.66, 0, .32), (0, 0, 1))
    n = V(.90, 0, .436).normalized()
    f = frame(V(.965, .44, 1.68), n)
    hull('visor', [f @ V(x, y, z) for x in (-.03, .035) for y in (-.36, .36) for z in (-.20, .20)], bk, bevel=.015, sym='mirror')
    for k, z in enumerate((-.14, -.05, .13)):
        hull(f'visor_bar{k}', [f @ V(x, y, z + d) for x, d in ((.02, .03), (.075, -.005), (.02, -.035)) for y in (-.35, .35)], dk, bevel=.008, seg=1, sym='mirror')
    lamp('visor_glow', [f @ V(.045, y, z) for y, z in ((-.30, .015), (.30, .015), (.30, .075), (-.30, .075))], '#ffd27a', '#f07a10', out=n, sym='mirror')
    hull('visor_post', mirrored([(1.12, .05, 1.38), (1.06, .05, 1.38), (.84, .05, 2.0), (.78, .05, 2.0)]), plate_m, bevel=.015, sym='center')
    # side window with louvres
    g = frame(V(.36, .965, 1.72), V(0, 1, .30))
    hull('side_win', [g @ V(x, y, z) for x in (-.03, .03) for y, z in ((-.40, -.19), (.24, -.19), (.22, .19), (-.26, .19))], bk, bevel=.012, sym='mirror')
    for k, z in enumerate((-.13, -.05, .03, .11)):
        hull(f'side_bar{k}', [g @ V(x, y, z + d) for x, d in ((.015, .03), (.065, 0), (.015, -.03)) for y in (-.33, .20)], dk, bevel=.008, seg=1, sym='mirror')
    # upper cabin
    cabin('turret', (.56, -.66, .78, .80, 2.06, 2.06), (.18, -.52, .62, .66, 2.44, 2.44), [scrap, bk, glass()], pillars=(.5,), bow=0, crown=.01, bevel=.02, seg=2, inset=.05, rear=True)
    for y in (.0, .27):
        beam('turret_bar', (.575, y, 2.05), (.20, y * .85, 2.45), .05, .05, plate_m, bevel=.01, sym='center' if y == 0 else 'mirror')

    # guards
    for i, p in enumerate((((2.10, 1.02), (1.92, 1.46), (1.02, 1.50), (.74, 1.24)), ((.72, 1.26), (.46, 1.50), (-.42, 1.50), (-.68, 1.26)), ((-.70, 1.26), (-.96, 1.50), (-1.86, 1.50), (-2.16, 1.14)))):
        guard(f'guard{i}', p, .84, 1.56, scrap, .07, sym='mirror')
        guard(f'guard_edge{i}', [(x, z - .06) for x, z in p], 1.52, 1.585, plate_m, .09, drop=0, bevel=.012, sym='mirror')

    # load bed
    hull('bed', mirrored([(-.66, .96, 1.15), (-2.40, .92, 1.15), (-.66, .98, 1.78), (-2.42, .90, 1.70)]), scrap, bevel=.03, sym='center')
    box('bed_floor', (1.50, 1.56, .10), (-1.54, 0, 1.73), bk, bevel=.02, sym='center')
    box('tail_panel', (.06, 1.40, .30), (-2.43, 0, 1.42), dk, bevel=.02, sym='center')
    eye('tail_light', [(-2.47, .50, 1.52), (-2.47, .50, 1.34), (-2.47, .84, 1.34), (-2.47, .84, 1.52)], dk, '#ff7a50', '#c4140a', depth=.08, border=.03, sym='mirror')
    box('rear_bumper', (.26, 2.10, .28), (-2.40, 0, .86), plate_m, bevel=.035, sym='center')
    bolts('bump_bolts', [((-2.54, y, .86), (-1, 0, 0)) for y in (.30, .62, .94)], .045, bright, sym='mirror')

    # plough
    top, tip, low, out, mid = V(2.52, 0, 1.56), V(3.42, 0, .06), V(2.12, 1.72, .14), V(1.92, 1.50, 1.12), V(2.36, .30, 1.36)
    plate('blade', [V(2.50, .02, 1.40), V(3.36, .02, .08), low, out], plate_m, .10, bevel=.022, sym='mirror', detail=1.4, angle=20)
    hull('ridge', mirrored([top + V(.10, .02, .04), tip + V(.12, .02, 0), top + V(-.06, .17, -.10), tip + V(-.16, .30, .0), top + V(-.12, .03, .10), tip + V(-.2, .1, 0)]), plate_m, bevel=.018, sym='center')
    face_n = (low - V(3.36, 0, .08)).cross(out - V(3.36, 0, .08)).normalized()
    if face_n.x < 0:
        face_n = -face_n
    bolts('blade_bolts', [(V(3.36, .02, .08).lerp(low, a).lerp(V(2.50, .02, 1.40).lerp(out, a), b) + face_n * .055, face_n) for a, b in ((.16, .86), (.90, .86), (.93, .10), (.12, .14))], .055, bright, sym='mirror')
    for k, a in enumerate((.30, .58, .86)):
        p = V(3.38, 0, .14).lerp(low + V(.02, 0, .02), a)
        d = V(.62, .20, -.50)
        spike(f'tooth{k}', p + V(-.06, 0, .30), p + V(.26, .07, -.10), .085, bright, sym='mirror')
    for s in (.45, .85):
        beam(f'plough_arm{s}', (1.9, s * .9, .74), (2.40, s, .62), .14, .16, dk, sym='mirror')
    hull('nose_box', mirrored([(2.08, .56, 1.0), (2.20, .54, 1.02), (2.08, .52, 1.42), (2.16, .50, 1.40)]), scrap, bevel=.025, sym='center')
    eye('light', [(2.24, .74, 1.42), (2.24, .74, 1.22), (2.20, .96, 1.22), (2.20, .96, 1.42)], rusty, '#fff0a8', '#f0a01c', depth=.22, border=.03, sym='mirror')

    # exhaust stacks
    for_holes = []
    c = V(-.80, .74, 0)
    cyl('stack', c + V(0, 0, 1.62), c + V(0, 0, 2.52), .155, steel('stack', '#85818c', rust=.3, chrome=.4), seg=18, bevel=.012, sym='mirror')
    for iz, z in enumerate((1.98, 2.16, 2.34)):
        for k in range(5):
            a = math.radians(72 * k + (30 if iz % 2 else 0) + 15)
            for_holes.append((c + V(math.cos(a) * .156, math.sin(a) * .156, z), (math.cos(a), math.sin(a), 0)))
    dots('stack_hole', for_holes, .036, bk, sym='mirror')
    tube('stack_pipe', [c + V(0, 0, 2.48), c + V(0, 0, 2.72), c + V(-.22, 0, 2.96)], .11, chrome('stack_top'), corner=.16, sides=14, radii=[.11, .11, .112, .116, .12, .126, .135], sym='mirror') if False else tube('stack_pipe', [c + V(0, 0, 2.48), c + V(0, 0, 2.76), c + V(-.22, 0, 2.98)], .115, chrome('stack_top'), corner=.14, sides=14, sym='mirror')
    cyl('stack_in', c + V(-.17, 0, 2.93), c + V(-.226, 0, 2.986), .09, bk, seg=14, bevel=0, sym='mirror')
    for s, nm in ((1, 'flame_0'), (-1, 'flame_1')):
        mark(nm, (c.x - .22, c.y * s, 2.98), (-.75, 0, .65), .8)

    # crane with two wrecking balls
    box('crane_base', (.62, .80, .22), (-1.52, 0, 1.86), dk, bevel=.03, sym='center')
    for s in ('mirror',):
        beam('arm_low', (-1.40, .22, 1.88), (-1.86, .20, 2.74), .15, .26, rusty, up=(1, 0, 0), sym=s)
        beam('arm_back', (-1.78, .24, 1.90), (-2.20, .22, 2.62), .13, .20, scrap, up=(1, 0, 0), sym=s)
        beam('arm_top', (-1.74, .20, 2.72), (-2.92, .30, 2.92), .14, .20, rusty, sym=s)
        beam('arm_brace', (-2.10, .22, 2.52), (-2.60, .27, 2.84), .10, .12, plate_m, sym=s)
        bolts('arm_bolts', [((-1.86, .30, 2.70), (0, 1, 0)), ((-2.18, .31, 2.62), (0, 1, 0)), ((-1.44, .32, 1.98), (0, 1, 0))], .06, bright, sym=s)
        ring('eyelet', (-2.96, .30, 2.88), (0, 1, 0), .085, .03, bright, seg=14, sides=6, sym=s)
    cyl('arm_pin', (-1.86, 0, 2.70), (-1.86, .28, 2.70), .06, st, seg=12, sym='mirror')
    iron = steel('iron', '#4b474f', rust=.3, wear=.3)
    hang = V(-2.96, .30, 2.82)
    chain('ball_chain', [hang, hang + V(0, 0, -.62)], .11, .021, bright, node='swing_left')
    bc = hang + V(0, 0, -.90)
    ball('ball', bc, .285, iron, seg=(20, 12), node='swing_left', detail=1.0)
    dirs = [V(x, y, z).normalized() for x, y, z in ((1, 0, .1), (-1, 0, .1), (0, 1, .1), (0, -1, .1), (.7, .7, -.55), (-.7, .7, -.55), (.7, -.7, -.55), (-.7, -.7, -.55), (0, 0, -1), (.7, .7, .65), (-.7, .7, .65), (.7, -.7, .65), (-.7, -.7, .65))]
    base = frame(bc + dirs[0] * .26, dirs[0])
    lathe('ball_spike', [(0, .062), (.02, .058), (.15, .0001)], rusty, origin=base.translation, axis=dirs[0], seg=7, node='swing_left', copies=[frame(bc + d * .26, d) @ base.inverted() for d in dirs[1:]])
    pivot('swing_left', hang)

    skin = [p for p in PARTS if p.name in ('hood', 'hood_rib')]
    sticker('hood', skin, (1.55, 0), .82)
    side = [p for p in PARTS if p.name in ('bed',)]
    for sd, nm in ((1, 'left'), (-1, 'right')):
        sticker(nm, side, (-1.50, 1.60), .30, side=sd) if False else sticker(nm, [p for p in PARTS if p.name == 'cab'], (-.36, 1.68), .46, side=sd)
