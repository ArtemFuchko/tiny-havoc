"""Medals, nuts, the cups of a world and of a collection, the four modes."""
from forms import *
from prizes import GOLD, look

GILT, GILT2 = '#ffc21c', '#e08a10'


def laurel(mat, r=1.52):
    """Leaves on both sides of a medal."""
    for s in (-1, 1):
        for i in range(8):
            a = math.radians(-78 + i * 19)
            at = (s * math.cos(a) * r, math.sin(a) * r)
            for k in (-1, 1):
                leaf = [(0, -.05), (.17, .18), (.12, .44), (0, .60), (-.12, .44), (-.17, .18)]
                turn = math.degrees(a) + (0 if s > 0 else 0)
                angle = s * (turn - 6 + k * 30) if s > 0 else 180 - (turn - 6 + k * 30) - 180
                puffy('leaf', turn2(curve(leaf, 3), (turn + k * 30) if s > 0 else -(turn + k * 30), at, .92), mat, deep=.20, x=-.10 + .05 * k, middle=at)


def ribbon():
    red, white = candy('ribbon', '#e0202a'), candy('stripe', '#fff4ee')
    for s in (-1, 1):
        for c, d0, d1, x in ((red, 0, 1.0, -.30), (white, .30, .56, -.22)):
            a, b = (s * (.12 + 1.02 * d0), .95), (s * (.12 + 1.02 * d1), .95)
            up = lambda p, k: (p[0] + s * .72 * k - s * .0, p[1] + 1.42 * k)
            cutout('band', rounded([a, b, up(b, .72), up(a, 1.0)] if s > 0 else [b, a, up(a, 1.0), up(b, .72)], .03), c, deep=.16, x=x, bevel=.04)


def medal(kind):
    def model():
        body, trim = (candy('gilt', '#ffc42a', rough=.3, tone=.12), candy('gilt2', '#f09a12', rough=.3, tone=.12)) if kind else (steel('silver', '#a3aabd', rust=0, wear=0), steel('silver2', '#767d92', rust=0, wear=0))
        ribbon()
        laurel(body)
        cutout('disc', circle(1.36), body, deep=.36, bevel=.12)
        ring('rim', (.17, 0, 0), FRONT, 1.18, .11, trim, seg=48, sides=12)
        if kind == 'cup':
            _, _, _ = look(GOLD)
            cutout('bowl', curve([(-.58, .62), (0, .60), (.58, .62), (.50, .02), (.12, -.30), (-.12, -.30), (-.50, .02)], 6), trim, deep=.34, x=.36, bevel=.10)
            for s in (-1, 1):
                ring('handle', (.34, s * .58, .28), FRONT, .24, .075, trim, seg=20, sides=8)
            box('stem', (.26, .22, .40), (.34, 0, -.46), trim, bevel=.05)
            box('foot', (.34, .82, .20), (.36, 0, -.72), trim, bevel=.06)
        elif kind == 'target':
            for r, c, x in ((.86, '#e0202a', .24), (.62, '#fff6ee', .30), (.38, '#e0202a', .36), (.16, '#fff6ee', .42)):
                cutout('ring', circle(r, 40), candy('t' + c, c), deep=.12, x=x, bevel=.03)
            steel_, blue = steel('shaft', '#8a90a4', rust=0, wear=0), candy('feather', '#2f7fe8')
            cyl('shaft', V(.45, 0, 0), V(1.05, .82, .62), .07, steel_, seg=12, bevel=0)
            for k in (-1, 1):
                hull('feather', [V(.95, .66, .50), V(1.18, 1.02, .76), V(1.18 + .05, 1.02 + .20 * k, .76 - .26 * k), V(.98, .70 + .17 * k, .53 - .22 * k)], blue, bevel=.03)
        elif kind == 'crate':
            side, edge_, mark_ = candy('side', '#ffb21c', tone=.1), candy('edge', '#ffe27a'), candy('mark', '#c96a05')
            m = place((.55, 0, -.02), (0, 0, 32))
            box('crate', (1.02, 1.02, 1.02), m @ V(0, 0, 0), side, rot=(0, 0, 32), bevel=.08)
            for u in (-1, 1):
                for v in (-1, 1):
                    for size, at in (((.17, .17, 1.10), (u * .46, v * .46, 0)), ((1.10, .17, .17), (0, u * .46, v * .46)), ((.17, 1.10, .17), (u * .46, 0, v * .46))):
                        box('edge', size, m @ V(*at), edge_, rot=(0, 0, 32), bevel=.03)
        elif kind == 'clock':
            cutout('face', circle(.86, 40), candy('face', '#fff8ec'), deep=.14, x=.26, bevel=.04)
            ink_ = candy('ink', '#2c2838')
            for i in range(12):
                a = math.tau * i / 12
                cutout('mark', turn2(rounded([(-.035, .62), (.035, .62), (.035, .76), (-.035, .76)], .01), math.degrees(a)), ink_, deep=.06, x=.35, bevel=.01)
            for angle, long, wide in ((-52, .60, .075), (40, .42, .095)):
                cutout('hand', turn2(rounded([(-wide, -.10), (wide, -.10), (wide * .5, long), (-wide * .5, long)], .03), angle), candy('hand', '#e0202a') if long > .5 else ink_, deep=.08, x=.42, bevel=.02)
            ball('pin', (.48, 0, 0), .10, ink_, seg=(16, 10))
    return model


