"""Words for the shops around the square: a small house with an awning, a lit window and a giant toy on its roof that says what it sells. +x is the front."""
import random

from festive import bow, glow_ball
from garagekit import *
from housekit import *
from ironkit import hazard, tread_tyre
from thingkit import bright, dockwood, enamel, grey_
from townshops import cornice

DEEP, WIDE, HIGH_ = 4.2, 4.8, 3.0


def flat_shop(o, n, wall_, stripes_, door_='#8f4a22', trim=None):
    """Plaster walls, a flat roof of boards with a ledge."""
    k, brown = dict(node=n), trim or wood()
    footing(o, DEEP + .4, WIDE + .4, n, seed=len(n))
    box('wall', (DEEP, WIDE, HIGH_), o + V(0, 0, HIGH_ / 2 + .30), wall_, bevel=.05, **k)
    quoins(o, DEEP / 2, WIDE / 2, .42, HIGH_ + .2, n, mat=stone('shop_stone', '#ecd6ae'))
    cornice(o, DEEP, WIDE, HIGH_ + .42, n, brown)
    for i in range(8):
        box('board', (DEEP - .1, WIDE / 8 - .03, .10), o + V(0, (i - 3.5) * WIDE / 8, HIGH_ + .60 + .015 * (i % 2)), wood('roof_board', '#b87a44', '#ffd09a'), bevel=.025, seg=1, detail=.9, **k)
    front(o, n, stripes_, door_)


def front(o, n, stripes_, door_):
    awning(o, DEEP / 2 + .02, -WIDE / 2 + .15, WIDE / 2 - .15, 2.45, stripes_, n)
    door(o, (DEEP / 2, -1.45, .34), 1.0, 1.75, n, door_, lamp_=False)
    pane(o, (DEEP / 2, .70, .92), 1.9, 1.15, n)
    window_glow = [o + V(DEEP / 2 + .05, y, z) for y, z in ((-.18, 1.02), (1.58, 1.02), (1.58, 1.98), (-.18, 1.98))]
    lamp('light', window_glow, '#fff2c0', '#ffc860', out=(1, 0, 0), inset=.55, node=n)


def tyre_sign(o, n):
    tread_tyre(o + V(-.42, 0, HIGH_ + 2.05), n, 1.40, .84, axis=(1, 0, 0), n=15, rim='#e8a52c')
    for s in (-1, 1):
        box('chock', (1.0, .34, .40), o + V(0, s * .86, HIGH_ + .82), dockwood(), rot=(s * 24, 0, 0), bevel=.05, node=n)


def paint_sign(o, n):
    """A bucket that runs over, a brush in it."""
    c = o + V(0, 0, HIGH_ + .64)
    tin, blue = bright(), enamel('paint_blue', '#2f8ff0', '#c8e8ff', wear=0, scratch=0)
    lathe('bucket', [(0, .0001), (0, .92), (.10, .98), (1.62, 1.18), (1.66, 1.26), (1.76, 1.24), (1.76, 1.10), (1.5, .0001)], tin, origin=c, axis=(0, 0, 1), seg=28, sharp=35, node=n)
    lathe('paint', [(1.58, .0001), (1.62, 1.16), (1.80, 1.24), (1.84, 1.10), (1.80, .0001)], blue, origin=c, axis=(0, 0, 1), seg=28, sharp=60, node=n)
    for i, long in enumerate((.95, .45, 1.25, .62, .35, 1.05, .5, .8)):
        a = math.tau * i / 8 + .2
        d = V(math.cos(a), math.sin(a), 0)
        tube('run', [c + d * 1.22 + V(0, 0, 1.80), c + d * 1.27 + V(0, 0, 1.62), c + d * (1.24 - long * .12) + V(0, 0, 1.70 - long)], .17, blue, corner=.05, sides=9, node=n)
        ball('drop', c + d * (1.24 - long * .12) + V(0, 0, 1.70 - long), .19, blue, (1, 1, 1.2), seg=(10, 7), node=n)
    d = V(.25, .55, .80).normalized()
    p = c + V(0, 0, 1.65)
    lathe('handle', [(0, .12), (.5, .13), (1.5, .17), (1.9, .10), (1.95, .0001)], enamel('brush_red', '#e0342a', '#ffc4b4'), origin=p, axis=d, seg=14, node=n)
    ring('grip', c + V(0, 0, 1.55), (.0, 1, .35), 1.22, .05, grey_(), seg=26, sides=6, arc=(20, 160), node=n)


