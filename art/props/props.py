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


def spot(name, height=0.0):
    """Origin of a new prop; it is exported as its own node around this point."""
    o = V(14.0 * len(PIVOTS), 0, height)
    pivot(name, o)
    kit.STATIC.add(name)
    return o
