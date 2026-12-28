"""Words for the frames that stand around the screen while a super is ready, one script per car: super<car>.py.
The player looks from +x: y goes along the edge of the screen, z into the picture, the origin lies on the edge. A metre is a tenth of the height of the screen."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'icons'))

from festive import glow_ball
from forms import *
from ironkit import *

HIGH = 6.0  # over the ground of the studio, so nothing gets its shadow


def piece(name, turns=False):
    """A new part of a frame: its origin and what every shape of it needs."""
    return spot(name, HIGH, turns), dict(node=name)


def soft(name, outline, mat, o, deep=.4, lift=0.0, middle=(0, 0), **kw):
    """Blown up like a balloon, from a flat drawing [(y, z)...]."""
    return puffy(name, [(y, z + o.z) for y, z in outline], mat, deep=deep, x=o.x + lift, middle=(middle[0], middle[1] + o.z), **kw)


def thick(name, outline, mat, o, deep=.3, lift=0.0, bevel=.07, **kw):
    """A flat drawing cut out of a thick sheet with soft edges."""
    return cutout(name, [(y, z + o.z) for y, z in outline], mat, deep=deep, x=o.x + lift, bevel=bevel, **kw)


def at(o, x, y, z):
    return o + V(x, y, z)


def studs(o, places, r, mat=None, x=.2, **kw):
    """Bolt heads that look at the player."""
    bolts('bolt', [(at(o, x, y, z), (1, 0, 0)) for y, z in places], r, mat or bolt_mat(), detail=1.6, **kw)


def shiny(name, color, light='#ffffff', **kw):
    """Thick shiny plastic with a light edge."""
    return candy(name, color, **{**dict(edge=.7, edge_color=light, ink=.05), **kw})
