"""Smaller things of the car repair shop out of doors: an old truck with a ramp, heaps of tyres, tool boxes, fences. +x is the front."""
import paint
from thingkit import *
from ironkit import again, rust_spots, tyre_pile
from towngreen import cup
from yardbig import warnblock

PICTURE = 2048  # they stand in the first row of the yard, one and a half times as large as here
paint.LINES = .06


def oldtruck():
    """The front of an old truck, boards lie on it. 6 along x."""
    o, n = spot('oldtruck'), 'oldtruck'
    red = enamel('truck_red', '#cf3428', '#ffb8a0', wear=.4, dirt=.3, custom=rust_spots(.42, offset=6))
    silver, glass_, wood = grey_(), surface('truck_glass', '#3f9fe6', rough=.15, edge=.4, edge_color='#d8f4ff', wear=0, scratch=0, dirt=.05, tone=.3, wheel=True), dockwood()
    k = dict(node=n, detail=.8)
    box('hood', (2.0, 2.3, 1.1), o + V(2.0, 0, 1.45), red, bevel=.24, seg=3, taper=(.94, .90), **k)
    for s in (-1, 1):
        box('fender', (2.1, .75, 1.0), o + V(1.9, s * 1.35, 1.0), red, bevel=.26, seg=3, **k)
        lathe('eye', [(-.10, .24), (.02, .30), (.12, .30), (.14, .26), (.08, .22)], silver, origin=o + V(2.92, s * 1.30, 1.25), axis=(1, 0, 0), seg=18, sharp=40, **k)
        lamp('light', [o + V(3.02, s * 1.30 + math.cos(math.tau * i / 14) * .23, 1.25 + math.sin(math.tau * i / 14) * .23) for i in range(14)], '#fff8d8', '#ffd890', out=(1, 0, 0), inset=.6, node=n)
        tread_tyre(o + V(1.9, s * 1.30, .62), n, r=.66, h=.44, axis=(0, s, 0), rim='#8d8b98', plain=True)
        box('mirror', (.12, .26, .36), o + V(.95, s * 1.62, 2.5), red, bevel=.05, **k)
        beam('arm', o + V(.8, s * 1.15, 2.4), o + V(.95, s * 1.55, 2.45), .05, .05, silver, bevel=.01, **k)
    for i in range(5):
        box('grille', (.12, 1.5, .12), o + V(3.00, 0, .95 + i * .21), silver, bevel=.03, **k)
    box('mouth', (.06, 1.6, 1.1), o + V(2.97, 0, 1.38), dark('truck_dark', '#2a2630'), bevel=0, node=n, detail=.5)
    box('bumper', (.34, 3.4, .42), o + V(3.05, 0, .52), hazard('shop_hazard', wide=.62), bevel=.08, seg=2, **k)
    box('cab', (1.7, 2.5, 1.5), o + V(.3, 0, 2.2), red, bevel=.20, seg=3, taper=(.80, .88), **k)
    hull('pane', [o + V(x, y, z) for x, z, w in ((1.10, 2.10, 1.0), (.92, 2.72, .88), (1.14, 2.10, 1.0), (.96, 2.72, .88)) for y in (-w, w)], glass_, bevel=.01, **k)
    for s in (-1, 1):
        box('side', (.9, .06, .60), o + V(.25, s * 1.17, 2.45), glass_, rot=(s * -5, 0, 0), bevel=.02, **k)
    # The ramp of boards rises from the back over the cab.
    a, b = o + V(-4.3, 0, .35), o + V(1.0, 0, 3.15)
    d = (b - a).normalized()
    up = V(-d.z, 0, d.x)
    many = 11
    for i in range(many):
        p = a + (b - a) * ((i + .5) / many)
        box('board', ((b - a).length / many - .05, 3.3, .18), p + up * .02, wood, rot=(0, -math.degrees(math.atan2(d.z, d.x)), .8 * math.sin(i * 2.3)), bevel=.035, seg=1, **k)
    for s in (-1, 1):
        beam('rail', a + V(0, s * 1.35, 0) - up * .20, b + V(0, s * 1.35, 0) - up * .20, .24, .26, wood, bevel=.03, **k)
        bolts('bolt', [(a + (b - a) * ((i + .5) / many) + V(0, s * 1.36, 0) + up * .11, up) for i in range(many)], .07, bolt_mat(), node=n)
        for x, x2 in ((-1.0, -1.0), (-2.4, -2.4), (-.7, -2.1)):
            z = .35 + (x2 + 4.3) / 5.3 * 2.8 - .25
            beam('leg', o + V(x, s * 1.40, 0), o + V(x2, s * 1.35, z), .22, .22, wood, bevel=.03, **k)
        boulder(o + V(-1.0, s * 1.55, .18), .46, n, seed=s)
        tuft(o + V(-1.9, s * 1.8, 0), n, .5, s)


