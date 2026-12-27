"""The giant dump truck of the final, seven times smaller than in the game: it stands with its back to the road and tips its load. +x is its front."""
import random

from festive import glow_ball
from ironkit import again, hazard, iron, patch, tread_tyre
from thingkit import *

PICTURE, SHARP = 2560, True
HINGE = V(-1.75, 0, 1.42)  # where the bed turns, also in `yard/load`


def yellow():
    return iron('dump_yellow', '#f5ae1e', .34, 9, edge_color='#fff2b8')


def dump_truck():
    n = 'dump_truck'
    o, k = spot(n), dict(node=n)
    body, dark_, steel_, warn = yellow(), grey_(), bright(), hazard('dump_hazard', wide=.34)
    for x, wide in ((1.55, .60), (-1.15, .78)):
        for s in (-1, 1):
            tread_tyre(o + V(x, s * (1.62 - wide), .82), n, r=.82, h=wide, axis=(0, s, 0), n=15, rim='#f0f0f6')
    box('frame', (4.6, .95, .42), o + V(-.05, 0, 1.08), dark_, bevel=.05, **k)
    box('axle', (.4, 2.0, .36), o + V(-1.15, 0, .86), dark_, bevel=.05, **k)
    box('axle', (.4, 2.0, .34), o + V(1.55, 0, .86), dark_, bevel=.05, **k)
    # The front: a deck over the wheels with a railing, a tall grill, the cab on the left.
    box('nose', (1.05, 1.45, 1.15), o + V(2.35, 0, 1.42), body, bevel=.08, seg=2, **k)
    for i in range(7):
        box('grill', (.07, 1.10, .085), o + V(2.90, 0, 1.02 + i * .135), dark_, bevel=.015, **k)
    box('bumper', (.36, 3.05, .42), o + V(2.72, 0, .68), warn, bevel=.06, **k)
    box('deck', (1.75, 3.25, .16), o + V(1.92, 0, 2.05), body, bevel=.05, **k)
    for s in (-1, 1):
        lamp('light', [o + V(2.92, s * 1.18 + y, 1.72 + z) for y, z in ((-.20, -.14), (.20, -.14), (.20, .14), (-.20, .14))], '#fff8d0', '#ffd060', out=(1, 0, 0), inset=.7, **k)
        box('socket', (.30, .50, .38), o + V(2.76, s * 1.18, 1.72), dark_, bevel=.05, **k)
        hull('arch', [o + V(x, s * y, z) for x, z in ((.62, 1.86), (.95, 2.02), (2.15, 2.02), (2.45, 1.86), (2.45, 1.74), (.62, 1.74)) for y in (.95, 1.62)], body, bevel=.04, **k)
    tube('rail', [o + V(1.12, -1.55, 2.12), o + V(1.12, -1.55, 2.62), o + V(2.72, -1.55, 2.62), o + V(2.72, .1, 2.62), o + V(2.72, .1, 2.12)], .035, steel_, corner=.10, sides=8, **k)
    for x, y in ((1.65, -1.55), (2.2, -1.55), (2.72, -.75)):
        cyl('stake', o + V(x, y, 2.12), o + V(x, y, 2.62), .03, steel_, seg=8, **k)
    glass_ = surface('cab_glass', '#5fb4e8', rough=.12, edge=.3, wear=0, scratch=0, dirt=0, tone=.3, wheel=True)
    box('cab', (1.05, 1.15, .42), o + V(1.95, .92, 2.33), body, bevel=.05, **k)
    box('glass', (.96, 1.05, .62), o + V(1.95, .92, 2.80), glass_, bevel=.05, **k)
    for x in (1.46, 2.44):
        for y in (.38, 1.46):
            box('pillar', (.11, .11, .68), o + V(x, y, 2.80), body, bevel=.02, **k)
    box('roof', (1.24, 1.34, .14), o + V(1.95, .92, 3.18), body, bevel=.05, **k)
    glow_ball(o + V(1.95, .92, 3.36), .15, '#ffb02a', n, rim='#ff6a14', n=12, rows=7)
    for y in (-.95, -1.2):
        tube('pipe', [o + V(1.35, y, 2.10), o + V(1.35, y, 3.0), o + V(1.20, y, 3.22)], .085, steel_, corner=.10, sides=10, **k)
    # A ladder up the front, the legs that push the bed.
    for i in range(6):
        cyl('rung', o + V(3.0, -.92, .80 + i * .24), o + V(3.0, -.52, .80 + i * .24), .028, steel_, seg=8, **k)
    for y in (-.95, -.49):
        beam('ladder', o + V(3.0, y, .62), o + V(2.86, y, 2.2), .06, .07, steel_, up=(0, 1, 0), bevel=.015, **k)
    for s in (-1, 1):
        cyl('ram', o + V(.42, s * .38, 1.2), o + V(.12, s * .38, 2.0), .13, steel_, seg=12, **k)
        box('ear', (.34, .16, .46), o + HINGE + V(0, s * .58, -.12), dark_, bevel=.04, **k)
    box('tail', (.10, 1.9, .30), o + V(-2.38, 0, 1.06), warn, bevel=.03, **k)


