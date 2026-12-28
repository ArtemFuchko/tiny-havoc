"""Common start of every prop script: all modelling words, and a separate place for every prop."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'cars'))

import bpy  # noqa: F401  (has to be loaded before bmesh)

import kit
from bodywork import *
from kit import *
from paint import *
from shapes import *
from sheets import Sheet
from trim import *
from wheels import tread_paint
from windows import *


def spot(name, height=0.0, turns=False):
    """Origin of a new prop; it is exported as its own node around this point. What `turns` in the game keeps every face, also those below."""
    o = V(14.0 * len(PIVOTS), 0, height)
    pivot(name, o)
    if not turns:
        kit.STATIC.add(name)
    return o


def lacquer(name, color, **kw):
    """Painted wood and shiny plastic."""
    return surface(name, color, **{**dict(rough=.32, edge=.75, edge_color='#ffffff', wear=.1, wear_metal=0, tone=.14, scratch=.25, dirt=.12, wheel=True), **kw})
