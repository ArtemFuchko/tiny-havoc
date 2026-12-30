"""One footprint of the golden sloth: a palm with three long claws in a wreath of moss, flowers and little stones."""
import random

from goldpaint import *
from junglekit import moss_mat


def _gold():
    def look(g, base):
        up = g.split(g.normal)[2]
        return g.mix(g.smooth(.15, .85, up), '#b86a08', g.mix(g.smooth(.90, .985, up), '#ffb414', '#ffe25a'))
    return surface('claw_gold', '#ffcf2a', rough=.2, metal=.2, edge=0, wear=0, scratch=0, dirt=0, tone=.05, gradient=0, shade=.3, shadow='#c86a08', wheel=True, custom=look, ink=0)


def claw_print():
    """The toes along +x."""
    o = spot('sloth_print', 1.0)
    k = dict(node='sloth_print', detail=1.4)
    n = 36
    line = [(math.cos(a) * .27 * (1 + .06 * math.cos(3 * a)) - .20, math.sin(a) * .36 * (1 + .05 * math.cos(3 * a))) for a in (math.tau * i / n for i in range(n))]
    loft('palm', [[o + V(-.20 + (x + .20) * q, y * q, z) for x, y in line] for q, z in ((1.0, -.02), (1.0, .05), (.94, .095), (.80, .125), (.45, .145), (.02, .15))], _gold(), caps=False, bevel=0, sharp=180, **k)
    for y, turn, long in ((-.25, -16, .40), (0, 0, .48), (.25, 16, .40)):
        a = math.radians(turn)
        rows = []
        for q, z in ((1.0, -.02), (1.0, .05), (.90, .095), (.70, .12), (.35, .135), (.02, .14)):
            loop = []
            for i in range(28):
                b = math.tau * i / 28
                u, w = math.cos(b), math.sin(b)
                r = .098 * (1 - .42 * max(0, u) ** 1.5)  # a claw is narrow in front
                x, v = (u * long * .5) * q, w * r * q
                loop.append(o + V(.12 + long * .5 + math.cos(a) * x - math.sin(a) * v, y * 1.0 + math.sin(a) * (long * .3) + math.sin(a) * x + math.cos(a) * v, z))
            rows.append(loop)
        loft('claw', rows, _gold(), caps=False, bevel=0, sharp=180, **k)


def moss_rim():
    """What was pushed aside: cushions of moss, two flowers, pebbles."""
    o = spot('sloth_moss', 1.0)
    k = dict(node='sloth_moss')
    rnd = random.Random(5)
    moss = moss_mat()
    earth = plain('sloth_earth', '#5a3418', '#a8703a', rough=.95, shadow='#241006')
    n = 40
    ring_ = [(math.cos(math.tau * i / n) * .70 + .06, math.sin(math.tau * i / n) * .60) for i in range(n)]
    loft('earth', [[o + V(.06 + (x - .06) * q, y * q, z) for x, y in ring_] for q, z in ((1.02, -.01), (.99, .04), (.90, .045), (.5, .03), (.02, .03))], earth, caps=False, bevel=0, sharp=180, **k)
    for i in range(15):
        a = math.tau * i / 15 + rnd.uniform(-.1, .1)
        r = rnd.uniform(.15, .215)
        ball('cushion', o + V(math.cos(a) * .76 + .06, math.sin(a) * .66, .015), r, moss, (1.1, 1.0, .72), rot=(0, 0, rnd.uniform(0, 180)), seg=(12, 8), **k)
    for a, color, light in ((35, '#ff4a8a', '#ffc0d8'), (205, '#ff4a8a', '#ffc0d8'), (300, '#ffb02e', '#ffe9a8')):
        at = o + V(math.cos(math.radians(a)) * .80 + .06, math.sin(math.radians(a)) * .70, .16)
        for j in range(5):
            b = math.radians(72 * j + a)
            ball('petal', at + V(math.cos(b) * .085, math.sin(b) * .085, 0), .068, plain('slothpetal' + color, color, light, rough=.5, ink=.02), (1.2, .9, .45), rot=(0, 0, math.degrees(b)), seg=(10, 6), **k)
        ball('eye', at + V(0, 0, .02), .045, plain('stamen', '#ffd02e', '#fff6b8', rough=.5, ink=.02), (1, 1, .7), seg=(10, 6), **k)
    stone = plain('jungle_pebble', '#a59aa4', '#f0e8ec', rough=.85, shadow='#4a3f52')
    for a, r in ((80, .07), (95, .05), (150, .08), (250, .06), (340, .07)):
        ball('pebble', o + V(math.cos(math.radians(a)) * .98 + .06, math.sin(math.radians(a)) * .88, .02), r, stone, (1.2, 1, .75), rot=(0, 0, a), seg=(9, 6), **k)
