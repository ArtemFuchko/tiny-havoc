"""Toy for the tab of the player's garage: a small house with a half open red door and a wrench on the roof."""
from forms import *


def house():
    k = dict(node='home')
    wall = lacquer('wall', '#ffe3a4', rough=.5, edge=.9, edge_color='#ffffff', wear=0, tone=.2)
    red, white = lacquer('door', '#e8322b', rough=.3, edge=.7, wear=0), lacquer('white', '#fff8ee', rough=.4, wear=0)
    dark = lacquer('inside', '#3a2a5c', rough=.9, edge=.1, wear=0)
    roof = lacquer('roof', '#2f7fe8', rough=.35, edge=.9, edge_color='#bfe0ff', wear=0, tone=.25)
    box('floor', (2.7, 3.7, .26), (.1, 0, -1.55), lacquer('slab', '#8a86a0', rough=.7, edge=.8), bevel=.08, **k)
    for y in (-1.42, 1.42):
        box('side', (2.1, .42, 2.0), (0, y, -.45), wall, bevel=.09, seg=3, **k)
    box('back', (.3, 2.8, 2.0), (-.9, 0, -.45), dark, bevel=0, **k)
    box('ground', (1.9, 2.5, .05), (0, 0, -1.40), dark, bevel=0, **k)
    hull('gable', [V(x, y, z) for x in (-1.05, 1.05) for y, z in ((-1.63, .5), (1.63, .5), (-1.63, .72), (1.63, .72), (0, 1.62))], wall, bevel=.07, **k)
    for s in (-1, 1):
        hull('roof', [V(x, y, z) for x in (-1.32, 1.36) for y, z in ((0, 1.62), (s * 2.02, .52), (s * 2.02, .80), (0, 1.98))], roof, bevel=.09, seg=3, **k)
    for i in range(3):  # the door is half open
        box('slat', (.16, 2.44, .27), (1.0, 0, .36 - i * .29), red if i != 1 else white, bevel=.06, seg=3, **k)
    m = V(1.12, 0, 1.06)
    ball('lamp', m, .27, lacquer('lamp', '#ffd23a', rough=.15, wear=0), seg=(20, 14), **k)
    # A small car looks out.
    paint_ = candy('car', '#7a2be8')
    hull('car', [V(x, y, z) for x, w, z in ((1.25, .72, -1.18), (1.25, .72, -.92), (-.4, .78, -1.18), (-.4, .78, -.78)) for y in (-w, w)], paint_, bevel=.10, seg=3, **k)
    hull('cab', [V(x, y, z) for x, w, z in ((.55, .62, -.88), (-.4, .62, -.80), (.10, .46, -.40), (-.4, .46, -.40)) for y in (-w, w)], glass('cab', '#8fd8ff'), bevel=.07, **k)
    for y in (-.66, .66):
        cyl('wheel', V(.92, y - .14, -1.18), V(.92, y + .14, -1.18), .27, black('wheel'), seg=22, bevel=.05, **k)
        ball('eye', V(1.30, y * .68, -.98), .15, white, seg=(14, 10), **k)


def bulbs():
    """Three coloured lamps on a rope, for the card of the new roof."""
    k = dict(node='bulbs')
    rope = [V(0, -2.0 + 4.0 * t, 1.5 - 4 * .75 * t * (1 - t)) for t in (i / 20 for i in range(21))]
    tube('rope', rope, .085, black('rope', '#3a4a40'), corner=0, sides=10, **k)
    for i, color in ((3, '#ff4a3a'), (10, '#ffd23a'), (17, '#3fa8ff')):
        p = rope[i]
        cyl('cap', p + V(0, 0, .06), p - V(0, 0, .42), .23, black('cap', '#3c3844'), seg=22, bevel=.05, **k)
        lathe('bulb', [(.36, .22), (.52, .40), (.78, .56), (1.04, .58), (1.32, .46), (1.52, .22), (1.58, .0001)], candy('bulb' + color, color), origin=p, axis=(0, 0, -1), seg=32, sharp=80, **k)
        ball('light', p + V(.44, -.16, -.82), .11, lacquer('spark', '#ffffff', rough=.1, wear=0), scale=(.5, 1, 1.5), seg=(12, 8), **k)
