"""What drives through the streets of the towns: a delivery van and a snow plough. The tow truck is in `towncentre`."""
from icetank import plough
from ironkit import turning_wheel
from thingkit import *
from towncentre import truck

PICTURE, SHARP = 2560, True


def star(at, d, r, mat, n):
    points = [(math.cos(math.pi / 2 + math.pi * i / 5) * (r if i % 2 == 0 else r * .46), math.sin(math.pi / 2 + math.pi * i / 5) * (r if i % 2 == 0 else r * .46)) for i in range(10)]
    flat_shape('star', points, frame(at, d), mat, 0, .05, bevel=.015, node=n)


def van():
    """A red delivery van with a round cream box, a star on each side and parcels on its roof."""
    n, red = 'van', enamel('van_red', '#e0382c', '#ffc4b4')
    o, k, dark_, iron_ = truck(n, red)
    cream, gold_ = enamel('van_cream', '#fff0d2', '#ffffff'), enamel('van_gold', '#ffc21c', '#fff4b0', wear=0)
    body = [(-1.0, .86), (-1.04, 1.7), (-1.02, 2.45), (-.80, 2.78), (0, 2.88), (.80, 2.78), (1.02, 2.45), (1.04, 1.7), (1.0, .86)]
    loft('box', [[o + V(x, y * q, .86 + (z - .86) * q) for y, z in body] for x, q in ((-2.72, .94), (-2.62, 1), (-.10, 1), (0, .94))], cream, closed=True, sharp=50, **k)
    box('skirt', (2.80, 2.16, .30), o + V(-1.36, 0, 1.02), red, bevel=.05, **k)
    for x in (-2.52, -.20):
        tube('band', [o + V(x, y * 1.02, .86 + (z - .86) * 1.01) for y, z in body], .055, red, corner=.10, sides=8, **k)
    for s in (-1, 1):
        star(o + V(-1.36, s * 1.03, 1.86), (0, s, 0), .52, gold_, n)
        box('hinge', (.05, .30, .08), o + V(-2.74, s * .74, 1.50), dark_, bevel=.015, **k)
        lamp('tail', [o + V(-2.74, s * .84 + y, 1.04 + z) for y, z in ((-.10, -.08), (.10, -.08), (.10, .08), (-.10, .08))], '#ff9a8a', '#ff3020', out=(-1, 0, 0), inset=.6, **k)
    box('seam', (.04, .05, 1.45), o + V(-2.72, 0, 1.78), dark_, bevel=.01, **k)
    box('handle', (.07, .30, .07), o + V(-2.76, 0, 1.66), iron_, bevel=.02, **k)
    box('step', (.26, 1.70, .14), o + V(-2.80, 0, .66), iron_, bevel=.04, **k)
    for y in (-.62, .62):  # a rack with parcels
        tube('rack', [o + V(-2.3, y, 2.80), o + V(-2.3, y, 3.06), o + V(-.5, y, 3.06), o + V(-.5, y, 2.80)], .045, dark_, corner=.08, sides=8, **k)
    for x, y, s, color, t in ((-1.85, .12, .72, '#3f9ae0', 12), (-1.02, -.14, .60, '#4fb83a', -9)):
        for part, size, mat in (('parcel', (s, s, s * .8), enamel('parcel' + color, color, wear=0)), ('ribbon', (s * 1.03, s * .2, s * .83), gold_), ('ribbon', (s * .2, s * 1.03, s * .83), gold_)):
            box(part, size, o + V(x, y, 2.88 + s * .4), mat, rot=(0, 0, t), bevel=.03, **k)


def build():
    van()
    plough('snowplough', parked=False)
    turning_wheel('van_wheel', .56, .40, '#ffe3a0')
    turning_wheel('plough_back', .82, .52, '#d9962c')
    turning_wheel('plough_front', .56, .40, '#d9962c')