def tyreheap():
    """Three stacks of tyres, one more leans on them, drums behind."""
    o, n = spot('tyreheap'), 'tyreheap'
    tyre_pile(o, [(.35, .62, 3), (-.05, -1.0, 5), (-1.25, .15, 2)], n, .80, .50, detail=1.2)
    tread_tyre(o + V(1.25, -.28, .72), n, r=.74, h=.46, axis=(.93, -.12, .32), rim='#e8a42a', plain=True)
    for x, y, c, h in ((-.2, 2.1, '#d8271f', 1.72), (.95, 2.0, '#2a62c0', 1.36), (.45, 3.15, '#f0b020', 1.36)):
        drum(o + V(x, y, 0), n, r=.55, h=h, color=c, band=c == '#d8271f', seg=20)
    tuft(o + V(1.4, -1.5, 0), n, .5, 1)
    tuft(o + V(1.35, 2.9, 0), n, .5, 4)


def chest(m, turn, node):
    """Red iron box with silver corners, a grip and two latches; `m` is the middle of its foot."""
    red, silver = enamel('chest_red', '#dd2c24', '#ffb8a8'), bright()
    k = dict(node=node)
    box('box', (1.5, 1.9, 1.30), m @ V(0, 0, .67), red, rot=(0, 0, turn), bevel=.05, **k)
    box('belt', (1.56, 1.96, .20), m @ V(0, 0, .52), hazard('shop_hazard', wide=.62), rot=(0, 0, turn), bevel=.02, **k)
    seats = [place(m @ V(sx * .62, sy * .82, z), (0, 0, turn)) for z in (1.19, .15) for sx in (1, -1) for sy in (1, -1)]
    again([q @ seats[0].inverted() for q in seats[1:]], lambda: box('corner', (.36, .36, .32), seats[0].translation, silver, rot=(0, 0, turn), bevel=.05, detail=1.2, **k))
    tube('grip', [m @ V(.74, -.36, .92), m @ V(.98, -.36, .84), m @ V(.98, .36, .84), m @ V(.74, .36, .92)], .06, dark('shop_dark', '#3a3744', edge=.95, edge_color='#aeabc4', wheel=True), corner=.06, sides=8, **k)
    for y in (-.52, .52):
        box('latch', (.11, .20, .30), m @ V(.77, y, 1.24), silver, rot=(0, 0, turn), bevel=.03, detail=1.3, **k)


