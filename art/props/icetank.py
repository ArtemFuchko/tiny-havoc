"""Winter things that only one car has: a snow plough and an iron fort for Tank, a frozen ship and a treasure cave for Pirate."""
from ironkit import *
from snowkit import *

PICTURE, SHARP = 2560, True


def plough(n='i_plough', parked=True):
    """An old tractor with a blade in front (+x). `parked`: it stands in the snow, otherwise it drives through the town."""
    o, k = spot(n), dict(node=n)
    body, dark_, grey = iron('plough_rust', '#a85a26', .45, 11, edge_color='#ffc890'), iron('plough_dark', '#5b5766', .30, 53), iron('plough_blade', '#7d6f70', .62, 23)
    for x, y, r, h in ((-1.05, 1.05, .82, .52), (.75, .95, .56, .40)) if parked else ():  # on the road they are models of their own, they turn
        for s in (-1, 1):
            tread_tyre(o + V(x, s * (y - .1), r), n, r, h, axis=(0, s, 0), n=13, rim='#d9962c')
    box('chassis', (3.0, .95, .36), o + V(-.1, 0, .86), dark_, bevel=.05, **k)
    box('hood', (1.55, .92, .74), o + V(.62, 0, 1.34), body, bevel=.12, seg=2, taper=(.96, .92), **k)
    for i in range(5):
        box('grill', (.05, .74, .06), o + V(1.41, 0, 1.12 + i * .11), dark_, bevel=.01, **k)
    for s in (-1, 1):
        lamp('light', [o + V(1.42, s * .33 + y, 1.58 + z) for y, z in ((-.10, -.07), (.10, -.07), (.10, .07), (-.10, .07))], '#fff8d0', '#ffc850', out=(1, 0, 0), inset=.6, **k)
        box('fender', (1.25, .50, .12), o + V(-1.05, s * 1.12, 1.76), body, rot=(0, 0, 0), bevel=.05, **k)
        pillow(o, (-1.55, s * 1.12, 1.86), (-.55, s * 1.12, 1.86), .40, n, seed=s + 2)
    cab = [(-1.55, .52), (-.18, .52)]
    for x, _ in cab:
        for s in (-1, 1):
            box('pillar', (.13, .13, 1.15), o + V(x, s * .56, 2.05), body, bevel=.02, **k)
    glass_ = surface('cab_glass', '#5fb4e8', rough=.12, edge=.3, wear=0, scratch=0, dirt=0, tone=.3, wheel=True)
    box('glass', (1.25, 1.04, .95), o + V(-.86, 0, 2.05), glass_, bevel=.02, **k)
    box('door', (1.30, 1.10, .42), o + V(-.86, 0, 1.50), body, bevel=.04, **k)
    box('roof', (1.72, 1.40, .16), o + V(-.86, 0, 2.68), body, bevel=.06, **k)
    cap('hat', o + V(-.86, 0, 2.74), .80, .24, n, seg=16, stretch=(1, 1))
    lathe('beacon', [(0, .0001), (0, .16), (.05, .15), (.06, .0001)], dark_, origin=o + V(-.45, .45, 2.76), axis=(0, 0, 1), seg=12, **k)
    glow_ball(o + V(-.45, .45, 2.90), .15, '#ffb02a', n, rim='#ff7a14', n=12, rows=7)
    tube('pipe', [o + V(.35, .58, 1.55), o + V(.35, .74, 1.62), o + V(.35, .74, 2.70), o + V(.18, .74, 2.95)], .085, dark_, corner=.12, sides=10, **k)
    # The blade: a bent sheet with teeth
    prof = [(2.18, 1.42), (1.95, 1.05), (1.90, .62), (2.05, .24), (2.32, .05)]
    loft('blade', [[o + V(x, y, z) for x, z in prof] + [o + V(x + .10, y, z + .02) for x, z in reversed(prof)] for y in (-1.72, 1.72)], grey, closed=True, sharp=50, **k)
    for y in (-1.72, 0, 1.72):
        hull('rib', [o + V(x - .02, y + d, z) for x, z in prof for d in (-.05, .05)] + [o + V(1.78, y + d, .8) for d in (-.05, .05)], dark_, bevel=.02, **k)
    for i in range(7):
        y = -1.5 + i * .5
        spike('tooth', o + V(2.28, y, .12), o + V(2.62, y, .02), .13, steel('tooth', '#c3c8d6', rust=.15, wear=.3, wheel=True), sides=6, **k)
    for s in (-1, 1):
        beam('arm', o + V(.9, s * .50, .80), o + V(1.92, s * .62, .62), .16, .16, dark_, bevel=.03, **k)
    pillow(o, (2.22, -1.6, 1.45), (2.22, 1.6, 1.45), .24, n, seed=4)
    if parked:
        drifts(o, ((-1.2, 1.55, .46), (-1.5, -1.5, .44), (.6, 1.45, .38), (.7, -1.42, .36), (-2.1, .2, .42), (2.5, .9, .40), (2.55, -.8, .42), (2.45, 0, .36)), n, 5)


