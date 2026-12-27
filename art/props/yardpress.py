"""The scrap press over the road, five times smaller than in the game: its frame, one of the two plates, and cars that are cubes already. +x is the way through."""
import random

from festive import glow_ball
from ironkit import again, hazard, iron, patch, tread_tyre
from thingkit import *

PICTURE, SHARP = 2560, True
SIDE, TOP = 4.95, 4.35  # metres from the middle of the road to a pillar, under the beam


def press_frame():
    n = 'press_frame'
    o, k = spot(n), dict(node=n)
    body, warn, steel_, dark_ = iron('press_blue', '#4d6a9a', .42, 5), hazard('press_hazard', wide=.62), bright(), grey_()
    for s in (-1, 1):
        y = s * SIDE
        box('foot', (2.3, 1.15, .62), o + V(0, y, .31), surface('concrete', '#a5a0a8', rough=.9, edge=.9, edge_color='#f4f0f8', wear=0, tone=.22, scratch=.3, dirt=.3, wheel=True, ink=.06), bevel=.08, taper=(.88, .86), **k)
        for x in (-.62, .62):
            box('pillar', (.42, .62, TOP - .5), o + V(x, y, .55 + (TOP - .5) / 2), body, bevel=.05, **k)
            box('belt', (.48, .68, .72), o + V(x, y, 1.0), warn, bevel=.03, **k)
        for i in range(4):
            z = 1.55 + i * .66
            beam('brace', o + V(-.5, y, z), o + V(.5, y, z + .6 * (1 if i % 2 else -1) * .5 + .15), .16, .13, dark_, up=(0, 1, 0), bevel=.02, **k)
        glow_ball(o + V(0, y, TOP + 1.28), .23, '#ffb02a', n, rim='#ff6a14', n=12, rows=7)
        lathe('lampfoot', [(0, .24), (.10, .24), (.14, .16), (.14, .0001)], dark_, origin=o + V(0, y, TOP + .98), axis=(0, 0, 1), seg=14, sharp=35, **k)
    box('beam', (1.75, SIDE * 2 + 1.0, .95), o + V(0, 0, TOP + .47), iron('press_yellow', '#f4ae22', .40, 11, edge_color='#fff0b0'), bevel=.08, seg=2, **k)
    for x in (-.89, .89):
        box('belt', (.05, SIDE * 2 + .4, .26), o + V(x, 0, TOP + .18), warn, bevel=.02, **k)
        for y in (-3.9, -1.2, 1.2, 3.9):
            patch(o + V(x * 1.02, y, TOP + .62), (.7, .44), (1 if x > 0 else -1, 0, 0), body, node=n)
    for y in (-2.38, 2.38):  # the cylinders that push the plates down
        lathe('ram', [(0, .0001), (0, .40), (.08, .46), (.30, .46), (.38, .40), (1.75, .40), (1.80, .46), (2.0, .46), (2.08, .34), (2.12, .0001)], body, origin=o + V(0, y, TOP - .34), axis=(0, 0, 1), seg=22, sharp=35, **k)
        tube('hose', [o + V(-.32, y, TOP + 1.5), o + V(-.75, y * .9, TOP + 1.75), o + V(-.75, y * .45, TOP + 1.2), o + V(-.5, y * .3, TOP + .96)], .075, black('hose', '#25212b'), corner=.3, sides=8, **k)
    # A green arrow shows where there is always room.
    m = place(o + V(.98, 0, TOP - .42))
    box('board', (.10, 1.5, 1.35), m @ V(-.06, 0, 0), dark('board', '#2c2a38', edge=.9, edge_color='#b9b6ce', wheel=True), bevel=.08, **k)
    lamp('arrow', [m @ V(.0, y, z) for y, z in ((-.24, .52), (.24, .52), (.24, -.02), (.55, -.02), (0, -.56), (-.55, -.02), (-.24, -.02))], '#d8ffb0', '#3fd83a', out=(1, 0, 0), inset=.8, **k)
    m = place(o + V(-.98, 0, TOP - .42))
    box('board', (.10, 1.5, 1.35), m @ V(.06, 0, 0), dark('board', '#2c2a38', edge=.9, edge_color='#b9b6ce', wheel=True), bevel=.08, **k)
    lamp('arrow', [m @ V(.0, -y, z) for y, z in ((-.24, .52), (.24, .52), (.24, -.02), (.55, -.02), (0, -.56), (-.55, -.02), (-.24, -.02))], '#d8ffb0', '#3fd83a', out=(-1, 0, 0), inset=.8, **k)


