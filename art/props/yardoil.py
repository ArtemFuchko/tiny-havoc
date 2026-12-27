"""Around the oil lakes, three times smaller than in the game: a pump that nods, a tank, the torn ends of a bridge whose middle is missing. +x is the front, for the bridge the way across."""
import random

from festive import glow_ball
from ironkit import again, drum, hazard, iron, patch
from thingkit import *

PICTURE, SHARP = 2560, True
AXLE = 3.05  # height of the bearing of the beam, also in `yard/pumps`


def pump_base():
    n = 'pump_base'
    o, k = spot(n), dict(node=n)
    red, dark_, steel_, warn = iron('pump_red', '#d8402c', .34, 5, edge_color='#ffc8b4'), grey_(), bright(), hazard('pump_hazard', wide=.4)
    stone_ = surface('concrete', '#a5a0a8', rough=.9, edge=.9, edge_color='#f4f0f8', wear=0, tone=.22, scratch=.3, dirt=.3, wheel=True, ink=.06)
    box('slab', (5.4, 1.9, .30), o + V(-.2, 0, .15), stone_, bevel=.06, **k)
    for x in (-.62, .62):
        for s in (-1, 1):
            beam('leg', o + V(x, s * .72, .28), o + V(0, s * .22, AXLE - .05), .20, .18, red, bevel=.03, **k)
    for z, w in ((1.1, .52), (1.95, .33)):
        for s in (-1, 1):
            beam('tie', o + V(-w * .85, s * (w + .02), z), o + V(w * .85, s * (w + .02), z), .13, .12, dark_, bevel=.02, **k)
    cyl('bearing', o + V(0, -.36, AXLE), o + V(0, .36, AXLE), .19, steel_, seg=16, **k)
    # The engine with its wheel, and the well.
    box('engine', (1.25, 1.0, .95), o + V(-2.0, 0, .78), red, bevel=.07, **k)
    box('belt', (1.30, 1.05, .20), o + V(-2.0, 0, .46), warn, bevel=.03, **k)
    lathe('wheel', [(-.08, .0001), (-.08, .20), (-.05, .60), (-.09, .62), (-.09, .74), (.09, .74), (.09, .62), (.05, .60), (.08, .20), (.08, .0001)], steel_, origin=o + V(-2.0, .66, 1.02), axis=(0, 1, 0), seg=24, sharp=35, **k)
    tube('pipe', [o + V(-2.3, -.3, 1.2), o + V(-2.3, -.3, 2.0), o + V(-2.5, -.3, 2.15)], .07, dark_, corner=.10, sides=8, **k)
    lathe('well', [(0, .0001), (0, .34), (.12, .34), (.16, .22), (.70, .22), (.74, .32), (.86, .32), (.90, .16), (1.15, .14), (1.17, .0001)], steel_, origin=o + V(2.15, 0, .28), axis=(0, 0, 1), seg=18, sharp=35, **k)
    tube('outlet', [o + V(2.15, 0, .72), o + V(2.15, -.95, .72), o + V(2.15, -.95, .1)], .10, steel_, corner=.16, sides=9, **k)
    ring('valve', o + V(2.15, -.55, 1.0), (0, 0, 1), .20, .035, red, seg=18, sides=7, **k)
    oil = surface('oil_puddle', '#15111c', rough=.05, edge=.4, edge_color='#6a5a9a', wear=0, tone=.1, scratch=0, dirt=0, wheel=True)
    lathe('puddle', [(0, .0001), (0, .62), (.03, .56), (.035, .0001)], oil, origin=o + V(2.2, -1.25, 0), axis=(0, 0, 1), seg=20, sharp=40, squash=lambda t: 1 + .16 * math.sin(3 * t), **k)