def fort():
    """Walls of rusty plates around a yard, a look-out with a striped roof."""
    n = 'i_fort'
    o, k = spot(n), dict(node=n)
    greys = [iron('fort_a', '#85808f', .55, 7), iron('fort_b', '#a04c26', .35, 19, edge_color='#ffc890'), iron('fort_c', '#6f6a7a', .5, 33)]
    wood = timber()
    corners = [V(2.1, -2.1, 0), V(2.1, 2.1, 0), V(-2.1, 2.1, 0), V(-2.1, -2.1, 0)]
    for side in range(4):
        a, b = corners[side], corners[(side + 1) % 4]
        d = (b - a).normalized()
        out = V(d.y, -d.x, 0)
        for i in range(4):
            if side == 0 and i in (1, 2):
                continue  # the way in
            w = 1.02
            c = o + a + d * (.53 + i * 1.05)
            h = 1.55 + .16 * math.sin(i * 2.3 + side)
            box('plate', (w, .14, h), c + V(0, 0, h / 2), greys[(i + side) % 3], rot=(0, 1.5 * math.sin(i * 3 + side), math.degrees(math.atan2(d.y, d.x))), bevel=.04, **k)
            bolts('bolt', [(c + d * (sx * .40) + out * .07 + V(0, 0, z), out) for sx in (-1, 1) for z in (.25, h - .22)], .055, bolt_mat(), detail=1.4, **k)
            pillow(o, tuple(a + d * (.08 + i * 1.05) + V(0, 0, h + .02)), tuple(a + d * (.98 + i * 1.05) + V(0, 0, h + .02)), .30, n, seed=i + side * 4)
    for i, c in enumerate(corners):
        box('corner', (.42, .42, 2.0), o + c + V(0, 0, 1.0), wood, bevel=.05, **k)
        cap('hat', o + c + V(0, 0, 1.98), .30, .24, n, seg=12, seed=i)
    for y in (-.98, .98):  # the gate stands open
        box('jamb', (.30, .30, 1.95), o + V(2.1, y, .97), wood, bevel=.05, **k)
    # The look-out
    t = o + V(-1.05, 1.05, 0)
    for sx in (-1, 1):
        for sy in (-1, 1):
            box('leg', (.20, .20, 3.55), t + V(sx * .62, sy * .62, 1.77), wood, bevel=.03, **k)
    box('floor', (1.62, 1.62, .14), t + V(0, 0, 2.25), wood, bevel=.03, **k)
    for a in range(4):
        m = place(t, (0, 0, a * 90))
        box('rail', (.10, 1.40, .42), m @ V(.70, 0, 2.55), greys[a % 3], rot=(0, 0, a * 90), bevel=.03, **k)
    for i in range(8):
        a0, a1 = math.tau * (i - .5) / 8 + math.pi / 8, math.tau * (i + .5) / 8 + math.pi / 8
        cloth = enamel('fort_red', '#dd2c24', '#ffc4b4') if i % 2 else enamel('fort_white', '#f6f0e6')
        hull('roof', [t + V(math.cos(a) * r, math.sin(a) * r, z - d) for a in (a0, a1) for r, z in ((1.22, 3.45), (.04, 4.25)) for d in (0, .07)], cloth, bevel=0, **k)
    cap('hat', t + V(0, 0, 4.12), .24, .26, n, seg=10)
    for i in range(6):
        box('step', (.10, .52, .08), t + V(.86 + .02 * i, 0, .30 + i * .36), wood, bevel=.015, **k)
    fire_logs(o + V(.55, -.55, 0), n, .55)
    for x, y, s in ((-1.3, -1.2, .62), (-.72, -1.45, .46)):
        box('chest', (s, s, s), o + V(x, y, s / 2), wood, rot=(0, 0, 14), bevel=.04, **k)
        cap('hat', o + V(x, y, s - .02), s * .52, .14, n, seg=11, seed=s)
    ringed(o, 2.35, 2.35, n, 18, .36, 9, gap=(-18, 18))