def gear_sign(o, n):
    """A gear and a spanner across it."""
    c = o + V(0, 0, HIGH_ + 2.15)
    brass = surface('sign_brass', '#e89a2c', rough=.4, metal=.4, edge=.9, edge_color='#ffe8b0', wear=.15, tone=.2, rust=.05, wheel=True)
    teeth = [(math.cos(math.tau * (i + j) / 10) * r, math.sin(math.tau * (i + j) / 10) * r) for i in range(10) for j, r in ((.06, 1.12), (.14, 1.46), (.38, 1.46), (.46, 1.12))]
    flat_shape('gear', teeth, frame(c + V(-.22, 0, 0), (1, 0, 0)), brass, 0, .44, bevel=.06, node=n)
    lathe('eye', [(.20, .62), (.30, .58), (.30, .38), (.20, .34)], grey_(), origin=c, axis=(1, 0, 0), seg=22, sharp=35, node=n)
    steel_ = bright()
    a, b = c + V(.42, -1.15, -1.15), c + V(.42, 1.10, 1.10)
    beam('spanner', a, b, .34, .16, steel_, up=(1, 0, 0), bevel=.05, node=n)
    for p, s in ((a, -1), (b, 1)):
        d = (b - a).normalized() * s
        q = V(0, -d.z, d.y)
        hull('jaw', [p + d * u + q * v + V(w, 0, 0) for w in (-.09, .09) for u, v in ((-.22, -.30), (.10, -.44), (.10, .44), (-.22, .30))], steel_, bevel=.05, node=n)
        for e in (-1, 1):
            hull('lip', [p + d * u + q * v * e + V(w, 0, 0) for w in (-.09, .09) for u, v in ((.05, .16), (.05, .44), (.50, .40), (.50, .20))], steel_, bevel=.05, node=n)
    box('foot', (.7, 1.3, .30), o + V(0, 0, HIGH_ + .74), dockwood(), bevel=.05, node=n)


def cup_sign(o, n, color='#f8f2ea', drink='#7a3d1e', foam=False):
    """A giant cup on a saucer."""
    c = o + V(0, 0, HIGH_ + .66)
    china, red = enamel('china' + color, color, wear=0), enamel('china_red', '#e0342a', '#ffc4b4', wear=0)
    lathe('saucer', [(0, .0001), (0, .8), (.10, 1.45), (.20, 1.50), (.16, .9), (.16, .0001)], red, origin=c, axis=(0, 0, 1), seg=30, sharp=40, node=n)
    lathe('cup', [(.16, .0001), (.16, .58), (.30, .84), (.8, 1.06), (1.50, 1.16), (1.56, 1.12), (1.56, 1.02), (1.36, .98), (1.36, .0001)], china, origin=c, axis=(0, 0, 1), seg=30, sharp=45, node=n)
    lathe('band', [(.72, 1.06), (.74, 1.10), (1.02, 1.15), (1.04, 1.10)], red, origin=c, axis=(0, 0, 1), seg=30, sharp=45, node=n)
    lathe('drink', [(1.37, .0001), (1.37, .985), (1.43, .97), (1.44, .0001)], surface('drink' + drink, drink, rough=.2, edge=0, wear=0, scratch=0, dirt=0, tone=.15), origin=c, axis=(0, 0, 1), seg=26, node=n)
    ring('ear', c + V(0, 1.18, .88), (1, 0, 0), .44, .13, china, seg=22, sides=9, node=n)
    marsh = surface('marsh', '#fff6ee', rough=.7, edge=.5, wear=0, scratch=0, dirt=0, tone=.08, shade=.6, shadow='#d8a0b0')
    if foam:
        for i in range(6):
            a, r = i * 2.4, .28 + .11 * i
            p = c + V(math.cos(a) * r, math.sin(a) * r, 1.46)
            cyl('marsh', p - V(.05, .02, .12), p + V(.05, .02, .14), .22, marsh, seg=12, bevel=.07, node=n)
    else:
        for i in range(3):  # steam
            y = -.45 + i * .45
            tube('steam', [c + V(0, y + .14 * math.sin(j * 1.5 + i), 1.62 + j * .26) for j in range(5)], .10, marsh, corner=0, sides=7, radii=[.04, .10, .12, .09, .03], node=n)
