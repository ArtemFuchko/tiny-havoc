"""The car wash of the Yard, four times smaller than in the game: a piece of the hall, its front, a standing brush and a rolling one. +x is the way through."""
import random

from festive import glow_ball
from ironkit import again
from thingkit import *

PICTURE, SHARP = 2560, True
IN, HIGH_ = 3.25, 2.55  # half the width inside, height of the walls


def blue():
    return enamel('wash_blue', '#2f8fe6', '#bfe4ff')


def cream():
    return enamel('wash_white', '#f6f4ee', '#ffffff', wear=.08)


def tiles():
    """Glazed tiles in two blues, wet and shiny."""
    def look(g, base):
        x, y, z = g.split(g.pos)
        u, v = g.mul(x, 4), g.mul(z, 4)
        odd = g.math('GREATER_THAN', g.math('FRACT', g.mul(g.add(g.math('FLOOR', u), g.math('FLOOR', v)), .5)), .25)
        base = g.mix(odd, base, '#e8f8ff')
        gap = g.max(g.smooth(.45, .47, g.abs(g.sub(g.math('FRACT', u), .5))), g.smooth(.45, .47, g.abs(g.sub(g.math('FRACT', v), .5))))
        return g.mix(gap, base, '#2a6c9c')
    return surface('wash_tiles', '#58c4ea', rough=.12, edge=.5, wear=0, tone=.10, scratch=.1, dirt=.05, custom=look, wheel=True)


def awning_():
    """Striped cloth across the way."""
    def look(g, base):
        x, y, z = g.split(g.pos)
        return g.mix(g.math('GREATER_THAN', g.math('FRACT', g.mul(x, 1.3333)), .5), base, '#fbf6ec')
    return surface('wash_cloth', '#2aa6e8', rough=.6, edge=.5, wear=0, tone=.14, scratch=0, dirt=.06, custom=look, wheel=True)


def arc(y, rise=.85):
    return HIGH_ + rise * max(0, math.cos(y / (IN + .35) * math.pi / 2)) ** .8


def hall():
    """Three metres of it; pieces stand one behind the other."""
    n = 'wash_hall'
    o, k = spot(n), dict(node=n)
    post, white_, steel_ = blue(), cream(), bright()
    ys = [(-1 + 2 * i / 12) * (IN + .15) for i in range(13)]
    loft('roof', [[o + V(x, y, arc(y)) for y in ys] + [o + V(x, y, arc(y) + .09) for y in reversed(ys)] for x in (-1.5, 0, 1.5)], awning_(), closed=True, sharp=40, **k)
    for x in (-1.38, 1.38):
        tube('rib', [o + V(x, y, arc(y) - .07) for y in ys], .075, post, corner=0, sides=8, **k)
    for s in (-1, 1):
        box('sill', (3.0, .24, .74), o + V(0, s * (IN + .12), .37), tiles(), bevel=.03, **k)
        box('rail', (3.0, .34, .10), o + V(0, s * (IN + .12), .78), white_, bevel=.03, **k)
        for x in (-1.38, 1.38):
            cyl('post', o + V(x, s * (IN + .12), .8), o + V(x, s * (IN + .12), HIGH_ + .02), .10, post, seg=12, **k)
            ring('band', o + V(x, s * (IN + .12), 1.5), (0, 0, 1), .105, .035, white_, seg=14, sides=7, **k)
        tube('pipe', [o + V(-1.5, s * (IN - .06), 1.86), o + V(1.5, s * (IN - .06), 1.86)], .05, steel_, corner=0, sides=8, **k)
        for x in (-.95, -.3, .35, 1.0):
            lathe('nozzle', [(0, .055), (.10, .06), (.18, .03), (.18, .0001)], steel_, origin=o + V(x, s * (IN - .08), 1.86), axis=(0, -s, -.45), seg=9, sharp=35, **k)
        for i in range(4):
            glow_ball(o + V(-1.12 + i * .75, s * (IN - .10), HIGH_ - .12), .085, ('#ffe27a', '#8ff0ff')[i % 2], n, rim='#ffffff', n=8, rows=5)


