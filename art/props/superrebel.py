"""Rebel, its super is ready: striped barriers close around the screen, warning lamps turn in the corners."""
from superkit import *

PICTURE = 1024


def beam_():
    o, k = piece('re_beam')
    box('beam', (.40, 2.62, 1.10), at(o, 0, 0, -.10), hazard('re_hazard', '#ffbe1c', .74), bevel=.09, seg=3, **k)
    grey = iron('re_iron', '#5f5a6c', .3, 11)
    for y in (-1.12, 1.12):
        box('clamp', (.56, .30, 1.24), at(o, 0, y, -.10), grey, bevel=.06, **k)
    studs(o, [(-1.12, .28), (1.12, .28), (-1.12, .02), (1.12, .02)], .085, x=.28, **k)


def lug():
    """A lug of its tyres bites into the picture."""
    o, k = piece('re_lug')
    hull('lug', [at(o, x, y * q, z) for x, q in ((-.18, 1), (.20, .9)) for y, z in ((-.42, -.4), (.42, -.4), (-.36, .62), (-.10, .84), (.30, .70))], rubber('re_gum', '#3a3642', edge=.95, edge_color='#a8a2b8'), bevel=.07, seg=3, **k)


def corner():
    o, k = piece('re_corner')
    grey, dark_ = iron('re_iron', '#5f5a6c', .3, 11), dark('re_dark', '#2c2833', edge=.9, wheel=True)
    thick('gusset', [(-.6, -.6), (2.6, -.6), (2.6, .62), (1.90, .78), (.78, 1.90), (.62, 2.6), (-.6, 2.6)], grey, o, .52, .16, .10, **k)
    thick('stripe', [(.0, 1.62), (.0, 2.06), (.30, 2.02), (2.02, .30), (2.06, .0), (1.62, .0)], hazard('re_hazard', '#ffbe1c', .74), o, .16, .46, .04, **k)
    c = at(o, .42, .78, .78)
    lathe('socket', [(0, .62), (.14, .60), (.18, .50), (.18, .0001)], dark_, origin=c, axis=FRONT, seg=24, sharp=35, **k)
    for r, x in ((.42, .18), (.40, .34), (.30, .50), (.14, .60)):
        pass
    kit._glow('lamp', [c + V(x, math.cos(a) * r, math.sin(a) * r) for r, x in ((.44, .16), (.42, .34), (.30, .52), (.02, .62)) for a in (math.tau * i / 18 for i in range(18))],
              [(j * 18 + i, j * 18 + (i + 1) % 18, (j + 1) * 18 + (i + 1) % 18, (j + 1) * 18 + i) for j in range(3) for i in range(18)], [q for q in ('#ff5a08', '#ff8a14', '#ffc040', '#fff2b0') for _ in range(18)], node='re_corner')
    for a in (.785, 2.356):  # a cage over it
        u = V(0, math.cos(a), math.sin(a))
        tube('cage', [c + u * .60 + V(.1, 0, 0), c + u * .52 + V(.52, 0, 0), c + u * .2 + V(.74, 0, 0), c - u * .2 + V(.74, 0, 0), c - u * .52 + V(.52, 0, 0), c - u * .60 + V(.1, 0, 0)], .055, dark_, corner=.10, sides=8, **k)
    studs(o, [(2.30, .24), (.24, 2.30), (.10, .10), (2.30, -.2), (-.2, 2.30)], .12, x=.42, **k)


def build():
    for make in (beam_, lug, corner):
        make()