def press_plate():
    """Its lower side is z = 0."""
    n = 'press_plate'
    o, k = spot(n), dict(node=n)
    steel_, warn = iron('plate_steel', '#8c8a9c', .5, 17), hazard('plate_hazard', wide=.5)
    box('block', (1.8, 2.56, .46), o + V(0, 0, .25), steel_, bevel=.05, **k)
    box('belt', (1.9, 2.66, .30), o + V(0, 0, .50), warn, bevel=.04, **k)
    box('top', (1.55, 2.2, .22), o + V(0, 0, .74), steel_, bevel=.05, **k)
    for i in range(4):
        for j in range(5):
            box('tooth', (.26, .30, .10), o + V(-.66 + i * .44, -1.02 + j * .51, .0), steel_, bevel=.03, taper=(1.25, 1.2), **k)
    lathe('seat', [(0, .52), (.16, .50), (.22, .34), (.22, .0001)], grey_(), origin=o + V(0, 0, .84), axis=(0, 0, 1), seg=20, sharp=35, **k)
    cyl('rod', o + V(0, 0, .9), o + V(0, 0, 4.4), .235, bright(), seg=20, **k)
    for x, y in ((-.62, -.95), (-.62, .95), (.62, -.95), (.62, .95)):
        lathe('bolt', [(0, .12), (.09, .11), (.11, .0001)], bolt_mat(), origin=o + V(x, y, .85), axis=(0, 0, 1), seg=6, sharp=30, **k)


def cube(o, n, color, light, seed, size=1.0, wheel=True):
    """A car after the press: sheets folded into a block, one lamp still looks out."""
    r_, k = random.Random(seed), dict(node=n)
    paint_, dark_ = iron(f'cube{color}', color, .28, seed, edge_color=light), dark('cube_dark', '#3a3643', edge=.9, edge_color='#a9a4ba', wheel=True)
    box('core', (size * .90,) * 3, o + V(0, 0, size * .5), dark_, bevel=.06, **k)
    for axis in range(3):
        for s in (-1, 1):
            if axis == 2 and s < 0:
                continue
            u = 0
            while u < .92:
                w = r_.uniform(.16, .34)
                w = min(w, .96 - u)
                a = -.48 + u + w / 2
                lift, lean = size * (.455 + r_.uniform(-.012, .05)), r_.uniform(-5, 5)
                at = [0, 0, 0]
                at[axis], at[(axis + 1) % 3] = s * lift, a * size
                dims = [0, 0, 0]
                dims[axis], dims[(axis + 1) % 3], dims[(axis + 2) % 3] = size * .10, size * (w - .025), size * r_.uniform(.88, .98)
                turn = [0, 0, 0]
                turn[(axis + 2) % 3] = lean
                box('fold', tuple(dims), o + V(at[0], at[1], at[2] + size * .5), paint_ if r_.random() < .72 else dark_, rot=tuple(turn), bevel=.035, **k)
                u += w
    lathe('eye', [(0, .15), (.08, .16), (.10, .12)], bright(), origin=o + V(size * .50, -size * .22, size * .66), axis=(1, .1, .1), seg=14, sharp=35, **k)
    ball('glass', o + V(size * .57, -size * .22, size * .66), .115, pastel('eye_glass', '#fff2b0', '#ffffff', shadow='#c08a2a'), seg=(12, 8), scale=(.6, 1, 1), **k)
    if wheel:
        tread_tyre(o + V(-size * .1, size * .50, size * .34), n, r=.27, h=.16, axis=(0, 1, .15), plain=True, rim='#cfd2de')


def cubes():
    """Three on the ground, one on top."""
    n = 'scrapcubes'
    o = spot(n)
    for x, y, z, color, light, seed, size in ((0, -.62, 0, '#d8382c', '#ffc0b0', 3, 1.12), (.12, .64, 0, '#2f8fd8', '#c0e6ff', 8, 1.08), (-1.15, .05, 0, '#e8b52a', '#fff0b0', 5, 1.05), (-.32, .06, 1.10, '#3fb06a', '#c8ffd8', 12, 1.0)):
        cube(o + V(x, y, z), n, color, light, seed, size, wheel=seed != 5)


def single():
    n = 'scrapcube'
    cube(spot(n), n, '#a45ad0', '#ecd0ff', 21, 1.1)


def build():
    for make in (press_frame, press_plate, cubes, single):
        make()
