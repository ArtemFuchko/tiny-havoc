"""Tank, its super is ready: rusty armour with spikes slams shut around the screen."""
from superkit import *

PICTURE = 1024


def rusty(k):
    return iron(('tk_brown', 'tk_grey')[k], ('#8d5a38', '#7a7484')[k], (.55, .35)[k], (7, 23)[k], edge_color='#ffd8b8')


def steel_():
    return steel('tk_steel', '#c9ccd8', rust=.12, wear=.3, edge=.95, wheel=True, ink=.05)


def horn(o, y, z, long, r, lean=0.0, x=.10, **k):
    """A spike of steel in a collar, it looks into the picture."""
    d = V(0, math.sin(lean), math.cos(lean))
    p = at(o, x, y, z)
    lathe('spike', [(0, r), (.10, r * 1.02), (long, .0001)], steel_(), origin=p, axis=d, seg=7, sharp=25, detail=1.2, **k)
    lathe('collar', [(-.08, r * 1.0), (-.06, r * 1.42), (.10, r * 1.36), (.16, r * .98)], rusty(1), origin=p, axis=d, seg=14, sharp=35, **k)


def plate_():
    o, k = piece('tk_plate')
    thick('plate', [(-1.22, -.6), (-1.22, .40), (-1.02, .62), (.72, .62), (.86, .50), (1.22, .54), (1.22, -.6)], rusty(0), o, .34, bevel=.07, **k)
    thick('patch', [(-.50, .02), (-.46, .50), (.34, .46), (.38, -.02)], rusty(1), o, .14, .22, .04, **k)
    studs(o, [(-1.02, .16), (-1.02, .44), (.98, .14), (.98, .38), (-.38, .12), (-.36, .38), (.24, .10), (.24, .34)], .075, x=.17, **k)


def spike_():
    o, k = piece('tk_spike')
    horn(o, 0, .42, 1.15, .24, **k)


def corner():
    """Thick iron across the corner with three spikes."""
    o, k = piece('tk_corner')
    thick('iron', [(-.6, -.6), (2.5, -.6), (2.5, .50), (1.70, .72), (.72, 1.70), (.50, 2.5), (-.6, 2.5)], rusty(1), o, .50, .16, .10, **k)
    thick('strap', [(-.1, 2.02), (.16, 2.16), (2.16, .16), (2.02, -.1), (1.6, -.1), (-.1, 1.6)], rusty(0), o, .22, .42, .05, **k)
    for y, z, lean, long in ((1.30, 1.30, .785, 1.35), (2.05, .62, .36, .90), (.62, 2.05, 1.21, .90)):
        horn(o, y - .1, z - .1, long, .27 if long > 1 else .21, lean, .3, **k)
    studs(o, [(.45, .45), (1.85, .14), (.14, 1.85), (1.0, 1.0), (2.28, .10), (.10, 2.28)], .12, x=.50, **k)


def build():
    for make in (plate_, spike_, corner):
        make()