def dump_bed():
    """The origin is its hinge; level it reaches forward over the cab."""
    n = 'dump_bed'
    o, k = spot(n), dict(node=n)
    body, dark_, warn = yellow(), grey_(), hazard('dump_hazard', wide=.34)
    side = [(-.62, .30), (2.55, .02), (2.95, .92), (3.05, 1.62), (-.72, 1.40)]
    for s in (-1, 1):
        hull('side', [o + V(x, s * y, z) for x, z in side for y in (1.44, 1.60)], body, bevel=.04, **k)
        for x in (.10, .82, 1.54, 2.26):
            beam('rib', o + V(x, s * 1.66, .28 - x * .09), o + V(x + .04, s * 1.66, 1.46 + x * .055), .20, .14, body, up=(1, 0, 0), bevel=.03, **k)
        beam('lip', o + V(-.76, s * 1.56, 1.44), o + V(3.08, s * 1.56, 1.66), .22, .16, warn, bevel=.03, **k)
    hull('floor', [o + V(x, s * 1.5, z + d) for x, z in ((-.80, .30), (2.55, .0)) for s in (-1, 1) for d in (0, .13)], body, bevel=.03, **k)
    hull('front', [o + V(x + d, s * 1.5, z) for x, z in ((2.55, .02), (2.95, .92), (3.05, 1.62)) for s in (-1, 1) for d in (0, .13)], body, bevel=.03, **k)
    hull('hood', [o + V(x, s * y, z + d) for x, y, z in ((2.95, 1.55, 1.56), (4.62, 1.30, 1.88)) for s in (-1, 1) for d in (0, .14)], body, bevel=.04, **k)
    for x in (.0, .9, 1.8):
        box('sleeper', (.20, 2.7, .22), o + V(x, 0, .14 - x * .085), dark_, bevel=.03, **k)
    for y in (-.42, .42):
        beam('beam', o + V(-.3, y, .10), o + V(2.5, y, -.14), .24, .26, dark_, bevel=.03, **k)
    patch(o + V(1.2, 1.70, .75), (.95, .60), (0, 1, 0), iron('dump_patch', '#5a7ab0', .3, 21), node=n)
    patch(o + V(1.2, -1.70, .75), (.95, .60), (0, -1, 0), iron('dump_patch', '#5a7ab0', .3, 21), node=n)


def dump_load():
    """What lies in the bed before it is tipped: earth and tyres."""
    n = 'dump_load'
    o, k = spot(n), dict(node=n)
    earth = surface('load_earth', '#c98f4c', rough=.95, edge=.6, edge_color='#f0cf98', wear=0, tone=.26, scratch=0, dirt=.1, wheel=True, ink=.05)
    r_ = random.Random(4)
    rings = []
    for i in range(9):
        x = -.6 + i * .42
        h = .62 + .62 * math.sin((i + .6) / 9 * math.pi)
        rings.append([o + V(x, y * 1.40, .32 - max(0, x) * .10 + (h * (1 - abs(y) ** 2.4) + .55) * (1 if 0 < i < 8 else .55) + r_.uniform(-.06, .06)) for y in (-1, -.72, -.4, 0, .4, .72, 1)] + [o + V(x, y, .34 - max(0, x) * .10) for y in (1.38, -1.38)])
    loft('heap', rings, earth, closed=True, sharp=50, **k)
    for x, y, z, a in ((.3, .45, 1.35, (.3, .2, 1)), (1.4, -.5, 1.42, (-.4, .1, 1)), (2.2, .35, 1.30, (.2, -.5, .8)), (-.2, -.6, 1.12, (-.3, -.4, 1))):
        tread_tyre(o + V(x, y, z), n, r=.42, h=.26, axis=a, plain=True)


def build():
    for make in (dump_truck, dump_bed, dump_load):
        make()
