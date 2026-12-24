"""PIRATE: a wooden ship on wheels with a bow cannon, broadside barrels, a mast and a black sail."""
from bodywork import *
from kit import *
from paint import *
from sheets import Sheet

PAINT = '#7a4a30'
BONE = '#e6dcc8'
SCALE = 0.95


def livery():
    s = Sheet('pirate', PAINT)
    # planks on the hull
    for i, z in enumerate((.52, .70, .88, 1.06, 1.24, 1.42, 1.60, 1.78, 1.96)):
        s.seam('side', [(-3, z + .02), (3, z - .02)], .020)
        s.seam('front', [(0, z), (1.9, z)], .018)
        s.seam('rear', [(0, z), (1.9, z)], .018)
        for k in range(5):
            x = -2.6 + ((i * .73 + k * 1.21) % 5.4)
            s.seam('side', [(x, z), (x, z - .18)], .016)
            s.rivets('side', [(x - .05, z - .05), (x - .05, z - .13), (x + .05, z - .05), (x + .05, z - .13)], .012)
    for y in (.10, .30, .50, .70, .90):
        s.seam('top', [(-3, y), (3, y)], .018)
    for k in range(9):
        s.seam('top', [(-2.5 + k * .63, .1 + .2 * (k % 4)), (-2.5 + k * .63, .3 + .2 * (k % 4))], .016)
    return s.ready()


def flag_sheet():
    """The black sail: skull and crossed cutlasses, drawn as one half because the sail is mirrored."""
    s = Sheet('sail', '#262329', base_paint=False)
    for view in ('front', 'rear'):
        def o(cx, cz, rx, rz, c): s.oval(view, (cx, cz), rx, rz, c)
        # cutlasses: each half shows the handle of one and the blade of the other
        s.fill(view, [(0, 2.93), (.18, 3.02), (.42, 3.17), (.60, 3.33), (.66, 3.40), (.62, 3.24), (.46, 3.05), (.22, 2.90), (0, 2.81)], BONE)
        s.fill(view, [(0, 2.93), (0, 2.81), (.34, 2.66), (.38, 2.75)], BONE)
        s.fill(view, [(.30, 2.86), (.36, 2.88), (.44, 2.62), (.38, 2.59)], '#c9b999')
        s.fill(view, [(.36, 2.745), (.58, 2.65), (.55, 2.565), (.33, 2.665)], '#c9b999')
        o(.60, 2.60, .055, .055, BONE)
        # skull
        s.fill(view, [(0, 3.12), (.155, 3.12), (.15, 2.93), (.10, 2.90), (0, 2.90)], BONE)
        o(0, 3.27, .27, .235, BONE)
        o(.115, 3.21, .082, .078, '#1b181e')
        s.fill(view, [(0, 3.13), (.034, 3.07), (0, 3.05)], '#1b181e')
        for y in (.0, .05, .10):
            s.fill(view, [(y - .006, 2.99), (y + .006, 2.99), (y + .006, 2.90), (y - .006, 2.90)], '#1b181e')
        s.seam(view, [(0, 3.60), (.9, 3.60)], .012)
    return s.ready()