def ship():
    """A small pirate ship inside a block of ice."""
    n = 'i_ship'
    o, k = spot(n), dict(node=n)
    wood, plank = surface('ship_wood', '#7a4524', rough=.8, edge=.9, edge_color='#f0b478', wear=0, tone=.3, scratch=.4, dirt=.2, wheel=True), dockwood()
    stations = [(-1.75, .55, 1.75, .55), (-1.2, .82, 1.45, .22), (-.3, .95, 1.22, .08), (.7, .86, 1.28, .12), (1.45, .52, 1.52, .36), (1.95, .10, 1.80, .80)]
    loft('hull', [[o + V(x, s * w * q, z0 + (z1 - z0) * t) for s, q, t in ((-1, .22, 0), (-1, .78, .38), (-1, 1, 1), (-1, .86, 1), (1, .86, 1), (1, 1, 1), (1, .78, .38), (1, .22, 0))] for x, w, z1, z0 in stations], wood, closed=True, sharp=40, **k)
    for s in (-1, 1):
        tube('rail', [o + V(x, s * w * 1.0, z1 + .04) for x, w, z1, _ in stations], .07, plank, corner=0, sides=7, **k)
        tube('band', [o + V(x, s * w * .93, z1 - .42) for x, w, z1, _ in stations[:-1]], .05, plank, corner=0, sides=7, **k)
        for x in (-.75, .05, .8):
            cyl('port', o + V(x, s * .78, .92), o + V(x, s * .96, .92), .13, black(), seg=12, bevel=.02, **k)
    box('deck', (2.6, 1.35, .08), o + V(-.1, 0, 1.18), plank, bevel=.02, **k)
    box('cabin', (.85, 1.15, .62), o + V(-1.25, 0, 1.55), wood, bevel=.05, **k)
    cyl('mast', o + V(.15, 0, 1.1), o + V(.15, 0, 4.55), .10, plank, r2=.07, seg=10, **k)
    cyl('yard', o + V(.22, -1.15, 3.95), o + V(.22, 1.15, 3.95), .06, plank, seg=8, **k)
    def look(g, base):
        y, z = g.sub(g.split(g.pos)[1], o.y), g.sub(g.split(g.pos)[2], 3.05)
        r = g.math('SQRT', g.add(g.pow(y, 2), g.pow(g.sub(z, .05), 2)))
        skull = g.inv(g.smooth(.27, .29, r))
        jaw = g.mul(g.inv(g.smooth(.15, .17, g.abs(y))), g.mul(g.smooth(-.36, -.34, z), g.inv(g.smooth(-.12, -.10, z))))
        eyes = g.inv(g.smooth(.07, .085, g.math('SQRT', g.add(g.pow(g.sub(g.abs(y), .11), 2), g.pow(g.sub(z, .04), 2)))))
        return g.mix(g.mul(g.max(skull, jaw), g.inv(eyes)), base, '#f4eee2')
    cloth = surface('ship_sail', '#2c2834', rough=.9, edge=.7, edge_color='#8d86a4', wear=0, scratch=.2, dirt=.15, tone=.24, custom=look, wheel=True)
    loft('sail', [[o + V(.22 + .34 * math.sin(math.pi * t) * math.cos(math.pi * u / 2.6), u * (1.0 - .06 * t), 3.90 - 1.65 * t) for u in (-1, -.5, 0, .5, 1)] for t in (0, .25, .5, .75, 1)], cloth, caps=False, closed=False, sharp=80, **k)
    pillow(o, (.22, -1.1, 4.02), (.22, 1.1, 4.02), .18, n, seed=3)
    # Broken blocks of ice hold it on all sides
    ice = clear('ship_ice', '#7cc8f6')
    r_ = random.Random(12)
    for i in range(17):
        a = math.tau * i / 17 + r_.uniform(-.08, .08)
        back = .5 - .5 * math.cos(a)  # higher behind the ship
        h = .75 + back * 1.9 + r_.uniform(-.12, .35)
        w = r_.uniform(.34, .48)
        c = o + V(math.cos(a) * 2.18, math.sin(a) * 1.62, 0)
        lean = V(-math.cos(a) * .22, -math.sin(a) * .20, 0)
        hull('block', [c + V(math.cos(t) * w * q, math.sin(t) * w * q, z * h) + lean * z * h for z, q in ((0, 1.05), (.72, .95), (1, .30)) for t in (math.tau * j / 6 + i for j in range(6))], ice, bevel=.03, seg=1, **k)
        if i % 3 == 0:
            cap('hat', c + lean * h + V(0, 0, h * .93), .24, .18, n, seg=11, seed=i)
    ringed(o, 2.45, 1.95, n, 17, .40, 11)
    p = o + V(1.55, -.42, 1.75)
    glow_ball(p, .15, '#ffdf7a', n, rim='#ff9a1c', n=11, rows=7)