def front():
    """Two fat pillars, a board with a sponge, heaps of foam."""
    n = 'wash_front'
    o, k = spot(n), dict(node=n)
    post, white_ = blue(), cream()
    for s in (-1, 1):
        def pillar():
            for i in range(6):
                cyl('drum', o + V(0, s * (IN + .42), .06 + i * .52), o + V(0, s * (IN + .42), .06 + (i + 1) * .52), .40 - .01 * i, (white_, post)[i % 2], seg=20, bevel=.03, **k)
        pillar()
        lathe('hat', [(0, .0001), (0, .52), (.14, .54), (.30, .36), (.42, .0001)], enamel('wash_red', '#ee4a38', '#ffc4b4'), origin=o + V(0, s * (IN + .42), 3.16), axis=(0, 0, 1), seg=20, sharp=35, **k)
    ys = [(-1 + 2 * i / 14) * (IN + .35) for i in range(15)]
    band = lambda up: [o + V(0, y, arc(y, 1.0) + up) for y in ys]
    loft('board', [[o + V(x, y, arc(y, 1.0) - .10) for y in ys] + [o + V(x, y, arc(y, 1.0) + .62) for y in reversed(ys)] for x in (-.14, .14)], enamel('wash_board', '#20c0c8', '#c8fff8', wear=.05), closed=True, sharp=50, **k)
    for up in (-.12, .64):
        tube('frame', band(up), .085, enamel('wash_yellow', '#ffc62a', '#fff4b8'), corner=0, sides=9, **k)
    for i, y in enumerate(ys[1:-1]):
        if i % 2 == 0 and abs(y) > 1.2:
            glow_ball(o + V(.17, y, arc(y, 1.0) + .26), .13, '#fff2a8', n, rim='#ffb82a', n=10, rows=6)
    sponge = surface('sponge', '#ffcf3a', rough=.95, edge=.7, edge_color='#fff4b0', wear=0, tone=.16, scratch=0, dirt=0, wheel=True, custom=lambda g, b: g.mix(g.inv(g.smooth(.15, .19, g.voronoi(3.2))), b, '#c9861a'))
    box('sponge', (.42, 1.55, .92), o + V(.16, 0, arc(0, 1.0) + .42), sponge, rot=(0, 0, 0), bevel=.16, seg=3, **k)
    foam = pastel('foam', '#ffffff', '#ffffff', shadow='#8ab8e8')
    bubble = surface('bubble', '#bfeaff', rough=.05, edge=.8, edge_color='#ffffff', wear=0, tone=.10, scratch=0, dirt=0, wheel=True, custom=lambda g, b: g.mix(g.smooth(.4, .7, g.noise(1.4, 2, offset=3)), b, '#f0c8ff'))
    for y, z, r, m in ((-.95, .98, .34, foam), (-.62, 1.12, .28, foam), (.84, 1.02, .33, foam), (.45, 1.16, .26, foam), (0, 1.12, .24, foam), (-1.45, 1.10, .22, bubble), (1.42, 1.22, .27, bubble), (1.0, 1.55, .17, bubble), (-.9, 1.55, .20, bubble)):
        ball('foam', o + V(.14, y, arc(0, 1.0) + z - .22), r, m, seg=(16, 10), **k)
    r_ = random.Random(3)
    for s in (-1, 1):
        for i in range(9):
            a = i / 9 * math.tau
            r = r_.uniform(.18, .34)
            ball('foam', o + V(.52 * math.cos(a), s * (IN + .42) + .50 * math.sin(a), r * .55), r, foam, seg=(14, 9), scale=(1, 1, .85), **k)


def bristles(o, n, axis, long, colors, r=.62):
    """Layers of soft teeth, each turned a little against the last."""
    m, k, teeth = frame(o, axis), dict(node=n), 14
    count = len(colors)
    for i, color in enumerate(colors):
        soft = surface('bristle' + color, color, rough=.9, edge=.9, edge_color='#ffffff', wear=0, tone=.16, scratch=0, dirt=0, wheel=True)
        a, b = long * i / count, long * (i + 1) / count
        rings = []
        for t, q in ((.02, .80), (.18, 1), (.82, 1), (.98, .80)):
            x = a + (b - a) * t
            rings.append([m @ V(x, math.cos(w) * rr, math.sin(w) * rr) for w, rr in ((math.tau * (j / (teeth * 2)) + i * .22 + t * .35, r * q * (1 if j % 2 else .72)) for j in range(teeth * 2))])
        loft('soft', rings, soft, closed=True, sharp=50, **k)


def brush():
    n = 'wash_brush'
    o, k = spot(n), dict(node=n)
    lathe('foot', [(0, .0001), (0, .42), (.10, .42), (.16, .22), (.24, .16)], bright(), origin=o, axis=(0, 0, 1), seg=18, sharp=35, **k)
    cyl('axle', o + V(0, 0, .2), o + V(0, 0, 2.5), .09, bright(), seg=12, **k)
    bristles(o + V(0, 0, .24), n, (0, 0, 1), 2.05, ('#ff5a9c', '#ffd23a', '#38b6f0', '#ff5a9c', '#ffd23a', '#38b6f0'))
    lathe('cap', [(0, .30), (.10, .26), (.20, .12), (.22, .0001)], blue(), origin=o + V(0, 0, 2.32), axis=(0, 0, 1), seg=16, sharp=35, **k)


def roll():
    """Lies across under the roof."""
    n = 'wash_roll'
    o, k = spot(n), dict(node=n)
    long = IN * 2 - .5
    cyl('axle', o + V(0, -long / 2 - .25, 0), o + V(0, long / 2 + .25, 0), .08, bright(), seg=12, **k)
    bristles(o + V(0, -long / 2, 0), n, (0, 1, 0), long, ('#38b6f0', '#fbf6ec') * 5, r=.46)


def build():
    for make in (hall, front, brush, roll):
        make()