def build():
    grain = lambda g, b: g.mix(g.mul(g.smooth(.50, .70, g.noise(3.0, 5.0, .65, vec=g.stretched(.5, 7.0, 7.0), offset=60.0)), .55), b, '#3d2115')
    sheet = livery()
    wood = surface('paint', PAINT, rough=.72, paint=True, sheet=sheet, custom=grain, edge=.7, edge_color='#d9a67a', wear=.18, wear_color='#b98a5e', tone=.26, scratch=.35, dirt=.3)
    trim = surface('trimwood', '#8c5733', rough=.65, paint=True, custom=grain, edge=.9, edge_color='#e9b888', wear=.22, wear_color='#c89a68', tone=.24, scratch=.35)
    iron = surface('iron', '#8d8a92', rough=.5, metal=.6, edge=.95, edge_color='#f2e8e2', wear=.25, wear_color='#d0ccd2', rust=.42, tone=.2, scratch=.6)
    roofm = surface('roof', '#6a5348', rough=.55, metal=.3, edge=.9, edge_color='#e2b793', wear=.3, rust=.50, tone=.24, scratch=.5)
    gun = steel('gun', '#46434c', rust=.08, wear=.18, rough=.38, metal=.7)
    au, st, dk, bk, gl = gold(), steel(rust=.2), dark(), black(), glass()
    bronze = gold('bronze', '#a8683a', edge_color='#ffc890')
    rope_m = surface('rope', '#b9803f', rough=.9, edge=.7, edge_color='#f2cf94', wear=0, tone=.3, scratch=0)
    sail_m = surface('sail', '#262329', rough=.9, sheet=flag_sheet(), edge=.25, edge_color='#7a7480', wear=0, tone=.3, scratch=.12, dirt=.25, gradient=.0)
    red = surface('pennant', '#b0181c', rough=.8, edge=.7, edge_color='#ff8a80', wear=0, tone=.28, scratch=0, dirt=0)
    tyre = rubber(custom=tread_paint(20, (0.0,), .36))
    rim = surface('rim', '#9a6a34', rough=.45, metal=.5, edge=.95, edge_color='#ffdf9a', wear=.2, tone=.25, wheel=True)

    r1, r2 = .64, .76
    hub('wheel_front', 1.42, 1.14, r1, True)
    hub('wheel_rear', -1.42, 1.20, r2, False)
    wheel('wheel_front', r1, .54, .37, dict(tyre=tyre, lip=au, dish=bk, spoke=rim, hub=au), depth=.17, spokes=5, spoke=(.085, .06), band=au, nuts=0)
    wheel('wheel_rear', r2, .62, .45, dict(tyre=tyre, lip=au, dish=bk, spoke=rim, hub=au), depth=.20, spokes=5, spoke=(.10, .06), band=au, nuts=0)

    # hull: narrow keel, wide deck, the stern steps up
    def slab(x, wb, wm, wt, zb, zm, zt):
        return half_ring(x, [(0, zb), (wb, zb), (wb + .10, zb + .06), (wm, zm), (wt, zt - .05), (wt - .02, zt), (wt * .5, zt + .01), (0, zt + .02)])
    rows = [(2.34, .36, .60, .70, .52, .86, 1.24), (2.05, .60, .86, .94, .44, .88, 1.32), (1.42, .72, 1.02, 1.10, .40, .92, 1.38), (.62, .74, 1.04, 1.12, .38, .92, 1.42),
            (.40, .74, 1.04, 1.13, .38, .92, 1.50), (-.55, .74, 1.04, 1.14, .38, .94, 1.54), (-.92, .76, 1.06, 1.17, .40, .98, 1.80), (-1.6, .76, 1.08, 1.20, .44, 1.04, 1.90), (-2.36, .62, .98, 1.14, .56, 1.16, 2.00)]
    body = loft('hull', [slab(*q) for q in rows], wood, sym='center', bevel=.03, angle=14, sharp=24)
    wells(body, bk, [(1.42, r1, r1), (-1.42, r2, r2)], y0=.74)
    box('chassis', (4.1, 1.10, .24), (0, 0, .46), dk, bevel=.03, sym='center')
    # steel band that follows the deck line
    band = [(2.36, .66, 1.20), (2.06, .96, 1.30), (1.42, 1.13, 1.37), (.66, 1.15, 1.41), (.40, 1.16, 1.50), (-.55, 1.17, 1.54), (-.90, 1.20, 1.80), (-1.6, 1.23, 1.90), (-2.38, 1.17, 2.00)]
    sweep('band', band, [(-.05, -.10), (.05, -.10), (.05, .09), (-.05, .09)], iron, bevel=.014, sym='mirror')
    band2 = [(2.38, 0, 1.14), (2.40, .40, 1.14), (2.36, .68, 1.20)]
    sweep('band_nose', band2, [(-.05, -.10), (.05, -.10), (.05, .09), (-.05, .09)], iron, bevel=.014, sym='mirror')
    bolts('band_bolts', [(V(*p) + V(0, .055, 0), (0, 1, 0)) for p in ((1.75, 1.05, 1.33), (1.05, 1.14, 1.39), (.0, 1.165, 1.52), (-1.25, 1.215, 1.85), (-2.0, 1.20, 1.95))], .032, st, sym='mirror')
    for nm, x, r, y in (('front', 1.42, r1, 1.36), ('rear', -1.42, r2, 1.46)):
        fender(f'{nm}_arch', x, r, trim, r + .05, .84, y - .10, a0=16, a1=158, swell=.03, fall=.02, lip=.06, steps=9, sub=0, bevel=.018, angle=16, sharp=40, sym='mirror')

    # face: bars, lamps, ram
    hull('grille', [(x, y, z) for x in (2.36, 2.1) for y, z in ((-.50, 1.10), (.50, 1.10), (-.36, .56), (.36, .56))], bk, bevel=.01, sym='center')
    for y in (.0, .16, .32, .47):
        beam('grille_bar', (2.42, y, 1.12), (2.40, y * .78, .56), .075, .05, iron, up=(1, 0, 0), bevel=.012, sym='center' if y == 0 else 'mirror')
    hull('ram', [(2.44, .0, .66), (2.62, .0, .62), (2.62, .0, .34), (2.44, .0, .30), (2.30, .86, .72), (2.42, .86, .70), (2.42, .88, .46), (2.30, .88, .44)], iron, bevel=.022, sym='mirror')
    hull('ram_tip', mirrored([(2.80, 0, .52), (2.60, .16, .60), (2.58, .13, .30), (2.62, .0, .80), (2.60, 0, .16), (2.45, .1, .5)]), iron, bevel=.016, sym='center')
    bolts('ram_bolts', [((2.50, .66, .57), (1, .2, 0)), ((2.55, .34, .55), (1, .2, 0))], .042, st, sym='mirror')
    lf = frame((2.27, .80, .98), V(1, .35, .0))
    lathe('lamp_ring', [(-.14, .16), (.02, .19), (.06, .18), (.05, .145), (.0, .13), (.0, .0001)], au, origin=lf.translation, axis=lf.col[0].to_3d(), seg=20, sharp=50, sym='mirror')
    bulb('light', lf @ V(.012, 0, 0), lf.col[0].to_3d(), .13, '#fff3b8', '#ffae2a', dome=.35, sym='mirror')

    # bow cannon
    a, b = V(1.30, 0, 1.56), V(2.98, 0, 1.70)
    d = (b - a).normalized()
    lathe('cannon', [(-.10, .0001), (-.10, .16), (-.02, .30), (.10, .345), (.12, .37), (.24, .37), (.26, .335), (.72, .315), (.74, .345), (.84, .345), (.86, .30), (1.36, .285)], gun, origin=a, axis=d, seg=26, sharp=34, sym='center')
    lathe('muzzle', [(1.34, .285), (1.36, .32), (1.40, .345), (1.62, .365), (1.70, .355), (1.72, .33), (1.70, .30), (1.58, .285)], bronze, origin=a, axis=d, seg=26, sharp=60, sym='center')
    lathe('bore', [(1.59, .281), (1.52, .272), (1.20, .26), (1.20, .0001)], bk, origin=a, axis=d, seg=22, sym='center')
    hull('cradle', mirrored([(1.30, .40, 1.36), (2.20, .38, 1.26), (1.34, .40, 1.62), (2.10, .38, 1.58), (1.3, .2, 1.36), (2.2, .2, 1.26)]), trim, bevel=.03, sym='center')

    # cabin
    cabin('cabin', (.96, -.86, .86, .88, 1.46, 1.56), (.42, -.62, .72, .74, 2.12, 2.12), [roofm, bk, gl], pillars=(.34,), side=(.9, 1.0), rear=True, bow=.05, crown=.05, bevel=.06, seg=3, inset=.085)
    n = V(0, 1, .28).normalized()
    f = frame((-.18, .845, 1.78), n)
    hull('door', [f @ V(x, y, z) for x in (-.03, .035) for y, z in ((-.52, -.24), (.52, -.24), (-.42, .24), (.38, .24))], dark('doorwood', '#4b332a'), bevel=.02, sym='mirror')
    arch_o = lambda w, h: [(-w, -h), (w, -h)] + [(math.cos(math.radians(t)) * w, h * .35 + math.sin(math.radians(t)) * h * .65) for t in range(0, 181, 30)]
    for y in (-.22, .22):
        m = f @ Matrix.Translation((.035, y, 0))
        flat_shape('win_rim', arch_o(.155, .19), m, trim, -.01, .035, bevel=.010, hole=.78, sym='mirror')
        ol = arch_o(.118, .148)
        kit._glow('window', [m @ V(.012, 0, 0)] + [m @ V(.012, a_, b_) for a_, b_ in ol], [(0, 1 + i, 1 + (i + 1) % len(ol)) for i in range(len(ol))], ['#ffe07a'] + ['#f08a18'] * len(ol), sym='mirror')
        beam('muntin_v', m @ V(.022, 0, -.15), m @ V(.022, 0, .16), .02, .02, trim, bevel=.003, seg=1, sym='mirror')
        beam('muntin_h', m @ V(.022, -.12, .02), m @ V(.022, .12, .02), .02, .02, trim, bevel=.003, seg=1, sym='mirror')
    box('roof_box', (.30, .40, .08), (-.36, .42, 2.17), dk, bevel=.02, sym='mirror')

    # gold railings
    post = [(.0, .055), (.03, .06), (.05, .035), (.09, .055), (.14, .062), (.19, .04), (.22, .032), (.25, .05), (.28, .05)]
    def rail(name, p, q, count, w=.075):
        p, q = V(p), V(q)
        beam(name, p + V(0, 0, .31), q + V(0, 0, .31), .13, .09, au, bevel=.02, sym='mirror')
        spots = [p.lerp(q, (i + .5) / count) for i in range(count)]
        lathe(name + '_post', post, au, origin=spots[0], axis=(0, 0, 1), seg=10, sharp=50, sym='mirror', copies=[Matrix.Translation(s - spots[0]) for s in spots[1:]])
    rail('rail_front', (1.98, .90, 1.36), (.98, 1.05, 1.43), 4)
    rail('rail_bow', (2.20, .46, 1.34), (2.00, .88, 1.36), 2)
    rail('rail_back', (-1.06, 1.12, 1.88), (-2.22, 1.06, 2.03), 5)
    beam('rail_stern', (-2.28, 0, 2.36), (-2.28, 1.06, 2.36), .11, .09, au, up=(0, 0, 1), bevel=.02, sym='mirror')
    lathe('stern_post', post, au, origin=(-2.28, .22, 2.04), axis=(0, 0, 1), seg=10, sharp=50, sym='mirror', copies=[Matrix.Translation((0, .40, 0))])
    beam('lantern_leg', (-2.24, 1.06, 2.02), (-2.46, 1.14, 2.62), .10, .10, trim, up=(1, 0, 0), bevel=.02, sym='mirror')
    lathe('lantern', [(-.02, .0001), (.0, .10), (.04, .13), (.12, .135), (.16, .10), (.20, .0001)], au, origin=(-2.47, 1.145, 2.60), axis=(0, 0, 1), seg=6, sharp=20, sym='mirror')

    # broadside
    m = V(.14, 1.10, .98)
    hull('gun_plate', [m + V(x, y, z) for x, y, z in ((-.34, -.06, -.26), (.34, -.06, -.26), (-.34, -.06, .24), (.34, -.06, .24), (-.28, .05, -.20), (.28, .05, -.20), (-.28, .06, .18), (.28, .06, .18))], roofm, bevel=.02, sym='mirror')
    d = V(.34, 1, .0).normalized()
    spots = [m + V(-.16, .0, .10), m + V(.16, .0, .10), m + V(.0, .0, -.12)]
    prof = [(.0, .135), (.06, .135), (.08, .11), (.46, .10)]
    cps = [Matrix.Translation(s - spots[0]) for s in spots[1:]]
    lathe('side_gun', prof, gun, origin=spots[0], axis=d, seg=16, sharp=35, sym='mirror', copies=cps)
    lathe('side_lip', [(.44, .10), (.46, .125), (.56, .13), (.58, .11), (.57, .08), (.50, .075)], au, origin=spots[0], axis=d, seg=16, sharp=60, sym='mirror', copies=cps)
    lathe('side_bore', [(.54, .08), (.36, .07), (.36, .0001)], bk, origin=spots[0], axis=d, seg=12, sym='mirror', copies=cps)
    hull('step', [(.80, 1.02, .42), (-.62, 1.02, .42), (.76, 1.32, .42), (-.58, 1.36, .42), (.78, 1.02, .54), (-.60, 1.02, .54), (.74, 1.31, .52), (-.56, 1.35, .52)], iron, bevel=.02, sym='mirror')

    # mast, yard and crow's nest
    x = -.34
    cyl('mast', (x, 0, 2.05), (x, 0, 4.22), .105, trim, r2=.075, seg=12, bevel=.01)
    lathe('mast_foot', [(0, .19), (.06, .19), (.10, .14), (.16, .13)], roofm, origin=(x, 0, 2.13), axis=(0, 0, 1), seg=12, sharp=30)
    lathe('nest', [(0, .10), (.02, .21), (.12, .23), (.14, .20), (.14, .08)], trim, origin=(x, 0, 3.92), axis=(0, 0, 1), seg=10, sharp=30)
    cyl('mast_cap', (x, 0, 4.18), (x, 0, 4.27), .10, au, seg=10, bevel=.015)
    cyl('yard', (x + .10, -1.02, 3.66), (x + .10, 1.02, 3.66), .055, trim, seg=10, bevel=.01)
    cyl('yard_cap', (x + .10, .98, 3.66), (x + .10, 1.16, 3.66), .078, au, seg=10, bevel=.018, sym='mirror')
    ring('yard_rope', (x + .05, 0, 3.66), (0, .3, 1), .125, .028, rope_m, seg=14, sides=6)

    # sail: billowed cloth with a torn lower edge
    ny, nz = 12, 8
    grid, faces = [], []
    for j in range(nz + 1):
        v = j / nz
        for i in range(ny + 1):
            u = i / ny
            half = .92 + .20 * v ** 1.3
            y = u * half
            tear = (.10 * math.sin(i * 2.4 + 1) + .07 * math.sin(i * 5.1)) if j == nz else 0
            z = 3.66 - v * (1.32 + .16 * u ** 2) + tear
            bulge = .30 * math.sin(math.pi * min(1, v * .82 + .05)) * (1 - u ** 2 * .75)
            grid.append((x + .13 + bulge, y, z))
    for j in range(nz):
        for i in range(ny):
            k = j * (ny + 1) + i
            faces.append((k, k + 1, k + ny + 2, k + ny + 1))
    n0 = len(grid)
    both = grid + [(p[0] - .018, p[1], p[2]) for p in grid]
    faces += [tuple(n0 + q for q in reversed(f_)) for f_ in list(faces)]
    bm = bmesh.new()
    vs = [bm.verts.new(p) for p in both]
    for q in faces:
        bm.faces.new([vs[t] for t in q])
    for p in vs:
        if abs(p.co.y) < 1e-6:
            p.co.y = 0
    finish('sail', bm, sail_m, sym='mirror', node='sail', detail=1.5, sharp=170)
    pivot('sail', (x + .10, 0, 3.66))
    # pennant streams backwards
    top, bot = [], []
    for i in range(9):
        t = i / 8
        px = x - .10 - t * 1.25
        wob = .14 * math.sin(t * 5.2)
        hgt = .17 * (1 - t * .75)
        zc = 4.02 - t * .06 + .10 * math.sin(t * 4.5)
        top.append((px, wob, zc + hgt))
        bot.append((px, wob + .02, zc - hgt * (1 if i < 8 else -.2)))
    v = top + bot
    f_ = [(i, i + 1, i + 10, i + 9) for i in range(8)]
    bm = bmesh.new()
    vs = [bm.verts.new(p) for p in v + [(q[0], q[1] - .016, q[2]) for q in v]]
    for q in f_:
        bm.faces.new([vs[t] for t in q])
        bm.faces.new([vs[t + 18] for t in reversed(q)])
    finish('pennant', bm, red, node='flag', sharp=170, detail=1.2)
    pivot('flag', (x, 0, 4.0))

    # rope ladders
    def ladder(name, tops, feet, steps):
        t0, t1 = (V(p) for p in tops)
        b0, b1 = (V(p) for p in feet)
        for k, (p, q) in enumerate(((t0, b0), (t1, b1))):
            tube(f'{name}{k}', [p, p.lerp(q, .5) + V(0, 0, -.03), q], .024, rope_m, corner=0, sides=5, sym='mirror')
        for i in range(steps):
            t = (i + .8) / steps
            p, q = t0.lerp(b0, t) + V(0, 0, -.03 * math.sin(math.pi * t)), t1.lerp(b1, t) + V(0, 0, -.03 * math.sin(math.pi * t))
            tube(f'{name}_r{i}', [p, q], .019, rope_m, corner=0, sides=5, sym='mirror', detail=.8)
            if i == 0:
                knot = ball(f'{name}_knot', p, .042, rope_m, seg=(7, 5), sym='mirror')
                p0 = p
            knot.copies += [Matrix.Translation(p - p0), Matrix.Translation(q - p0)]
    ladder('shroud_f', ((x + .12, 1.04, 3.62), (x + .16, 1.00, 3.60)), ((1.10, 1.04, 1.78), (1.46, .98, 1.76)), 7)
    ladder('shroud_b', ((x + .06, 1.04, 3.62), (x + .02, 1.00, 3.60)), ((-1.18, 1.12, 2.22), (-1.50, 1.10, 2.26)), 6)

    # stern
    hull('stern_panel', mirrored([(-2.41, .78, 1.80), (-2.41, .70, 1.16), (-2.45, .74, 1.76), (-2.45, .66, 1.20)]), trim, bevel=.02, sym='center')
    for y in (.0, .42):
        flat_shape('stern_rim', arch_o(.155, .20), frame((-2.45, y, 1.48), (-1, 0, 0)), au, -.01, .04, bevel=.010, hole=.78, sym='center' if y == 0 else 'mirror')
        ol = arch_o(.118, .155)
        mm = frame((-2.46, y, 1.48), (-1, 0, 0))
        kit._glow('stern_window', [mm @ V(.012, 0, 0)] + [mm @ V(.012, a_, b_) for a_, b_ in ol], [(0, 1 + i, 1 + (i + 1) % len(ol)) for i in range(len(ol))], ['#ffe07a'] + ['#f08a18'] * len(ol), sym='mirror' if y else 'none')
    box('stern_bumper', (.20, 1.90, .20), (-2.34, 0, .78), iron, bevel=.03, sym='center')
    lamp('tail_light', [(-2.44, .74, 1.02), (-2.44, .74, .92), (-2.42, .96, .92), (-2.42, .96, 1.02)], '#ff7a50', '#c4180c', sym='mirror')
    for y in (.30,):
        cyl('pipe', (-2.1, y, .56), (-2.54, y, .56), .10, gun, seg=14, bevel=.014, sym='mirror')
        cyl('pipe_in', (-2.42, y, .56), (-2.546, y, .56), .072, bk, seg=12, bevel=0, sym='mirror')
    mark('flame_0', (-2.54, .30, .56), (-1, 0, 0), .9)
    mark('flame_1', (-2.54, -.30, .56), (-1, 0, 0), .9)

    # stickers: the deck in front of the cabin is taken by the cannon, so the hood spot is the roof
    sticker('hood', [p for p in PARTS if p.name == 'cabin'], (-.02, 0), .001) if False else None
    sticker('hood', [p for p in PARTS if p.name == 'cabin'], (.12, 0), .62)
    for sd, nm in ((1, 'left'), (-1, 'right')):
        sticker(nm, [body], (-.42, 1.12), .52, side=sd)