def cave():
    """A cave of ice and rock with a chest full of gold; it opens towards +x."""
    n = 'i_cave'
    o, k = spot(n), dict(node=n)
    stone_, ice = surface('cave_rock', '#6f7391', rough=.9, edge=.9, edge_color='#d4dcf6', wear=0, tone=.28, scratch=.3, dirt=.2, wheel=True), clear()
    r_ = random.Random(7)
    for i in range(9):  # an arch of rocks, three deep
        a = math.pi * i / 8
        for d in range(3):
            y, z = math.cos(a) * (2.0 - d * .16), math.sin(a) * (2.05 - d * .18)
            boulder(o + V(.55 - d * 1.0, y, max(.25, z)), .62 + r_.uniform(-.06, .08), n, i * 3 + d, stone_)
    for i in range(6):
        boulder(o + V(-1.75, -1.5 + i * .6, .65 + .75 * math.sin(math.pi * i / 5)), .72, n, i + 40, stone_)
    for i, (x, y, z, r, h) in enumerate(((.05, 0, 2.38, 1.15, .58), (-1.0, .25, 2.10, 1.25, .66), (0, 1.25, 1.75, .85, .5), (0, -1.3, 1.75, .85, .5), (-1.7, .1, 1.5, .85, .5), (-1.2, 1.4, 1.35, .75, .45), (-1.2, -1.4, 1.35, .75, .45))):
        cap('hat', o + V(x, y, z), r, h, n, seg=20, seed=i * 1.4)
    icicles('icicle', [(o + V(1.02, y, 1.98 - abs(y) * .36), long) for y, long in ((-1.1, .30), (-.8, .55), (-.45, .36), (-.1, .62), (.25, .32), (.6, .58), (.95, .38))], n, r=.05)
    lathe('floor', [(0, .0001), (0, 1.65), (.05, 1.6), (.06, .0001)], surface('cave_floor', '#e0b878', rough=.95, edge=0, wear=0, tone=.2, scratch=0, dirt=.1), origin=o + V(.75, 0, 0), axis=(0, 0, 1), seg=22, **k)
    # The chest of the pirate again, a bit smaller
    m = o + V(.95, 0, .05)
    gold_, wood = gold('chest_gold', '#d8a032'), surface('chest_wood', '#8a4a20', rough=.75, edge=.9, edge_color='#ffd8a0', wear=.05, tone=.3, scratch=.4, dirt=.2, wheel=True)
    box('chest', (.85, 1.35, .62), m + V(0, 0, .33), wood, bevel=.05, **k)
    for y in (-.52, 0, .52):
        box('band', (.91, .13, .68), m + V(0, y, .33), gold_, bevel=.03, **k)
    box('lid', (.16, 1.40, .72), m + V(-.50, 0, .98), wood, rot=(0, -16, 0), bevel=.05, **k)
    coin = surface('coin_gold', '#ffd030', rough=.25, metal=.1, ink=.03, wheel=True, edge=.8, edge_color='#fff8c8', wear=0, tone=.16, scratch=.1, dirt=0)
    ball('gold', m + V(0, 0, .62), .40, coin, (.92, 1.45, .62), seg=(14, 8), **k)
    for i in range(18):
        a, q = i * 2.4, .85 * math.sqrt(i / 18)
        p = m + V(math.cos(a) * q * .42, math.sin(a) * q * .66, .90 - q * q * .26)
        cyl('coin', p, p + V(.02, .01, .05), .11, coin, seg=10, bevel=.01, **k)
    glow_ball(o + V(.55, .98, 1.15), .15, '#ffe27a', n, rim='#ff9a1c', n=11, rows=7)
    for x, y, h, r, lean in ((1.75, -1.62, 1.25, .24, (.12, -.10)), (2.02, -1.25, .80, .18, (.18, .04)), (1.55, -2.0, .85, .18, (.06, -.18)), (1.95, 1.55, .75, .16, (.14, .10))):
        crystal(o, (x, y, 0), h, r, n, lean, ice)
    drum(o + V(1.95, 1.75, 0), n, .28, .62, color='#8a4a20', band=False)
    ringed(o, 2.15, 2.30, n, 16, .42, 13, gap=(-26, 26))


def build():
    for make in (plough, fort, ship, cave):
        make()