def nut(golden):
    def model():
        body = gold('gold', GILT, wear=0) if golden else steel('silver', '#a9aebf', rust=0, wear=0)
        inner = gold('gold2', '#a85c08', wear=0) if golden else steel('silver2', '#5c6175', rust=0, wear=0)
        n = 6
        out = [(math.cos(math.tau * i / n) * 1.8, math.sin(math.tau * i / n) * 1.8) for i in range(n)]
        rings = [[V(math.cos(math.tau * i / 48) * r, math.sin(math.tau * i / 48) * r, z) for i in range(48)] for r, z in ()]
        hexagon = lambda k, z: [V(*(V(*out[i], 0).lerp(V(*out[(i + 1) % n], 0), j / 8) * k)[:2], z) for i in range(n) for j in range(8)]
        round_ = lambda r, z: [V(math.cos(math.tau * i / 48) * r, math.sin(math.tau * i / 48) * r, z) for i in range(48)]
        loft('nut', [round_(.92, -.62), hexagon(.93, -.72), hexagon(1.0, -.60), hexagon(1.0, .60), hexagon(.93, .72), round_(1.12, .76), round_(.94, .62)], body, caps=False, bevel=0, sharp=40)
        loft('hole', [round_(.94, .62), round_(.86, .50), round_(.86, -.62)], inner, caps=False, sharp=60)
        for i in range(5):
            ring('thread', (0, 0, .44 - i * .24), (0, 0, 1), .87, .07, inner, seg=40, sides=8)
        loft('floor', [round_(.9, -.66), round_(.9, -.68)], black('hole', '#1c1420'))
    return model