def toolboxes():
    """Two red boxes, one is open and full of tools."""
    o, n = spot('toolboxes'), 'toolboxes'
    red, silver = enamel('chest_red', '#dd2c24', '#ffb8a8'), bright()
    k = dict(node=n)
    for y, turn in ((-1.0, 8), (1.15, -10)):
        m = place(o + V(0 if y < 0 else -.4, y, 0), (0, 0, turn))
        chest(m, turn, n)
        if y > 0:
            hull('lid', [m @ V(sx * x, sy * w, z) for z, x, w in ((1.34, .78, .98), (1.52, .78, .98), (1.72, .50, .80)) for sx in (-1, 1) for sy in (-1, 1)], red, bevel=.05, **k)
            tube('handle', [m @ V(0, -.45, 1.70), m @ V(0, -.45, 1.98), m @ V(0, .45, 1.98), m @ V(0, .45, 1.70)], .07, dark('shop_dark', '#3a3744'), corner=.10, sides=8, **k)
            continue
        box('inside', (1.3, 1.7, .10), m @ V(0, 0, 1.31), dark('truck_dark', '#2a2630'), rot=(0, 0, turn), bevel=0, detail=.4, **k)
        box('lid', (.24, 1.95, 1.4), m @ V(-.86, 0, 1.95), red, rot=(0, -14, turn), bevel=.06, **k)
        for i, (color, tip) in enumerate((('#ffc62a', 0), ('', 1), ('#2f72dc', 0), ('', 1), ('#e0362a', 0))):
            t = -.60 + i * .30
            a, b = m @ V(-.15 + .2 * math.sin(i * 3), t, 1.30), m @ V(.12, t + .08, 1.98 + .12 * math.sin(i * 2))
            if tip:
                beam('tool', a, b, .16, .07, silver, bevel=.015, detail=1.2, **k)
                ring('eye', b + V(0, 0, .10), (1, 0, 0), .13, .055, silver, seg=14, sides=6, detail=1.2, **k)
            else:
                cyl('grip', a, b, .10, enamel('grip' + color, color), seg=10, bevel=.03, detail=1.2, **k)
    tread_tyre(o + V(1.02, .35, .47), n, r=.50, h=.34, axis=(.95, .1, .28), plain=True)
    tuft(o + V(1.0, 1.9, 0), n, .4, 2)


def plankfence():
    """Uneven boards with nails, 5 along y."""
    o, n = spot('plankfence'), 'plankfence'
    wood = dockwood()
    for i in range(9):
        h = 1.9 + .35 * math.sin(i * 2.7) + .1 * (i % 2)
        y = -2.2 + i * .55
        hull('board', [o + V(x, y + dy, z) for x in (-.07, .07) for dy, z in ((-.24, 0), (.24, 0), (-.24, h - .16), (.24, h - .16), (-.08, h), (.12, h - .02))], wood, bevel=.025, node=n)
    for z in (.6, 1.45):
        box('rail', (.12, 5.0, .22), o + V(-.12, 0, z), wood, rot=(1.2 if z > 1 else -1, 0, 0), bevel=.03, node=n)
    bolts('nail', [(o + V(.07, -2.2 + i * .55 + e * .10, z), (1, 0, 0)) for i in range(9) for e, z in ((-1, .6), (1, 1.45))], .036, bolt_mat(), node=n)
    tuft(o + V(.25, -1.4, 0), n, .5, 1)
    tuft(o + V(.3, 1.5, 0), n, .6, 3)


def yardblock():
    """Concrete with warning stripes, tyres on it and beside it."""
    o, n = spot('yardblock'), 'yardblock'
    warnblock(o, (1.5, 2.6, 1.2), n)
    tyre_pile(o + V(.05, -.55, 1.20), [(0, 0, 2)], n, .70, .44, detail=1.2)
    tread_tyre(o + V(.80, .78, .68), n, r=.70, h=.44, axis=(.95, .08, .26), rim='#e8a42a', plain=True, detail=1.2)
    tuft(o + V(.95, -.8, 0), n, .4, 2)


def woodcrates():
    """Three crates in a heap."""
    o, n = spot('woodcrates'), 'woodcrates'
    for x, y, z, s, t in ((0, -.8, 0, 1.5, 4), (-.2, .85, 0, 1.45, -7), (-.1, 0, 1.5, 1.3, 14)):
        woodcrate(o + V(x, y, z), s, n, t)


def yardcup():
    """The cup for every medal of the yard, for the square of the town."""
    o = spot('cup_yard')
    cup(o, (0, 0, 0), 1.15, 'cup_yard', '')
    tread_tyre(o + V(0, 0, 2.18), 'cup_yard', r=.98, h=.52, n=14)


def rimtyres():
    """The tyres around the loops, one metre and a half to the edge; every third one is painted."""
    for name, color, light in (('rimtyre', '#322e36', '#8f8894'), ('rimtyre_red', '#d5332a', '#ffb4a4'), ('rimtyre_white', '#efe9de', '#ffffff')):
        tread_tyre(spot(name) - V(0, 0, .22), name, r=.70, h=.44, plain=True, color=color, light=light, detail=1.3)


def build():
    for make in (oldtruck, tyreheap, toolboxes, plankfence, yardblock, woodcrates, yardcup, rimtyres):
        make()