def pump_beam():
    """The origin is its axle; it nods about y."""
    n = 'pump_beam'
    o, k = spot(n), dict(node=n)
    yellow_, dark_, steel_ = iron('beam_yellow', '#f4ae22', .32, 14, edge_color='#fff0b0'), grey_(), bright()
    hull('beam', [o + V(x, s * .15, z) for x, z in ((-2.15, .10), (-2.15, .38), (0, .62), (1.62, .42), (1.62, .10), (0, -.08)) for s in (-1, 1)], yellow_, bevel=.05, **k)
    head = [(1.55, -.62), (1.98, -.70), (2.24, -.36), (2.34, .10), (2.28, .56), (2.02, .98), (1.62, .96), (1.46, .40)]
    hull('head', [o + V(x, s * .20, z) for x, z in head for s in (-1, 1)], yellow_, bevel=.06, **k)
    for s in (-1, 1):  # eyes, so it looks like a bird that drinks
        ball('eye', o + V(1.86, s * .23, .52), .15, pastel('eye_white', '#ffffff', shadow='#9a94b0'), scale=(1, .5, 1), seg=(12, 8), **k)
        ball('pupil', o + V(1.91, s * .30, .52), .07, black(), scale=(1, .5, 1), seg=(10, 7), **k)
        cyl('strap', o + V(2.28, s * .10, -.30), o + V(2.18, s * .06, -1.75), .032, dark_, seg=7, bevel=0, **k)
    box('weight', (.62, .92, .82), o + V(-2.0, 0, .12), iron('beam_red', '#d8402c', .3, 5, edge_color='#ffc8b4'), bevel=.09, **k)
    cyl('axle', o + V(0, -.30, .18), o + V(0, .30, .18), .13, steel_, seg=14, **k)


def oil_tank():
    n = 'oil_tank'
    o, k = spot(n), dict(node=n)
    shell_, dark_, steel_ = iron('tank_white', '#e8e2d8', .46, 23, edge_color='#ffffff'), grey_(), bright()
    lathe('tank', [(0, .0001), (0, 1.9), (.14, 1.98), (.26, 1.9), (1.30, 1.9), (1.34, 1.96), (1.44, 1.96), (1.48, 1.9), (2.55, 1.9), (2.62, 1.98), (2.76, 1.96), (3.20, .5), (3.24, .46), (3.42, .44), (3.44, .0001)], shell_, origin=o, axis=(0, 0, 1), seg=40, sharp=30, **k)
    lathe('band', [(1.62, 1.905), (1.66, 1.93), (2.26, 1.93), (2.30, 1.905)], hazard('tank_hazard', wide=.8), origin=o, axis=(0, 0, 1), seg=40, sharp=30, **k)
    for i in range(10):
        cyl('rung', o + V(2.10, -.22, .3 + i * .27), o + V(2.10, .22, .3 + i * .27), .03, steel_, seg=8, **k)
    for y in (-.25, .25):
        cyl('ladder', o + V(2.10, y, .05), o + V(2.10, y, 3.05), .035, steel_, seg=8, **k)
    tube('pipe', [o + V(1.2, 1.7, .5), o + V(1.7, 2.35, .5), o + V(1.7, 2.35, .06)], .13, steel_, corner=.18, sides=10, **k)
    for x, y, color in ((1.1, -2.35, '#cf2a20'), (.2, -2.6, '#2b62b8')):
        drum(o + V(x, y, 0), n, color=color)


def leap_end():
    """The way stops here: broken boards, bent rails, a lamp on each side. The hole begins at x = 0, the bridge is 6.6 wide."""
    n = 'leap_end'
    o, k = spot(n), dict(node=n)
    wood, steel_, warn = dockwood(), grey_(), hazard('leap_hazard', wide=.4)
    r_ = random.Random(9)
    for i in range(15):
        y = -3.1 + i * .443
        long = r_.uniform(.25, 1.15)
        lean = r_.uniform(-9, 4)
        box('board', (1.0 + long, .40, .13), o + V(-.5 + long / 2, y, -.12 - max(0, -lean) * .006), wood, rot=(0, -lean, r_.uniform(-4, 4)), bevel=.03, **k)
    box('edge', (.34, 6.9, .30), o + V(-.22, 0, -.30), warn, bevel=.04, **k)
    for y in (-2.4, -.8, .9, 2.5):
        tube('bar', [o + V(-.6, y, -.42), o + V(.5, y, -.42), o + V(.95 + r_.uniform(0, .5), y + r_.uniform(-.2, .2), -.62 - r_.uniform(0, .4))], .055, steel_, corner=.2, sides=8, **k)
    for s in (-1, 1):
        cyl('post', o + V(-.3, s * 3.42, -.3), o + V(-.3, s * 3.42, 1.5), .13, warn, seg=14, **k)
        glow_ball(o + V(-.3, s * 3.42, 1.68), .21, '#ff5a3a', n, rim='#ffb02a', n=12, rows=7)
        tube('rail', [o + V(-1.6, s * 3.42, .7), o + V(-.2, s * 3.42, .74), o + V(.5, s * 3.55, .95), o + V(.8, s * 3.75, .7)], .06, steel_, corner=.2, sides=8, **k)


def build():
    for make in (pump_base, pump_beam, oil_tank, leap_end):
        make()