def trophy(kind):
    def model():
        body, trim, star_ = look(GOLD)
        up = dict(axis=(0, 0, 1), seg=44, sharp=40)
        plinth = candy('plinth', {'winter': '#2a5fd8', 'yard': '#d8301f', 'jungle': '#2f9a34'}.get(kind, '#3a3444'))
        box('foot', (1.9, 2.3, .85), (0, 0, -1.78), plinth, bevel=.10, taper=(.86, .86))
        box('foot2', (2.1, 2.5, .28), (0, 0, -2.18), steel('base', '#6a6f86', rust=0, wear=0), bevel=.06)
        lathe('stem', [(-1.36, .0001), (-1.36, .62), (-1.24, .66), (-1.12, .40), (-.92, .20), (-.70, .22), (-.58, .42), (-.46, .30)], body, **up)
        lathe('bowl', [(-.52, .0001), (-.50, .46), (-.28, .86), (.10, 1.10), (.62, 1.22), (1.18, 1.27), (1.32, 1.36), (1.46, 1.34), (1.46, 1.16), (1.0, 1.04), (.6, .0001)], body, **up)
        for s in (-1, 1):
            tube('handle', [V(0, s * 1.18, .98), V(0, s * 1.98, 1.02), V(0, s * 1.92, .02), V(0, s * .92, -.20)], .16, trim, corner=.42, steps=8, sides=12)
        if kind == 'yard':  # a tyre lies on its rim, a wrench shines on its foot
            ring('tyre', (0, 0, 1.52), (0, 0, 1), 1.16, .36, black('tyre', '#3a3844'), seg=44, sides=16)
            for i in range(18):
                a = math.tau * i / 18
                box('tread', (.16, .30, .44), (math.cos(a) * 1.50, math.sin(a) * 1.50, 1.52), black('tread', '#2a2832'), rot=(0, 0, math.degrees(a)), bevel=.04)
            silver = steel('wrench', '#dfe4f0', rust=0, wear=0)
            cutout('shaft', rounded([(-.42, -1.90), (.40, -1.90), (.40, -1.70), (-.42, -1.70)], .04), silver, deep=.12, x=.98, bevel=.02)
            ring('eye', (1.02, -.55, -1.80), (1, 0, 0), .19, .09, silver, seg=24, sides=8)
            for s in (-1, 1):
                cutout('jaw', turn2(rounded([(0, -.08), (.36, -.08), (.36, .08), (0, .08)], .03), s * 24, (.38, -1.80 + s * .10)), silver, deep=.12, x=.98, bevel=.02)
        if kind == 'jungle':  # a snake winds up the cup and looks over its rim, a hibiscus on its foot
            green, pink = candy('snake', '#5cc42e'), candy('diamond', '#ff4f86')
            coil = [V(math.cos(a) * r, math.sin(a) * r, z) for a, r, z in ((math.radians(-60 + i * 30), .50 + .92 * min(1, i / 9), -1.0 + i * .155) for i in range(17))]
            tube('snake', coil, .19, green, corner=.1, sides=12)
            top = V(.62, -.55, 1.72)
            tube('neck', [coil[-1], coil[-1] + V(0, 0, .30), top], .19, green, corner=.25, sides=12)
            ball('head', top + V(.16, -.02, .10), .44, green, (1.15, 1, .78), seg=(24, 16))
            for s in (-1, 1):
                ball('eye', top + V(.40, s * .24, .36), .17, candy('white', '#ffffff'), seg=(14, 10))
                ball('pupil', top + V(.53, s * .24, .38), .085, black('pupil', '#1c1208'), seg=(12, 8))
            for i in range(3, 15, 2):
                ball('spot', coil[i] + V(math.cos(math.radians(-60 + i * 30)) * .13, math.sin(math.radians(-60 + i * 30)) * .13, .04), .11, pink, seg=(10, 8))
            for i in range(5):
                a = math.radians(90 + i * 72)
                ball('petal', (1.0, math.cos(a) * .26, -1.78 + math.sin(a) * .26), .22, pink, (.35, 1, 1), seg=(14, 10))
            ball('middle', (1.10, 0, -1.78), .13, candy('pollen', '#ffd02e'), seg=(12, 8))
        if kind == 'winter':
            wave = lambda t: 1 + .035 * math.sin(7 * t)
            snow_ = candy('snow', '#f4faff', rough=.6)
            lathe('snow', [(1.05, 1.36), (1.20, 1.50), (1.50, 1.48), (1.72, 1.20), (1.86, .6), (1.90, .0001)], snow_, axis=(0, 0, 1), seg=60, squash=wave, sharp=80)
            for i in range(9):
                a = math.radians(-80 + i * 20)
                ball('drip', (math.cos(a) * 1.36, math.sin(a) * 1.36, 1.05 - .16 * abs(math.sin(i * 2.1))), .20, snow_, (1, 1, 1.5), seg=(12, 10))
            for i in range(3):
                cutout('flake', turn2(rounded([(-.46, -.055), (.46, -.055), (.46, .055), (-.46, .055)], .03), i * 60, (0, -1.80)), candy('white', '#ffffff'), deep=.10, x=.98, bevel=.02)
                for s in (-1, 1):
                    for k in (-1, 1):
                        cutout('twig', turn2(rounded([(0, -.04), (.18, -.04), (.18, .04), (0, .04)], .02), i * 60 + (0 if s > 0 else 180) + k * 48, (s * .26 * math.cos(math.radians(i * 60)), -1.80 + s * .26 * math.sin(math.radians(i * 60)))), candy('white', '#ffffff'), deep=.09, x=.98, bevel=.015)
        elif kind != 'jungle':
            wall, roof_ = candy('garage', '#d98a3a'), candy('roof', '#a85a20')
            cutout('house', rounded([(-.60, .02), (.60, .02), (.60, .72), (0, 1.10), (-.60, .72)], .04), wall, deep=.22, x=1.24, bevel=.04)
            for s in (-1, 1):
                cutout('roof', turn2(rounded([(-.08, -.07), (.84, -.07), (.84, .07), (-.08, .07)], .03), -32 if s > 0 else 212, (0, 1.16)), roof_, deep=.36, x=1.30, bevel=.03)
            for i in range(4):
                box('gate', (.10, .80, .115), (1.38, 0, .12 + i * .135), steel('gate', '#8d93a8', rust=0, wear=0), bevel=.02)
            for i in range(6):
                for j in range(2):
                    if (i + j) % 2 == 0:
                        box('check', (.05, .36, .32), (.98 - j * .05, -.90 + i * .36, -1.94 + j * .32), candy('white', '#ffffff'), bevel=.01)
    return model


def flag():
    """Race: a checkered flag that waves."""
    white, ink_ = candy('white', '#ffffff', rough=.4), candy('ink', '#25212f', rough=.4)
    pole = steel('pole', '#7c8196', rust=0, wear=0)
    cyl('pole', V(0, -1.55, -1.9), V(0, -1.15, 1.75), .11, pole, seg=16, bevel=.02)
    ball('knob', (0, -1.13, 1.85), .22, gold('gold', GILT, wear=0), seg=(20, 14))
    box('foot', (.5, .7, .26), (0, -1.56, -1.95), pole, bevel=.08)
    n, m = 6, 4
    at = lambda u, v: V(.26 * math.sin(u * 5.2), -1.10 + u * 2.75, 1.52 - v * 1.95 - .30 * math.sin(u * 4.2) + .06 * u)
    for i in range(n):
        for j in range(m):
            rows = []
            for k in range(5):
                u = (i + k / 4) / n
                a, b = at(u, j / m), at(u, (j + 1) / m)
                rows.append([a + V(.06, 0, 0), b + V(.06, 0, 0), b - V(.06, 0, 0), a - V(.06, 0, 0)])
            loft('cloth', rows, ink_ if (i + j) % 2 else white, sharp=80)


def hunt():
    """A sight."""
    dark_, red = steel('sight', '#6f7690', rust=0, wear=0), candy('red', '#f0202a')
    ring('ring', (0, 0, 0), FRONT, 1.42, .20, dark_, seg=52, sides=14)
    ring('inner', (.05, 0, 0), FRONT, 1.06, .10, red, seg=48, sides=12)
    for i in range(4):
        cutout('arm', turn2(rounded([(-.15, 1.18), (.15, 1.18), (.15, 1.98), (-.15, 1.98)], .06), i * 90), dark_, deep=.42, bevel=.08)
        cutout('tip', turn2(rounded([(-.10, .42), (.10, .42), (.10, 1.24), (-.10, 1.24)], .05), i * 90), red, deep=.26, x=.05, bevel=.06)
    ball('dot', (.1, 0, 0), .22, red, seg=(20, 14))


def spook():
    """Ghost: a car made of light, with a sheet of speed behind it."""
    blue, bright, white = candy('blue', '#3fb4ff', rough=.1), candy('bright', '#a8ecff', rough=.1), candy('white', '#f4fdff', rough=.1)
    body = curve([(-1.95, -.55), (-1.9, .02), (-1.35, .22), (-.78, .74), (.42, .78), (1.02, .22), (1.72, .06), (1.95, -.38), (1.8, -.62)], 7)
    puffy('body', body, blue, deep=.60, middle=(0, -.05))
    puffy('cabin', curve([(-1.02, .22), (-.66, .62), (.34, .64), (.78, .22)], 6), bright, deep=.42, x=.34, middle=(-.1, .42))
    for y in (-1.08, 1.12):
        cutout('wheel', turn2(circle(.52, 32), 0, (y, -.62)), candy('deep', '#1b6fd0', rough=.1), deep=.50, x=.30, bevel=.12)
        cutout('hub', turn2(circle(.26, 24), 0, (y, -.62)), white, deep=.20, x=.56, bevel=.06)
    ball('lamp', (.50, 1.62, -.12), .15, white, seg=(14, 10))
    for z, a, b in ((.95, -2.5, -1.5), (.42, -2.9, -2.0), (-.12, -2.6, -2.1), (1.42, -1.6, -.2)):
        cutout('wind', rounded([(a, z - .08), (b, z - .08), (b, z + .08), (a, z + .08)], .07), bright, deep=.14, bevel=.05)


def fuse():
    """Knockout: a bomb with a clock."""
    iron, red = candy('iron', '#353044', tone=.12), candy('red', '#e8222c')
    ball('bomb', (0, 0, -.35), 1.45, iron, seg=(40, 26))
    ring('dial_rim', (1.20, 0, -.35), FRONT, .98, .16, red, seg=44, sides=12)
    cutout('dial', turn2(circle(.94, 40), 0, (0, -.35)), candy('face', '#fff8ec'), deep=.16, x=1.42, bevel=.03)
    for i in range(12):
        cutout('mark', turn2(rounded([(-.04, .64), (.04, .64), (.04, .82), (-.04, .82)], .01), i * 30, (0, -.35)), iron, deep=.05, x=1.52, bevel=.01)
    for angle, long, wide in ((-48, .60, .07), (0, .48, .09)):
        cutout('hand', turn2(rounded([(-wide, -.12), (wide, -.12), (wide * .5, long), (-wide * .5, long)], .03), angle, (0, -.35)), red, deep=.07, x=1.56, bevel=.02)
    lathe('neck', [(.95, .0001), (.95, .52), (1.30, .50), (1.36, .44), (1.36, .0001)], steel('neck', '#7c8196', rust=0, wear=0), axis=(0, 0, 1), seg=28, sharp=35)
    tube('cord', [V(0, 0, 1.3), V(0, .10, 1.72), V(0, .62, 1.86), V(0, 1.02, 1.62)], .10, candy('cord', '#c98a4a', rough=.7), corner=.3, sides=10)
    cutout('spark', turn2(star(.62, .28, 8), 10, (1.16, 1.58)), candy('orange', '#ff7a10'), deep=.24, x=0, bevel=.05)
    cutout('spark', turn2(star(.40, .18, 8), 30, (1.16, 1.58)), candy('yellow', '#ffe04a'), deep=.30, x=.08, bevel=.04)


MEDALS = {'medal_cup': medal('cup'), 'medal_target': medal('target'), 'medal_crate': medal('crate'), 'medal_clock': medal('clock'), 'medal_none': medal(None),
          'nut': nut(True), 'nut_none': nut(False), 'trophy_winter': trophy('winter'), 'trophy_town': trophy('town'), 'trophy_yard': trophy('yard'), 'trophy_jungle': trophy('jungle'), 'mode_race': flag, 'mode_hunt': hunt, 'mode_ghost': spook, 'mode_knockout': fuse}
